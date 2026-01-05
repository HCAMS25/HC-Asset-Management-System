"use client"

import { useState } from "react"
import Link from "next/link"
import Sidebar from "@/components/sidebar"
import DashboardHeader from "@/components/dashboard-header"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Eye, CheckCircle, Clock, AlertCircle, Download, Filter } from "lucide-react"
import DisposalInitiationModal from "@/components/asset-disposal/disposal-initiation-modal"

export default function DisposalPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [disposalModalOpen, setDisposalModalOpen] = useState(false)
  const [filterStatus, setFilterStatus] = useState("all")

  // Sample disposal requests data
  const disposalRequests = [
    {
      id: "DSP-001",
      assetId: "AST-001",
      assetName: "Server Room Climate Control",
      disposalType: "Sale",
      requestDate: "2024-01-15",
      proposedDate: "2024-02-15",
      status: "Pending Approval",
      reason: "Equipment obsolete, replaced with newer system",
      proposedProceeds: 250000,
      officer: "Mr. Olawale Johnson",
    },
    {
      id: "DSP-002",
      assetId: "AST-005",
      assetName: "Old Dell Desktop Computer",
      disposalType: "Scrap/Write-Off",
      requestDate: "2024-01-10",
      proposedDate: "2024-01-25",
      status: "Approved",
      reason: "Hardware failure, cannot be repaired",
      proposedProceeds: 0,
      officer: "Ms. Ayesha Patel",
    },
    {
      id: "DSP-003",
      assetId: "AST-008",
      assetName: "Toyota Hilux Van",
      disposalType: "Loss/Theft",
      requestDate: "2024-01-08",
      proposedDate: "2024-01-20",
      status: "Approved",
      reason: "Vehicle reported stolen on 2024-01-08",
      proposedProceeds: 0,
      officer: "Mr. Chukwu Obi",
    },
    {
      id: "DSP-004",
      assetId: "AST-012",
      assetName: "Office Furniture Set",
      disposalType: "Donation",
      requestDate: "2024-01-20",
      proposedDate: "2024-02-10",
      status: "Pending Approval",
      reason: "Office renovation project - furniture no longer needed",
      proposedProceeds: 0,
      officer: "Ms. Ife Adeyemi",
    },
    {
      id: "DSP-005",
      assetId: "AST-015",
      assetName: "HP LaserJet Printer",
      disposalType: "Donation",
      requestDate: "2024-01-18",
      proposedDate: "2024-02-05",
      status: "Approved",
      reason: "Replaced with multi-function device",
      proposedProceeds: 0,
      officer: "Mr. Olawale Johnson",
    },
  ]

  // Filter requests based on status
  const filteredRequests =
    filterStatus === "all" ? disposalRequests : disposalRequests.filter((r) => r.status === filterStatus)

  // Calculate stats
  const pendingCount = disposalRequests.filter((r) => r.status === "Pending Approval").length
  const approvedCount = disposalRequests.filter((r) => r.status === "Approved").length

  // Status badge styling
  const getStatusBadge = (status: string) => {
    if (status === "Pending Approval") {
      return (
        <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 flex items-center gap-1">
          <Clock className="w-3 h-3" />
          Pending Approval
        </Badge>
      )
    }
    if (status === "Approved") {
      return (
        <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 flex items-center gap-1">
          <CheckCircle className="w-3 h-3" />
          Approved
        </Badge>
      )
    }
    return <Badge>{status}</Badge>
  }

  // Disposal type badge
  const getDisposalTypeBadge = (type: string) => {
    const typeColors: Record<string, string> = {
      Sale: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
      Donation: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
      "Scrap/Write-Off": "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
      "Loss/Theft": "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
      "Damage beyond repair": "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
    }
    return <Badge className={typeColors[type] || ""}>{type}</Badge>
  }

  const handleDisposalSubmit = (disposalData: any) => {
    console.log("[v0] New disposal request submitted:", disposalData)
    setDisposalModalOpen(false)
    alert("Disposal request submitted successfully!")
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
                <h1 className="text-3xl font-bold text-foreground">Asset Disposal Management</h1>
                <p className="text-muted-foreground mt-1">Manage asset disposal requests and approvals</p>
              </div>
              <Button onClick={() => setDisposalModalOpen(true)} className="gap-2">
                <Plus className="w-4 h-4" />
                Initiate Disposal
              </Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Requests</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-3xl font-bold text-foreground">{disposalRequests.length}</div>
                    <AlertCircle className="w-8 h-8 text-muted-foreground/50" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Pending Approval</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">{pendingCount}</div>
                    <Clock className="w-8 h-8 text-yellow-200" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Approved</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-3xl font-bold text-green-600 dark:text-green-400">{approvedCount}</div>
                    <CheckCircle className="w-8 h-8 text-green-200" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-2 flex-wrap">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium text-muted-foreground">Filter by Status:</span>
              <div className="flex gap-2 flex-wrap">
                {["all", "Pending Approval", "Approved"].map((status) => (
                  <Button
                    key={status}
                    variant={filterStatus === status ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFilterStatus(status)}
                  >
                    {status === "all" ? "All" : status}
                  </Button>
                ))}
              </div>
            </div>

            {/* Disposal Requests Table */}
            <Card>
              <CardHeader>
                <CardTitle>Disposal Requests</CardTitle>
                <CardDescription>{filteredRequests.length} request(s) matching current filter</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left px-4 py-3 font-semibold text-foreground">Request ID</th>
                        <th className="text-left px-4 py-3 font-semibold text-foreground">Asset</th>
                        <th className="text-left px-4 py-3 font-semibold text-foreground">Type</th>
                        <th className="text-left px-4 py-3 font-semibold text-foreground">Officer</th>
                        <th className="text-left px-4 py-3 font-semibold text-foreground">Request Date</th>
                        <th className="text-left px-4 py-3 font-semibold text-foreground">Status</th>
                        <th className="text-center px-4 py-3 font-semibold text-foreground">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRequests.map((request) => (
                        <tr key={request.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                          <td className="px-4 py-3 font-mono text-xs text-primary">{request.id}</td>
                          <td className="px-4 py-3">
                            <div>
                              <p className="font-medium text-foreground">{request.assetName}</p>
                              <p className="text-xs text-muted-foreground">{request.assetId}</p>
                            </div>
                          </td>
                          <td className="px-4 py-3">{getDisposalTypeBadge(request.disposalType)}</td>
                          <td className="px-4 py-3 text-muted-foreground">{request.officer}</td>
                          <td className="px-4 py-3 text-muted-foreground">{request.requestDate}</td>
                          <td className="px-4 py-3">{getStatusBadge(request.status)}</td>
                          <td className="px-4 py-3 text-center">
                            <Link href={`/asset-details?id=${request.assetId}`}>
                              <Button variant="ghost" size="sm" className="gap-1">
                                <Eye className="w-4 h-4" />
                              </Button>
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {filteredRequests.length === 0 && (
                  <div className="text-center py-8">
                    <AlertCircle className="w-12 h-12 text-muted-foreground/50 mx-auto mb-2" />
                    <p className="text-muted-foreground">No disposal requests found for the selected filter.</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Download Report */}
            <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900">
              <CardContent className="pt-6 flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-foreground">Download Disposal Report</p>
                  <p className="text-sm text-muted-foreground">Export all disposal requests for external processing</p>
                </div>
                <Button variant="outline" className="gap-2 bg-transparent">
                  <Download className="w-4 h-4" />
                  Export CSV
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Disposal Initiation Modal */}
      <DisposalInitiationModal
        isOpen={disposalModalOpen}
        onClose={() => setDisposalModalOpen(false)}
        onSubmit={handleDisposalSubmit}
        assetId="AST-NEW"
        assetName="New Asset"
      />
    </div>
  )
}
