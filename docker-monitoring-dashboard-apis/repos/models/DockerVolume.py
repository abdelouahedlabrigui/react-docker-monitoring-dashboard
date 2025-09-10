from dataclasses import dataclass, asdict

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