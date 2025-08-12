import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"

interface SystemStatisticsProps {
  statistics: {
    container_count: number
    container_states: Record<string, number>
    image_count: number
    image_repositories: string[]
    mount_types: string[]
    network_modes: string[]
    running_containers: number
    stopped_containers: number
    total_image_size: number
    volume_count: number
  }
}

export default function SystemStatistics({ statistics }: SystemStatisticsProps) {
  const containerHealthPercentage =
    statistics.container_count > 0 ? (statistics.running_containers / statistics.container_count) * 100 : 0

  return (
    <Card>
      <CardHeader>
        <CardTitle>System Statistics</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Container Health */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Container Health</span>
            <span>{Math.round(containerHealthPercentage)}%</span>
          </div>
          <Progress value={containerHealthPercentage} className="h-2" />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{statistics.running_containers} running</span>
            <span>{statistics.stopped_containers} stopped</span>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-muted rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{statistics.image_count}</div>
            <div className="text-sm text-muted-foreground">Images</div>
          </div>
          <div className="text-center p-3 bg-muted rounded-lg">
            <div className="text-2xl font-bold text-purple-600">{statistics.volume_count}</div>
            <div className="text-sm text-muted-foreground">Volumes</div>
          </div>
        </div>

        {/* Container States */}
        <div className="space-y-2">
          <h4 className="font-semibold text-sm">Container States</h4>
          <div className="flex flex-wrap gap-2">
            {Object.entries(statistics.container_states).map(([state, count]) => (
              <Badge key={state} variant="outline">
                {state}: {count}
              </Badge>
            ))}
          </div>
        </div>

        {/* Network Modes */}
        <div className="space-y-2">
          <h4 className="font-semibold text-sm">Network Modes</h4>
          <div className="flex flex-wrap gap-2">
            {statistics.network_modes.map((mode, index) => (
              <Badge key={index} variant="secondary">
                {mode}
              </Badge>
            ))}
          </div>
        </div>

        {/* Mount Types */}
        <div className="space-y-2">
          <h4 className="font-semibold text-sm">Mount Types</h4>
          <div className="flex flex-wrap gap-2">
            {statistics.mount_types.map((type, index) => (
              <Badge key={index} variant="outline">
                {type}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
