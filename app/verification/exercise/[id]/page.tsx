"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Sidebar from "@/components/sidebar"
import DashboardHeader from "@/components/dashboard-header"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, CheckCircle, Clock, AlertTriangle, Eye, XCircle } from "lucide-react"
import { useRealtimeVerification } from "@/hooks/use-realtime"
import { RealtimeIndicator } from "@/components/realtime-indicator"

export default function ExerciseCommandCenter() {
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeTab, setActiveTab] = useState("all")

  const exerciseId = "VE-001"
  const { progress, recentScans } = useRealtimeVerification(exerciseId)

  const exercise = {
    id: exerciseId,
    name: "2025 Q1 Audit - Kano Zonal Office",
    status: "Ongoing",
    totalAssets: progress.total || 450,
    verified: progress.verified || 293,
    pending: progress.pending || 145,
    exceptions: progress.exceptions || 12,
  }

  // Sample team activity
  const teamActivity = [
    { officer: "John Doe", lastSync: "2 mins ago", assetsScanned: 45 },
    { officer: "Jane Smith", lastSync: "15 mins ago", assetsScanned: 32 },
    { officer: "Michael Chen", lastSync: "1 hour ago", assetsScanned: 28 },
  ]

  // Sample asset list
  const assets = [
    {
      id: "AST-001",
      name: "Dell PowerEdge Server",
      expectedLocation: "Server Room 102",
      scannedLocation: "Server Room 102",
      status: "Verified",
      officer: "John Doe",
    },
    {
      id: "AST-002",
      name: "HP LaserJet Printer",
      expectedLocation: "Office 205",
      scannedLocation: "Not Scanned",
      status: "Pending",
      officer: "Unassigned",
    },
    {
      id: "AST-003",
      name: "Toyota Hilux Van",
      expectedLocation: "Vehicle Bay A",
      scannedLocation: "Unknown",
      status: "Missing",
      officer: "Jane Smith",
    },
    {
      id: "AST-004",
      name: "Conference Table Set",
      expectedLocation: "Meeting Room 1",
      scannedLocation: "Storage Room B",
      status: "Misplaced",
      officer: "Michael Chen",
    },
  ]

  const filteredAssets =
    activeTab === "all"
      ? assets
      : activeTab === "exceptions"
        ? assets.filter((a) => a.status === "Missing" || a.status === "Misplaced")
        : assets.filter((a) => a.status === activeTab.charAt(0).toUpperCase() + activeTab.slice(1))

  const getStatusBadge = (status: string) => {
    if (status === "Verified") {
      return (
        <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
          <CheckCircle className="w-3 h-3 mr-1" />
          Verified
        </Badge>
      )
    }
    if (status === "Pending") {
      return (
        <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200">
          <Clock className="w-3 h-3 mr-1" />
          Pending
        </Badge>
      )
    }
    if (status === "Missing") {
      return (
        <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
          <XCircle className="w-3 h-3 mr-1" />
          Missing
        </Badge>
      )
    }
    if (status === "Misplaced") {
      return (
        <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200">
          <AlertTriangle className="w-3 h-3 mr-1" />
          Misplaced
        </Badge>
      )
    }
    return <Badge>{status}</Badge>
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <main className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <div className="flex-1 overflow-auto">
          <div className="p-6 max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="sm" onClick={() => router.back()}>
                  <ArrowLeft className="w-4 h-4" />
                </Button>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">{exercise.name}</h1>
                  <p className="text-muted-foreground mt-1">{exercise.id}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <RealtimeIndicator />
                <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 px-4 py-2">
                  {exercise.status}
                </Badge>
                <Button variant="outline" disabled>
                  Close Exercise
                </Button>
              </div>
            </div>

            {/* Progress Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Donut Chart Card */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Verification Progress</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-center gap-8">
                    <div className="relative w-48 h-48">
                      <svg className="w-full h-full" viewBox="0 0 100 100">
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="12"
                          className="text-muted"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="12"
                          strokeDasharray={`${(exercise.verified / exercise.totalAssets) * 251.2} 251.2`}
                          strokeLinecap="round"
                          transform="rotate(-90 50 50)"
                          className="text-green-500"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="12"
                          strokeDasharray={`${(exercise.exceptions / exercise.totalAssets) * 251.2} 251.2`}
                          strokeDashoffset={`-${(exercise.verified / exercise.totalAssets) * 251.2}`}
                          strokeLinecap="round"
                          transform="rotate(-90 50 50)"
                          className="text-red-500"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                          <p className="text-3xl font-bold text-foreground">
                            {Math.round((exercise.verified / exercise.totalAssets) * 100)}%
                          </p>
                          <p className="text-xs text-muted-foreground">Complete</p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-4 h-4 bg-green-500 rounded-sm" />
                        <div>
                          <p className="text-sm font-medium text-foreground">Verified</p>
                          <p className="text-2xl font-bold text-green-600 dark:text-green-400">{exercise.verified}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-4 h-4 bg-gray-400 rounded-sm" />
                        <div>
                          <p className="text-sm font-medium text-foreground">Pending</p>
                          <p className="text-2xl font-bold text-gray-600 dark:text-gray-400">{exercise.pending}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-4 h-4 bg-red-500 rounded-sm" />
                        <div>
                          <p className="text-sm font-medium text-foreground">Exceptions</p>
                          <p className="text-2xl font-bold text-red-600 dark:text-red-400">{exercise.exceptions}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Team Activity */}
              <Card>
                <CardHeader>
                  <CardTitle>Team Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {teamActivity.map((activity) => (
                      <div key={activity.officer} className="flex items-start justify-between">
                        <div>
                          <p className="font-medium text-foreground">{activity.officer}</p>
                          <p className="text-xs text-muted-foreground">{activity.lastSync}</p>
                        </div>
                        <Badge variant="outline">{activity.assetsScanned} scanned</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Asset List with Tabs */}
            <Card>
              <CardHeader>
                <CardTitle>Asset List</CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList>
                    <TabsTrigger value="all">All Assets</TabsTrigger>
                    <TabsTrigger value="verified">Verified</TabsTrigger>
                    <TabsTrigger value="pending">Pending</TabsTrigger>
                    <TabsTrigger value="exceptions">Exceptions</TabsTrigger>
                  </TabsList>

                  <TabsContent value={activeTab} className="mt-4">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border">
                            <th className="text-left px-4 py-3 font-semibold text-foreground">Asset ID</th>
                            <th className="text-left px-4 py-3 font-semibold text-foreground">Name</th>
                            <th className="text-left px-4 py-3 font-semibold text-foreground">Expected Location</th>
                            <th className="text-left px-4 py-3 font-semibold text-foreground">Scanned Location</th>
                            <th className="text-left px-4 py-3 font-semibold text-foreground">Status</th>
                            <th className="text-center px-4 py-3 font-semibold text-foreground">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredAssets.map((asset) => (
                            <tr key={asset.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                              <td className="px-4 py-3 font-mono text-xs text-primary">{asset.id}</td>
                              <td className="px-4 py-3 font-medium text-foreground">{asset.name}</td>
                              <td className="px-4 py-3 text-muted-foreground">{asset.expectedLocation}</td>
                              <td className="px-4 py-3 text-muted-foreground">{asset.scannedLocation}</td>
                              <td className="px-4 py-3">{getStatusBadge(asset.status)}</td>
                              <td className="px-4 py-3 text-center">
                                {(asset.status === "Missing" || asset.status === "Misplaced") && (
                                  <Link href={`/verification/exception/${asset.id}`}>
                                    <Button variant="ghost" size="sm" className="gap-1">
                                      <Eye className="w-4 h-4" />
                                      Resolve
                                    </Button>
                                  </Link>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
