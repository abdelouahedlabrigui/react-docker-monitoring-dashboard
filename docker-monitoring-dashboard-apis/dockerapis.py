#!/usr/bin/env python3
"""
Extended Docker Monitoring Service
Aggregates Docker container, image, volume data with RHEL 9 system information
"""

import subprocess
import json
import requests
import time
from datetime import datetime, timezone
from dataclasses import dataclass, asdict
from typing import List, Dict, Any, Optional
from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app, origins=[
    'http://10.42.0.243:8000', 
    'http://127.0.0.1:8000', 
    'http://localhost:8000',
    'http://localhost:3000',
    'http://10.42.0.243:3000',
    'http://10.0.0.243:3000'])
# Base URL for existing Docker endpoints
DOCKER_API_BASE = "http://10.42.0.243:5000"

# Data Models (from your existing code)
@dataclass
class DockerContainer:
    Command: str = None
    CreatedAt: str = None
    ID: str = None
    Image: str = None
    Labels: str = None
    LocalVolumes: str = None
    Mounts: str = None
    Names: str = None
    Networks: str = None
    Platform: str = None
    Ports: str = None
    RunningFor: str = None
    Size: str = None
    State: str = None
    Status: str = None

    def to_dict(self):
        return asdict(self)

@dataclass
class DockerImage:
    Containers: str = None
    CreatedAt: str = None
    CreatedSince: str = None
    Digest: str = None
    ID: str = None
    Repository: str = None
    SharedSize: int = None
    Size: int = None
    Tag: str = None
    UniqueSize: int = None
    VirtualSize: int = None

    def to_dict(self):
        return asdict(self)

@dataclass
class DockerVolume:
    Availability: str = None
    Driver: str = None
    Group: str = None
    Labels: str = None
    Links: str = None
    Mountpoint: str = None
    Name: str = None
    Scope: str = None
    Size: str = None
    Status: str = None

    def to_dict(self):
        return asdict(self)

class ContainerInfo:
    def __init__(self, data):
        self.State = ContainerState(data.get("State", {}))
        self.Mounts = [ContainerMount(mount) for mount in data.get("Mounts", [])]
        self.NetworkSettings = ContainerNetworkSettings(data.get("NetworkSettings", {}))

    def to_dict(self):
        return {
            "State": self.State.to_dict(),
            "Mounts": [mount.to_dict() for mount in self.Mounts],
            "NetworkSettings": self.NetworkSettings.to_dict(),
        }

class ContainerState:
    def __init__(self, data):
        self.Health = ContainerHealth(data.get("Health", {}))

    def to_dict(self):
        return {"Health": self.Health.to_dict()}

class ContainerHealth:
    def __init__(self, data):
        self.Log = [ContainerHealthLog(log) for log in data.get("Log", [])]

    def to_dict(self):
        return {"Log": [log.to_dict() for log in self.Log]}

class ContainerHealthLog:
    def __init__(self, data):
        self.Start = data.get("Start")
        self.End = data.get("End")
        self.ExitCode = data.get("ExitCode")
        self.Output = data.get("Output")

    def to_dict(self):
        return self.__dict__

class ContainerMount:
    def __init__(self, data):
        self.Type = data.get("Type")
        self.Name = data.get("Name")
        self.Source = data.get("Source")
        self.Destination = data.get("Destination")
        self.Driver = data.get("Driver")
        self.Mode = data.get("Mode")
        self.RW = data.get("RW")
        self.Propagation = data.get("Propagation")

    def to_dict(self):
        return self.__dict__

class ContainerNetworkSettings:
    def __init__(self, data):
        self.Ports = data.get("Ports")
        self.Networks = {
            name: ContainerNetwork(network_data)
            for name, network_data in data.get("Networks", {}).items()
        }

    def to_dict(self):
        return {
            "Ports": self.Ports,
            "Networks": {name: network.to_dict() for name, network in self.Networks.items()},
        }

