"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Sidebar from "@/components/sidebar"
import DashboardHeader from "@/components/dashboard-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Download, FileText, FileSpreadsheet, AlertTriangle } from "lucide-react"

export default function VerificationReport() {
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Sample report data
  const report = {
    exerciseId: "VE-003",
    exerciseName: "Abuja Office Equipment Audit",
    completedDate: "2024-12-31",
    totalAssets: 320,
    verified: 312,
    missing: 5,
    misplaced: 3,
    accuracyScore: 98,
  }

  const unresolvedAssets = [
    { id: "AST-089", name: "HP Laptop", status: "Missing", reason: "Not found during verification" },
    { id: "AST-124", name: "Office Chair", status: "Misplaced", reason: "Found in different room" },
    { id: "AST-201", name: "Projector", status: "Missing", reason: "Custodian reported stolen" },
  ]

  return (
    <div className="flex h-screen bg-background">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <main className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <div className="flex-1 overflow-auto">
          <div className="p-6 max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={() => router.back()}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-foreground">Verification Report</h1>
                <p className="text-muted-foreground mt-1">{report.exerciseName}</p>
              </div>
            </div>

            {/* Summary Card */}
            <Card className="bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-lg font-semibold text-foreground">Exercise Completed</p>
                    <p className="text-sm text-muted-foreground">Completed on {report.completedDate}</p>
                  </div>
                  <Badge className="bg-green-600 text-white text-lg px-4 py-2">{report.accuracyScore}% Accuracy</Badge>
                </div>
              </CardContent>
            </Card>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Assets</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-foreground">{report.totalAssets}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Verified</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-green-600 dark:text-green-400">{report.verified}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Missing</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-red-600 dark:text-red-400">{report.missing}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Misplaced</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-amber-600 dark:text-amber-400">{report.misplaced}</p>
                </CardContent>
              </Card>
            </div>

            {/* Unresolved Assets */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                  <CardTitle>Unresolved Assets</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  These assets were carried over to the next audit cycle for resolution
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left px-4 py-3 font-semibold text-foreground">Asset ID</th>
                        <th className="text-left px-4 py-3 font-semibold text-foreground">Asset Name</th>
                        <th className="text-left px-4 py-3 font-semibold text-foreground">Status</th>
                        <th className="text-left px-4 py-3 font-semibold text-foreground">Reason</th>
                      </tr>
                    </thead>
                    <tbody>
                      {unresolvedAssets.map((asset) => (
                        <tr key={asset.id} className="border-b border-border">
                          <td className="px-4 py-3 font-mono text-xs text-primary">{asset.id}</td>
                          <td className="px-4 py-3 font-medium text-foreground">{asset.name}</td>
                          <td className="px-4 py-3">
                            <Badge
                              className={
                                asset.status === "Missing"
                                  ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                                  : "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200"
                              }
                            >
                              {asset.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">{asset.reason}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Export Options */}
            <Card>
              <CardHeader>
                <CardTitle>Export Options</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button variant="outline" className="gap-2 h-auto flex-col items-start p-4 bg-transparent">
                    <FileText className="w-6 h-6 text-red-600" />
                    <div className="text-left">
                      <p className="font-semibold">Export to PDF</p>
                      <p className="text-xs text-muted-foreground">Comprehensive report with charts</p>
                    </div>
                  </Button>

                  <Button variant="outline" className="gap-2 h-auto flex-col items-start p-4 bg-transparent">
                    <FileSpreadsheet className="w-6 h-6 text-green-600" />
                    <div className="text-left">
                      <p className="font-semibold">Export to Excel</p>
                      <p className="text-xs text-muted-foreground">Detailed asset list with data</p>
                    </div>
                  </Button>

                  <Button variant="outline" className="gap-2 h-auto flex-col items-start p-4 bg-transparent">
                    <Download className="w-6 h-6 text-blue-600" />
                    <div className="text-left">
                      <p className="font-semibold">Generate IPSAS Note</p>
                      <p className="text-xs text-muted-foreground">Disclosure note for financial statements</p>
                    </div>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
