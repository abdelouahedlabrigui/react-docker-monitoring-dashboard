from dataclasses import dataclass, asdict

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