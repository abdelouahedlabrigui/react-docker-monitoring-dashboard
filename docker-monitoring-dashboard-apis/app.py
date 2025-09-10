from datetime import datetime
from flask import Flask, json, jsonify, request
from urllib.parse import unquote
import requests
from flask_cors import CORS

import subprocess


app = Flask(__name__)
CORS(app, origins=[
    'http://10.42.0.243:8000', 
    'http://127.0.0.1:8000', 
    'http://localhost:8000',
    'http://localhost:3000',
    'http://10.42.0.243:3000',
    'http://10.0.0.243:3000',
    'http://localhost:7860'])
# CORS(app)
@app.route("/endpoints", methods=['GET'])
def endpoints():
    try:
        response = {
            "endpoints": [
                "http://localhost:5000/enable_ip_forwarding",
                "http://localhost:5000/flush_iptables",
                "http://localhost:5000/setup_forwarding",
                "http://localhost:5000/get_iptables_config",
                "http://10.42.0.243:5000/get_docker_logs_container?container_id=&max_lines",
                "http://10.42.0.243:5000/get_docker_inspect_container?container_id=",
                "http://10.42.0.243:5000/list_docker_volumes",
                "http://10.42.0.243:5000/get_docker_image_ls",
                "http://10.42.0.243:5000/get_docker_ps",
            ]
        }
        return jsonify(response), 200
    except Exception as e:
        print(f'Error: {str(e)}')
        return jsonify({'status': 'error', "message": str(e)}), 500

DB_CONFIG = {
    "dsn": "10.42.0.243:1521/FREE",
    "username": "SYS",
    "password": "oracle"
}

def filter_polarities(data):
    filtered = {
        "process_anomalies": [],
        "process_scan": {k: [] for k in ["high_resource_processes", "network_processes", "suspicious_processes"]},
        "resource_monitoring": {"anomalies": [], "disk_usage": {}},
        "system_integrity": {"system_files": {}, "permissions": data["system_integrity"]["permissions"]},
        "system_info": data["system_info"],
        "timestamp": data["timestamp"]
    }

    # 1. Process anomalies (keep suspicious/new processes only)
    for proc in data["process_anomalies"]:
        if proc["type"] in ("suspicious_process", "new_process"):
            filtered["process_anomalies"].append(proc)

    # 2. High resource processes (CPU > 80 or memory > 70)
    for proc in data["process_scan"]["high_resource_processes"]:
        if proc["cpu_percent"] > 80 or proc["memory_percent"] > 70:
            filtered["process_scan"]["high_resource_processes"].append(proc)

    # 3. Suspicious processes
    filtered["process_scan"]["suspicious_processes"] = data["process_scan"]["suspicious_processes"]

    # 4. Network processes (keep if connections > 3)
    for net in data["process_scan"]["network_processes"]:
        if net["connections"] > 3:
            filtered["process_scan"]["network_processes"].append(net)

    # 5. Disk usage (keep only partitions > 80%)
    for mount, info in data["resource_monitoring"]["disk_usage"].items():
        if info["percent"] >= 80:
            filtered["resource_monitoring"]["disk_usage"][mount] = info

    # 6. Memory usage (keep if > 80)
    if data["resource_monitoring"]["memory_usage"] > 80:
        filtered["resource_monitoring"]["anomalies"].append(
            {"memory_usage": data["resource_monitoring"]["memory_usage"]}
        )

    # 7. CPU usage (keep if > 80)
    if data["resource_monitoring"]["cpu_usage"] > 80:
        filtered["resource_monitoring"]["anomalies"].append(
            {"cpu_usage": data["resource_monitoring"]["cpu_usage"]}
        )

    # 8. System integrity (check critical files for risky permissions)
    for path, info in data["system_integrity"]["system_files"].items():
        if path == "/etc/shadow" and info["permissions"] != "000":
            filtered["system_integrity"]["system_files"][path] = info

    return filtered

@app.route("/system_security_monitor_polarities", methods=["GET"])
def monitoring_polarities():
    try:
        response = requests.get("http://10.42.0.243:5000/system_security_monitor")
        if response.status_code == 200:
            return jsonify(filter_polarities(response.json())), 200
        else:
            return jsonify({"message": "Couldn't process request"}), 204
    except Exception as e:
        return jsonify({"message": str(e)}), 500
    


