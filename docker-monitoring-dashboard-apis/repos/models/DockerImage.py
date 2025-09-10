from dataclasses import dataclass, asdict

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