import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Terminal, CheckCircle2, XCircle, CircleCheck, CircleAlert } from "lucide-react"

interface SystemInfoProps {
  systemInfo: Record<string, any>
}

export default function SystemInfo({ systemInfo }: SystemInfoProps) {
  const formatCommandOutput = (command: any) => {
  if (!command || typeof command !== "object") return null

  return (
    <div className="space-y-4 bg-background rounded-lg border p-4 shadow-sm">
      {/* Command header with status */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-muted-foreground" />
          <code className="text-sm bg-muted px-3 py-1.5 rounded-md font-mono">
            {command.command}
          </code>
        </div>
        <Badge
          variant={command.success ? "default" : "destructive"}
          className="h-6 px-3"
        >
          {command.success ? (
            <>
              <CheckCircle2 className="mr-1 h-3 w-3" />
              Success
            </>
          ) : (
            <>
              <XCircle className="mr-1 h-3 w-3" />
              Failed
            </>
          )}
        </Badge>
      </div>

      {/* Metadata section */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
        {command.returncode !== undefined && (
          <div className="bg-muted/50 p-3 rounded-lg">
            <div className="text-xs text-muted-foreground mb-1">RETURN CODE</div>
            <div className="font-mono font-medium">
              {command.returncode}
            </div>
          </div>
        )}
        <div className="bg-muted/50 p-3 rounded-lg">
          <div className="text-xs text-muted-foreground mb-1">DURATION</div>
          <div className="font-mono font-medium">
            {command.duration ? `${command.duration}ms` : 'N/A'}
          </div>
        </div>
        <div className="bg-muted/50 p-3 rounded-lg">
          <div className="text-xs text-muted-foreground mb-1">TIMESTAMP</div>
          <div className="font-mono font-medium">
            {command.timestamp || new Date().toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* Output sections */}
      {command.stdout && (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 font-medium text-sm text-green-700">
            <CircleCheck className="h-4 w-4" />
            Output
          </div>
          <pre className="text-xs bg-green-50/50 border border-green-200 p-3.5 rounded-lg overflow-x-auto whitespace-pre-wrap font-mono">
            {command.stdout}
          </pre>
        </div>
      )}

      {command.stderr && (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 font-medium text-sm text-red-700">
            <CircleAlert className="h-4 w-4" />
            Error Output
          </div>
          <pre className="text-xs bg-red-50/50 border border-red-200 p-3.5 rounded-lg overflow-x-auto whitespace-pre-wrap font-mono">
            {command.stderr}
          </pre>
        </div>
      )}
    </div>
  )
}

  const parseOSRelease = (stdout: string) => {
    const lines = stdout.split("\n").filter((line) => line.trim())
    return lines.map((line, index) => (
      <div key={index} className="text-sm">
        {line}
      </div>
    ))
  }

  const parseDiskUsage = (stdout: string) => {
    const lines = stdout.split("\n").filter((line) => line.trim())
    const headers = lines[0]?.split(/\s+/) || []
    const rows = lines.slice(1)

    return (
      <div className="space-y-2">
        <div className="grid grid-cols-6 gap-2 text-xs font-medium text-muted-foreground border-b pb-2">
          {headers.map((header, index) => (
            <div key={index}>{header}</div>
          ))}
        </div>
        {rows.map((row, index) => {
          const cells = row.split(/\s+/)
          const usagePercent = cells[4] ? Number.parseInt(cells[4].replace("%", "")) : 0

          return (
            <div key={index} className="grid grid-cols-6 gap-2 text-sm">
              {cells.map((cell, cellIndex) => (
                <div key={cellIndex} className={cellIndex === 4 ? "font-medium" : ""}>
                  {cellIndex === 4 && (
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          usagePercent > 80 ? "bg-red-500" : usagePercent > 60 ? "bg-yellow-500" : "bg-green-500"
                        }`}
                      />
                      {cell}
                    </div>
                  )}
                  {cellIndex !== 4 && cell}
                </div>
              ))}
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {Object.entries(systemInfo).map(([key, value]) => (
        <Card key={key}>
          <CardHeader>
            <CardTitle className="text-lg">{key.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[400px]">
              {key === "cat__etc_redhat_release" && value.stdout && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-red-600">Red Hat Enterprise Linux</Badge>
                    <Badge variant="outline">Version 9.6</Badge>
                  </div>
                  <div className="space-y-2">{parseOSRelease(value.stdout)}</div>
                </div>
              )}

              {key === "df__h" && value.stdout && (
                <div className="space-y-4">
                  <h4 className="font-semibold">Disk Usage</h4>
                  {parseDiskUsage(value.stdout)}
                </div>
              )}

              {key !== "cat__etc_redhat_release" && key !== "df__h" && <div>{formatCommandOutput(value)}</div>}
            </ScrollArea>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
