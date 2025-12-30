"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Sidebar from "@/components/sidebar"
import DashboardHeader from "@/components/dashboard-header"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Clock, CheckCircle, AlertCircle } from "lucide-react"

export default function ApproverQueuePage() {
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [selectedDisposal, setSelectedDisposal] = useState<string | null>(null)

  // Sample pending disposal requests data
  const pendingDisposals = [
    {
      id: "DSP-001",
      assetId: "AST-001",
      assetName: "Server Room Climate Control",
      currentNBV: 1250000,
      disposalType: "Sale",
      requestDate: "2024-01-15",
      initiatorName: "Mr. Olawale Johnson",
      initiatorDept: "IT Department",
      reason: "Equipment obsolete, replaced with newer system",
      proposedProceeds: 250000,
    },
    {
      id: "DSP-004",
      assetId: "AST-012",
      assetName: "Office Furniture Set",
      currentNBV: 450000,
      disposalType: "Donation",
      requestDate: "2024-01-20",
      initiatorName: "Ms. Ife Adeyemi",
      initiatorDept: "Admin Department",
      reason: "Office renovation project - furniture no longer needed",
      proposedProceeds: 0,
    },
    {
      id: "DSP-006",
      assetId: "AST-020",
      assetName: "Canon Copier Machine",
      currentNBV: 750000,
      disposalType: "Scrap/Write-Off",
      requestDate: "2024-01-22",
      initiatorName: "Mr. Segun Okafor",
      initiatorDept: "Admin Department",
      reason: "Machine breakdown, repair cost exceeds residual value",
      proposedProceeds: 0,
    },
    {
      id: "DSP-007",
      assetId: "AST-025",
      assetName: "Toyota Hiace Bus",
      currentNBV: 2500000,
      disposalType: "Loss/Theft",
      requestDate: "2024-01-21",
      initiatorName: "Mr. Chukwu Obi",
      initiatorDept: "Transport Department",
      reason: "Vehicle reported missing from compound on 2024-01-20",
      proposedProceeds: 0,
    },
    {
      id: "DSP-008",
      assetId: "AST-028",
      assetName: "Lenovo ThinkPad Laptop",
      currentNBV: 320000,
      disposalType: "Donation",
      requestDate: "2024-01-19",
      initiatorName: "Ms. Ayesha Patel",
      initiatorDept: "HR Department",
      reason: "Replaced with newer model - good condition for donation",
      proposedProceeds: 0,
    },
  ]

  // Get disposal type color
  const getDisposalTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      Sale: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
      Donation: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
      "Scrap/Write-Off": "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
      "Loss/Theft": "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
      "Damage beyond repair": "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
    }
    return colors[type] || ""
  }

  // Format currency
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
                <h1 className="text-3xl font-bold text-foreground">Pending Disposal Approvals</h1>
              </div>
              <p className="text-muted-foreground">
                Review and approve asset disposal requests submitted by Asset Officers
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
                      {pendingDisposals.length}
                    </div>
                    <Clock className="w-8 h-8 text-yellow-200" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total NBV at Risk</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-2xl font-bold text-foreground">
                      {formatCurrency(pendingDisposals.reduce((sum, d) => sum + d.currentNBV, 0))}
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
                    <div className="text-3xl font-bold text-foreground">5 days</div>
                    <CheckCircle className="w-8 h-8 text-green-200" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Table */}
            <Card>
              <CardHeader>
                <CardTitle>Pending Disposal Approvals</CardTitle>
                <CardDescription>Click on any row to review and take action on the disposal request</CardDescription>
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
                      {pendingDisposals.map((disposal) => (
                        <tr
                          key={disposal.id}
                          className="border-b border-border hover:bg-muted/50 transition-colors cursor-pointer"
                          onClick={() => router.push(`/disposal/approver-queue/review/${disposal.id}`)}
                        >
                          <td className="px-4 py-3 font-mono text-xs text-primary font-semibold">{disposal.id}</td>
                          <td className="px-4 py-3">
                            <div>
                              <p className="font-medium text-foreground">{disposal.assetName}</p>
                              <p className="text-xs text-muted-foreground">{disposal.assetId}</p>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right font-semibold text-foreground">
                            {formatCurrency(disposal.currentNBV)}
                          </td>
                          <td className="px-4 py-3">
                            <Badge className={getDisposalTypeColor(disposal.disposalType)}>
                              {disposal.disposalType}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">{disposal.requestDate}</td>
                          <td className="px-4 py-3">
                            <div>
                              <p className="font-medium text-foreground text-sm">{disposal.initiatorName}</p>
                              <p className="text-xs text-muted-foreground">{disposal.initiatorDept}</p>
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

                {pendingDisposals.length === 0 && (
                  <div className="text-center py-8">
                    <CheckCircle className="w-12 h-12 text-muted-foreground/50 mx-auto mb-2" />
                    <p className="text-muted-foreground">No pending disposal requests at this time.</p>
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
                    <li>Review all supporting documents before approving disposal requests</li>
                    <li>Verify NBV and asset details against the Asset Register</li>
                    <li>For Sale disposals, ensure proper valuation and market assessment</li>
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
