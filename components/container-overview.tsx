import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ScrollArea } from "@/components/ui/scroll-area"

interface Container {
  ID: string
  Names: string
  Image: string
  Command: string
  CreatedAt: string
  Status: string
  State: string
  Ports: string
  Networks: string
  RunningFor: string
  Size: string
}

interface ContainerOverviewProps {
  containers: Container[]
  detailed?: boolean
}

export default function ContainerOverview({ containers, detailed = false }: ContainerOverviewProps) {
  const getStatusBadge = (state: string, status: string) => {
    if (state === "running") {
      return <Badge className="bg-green-500">Running</Badge>
    } else if (state === "exited") {
      return <Badge variant="destructive">Stopped</Badge>
    } else {
      return <Badge variant="secondary">{state}</Badge>
    }
  }

  const formatPorts = (ports: string) => {
    if (!ports || ports === "") return "None"
    return ports.split(", ").map((port, index) => (
      <Badge key={index} variant="outline" className="mr-1 mb-1 text-xs">
        {port}
      </Badge>
    ))
  }

  if (!detailed) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Container Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {containers.map((container) => (
              <div key={container.ID} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="space-y-1">
                  <div className="font-medium">{container.Names}</div>
                  <div className="text-sm text-muted-foreground">{container.Image}</div>
                  <div className="text-xs text-muted-foreground">{container.RunningFor}</div>
                </div>
                <div className="text-right space-y-1">
                  {getStatusBadge(container.State, container.Status)}
                  <div className="text-xs text-muted-foreground">{container.Size}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Container Details</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[600px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Image</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Ports</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Size</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {containers.map((container) => (
                <TableRow key={container.ID}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{container.Names}</div>
                      <div className="text-xs text-muted-foreground font-mono">{container.ID.substring(0, 12)}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">{container.Image}</div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      {getStatusBadge(container.State, container.Status)}
                      <div className="text-xs text-muted-foreground">{container.RunningFor}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">{formatPorts(container.Ports)}</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">{container.CreatedAt}</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">{container.Size}</div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
