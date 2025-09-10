# RHEL System Monitoring APIs

This repository contains two Flask-based APIs designed for monitoring a RHEL system, with a particular focus on Docker containers, images, and volumes.

## APIs

1.  `app.py`: System Security Monitor and Docker Management API
2.  `dockerapis.py`: Extended Docker Monitoring API

## 1. `app.py`: System Security Monitor and Docker Management API

### Description

This API provides endpoints for system security monitoring and Docker management. It includes functionalities such as generating security reports, retrieving Docker logs, inspecting containers, listing volumes, and managing iptables rules.

### Endpoints

*   `/endpoints`: Lists available API endpoints.
*   `/system_security_monitor`: Generates a system security report.
*   `/system_security_monitor_polarities`: Returns a filtered version of the security report, highlighting potential security issues.
*   `/get_docker_logs_container`: Retrieves logs for a specified Docker container.
    *   Parameters: `container_id`, `max_lines`
*   `/get_docker_inspect_container`: Inspects a specified Docker container.
    *   Parameters: `container_id`
*   `/list_docker_volumes`: Lists Docker volumes.
*   `/get_docker_image_ls`: Lists Docker images.
*   `/get_docker_ps`: Lists running Docker containers.

### Usage

Example usage:

```bash
curl http://localhost:5000/system_security_monitor
curl "http://localhost:5000/get_docker_logs_container?container_id=mycontainer&max_lines=100"
```

### Dependencies

*   Flask
*   Flask-CORS
*   requests
*   python-oracledb
*   `repos/Docker.py`
*   `repos/SystemSecurityMonitor.py`
*   `repos/databases/OracleDbHandler.py`

## 2. `dockerapis.py`: Extended Docker Monitoring API

### Description

This API extends Docker monitoring capabilities by aggregating Docker container, image, and volume data with RHEL 9 system information. It provides a comprehensive view of the system's Docker environment, along with key system metrics.

### Endpoints

*   `/extended_monitoring`: Aggregates system information, Docker data, and calculated statistics.
*   `/health`: Returns the health status of the service.
*   `/system_info`: Returns system information only.
*   `/docker_summary`: Returns a summary of Docker statistics.

### Data Models

*   `DockerContainer`: Represents a Docker container.
*   `DockerImage`: Represents a Docker image.
*   `DockerVolume`: Represents a Docker volume.
*   `ContainerInfo`: Represents detailed container information including state, mounts, and network settings.
*   `ContainerState`: Represents the state of a container, including health.
*   `ContainerHealth`: Represents the health of a container, including logs.
*   `ContainerMount`: Represents a mount point for a container.
*   `ContainerNetworkSettings`: Represents the network settings for a container.
*   `ContainerNetwork`: Represents a network configuration for a container.

### Usage

Example usage:

```bash
curl http://localhost:5001/extended_monitoring
curl http://localhost:5001/docker_summary
```

### Dependencies

*   Flask
*   Flask-CORS
*   requests

### Running the APIs

To run these APIs, ensure you have Python 3.6+ installed, along with the required dependencies.

1.  Install dependencies:

```bash
pip install Flask Flask-CORS requests python-oracledb
```

2.  Run each API separately:

```bash
python app.py
python dockerapis.py
```

The APIs will be accessible at `http://localhost:5000` (for `app.py`) and `http://localhost:5001` (for `dockerapis.py`) by default.