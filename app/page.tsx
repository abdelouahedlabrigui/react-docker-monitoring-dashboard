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
import Navbar from "@/components/navbar"
import DockerDashborad from "@/components/docker-dashboard/DockerDashboard"



export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("monitor")

  
  const renderContent = () => {
    switch (activeTab) {
      
      default:
        return <><DockerDashborad /></>
    }
  }

  const renderMonitorContent = () => {
    
  }
  return (
    <div className="app-container">
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="main-content">{renderContent()}</main>
    </div>
  )
}