class ContainerNetwork:
    def __init__(self, data):
        self.IPAMConfig = data.get("IPAMConfig")
        self.Links = data.get("Links")
        self.Aliases = data.get("Aliases")
        self.MacAddress = data.get("MacAddress")
        self.DriverOpts = data.get("DriverOpts")
        self.GwPriority = data.get("GwPriority")
        self.NetworkID = data.get("NetworkID")
        self.EndpointID = data.get("EndpointID")
        self.Gateway = data.get("Gateway")
        self.IPAddress = data.get("IPAddress")
        self.IPPrefixLen = data.get("IPPrefixLen")
        self.IPv6Gateway = data.get("IPv6Gateway")
        self.GlobalIPv6Address = data.get("GlobalIPv6Address")
        self.GlobalIPv6PrefixLen = data.get("GlobalIPv6PrefixLen")
        self.DNSNames = data.get("DNSNames")

    def to_dict(self):
        return self.__dict__

# System Information Collectors
def run_command(cmd: str, timeout: int = 10) -> Dict[str, Any]:
    """Execute shell command and return result"""
    try:
        result = subprocess.run(
            cmd.split(),
            capture_output=True,
            text=True,
            timeout=timeout,
            check=False
        )
        return {
            "command": cmd,
            "returncode": result.returncode,
            "stdout": result.stdout.strip(),
            "stderr": result.stderr.strip(),
            "success": result.returncode == 0
        }
    except subprocess.TimeoutExpired:
        return {
            "command": cmd,
            "returncode": -1,
            "stdout": "",
            "stderr": f"Command timed out after {timeout} seconds",
            "success": False
        }
    except Exception as e:
        return {
            "command": cmd,
            "returncode": -1,
            "stdout": "",
            "stderr": str(e),
            "success": False
        }

def get_system_info() -> Dict[str, Any]:
    """Collect RHEL 9 system information"""
    system_commands = [
        "uname -a",
        "cat /etc/redhat-release",
        "uptime",
        "free -h",
        "df -h",
        "lscpu",
        "iostat -x 1 1",
        "vmstat 1 2",
        "netstat -tuln",
        "ss -tuln",
        "systemctl list-units --failed",
        "journalctl --since '1 hour ago' --priority=err --no-pager -q",
        "ps aux --sort=-%cpu | head -10",
        "ps aux --sort=-%mem | head -10"
    ]
    
    system_info = {}
    for cmd in system_commands:
        cmd_key = cmd.replace(" ", "_").replace("/", "_").replace("-", "_")
        system_info[cmd_key] = run_command(cmd)
    
    return system_info

def get_docker_data() -> Dict[str, Any]:
    """Fetch all Docker data from existing endpoints"""
    docker_data = {
        "containers": [],
        "images": [],
        "volumes": [],
        "container_details": {}
    }
    
    try:
        # Get containers list
        resp = requests.get(f"{DOCKER_API_BASE}/get_docker_ps", timeout=30)
        if resp.status_code == 200:
            containers_data = resp.json()
            docker_data["containers"] = containers_data
            
            # Get detailed info for each container
            for container in containers_data:
                container_id = container.get("ID")
                if container_id:
                    try:
                        detail_resp = requests.get(
                            f"{DOCKER_API_BASE}/get_docker_inspect_container?container_id={container_id}",
                            timeout=15
                        )
                        if detail_resp.status_code == 200:
                            docker_data["container_details"][container_id] = detail_resp.json()
                    except Exception as e:
                        docker_data["container_details"][container_id] = {"error": str(e)}
    except Exception as e:
        docker_data["containers_error"] = str(e)
    
    try:
        # Get images
        resp = requests.get(f"{DOCKER_API_BASE}/get_docker_image_ls", timeout=30)
        if resp.status_code == 200:
            docker_data["images"] = resp.json()
    except Exception as e:
        docker_data["images_error"] = str(e)
    
    try:
        # Get volumes
        resp = requests.get(f"{DOCKER_API_BASE}/list_docker_volumes", timeout=30)
        if resp.status_code == 200:
            docker_data["volumes"] = resp.json()
    except Exception as e:
        docker_data["volumes_error"] = str(e)
    
    return docker_data

