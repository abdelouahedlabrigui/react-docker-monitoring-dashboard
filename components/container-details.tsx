import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"

interface ContainerDetailsProps {
  containerDetails: Record<string, any>
}

export default function ContainerDetails({ containerDetails }: ContainerDetailsProps) {
  const containerIds = Object.keys(containerDetails)

  const formatHealthLog = (log: any[]) => {
    return log.map((entry, index) => (
      <div key={index} className="space-y-2 p-3 border rounded-lg">
        <div className="flex justify-between items-center">
          <Badge variant={entry.ExitCode === 0 ? "default" : "destructive"}>Exit Code: {entry.ExitCode}</Badge>
          <span className="text-xs text-muted-foreground">
            {new Date(entry.Start).toLocaleString()} - {new Date(entry.End).toLocaleString()}
          </span>
        </div>
        {entry.Output && (
          <pre className="text-xs bg-muted p-2 rounded overflow-x-auto whitespace-pre-wrap">{entry.Output}</pre>
        )}
      </div>
    ))
  }

  const formatNetworkInfo = (networks: Record<string, any>) => {
    return Object.entries(networks).map(([networkName, networkInfo]) => (
      <div key={networkName} className="space-y-2">
        <h4 className="font-semibold">{networkName}</h4>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            IP Address: <code>{networkInfo.IPAddress}</code>
          </div>
          <div>
            Gateway: <code>{networkInfo.Gateway}</code>
          </div>
          <div>
            MAC Address: <code>{networkInfo.MacAddress}</code>
          </div>
          <div>
            Network ID: <code className="text-xs">{networkInfo.NetworkID?.substring(0, 12)}...</code>
          </div>
        </div>
        {networkInfo.Aliases && (
          <div>
            <span className="text-sm font-medium">Aliases: </span>
            {networkInfo.Aliases.map((alias: string, index: number) => (
              <Badge key={index} variant="outline" className="mr-1">
                {alias}
              </Badge>
            ))}
          </div>
        )}
      </div>
    ))
  }

  const formatMounts = (mounts: any[]) => {
    return mounts.map((mount, index) => (
      <div key={index} className="p-3 border rounded-lg space-y-2">
        <div className="flex justify-between items-center">
          <Badge variant="outline">{mount.Type}</Badge>
          <Badge variant={mount.RW ? "default" : "secondary"}>{mount.RW ? "Read/Write" : "Read Only"}</Badge>
        </div>
        <div className="space-y-1 text-sm">
          <div>
            <strong>Source:</strong> <code>{mount.Source}</code>
          </div>
          <div>
            <strong>Destination:</strong> <code>{mount.Destination}</code>
          </div>
          {mount.Name && (
            <div>
              <strong>Name:</strong> {mount.Name}
            </div>
          )}
          {mount.Driver && (
            <div>
              <strong>Driver:</strong> {mount.Driver}
            </div>
          )}
        </div>
      </div>
    ))
  }

  const formatPorts = (ports: Record<string, any>) => {
    return Object.entries(ports).map(([port, bindings]) => (
      <div key={port} className="p-2 border rounded">
        <div className="font-medium">{port}</div>
        {Array.isArray(bindings) &&
          bindings.map((binding, index) => (
            <div key={index} className="text-sm text-muted-foreground">
              {binding.HostIp}:{binding.HostPort}
            </div>
          ))}
      </div>
    ))
  }

  if (containerIds.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <p className="text-muted-foreground">No container details available</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {containerIds.map((containerId) => {
        const container = containerDetails[containerId]
        return (
          <Card key={containerId}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Container Details
                <Badge variant="outline" className="font-mono text-xs">
                  {containerId.substring(0, 12)}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="network" className="space-y-4">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="network">Network</TabsTrigger>
                  <TabsTrigger value="mounts">Mounts</TabsTrigger>
                  <TabsTrigger value="ports">Ports</TabsTrigger>
                  <TabsTrigger value="health">Health</TabsTrigger>
                </TabsList>

                <TabsContent value="network">
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-4">
                      {container.NetworkSettings?.Networks && formatNetworkInfo(container.NetworkSettings.Networks)}
                    </div>
                  </ScrollArea>
                </TabsContent>

                <TabsContent value="mounts">
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-4">{container.Mounts && formatMounts(container.Mounts)}</div>
                  </ScrollArea>
                </TabsContent>

                <TabsContent value="ports">
                  <ScrollArea className="h-[400px]">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {container.Ports && formatPorts(container.Ports)}
                    </div>
                  </ScrollArea>
                </TabsContent>

                <TabsContent value="health">
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-4">
                      {container.State?.Health?.Log && (
                        <div>
                          <h3 className="font-semibold mb-3">Health Check Log</h3>
                          <div className="space-y-3">{formatHealthLog(container.State.Health.Log)}</div>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
