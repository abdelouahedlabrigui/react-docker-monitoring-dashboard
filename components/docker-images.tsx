import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ScrollArea } from "@/components/ui/scroll-area"

interface DockerImage {
  ID: string
  Repository: string
  Tag: string
  CreatedAt: string
  CreatedSince: string
  Size: string
  VirtualSize: string
  Containers: string
}

interface DockerImagesProps {
  images: DockerImage[]
}

export default function DockerImages({ images }: DockerImagesProps) {
  const formatSize = (size: string) => {
    if (size === "N/A" || !size) return "N/A"
    return size
  }

  const getRepositoryBadge = (repository: string) => {
    if (repository.includes("oracle")) return <Badge className="bg-red-500">Oracle</Badge>
    if (repository.includes("elastic")) return <Badge className="bg-yellow-500">Elastic</Badge>
    if (repository.includes("confluent")) return <Badge className="bg-blue-500">Confluent</Badge>
    if (repository.includes("neo4j")) return <Badge className="bg-green-500">Neo4j</Badge>
    if (repository.includes("mongo")) return <Badge className="bg-green-600">MongoDB</Badge>
    return <Badge variant="outline">Other</Badge>
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Docker Images ({images.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[600px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Repository</TableHead>
                <TableHead>Tag</TableHead>
                <TableHead>Image ID</TableHead>
                <TableHead>Size</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Containers</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {images.map((image) => (
                <TableRow key={image.ID}>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="font-medium">{image.Repository}</div>
                      {getRepositoryBadge(image.Repository)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{image.Tag}</Badge>
                  </TableCell>
                  <TableCell>
                    <code className="text-xs">{image.ID.substring(0, 12)}</code>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="text-sm font-medium">{formatSize(image.Size)}</div>
                      <div className="text-xs text-muted-foreground">Virtual: {formatSize(image.VirtualSize)}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="text-sm">{image.CreatedSince}</div>
                      <div className="text-xs text-muted-foreground">{image.CreatedAt}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={image.Containers === "0" ? "outline" : "default"}>
                      {image.Containers} containers
                    </Badge>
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
