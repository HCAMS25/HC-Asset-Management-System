"use client"

import { useState } from "react"
import Link from "next/link"
import Sidebar from "@/components/sidebar"
import DashboardHeader from "@/components/dashboard-header"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Eye, CheckCircle, Clock, AlertTriangle, TrendingUp } from "lucide-react"
import CreateVerificationExerciseModal from "@/components/verification/create-exercise-modal"

export default function VerificationPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [createExerciseModalOpen, setCreateExerciseModalOpen] = useState(false)

  // Sample verification exercises data
  const exercises = [
    {
      id: "VE-001",
      name: "2025 Q1 Audit - Kano Zonal Office",
      targetMDA: "Ministry of Works",
      targetLocation: "Kano State",
      startDate: "2025-01-15",
      endDate: "2025-02-28",
      progress: 65,
      status: "Ongoing",
      totalAssets: 450,
      verified: 293,
      exceptions: 12,
    },
    {
      id: "VE-002",
      name: "Lagos HQ Annual Verification",
      targetMDA: "Federal Ministry of Finance",
      targetLocation: "Lagos State",
      startDate: "2025-01-10",
      endDate: "2025-03-15",
      progress: 45,
      status: "Ongoing",
      totalAssets: 1200,
      verified: 540,
      exceptions: 28,
    },
    {
      id: "VE-003",
      name: "Abuja Office Equipment Audit",
      targetMDA: "Ministry of Education",
      targetLocation: "FCT Abuja",
      startDate: "2024-12-01",
      endDate: "2024-12-31",
      progress: 100,
      status: "Completed",
      totalAssets: 320,
      verified: 312,
      exceptions: 8,
    },
    {
      id: "VE-004",
      name: "Vehicle Fleet Verification - South Zone",
      targetMDA: "Ministry of Transportation",
      targetLocation: "Rivers State",
      startDate: "2025-02-01",
      endDate: "2025-02-28",
      progress: 0,
      status: "Planned",
      totalAssets: 85,
      verified: 0,
      exceptions: 0,
    },
  ]

  // Calculate KPIs
  const activeExercises = exercises.filter((e) => e.status === "Ongoing").length
  const totalAssets = exercises.reduce((sum, e) => sum + e.totalAssets, 0)
  const totalVerified = exercises.reduce((sum, e) => sum + e.verified, 0)
  const totalExceptions = exercises.reduce((sum, e) => sum + e.exceptions, 0)
  const complianceRate = totalAssets > 0 ? Math.round((totalVerified / totalAssets) * 100) : 0

  // Status badge
  const getStatusBadge = (status: string) => {
    if (status === "Ongoing") {
      return (
        <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
          <Clock className="w-3 h-3 mr-1" />
          Ongoing
        </Badge>
      )
    }
    if (status === "Completed") {
      return (
        <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
          <CheckCircle className="w-3 h-3 mr-1" />
          Completed
        </Badge>
      )
    }
    return (
      <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200">
        <TrendingUp className="w-3 h-3 mr-1" />
        Planned
      </Badge>
    )
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <main className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <div className="flex-1 overflow-auto">
          <div className="p-6 max-w-7xl mx-auto space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Verification Management</h1>
                <p className="text-muted-foreground mt-1">Plan and monitor physical asset audit exercises</p>
              </div>
              <Button onClick={() => setCreateExerciseModalOpen(true)} className="gap-2">
                <Plus className="w-4 h-4" />
                Create New Exercise
              </Button>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Active Exercises</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-3xl font-bold text-foreground">{activeExercises}</div>
                    <Clock className="w-8 h-8 text-blue-200" />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Ongoing audits</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Assets Audited</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-3xl font-bold text-foreground">
                      {totalVerified.toLocaleString()}/{totalAssets.toLocaleString()}
                    </div>
                    <CheckCircle className="w-8 h-8 text-green-200" />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Verified vs. Total</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Exceptions Found</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-3xl font-bold text-red-600 dark:text-red-400">{totalExceptions}</div>
                    <AlertTriangle className="w-8 h-8 text-red-200" />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Issues pending review</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Compliance Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-3xl font-bold text-green-600 dark:text-green-400">{complianceRate}%</div>
                    <TrendingUp className="w-8 h-8 text-green-200" />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Accuracy score</p>
                </CardContent>
              </Card>
            </div>

            {/* Verification Exercises List */}
            <Card>
              <CardHeader>
                <CardTitle>Verification Exercises List</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left px-4 py-3 font-semibold text-foreground">Exercise Name</th>
                        <th className="text-left px-4 py-3 font-semibold text-foreground">Target MDA/Location</th>
                        <th className="text-left px-4 py-3 font-semibold text-foreground">Start Date</th>
                        <th className="text-left px-4 py-3 font-semibold text-foreground">End Date</th>
                        <th className="text-left px-4 py-3 font-semibold text-foreground">Progress</th>
                        <th className="text-left px-4 py-3 font-semibold text-foreground">Status</th>
                        <th className="text-center px-4 py-3 font-semibold text-foreground">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {exercises.map((exercise) => (
                        <tr key={exercise.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                          <td className="px-4 py-3">
                            <div>
                              <p className="font-medium text-foreground">{exercise.name}</p>
                              <p className="text-xs text-muted-foreground">{exercise.id}</p>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div>
                              <p className="text-foreground">{exercise.targetMDA}</p>
                              <p className="text-xs text-muted-foreground">{exercise.targetLocation}</p>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">{exercise.startDate}</td>
                          <td className="px-4 py-3 text-muted-foreground">{exercise.endDate}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="flex-1 bg-muted h-2 rounded-full overflow-hidden">
                                <div
                                  className="bg-primary h-full transition-all"
                                  style={{ width: `${exercise.progress}%` }}
                                />
                              </div>
                              <span className="text-xs font-medium text-foreground">{exercise.progress}%</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">{getStatusBadge(exercise.status)}</td>
                          <td className="px-4 py-3 text-center">
                            <Link href={`/verification/exercise/${exercise.id}`}>
                              <Button variant="ghost" size="sm" className="gap-1">
                                <Eye className="w-4 h-4" />
                                View
                              </Button>
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Create Exercise Modal */}
      <CreateVerificationExerciseModal
        isOpen={createExerciseModalOpen}
        onClose={() => setCreateExerciseModalOpen(false)}
      />
    </div>
  )
}