def calculate_statistics(docker_data: Dict[str, Any]) -> Dict[str, Any]:
    """Calculate aggregate statistics from Docker data"""
    stats = {
        "container_count": len(docker_data.get("containers", [])),
        "image_count": len(docker_data.get("images", [])),
        "volume_count": len(docker_data.get("volumes", [])),
        "running_containers": 0,
        "stopped_containers": 0,
        "total_image_size": 0,
        "container_states": {},
        "image_repositories": set(),
        "network_modes": set(),
        "mount_types": set()
    }
    
    # Container statistics
    for container in docker_data.get("containers", []):
        state = container.get("State", "unknown")
        stats["container_states"][state] = stats["container_states"].get(state, 0) + 1
        
        if state.lower() == "running":
            stats["running_containers"] += 1
        else:
            stats["stopped_containers"] += 1
        
        # Network modes from container details
        container_id = container.get("ID")
        if container_id in docker_data.get("container_details", {}):
            details = docker_data["container_details"][container_id]
            if isinstance(details, dict) and "NetworkSettings" in details:
                networks = details["NetworkSettings"].get("Networks", {})
                stats["network_modes"].update(networks.keys())
            
            if isinstance(details, dict) and "Mounts" in details:
                for mount in details["Mounts"]:
                    if isinstance(mount, dict):
                        mount_type = mount.get("Type")
                        if mount_type:
                            stats["mount_types"].add(mount_type)
    
    # Image statistics
    for image in docker_data.get("images", []):
        size = image.get("Size", 0)
        if isinstance(size, (int, float)):
            stats["total_image_size"] += size
        
        repo = image.get("Repository")
        if repo:
            stats["image_repositories"].add(repo)
    
    # Convert sets to lists for JSON serialization
    stats["image_repositories"] = list(stats["image_repositories"])
    stats["network_modes"] = list(stats["network_modes"])
    stats["mount_types"] = list(stats["mount_types"])
    
    return stats

@app.route('/extended_monitoring', methods=['GET'])
def extended_monitoring():
    """Main endpoint that aggregates all monitoring data"""
    start_time = time.time()
    
    monitoring_data = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "collection_start": start_time,
        "system_info": {},
        "docker_data": {},
        "statistics": {},
        "collection_time_seconds": 0,
        "errors": []
    }
    
    try:
        # Collect system information
        monitoring_data["system_info"] = get_system_info()
    except Exception as e:
        monitoring_data["errors"].append(f"System info collection failed: {str(e)}")
    
    try:
        # Collect Docker data
        monitoring_data["docker_data"] = get_docker_data()
        
        # Calculate statistics
        monitoring_data["statistics"] = calculate_statistics(monitoring_data["docker_data"])
    except Exception as e:
        monitoring_data["errors"].append(f"Docker data collection failed: {str(e)}")
    
    # Calculate collection time
    monitoring_data["collection_time_seconds"] = round(time.time() - start_time, 2)
    
    return jsonify(monitoring_data)

@app.route('/health', methods=['GET'])
def health_check():
    """Simple health check endpoint"""
    return jsonify({
        "status": "healthy",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "service": "Extended Docker Monitoring"
    })

@app.route('/system_info', methods=['GET'])
def system_info_only():
    """Endpoint for system information only"""
    return jsonify({
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "system_info": get_system_info()
    })

@app.route('/docker_summary', methods=['GET'])
def docker_summary():
    """Endpoint for Docker summary statistics only"""
    docker_data = get_docker_data()
    stats = calculate_statistics(docker_data)
    
    return jsonify({
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "statistics": stats,
        "container_count": stats["container_count"],
        "image_count": stats["image_count"],
        "volume_count": stats["volume_count"],
        "running_containers": stats["running_containers"]
    })

if __name__ == '__main__':
    print("Starting Extended Docker Monitoring Service...")
    print("Main endpoint: http://localhost:5001/extended_monitoring")
    print("Health check: http://localhost:5001/health")
    print("System info: http://localhost:5001/system_info")
    print("Docker summary: http://localhost:5001/docker_summary")
    
    app.run(host='0.0.0.0', port=5001, debug=True)