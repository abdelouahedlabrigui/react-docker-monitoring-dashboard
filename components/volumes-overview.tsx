import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ScrollArea } from "@/components/ui/scroll-area"

interface Volume {
  Name: string
  Driver: string
  Mountpoint: string
  Labels: string
  Scope: string
  Size: string
  Status: string
}

interface VolumesOverviewProps {
  volumes: Volume[]
}

export default function VolumesOverview({ volumes }: VolumesOverviewProps) {
  const isAnonymousVolume = (labels: string) => {
    return labels.includes("com.docker.volume.anonymous=")
  }

  const formatMountpoint = (mountpoint: string) => {
    const parts = mountpoint.split("/")
    return parts[parts.length - 1] || mountpoint
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Docker Volumes ({volumes.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[600px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Driver</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Mountpoint</TableHead>
                <TableHead>Scope</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {volumes.map((volume, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="font-mono text-sm">
                        {volume.Name.length > 20 ? `${volume.Name.substring(0, 20)}...` : volume.Name}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{volume.Driver}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={isAnonymousVolume(volume.Labels) ? "secondary" : "default"}>
                      {isAnonymousVolume(volume.Labels) ? "Anonymous" : "Named"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm font-mono">.../{formatMountpoint(volume.Mountpoint)}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{volume.Scope}</Badge>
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
