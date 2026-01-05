"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Sidebar from "@/components/sidebar"
import DashboardHeader from "@/components/dashboard-header"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Clock, CheckCircle, AlertCircle } from "lucide-react"
import { getPendingAssetApprovals } from "@/lib/mock-data"

export default function AssetApproverQueuePage() {
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pendingAssets = getPendingAssetApprovals()

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <main className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <div className="flex-1 overflow-auto">
          <div className="p-6 max-w-7xl mx-auto space-y-6">
            {/* Page Header */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-5 h-5 text-yellow-600" />
                <h1 className="text-3xl font-bold text-foreground">Pending Asset Approvals</h1>
              </div>
              <p className="text-muted-foreground">
                Review and approve asset registrations submitted by Asset Officers
              </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Pending for Review</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">
                      {pendingAssets.length}
                    </div>
                    <Clock className="w-8 h-8 text-yellow-200" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Asset Value</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-2xl font-bold text-foreground">
                      {formatCurrency(pendingAssets.reduce((sum, a) => sum + a.acquisitionCost, 0))}
                    </div>
                    <AlertCircle className="w-8 h-8 text-red-200" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Average Processing Time</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-3xl font-bold text-foreground">2 days</div>
                    <CheckCircle className="w-8 h-8 text-green-200" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Table */}
            <Card>
              <CardHeader>
                <CardTitle>Pending Asset Approvals</CardTitle>
                <CardDescription>Click on any row to review and approve the asset registration</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left px-4 py-3 font-semibold text-foreground">Asset ID</th>
                        <th className="text-left px-4 py-3 font-semibold text-foreground">Asset Name</th>
                        <th className="text-left px-4 py-3 font-semibold text-foreground">Category</th>
                        <th className="text-right px-4 py-3 font-semibold text-foreground">Acquisition Cost</th>
                        <th className="text-left px-4 py-3 font-semibold text-foreground">Custodian</th>
                        <th className="text-left px-4 py-3 font-semibold text-foreground">Created Date</th>
                        <th className="text-center px-4 py-3 font-semibold text-foreground">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pendingAssets.map((asset) => (
                        <tr
                          key={asset.id}
                          className="border-b border-border hover:bg-muted/50 transition-colors cursor-pointer"
                          onClick={() => router.push(`/assets/approver-queue/review/${asset.id}`)}
                        >
                          <td className="px-4 py-3 font-mono text-xs text-primary font-semibold">{asset.id}</td>
                          <td className="px-4 py-3">
                            <p className="font-medium text-foreground">{asset.name}</p>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">{asset.category}</td>
                          <td className="px-4 py-3 text-right font-semibold text-foreground">
                            {formatCurrency(asset.acquisitionCost)}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">{asset.custodian}</td>
                          <td className="px-4 py-3 text-muted-foreground">{asset.createdAt.split("T")[0]}</td>
                          <td className="px-4 py-3 text-center">
                            <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 flex items-center justify-center gap-1 w-fit mx-auto">
                              <Clock className="w-3 h-3" />
                              Pending Review
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {pendingAssets.length === 0 && (
                  <div className="text-center py-8">
                    <CheckCircle className="w-12 h-12 text-muted-foreground/50 mx-auto mb-2" />
                    <p className="text-muted-foreground">No pending asset approvals at this time.</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Help Section */}
            <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900">
              <CardContent className="pt-6">
                <div className="space-y-2">
                  <h3 className="font-semibold text-foreground">Approval Guidelines</h3>
                  <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                    <li>Review all asset details and supporting information before approval</li>
                    <li>Verify acquisition cost basis and date are correctly documented</li>
                    <li>Ensure location assignment matches asset category requirements</li>
                    <li>Document any concerns or required modifications in the Notes field</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
