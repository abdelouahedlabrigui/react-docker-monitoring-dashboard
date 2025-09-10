import re
import subprocess
import paramiko
import json
import oracledb
from repos.models.DockerVolume import DockerVolume
from repos.models.DockerImage import DockerImage
from repos.models.DockerContainer import DockerContainer
from repos.models.DockerInspect import ContainerInfo
import logging
logger = logging.getLogger(__name__)




class DockerShell:

    def get_docker_logs_container(self, container_id: str, max_lines: int = 10) -> dict:
        try:
            # Build the Docker command
            command = ["sudo", "docker", "logs", "--tail", str(max_lines), container_id]

            # Run the command
            result = subprocess.run(
                command,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
                check=False  # We'll handle errors manually
            )

            if result.returncode != 0:
                logger.error(f"Docker command failed: {result.stderr.strip()}")
                return {}

            logs = result.stdout.strip()
            return {
                "container_id": container_id,
                "max_lines": max_lines,
                "logs": logs
            }
        except subprocess.CalledProcessError as e:
            logger.error(f"Error: {e}")
            return {}
        except Exception as e:
            logger.error(f"Error: {e}")
            return {}

    def get_docker_inspect_container(self, container_id: str) -> dict:
        try:
            command = ["sudo", "docker", "inspect", container_id]

            result = subprocess.run(
                command,
                capture_output=True,
                text=True,
                check=True
            )

            output = result.stdout.strip()
            if not output:
                logger.warning("Empty Docker inspect result.")
                return {}  # Return empty dictionary

            data = json.loads(output)
            if not data:
                logger.warning("Empty Docker inspect result.")
                return {}

            if len(data) > 0:
                container_info = ContainerInfo(data[0])
                return container_info.to_dict() #Return dictionary
            else:
                logger.warning("No containers found for the given ID.")
                return {}
        except subprocess.CalledProcessError as e:
            logger.error(f"Docker command failed: {e.stderr}")
            return {}
        except json.JSONDecodeError as e:
            logger.error(f"JSON decoding error: {e}")
            logger.debug(f"Raw output: {output}")
            return {}
        except Exception as e:
            logger.error(f"Unexpected error: {e}")
            return {}

    def list_docker_volumes(self):
        try:
            # FIX: No extra quotes around {{json .}}
            result = subprocess.run(
                ['sudo', 'docker', 'volume', 'ls', '--format', '{{json .}}'],
                capture_output=True,
                text=True,
                check=True
            )
            output = result.stdout.strip()
            
            docker_volumes = []

            # Each JSON object is on a new line
            for line in output.splitlines():
                try:
                    data = json.loads(line)
                    docker_volumes.append(DockerVolume(**data))
                except json.JSONDecodeError as e:
                    logger.error(f"Error decoding JSON: {e}")
                    logger.warning(f"Problematic JSON line: {line}")
                except Exception as e:
                    logger.error(f"Unexpected error: {e}")

            return docker_volumes

        except subprocess.CalledProcessError as e:
            logger.error(f"Error executing docker command: {e}")
            logger.error(f"Stderr: {e.stderr}")
            return []
        except Exception as e:
            logger.error(f"Unexpected error: {e}")
            return []
    
    def get_docker_image_ls(self):
        try:
            result = subprocess.run(['sudo', 'docker', 'image', 'ls', '--format', '{{json .}}'], capture_output=True, text=True, check=True)
            output = result.stdout.strip()
            
            docker_images = []
            for line in output.splitlines():
                try:
                    data = json.loads(line)
                    docker_image = DockerImage(**data)
                    docker_images.append(docker_image)
                except json.JSONDecodeError as e:
                    logger.error(f"Error decoding JSON: {e}")
                    logger.warning(f"Problematic JSON: {line}")
                except Exception as e:
                    logger.error(f"An unexpected error occurred: {e}")
            return docker_images
        except subprocess.CalledProcessError as e:
            logger.error(f"Error executing docker command: {e}")
            return []
        except Exception as e:
            logger.error(f"An unexpected error occurred: {e}")
            return []
        
    
    def get_docker_ps(self):
        try:
            result = subprocess.run(['sudo', 'docker', 'ps', '--format', '{{json .}}'], capture_output=True, text=True, check=True)
            output = result.stdout.strip()
            
            docker_containers = []
            for line in output.splitlines():
                try:
                    data = json.loads(line)
                    docker_container = DockerContainer(**data)
                    docker_containers.append(docker_container)
                except json.JSONDecodeError as e:
                    logger.error(f"Error decoding JSON: {e}")
                    logger.warning(f"Problematic JSON: {line}")
                except Exception as e:
                    logger.error(f"An unexpected error occurred: {e}")
            return docker_containers
        except subprocess.CalledProcessError as e:
            logger.error(f"Error executing docker command: {e}")
            return []
        except Exception as e:
            logger.error(f"An unexpected error occurred: {e}")
            return []
        