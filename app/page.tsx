"use client"

import { useState } from "react"
import Sidebar from "@/components/sidebar"
import DashboardHeader from "@/components/dashboard-header"
import MetricsCards from "@/components/metrics-cards"
import VerificationChart from "@/components/verification-chart"
import AssetDistributionChart from "@/components/asset-distribution-chart"
import { useRealtimeDashboard } from "@/hooks/use-realtime"

export default function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const realtimeMetrics = useRealtimeDashboard()

  return (
    <div className="flex h-screen bg-background">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <main className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <div className="flex-1 overflow-auto">
          <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div className="space-y-2">
              <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
              <p className="text-muted-foreground">Welcome to the Fixed Asset Management System</p>
            </div>

            <MetricsCards />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <VerificationChart />
              <AssetDistributionChart />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
