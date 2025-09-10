"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import ContainerOverview from "@/components/container-overview"
import SystemStatistics from "@/components/system-statistics"
import DockerImages from "@/components/docker-images"
import VolumesOverview from "@/components/volumes-overview"
import SystemInfo from "@/components/system-info"
import ContainerDetails from "@/components/container-details"

interface MonitoringData {
  collection_start: number
  collection_time_seconds: number
  docker_data: {
    container_details: Record<string, any>
    containers: any[]
    images: any[]
    volumes: any[]
  }
  errors: string[]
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
  system_info: Record<string, any>
  timestamp: string
}

export default function DockerDashborad() {
    
    const [data, setData] = useState<MonitoringData | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [lastRefresh, setLastRefresh] = useState<Date | null>(null)

    const fetchData = async () => {
        try {
            setLoading(true)
            setError(null)
            const response = await fetch("http://localhost:5001/extended_monitoring")
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }
            const result = await response.json()
            console.log(result)
            setData(result)
            setLastRefresh(new Date())
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to fetch data")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
        // Auto-refresh every 30 seconds
        const interval = setInterval(fetchData, 30000)
        return () => clearInterval(interval)
    }, [])

    const formatTimestamp = (timestamp: string) => {
        return new Date(timestamp).toLocaleString()
    }

    const formatDuration = (seconds: number) => {
        return `${seconds.toFixed(2)}s`
    }

    if (loading && !data) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="flex items-center gap-2">
                    <Loader2 className="h-6 w-6 animate-spin" />
                    <span>Loading monitoring data...</span>
                </div>
            </div>
        )
    }

    if (error && !data) {
        return (
            <div className="container mx-auto p-6">
                <Alert variant="destructive">
                    <AlertDescription>Error loading data: {error}</AlertDescription>
                </Alert>
                <Button onClick={fetchData} className="mt-4">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Retry
                </Button>
            </div>
        )
    }

    if (!data) return null

    return (
        <div className="container mx-auto p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Docker Monitoring Dashboard</h1>
                    <p className="text-muted-foreground">Last updated: {lastRefresh ? lastRefresh.toLocaleString() : "Never"}</p>
                </div>
                <Button onClick={fetchData} disabled={loading} variant="outline">
                    <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
                    Refresh
                </Button>
            </div>

            {/* Collection Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Collection Time</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatDuration(data.collection_time_seconds)}</div>
                        <p className="text-xs text-muted-foreground">
                            Started: {new Date(data.collection_start * 1000).toLocaleString()}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">System Status</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-2">
                            <Badge variant={data.errors.length === 0 ? "default" : "destructive"}>
                                {data.errors.length === 0 ? "Healthy" : `${data.errors.length} Errors`}
                            </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">{formatTimestamp(data.timestamp)}</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Containers</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">{data.statistics.running_containers}</div>
                        <p className="text-xs text-muted-foreground">{data.statistics.stopped_containers} stopped</p>
                    </CardContent>
                </Card>
            </div>

            {/* Errors Alert */}
            {data.errors.length > 0 && (
                <Alert variant="destructive">
                    <AlertDescription>
                        <div className="font-semibold mb-2">System Errors:</div>
                        <ul className="list-disc list-inside space-y-1">
                            {data.errors.map((error, index) => (
                                <li key={index} className="text-sm">
                                    {error}
                                </li>
                            ))}
                        </ul>
                    </AlertDescription>
                </Alert>
            )}

            {/* Main Content Tabs */}
            <Tabs defaultValue="overview" className="space-y-4">
                <TabsList className="grid w-full grid-cols-6">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="containers">Containers</TabsTrigger>
                    <TabsTrigger value="details">Details</TabsTrigger>
                    <TabsTrigger value="images">Images</TabsTrigger>
                    <TabsTrigger value="volumes">Volumes</TabsTrigger>
                    <TabsTrigger value="system">System</TabsTrigger>
                </TabsList>

                <TabsContent value="overview">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <SystemStatistics statistics={data.statistics} />
                        <ContainerOverview containers={data.docker_data.containers} />
                    </div>
                </TabsContent>

                <TabsContent value="containers">
                    <ContainerOverview containers={data.docker_data.containers} detailed={true} />
                </TabsContent>

                <TabsContent value="details">
                    <ContainerDetails containerDetails={data.docker_data.container_details} />
                </TabsContent>

                <TabsContent value="images">
                    <DockerImages images={data.docker_data.images} />
                </TabsContent>

                <TabsContent value="volumes">
                    <VolumesOverview volumes={data.docker_data.volumes} />
                </TabsContent>

                <TabsContent value="system">
                    <SystemInfo systemInfo={data.system_info} />
                </TabsContent>
            </Tabs>
        </div>
    )
}