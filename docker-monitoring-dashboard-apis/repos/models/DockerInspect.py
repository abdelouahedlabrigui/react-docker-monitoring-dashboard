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

    def __str__(self):
        return str(self.to_dict())


class ContainerState:
    def __init__(self, data):
        self.Health = ContainerHealth(data.get("Health", {}))

    def to_dict(self):
        return {"Health": self.Health.to_dict()}

    def __str__(self):
        return str(self.__dict__)


class ContainerHealth:
    def __init__(self, data):
        self.Log = [ContainerHealthLog(log) for log in data.get("Log", [])]

    def to_dict(self):
        return {"Log": [log.to_dict() for log in self.Log]}
    
    def __str__(self):
        return str(self.__dict__)


class ContainerHealthLog:
    def __init__(self, data):
        self.Start = data.get("Start")
        self.End = data.get("End")
        self.ExitCode = data.get("ExitCode")
        self.Output = data.get("Output")

    def to_dict(self):
        return self.__dict__
    
    def __str__(self):
        return str(self.__dict__)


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
    def __str__(self):
        return str(self.__dict__)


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

    def __str__(self):
        return str(self.__dict__)
    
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
    
    def __str__(self):
        return str(self.__dict__)