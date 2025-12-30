"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Sidebar from "@/components/sidebar"
import DashboardHeader from "@/components/dashboard-header"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Clock, CheckCircle, ArrowRightLeft } from "lucide-react"

export default function TransferApproverQueuePage() {
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Sample pending transfer requests data
  const pendingTransfers = [
    {
      id: "TR-001",
      assetId: "AST-001",
      assetName: "Server Room Climate Control",
      currentNBV: 1250000,
      transferType: "Location Transfer",
      fromLocation: "Room 102, Lagos Office",
      toLocation: "Room 305, Abuja Office",
      requestDate: "2024-01-18",
      initiatorName: "Mr. Olawale Johnson",
      initiatorDept: "IT Department",
      reason: "Relocation to new headquarters",
    },
    {
      id: "TR-003",
      assetId: "AST-010",
      assetName: "Toyota Hilux Van",
      currentNBV: 2800000,
      transferType: "Inter-MDA Transfer",
      fromMDA: "Transport Department",
      toMDA: "Logistics Division",
      requestDate: "2024-01-15",
      initiatorName: "Mr. Chukwu Obi",
      initiatorDept: "Transport",
      reason: "Strategic resource reallocation",
    },
    {
      id: "TR-004",
      assetId: "AST-012",
      assetName: "Office Furniture Set",
      currentNBV: 450000,
      transferType: "Location Transfer",
      fromLocation: "Main Office, Room 201",
      toLocation: "Training Center, Room 105",
      requestDate: "2024-01-20",
      initiatorName: "Ms. Ife Adeyemi",
      initiatorDept: "Admin Department",
      reason: "Training facility expansion",
    },
  ]

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  // Get transfer type color
  const getTransferTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      "Location Transfer": "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
      "Custodian Reassignment": "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
      "Inter-MDA Transfer": "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200",
    }
    return colors[type] || ""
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
                <h1 className="text-3xl font-bold text-foreground">Pending Transfer Approvals</h1>
              </div>
              <p className="text-muted-foreground">Review and approve asset transfer requests from your department</p>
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
                      {pendingTransfers.length}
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
                      {formatCurrency(pendingTransfers.reduce((sum, t) => sum + t.currentNBV, 0))}
                    </div>
                    <ArrowRightLeft className="w-8 h-8 text-blue-200" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Average Processing Time</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-3xl font-bold text-foreground">3 days</div>
                    <CheckCircle className="w-8 h-8 text-green-200" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Table */}
            <Card>
              <CardHeader>
                <CardTitle>Pending Transfer Approvals</CardTitle>
                <CardDescription>Click on any row to review and take action on the transfer request</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left px-4 py-3 font-semibold text-foreground">Request ID</th>
                        <th className="text-left px-4 py-3 font-semibold text-foreground">Asset Name</th>
                        <th className="text-right px-4 py-3 font-semibold text-foreground">Current NBV</th>
                        <th className="text-left px-4 py-3 font-semibold text-foreground">Type</th>
                        <th className="text-left px-4 py-3 font-semibold text-foreground">Request Date</th>
                        <th className="text-left px-4 py-3 font-semibold text-foreground">Initiator</th>
                        <th className="text-center px-4 py-3 font-semibold text-foreground">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pendingTransfers.map((transfer) => (
                        <tr
                          key={transfer.id}
                          className="border-b border-border hover:bg-muted/50 transition-colors cursor-pointer"
                          onClick={() => router.push(`/transfer/approver-queue/review/${transfer.id}`)}
                        >
                          <td className="px-4 py-3 font-mono text-xs text-primary font-semibold">{transfer.id}</td>
                          <td className="px-4 py-3">
                            <div>
                              <p className="font-medium text-foreground">{transfer.assetName}</p>
                              <p className="text-xs text-muted-foreground">{transfer.assetId}</p>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right font-semibold text-foreground">
                            {formatCurrency(transfer.currentNBV)}
                          </td>
                          <td className="px-4 py-3">
                            <Badge className={getTransferTypeColor(transfer.transferType)}>
                              {transfer.transferType}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">{transfer.requestDate}</td>
                          <td className="px-4 py-3">
                            <div>
                              <p className="font-medium text-foreground text-sm">{transfer.initiatorName}</p>
                              <p className="text-xs text-muted-foreground">{transfer.initiatorDept}</p>
                            </div>
                          </td>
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

                {pendingTransfers.length === 0 && (
                  <div className="text-center py-8">
                    <CheckCircle className="w-12 h-12 text-muted-foreground/50 mx-auto mb-2" />
                    <p className="text-muted-foreground">No pending transfer requests at this time.</p>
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
                    <li>Verify all asset details match the Asset Register before approval</li>
                    <li>For Inter-MDA transfers, ensure the receiving MDA has accepted</li>
                    <li>Validate that the new location/custodian is active and available</li>
                    <li>Document any concerns in the review notes before approving</li>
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