from repos.Docker import DockerShell
from repos.SystemSecurityMonitor import SystemSecurityMonitor
from repos.databases.OracleDbHandler import OracleDBHandler
from flask_socketio import SocketIO, emit
import logging
logger = logging.getLogger(__name__)


@app.route("/system_security_monitor", methods=["GET"])
def system_security_monitor():
    try:
        # Setup custom Oracle DB handler
        db_handler = OracleDBHandler(user="sys", password="oracle", dsn="10.42.0.243:1521/FREE")
        db_handler.setLevel(logging.INFO)
        db_handler.setFormatter(logging.Formatter('%(message)s'))

        # Setup logger
        logger = logging.getLogger("SecurityLogger")
        logger.setLevel(logging.INFO)
        logger.addHandler(db_handler)

        monitor = SystemSecurityMonitor(insert_state="false")
        monitor.logger = logger  # Override logger with DB-aware one
        report = monitor.generate_security_report()
        if isinstance(report, dict):
            return jsonify(report), 200
        else:
            endpoint: str = "/system_security_monitor"
            logger.warning(f"Data structure doesn't match | endpoint: {endpoint} | at {datetime.now().isoformat()}")
            return jsonify({"status": "error", "message": f"Data structure doesn't match | endpoint: {endpoint} | at {datetime.now().isoformat()}"}), 500
    except Exception as e:
        endpoint: str = "/system_security_monitor"
        logger.debug(f"Error: {e} | endpoint: {endpoint} | at {datetime.now().isoformat()}")
        return jsonify({"status": "error", "message": f"Error: {e} | endpoint: {endpoint} | at {datetime.now().isoformat()}"}), 500


@app.route('/get_docker_logs_container', methods=['GET'])
def get_docker_logs_container():
    try:
        container_id = unquote(request.args.get("container_id"))
        max_lines = unquote(request.args.get("max_lines"))
        docker = DockerShell()
        result: dict = docker.get_docker_logs_container(container_id=container_id, max_lines=max_lines)
        return jsonify(result), 200
    except Exception as e:
        endpoint: str = "/get_docker_logs_container"
        logger.debug(f"Error: {e} | endpoint: {endpoint} | at {datetime.now().isoformat()}")
        return jsonify({"status": "error", "message": f"Error: {e} | endpoint: {endpoint} | at {datetime.now().isoformat()}"}), 500

@app.route('/get_docker_inspect_container', methods=['GET'])
def get_docker_inspect_container():
    try:
        container_id = unquote(request.args.get("container_id"))
        docker = DockerShell()
        result = docker.get_docker_inspect_container(container_id)
        return jsonify(result), 200
    except Exception as e:
        endpoint: str = "/get_docker_inspect_container"
        logger.debug(f"Error: {e} | endpoint: {endpoint} | at {datetime.now().isoformat()}")
        return jsonify({"status": "error", "message": f"Error: {e} | endpoint: {endpoint} | at {datetime.now().isoformat()}"}), 500

@app.route('/list_docker_volumes', methods=['GET'])
def list_docker_volumes():
    try:
        docker = DockerShell()
        result = docker.list_docker_volumes()
        return jsonify(result), 200
    except Exception as e:
        endpoint: str = "/list_docker_volumes"
        logger.debug(f"Error: {e} | endpoint: {endpoint} | at {datetime.now().isoformat()}")
        return jsonify({"status": "error", "message": f"Error: {e} | endpoint: {endpoint} | at {datetime.now().isoformat()}"}), 500

@app.route('/get_docker_image_ls', methods=['GET'])
def get_docker_image_ls():
    try:
        docker = DockerShell()
        result = docker.get_docker_image_ls()
        return jsonify(result), 200
    except Exception as e:
        endpoint: str = "/get_docker_image_ls"
        logger.debug(f"Error: {e} | endpoint: {endpoint} | at {datetime.now().isoformat()}")
        return jsonify({"status": "error", "message": f"Error: {e} | endpoint: {endpoint} | at {datetime.now().isoformat()}"}), 500

@app.route('/get_docker_ps', methods=['GET'])
def get_docker_ps():
    try:
        docker = DockerShell()
        result = docker.get_docker_ps()
        return jsonify(result), 200        
    except Exception as e:
        endpoint: str = "/get_docker_ps"
        logger.debug(f"Error: {e} | endpoint: {endpoint} | at {datetime.now().isoformat()}")
        return jsonify({"status": "error", "message": f"Error: {e} | endpoint: {endpoint} | at {datetime.now().isoformat()}"}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
