"use client"

import { useState } from "react"
import Sidebar from "@/components/sidebar"
import DashboardHeader from "@/components/dashboard-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { BanknoteIcon, AlertCircle, CheckCircle2, BarChart3 } from "lucide-react"
import DepreciationSchedule from "@/components/depreciation/depreciation-schedule"
import DepreciationControls from "@/components/depreciation/depreciation-controls"
import { formatCurrencyMillions } from "@/lib/constants"

export default function DepreciationPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [period, setPeriod] = useState("monthly")
  const [isRunning, setIsRunning] = useState(false)
  const [activeTab, setActiveTab] = useState("overview")

  // Sample depreciation summary
  const depreciationSummary = {
    totalNBV: 5200000,
    totalAccumulatedDepreciation: 2800000,
    assetsProcessed: 2457,
    exceptionsFound: 23,
    lastRun: "2024-01-25 14:30:00",
  }

  const handleRunDepreciation = () => {
    setIsRunning(true)
    // Simulate depreciation run
    setTimeout(() => {
      setIsRunning(false)
    }, 2000)
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <main className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <div className="flex-1 overflow-auto">
          <div className="p-6 max-w-7xl mx-auto space-y-6">
            {/* Page Title */}
            <div className="space-y-2">
              <h1 className="text-3xl font-bold text-foreground">Depreciation Management</h1>
              <p className="text-muted-foreground">IPSAS-compliant asset depreciation and valuation</p>
            </div>

            {/* Control Panel */}
            <DepreciationControls
              period={period}
              setPeriod={setPeriod}
              onRun={handleRunDepreciation}
              isRunning={isRunning}
            />

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <p className="text-sm font-medium text-muted-foreground">Total NBV</p>
                      <p className="text-2xl font-bold text-foreground">
                        {formatCurrencyMillions(depreciationSummary.totalNBV)}
                      </p>
                    </div>
                    <div className="bg-primary/10 p-3 rounded-lg">
                      <BanknoteIcon className="w-6 h-6 text-primary" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <p className="text-sm font-medium text-muted-foreground">Accumulated Depreciation</p>
                      <p className="text-2xl font-bold text-foreground">
                        {formatCurrencyMillions(depreciationSummary.totalAccumulatedDepreciation)}
                      </p>
                    </div>
                    <div className="bg-accent/10 p-3 rounded-lg">
                      <BarChart3 className="w-6 h-6 text-accent" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <p className="text-sm font-medium text-muted-foreground">Assets Processed</p>
                      <p className="text-2xl font-bold text-foreground">
                        {depreciationSummary.assetsProcessed.toLocaleString()}
                      </p>
                    </div>
                    <div className="bg-green-100 dark:bg-green-900 p-3 rounded-lg">
                      <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <p className="text-sm font-medium text-muted-foreground">Exceptions Found</p>
                      <p className="text-2xl font-bold text-foreground">{depreciationSummary.exceptionsFound}</p>
                    </div>
                    <div className="bg-red-100 dark:bg-red-900 p-3 rounded-lg">
                      <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Last Run Info */}
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">
                  Last depreciation run:{" "}
                  <span className="font-semibold text-foreground">{depreciationSummary.lastRun}</span>
                </p>
              </CardContent>
            </Card>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="schedule">Depreciation Schedule</TabsTrigger>
                <TabsTrigger value="exceptions">Exceptions</TabsTrigger>
                <TabsTrigger value="reports">Reports</TabsTrigger>
              </TabsList>

              <TabsContent value="overview">
                <Card>
                  <CardHeader>
                    <CardTitle>Depreciation Summary</CardTitle>
                    <CardDescription>Overview of the latest depreciation calculation</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="bg-muted/50 rounded-lg p-4">
                        <p className="text-sm text-muted-foreground mb-2">Period Coverage</p>
                        <p className="font-semibold text-foreground">January 2024 - December 2024</p>
                      </div>
                      <div className="bg-muted/50 rounded-lg p-4">
                        <p className="text-sm text-muted-foreground mb-2">Total Assets Depreciated</p>
                        <p className="font-semibold text-foreground">
                          {depreciationSummary.assetsProcessed.toLocaleString()} assets
                        </p>
                      </div>
                      <div className="bg-muted/50 rounded-lg p-4">
                        <p className="text-sm text-muted-foreground mb-2">Issues Identified</p>
                        <p className="font-semibold text-foreground text-red-600">
                          {depreciationSummary.exceptionsFound} exceptions requiring attention
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="schedule">
                <DepreciationSchedule />
              </TabsContent>

              <TabsContent value="exceptions">
                <Card>
                  <CardHeader>
                    <CardTitle>Exception Report</CardTitle>
                    <CardDescription>Assets with depreciation issues</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {[
                        { asset: "AST-045", issue: "Missing acquisition date", severity: "High" },
                        { asset: "AST-112", issue: "Negative net book value", severity: "Critical" },
                        { asset: "AST-203", issue: "Undefined depreciation method", severity: "Medium" },
                      ].map((exc, idx) => (
                        <div key={idx} className="border border-border rounded-lg p-4 flex items-start justify-between">
                          <div className="flex-1">
                            <p className="font-semibold text-foreground">{exc.asset}</p>
                            <p className="text-sm text-muted-foreground">{exc.issue}</p>
                          </div>
                          <Badge
                            variant={
                              exc.severity === "Critical"
                                ? "destructive"
                                : exc.severity === "High"
                                  ? "outline"
                                  : "secondary"
                            }
                          >
                            {exc.severity}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="reports">
                <Card>
                  <CardHeader>
                    <CardTitle>Export Reports</CardTitle>
                    <CardDescription>Download depreciation reports</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Button variant="outline" className="justify-start h-auto p-4 bg-transparent">
                        <div className="text-left">
                          <p className="font-semibold text-foreground">Depreciation Register</p>
                          <p className="text-xs text-muted-foreground">CSV / Excel</p>
                        </div>
                      </Button>
                      <Button variant="outline" className="justify-start h-auto p-4 bg-transparent">
                        <div className="text-left">
                          <p className="font-semibold text-foreground">Asset Valuation Report</p>
                          <p className="text-xs text-muted-foreground">PDF</p>
                        </div>
                      </Button>
                      <Button variant="outline" className="justify-start h-auto p-4 bg-transparent">
                        <div className="text-left">
                          <p className="font-semibold text-foreground">Fixed Asset Ledger</p>
                          <p className="text-xs text-muted-foreground">Excel</p>
                        </div>
                      </Button>
                      <Button variant="outline" className="justify-start h-auto p-4 bg-transparent">
                        <div className="text-left">
                          <p className="font-semibold text-foreground">Exception Report</p>
                          <p className="text-xs text-muted-foreground">PDF / Excel</p>
                        </div>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>
    </div>
  )
}
