"use client"

import { useState } from "react"
import Link from "next/link"
import Sidebar from "@/components/sidebar"
import DashboardHeader from "@/components/dashboard-header"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Eye, CheckCircle, Clock, AlertCircle, Filter, ArrowRightLeft } from "lucide-react"
import TransferInitiationModal from "@/components/asset-transfer/transfer-initiation-modal"

export default function TransferPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [filterStatus, setFilterStatus] = useState("all")
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false)

  // Sample transfer requests data
  const transferRequests = [
    {
      id: "TR-001",
      assetId: "AST-001",
      assetName: "Server Room Climate Control",
      transferType: "Location Transfer",
      fromLocation: "Room 102, Lagos Office",
      toLocation: "Room 305, Abuja Office",
      requestDate: "2024-01-18",
      effectiveDate: "2024-02-01",
      status: "Pending Approval",
      reason: "Relocation to new headquarters",
      officer: "Mr. Olawale Johnson",
    },
    {
      id: "TR-002",
      assetId: "AST-005",
      assetName: "Office Furniture Set",
      transferType: "Custodian Reassignment",
      fromCustodian: "Ms. Ife Adeyemi",
      toCustodian: "Mr. Segun Okafor",
      requestDate: "2024-01-16",
      effectiveDate: "2024-01-25",
      status: "Approved",
      reason: "Staff promotion and transfer",
      officer: "Ms. Ayesha Patel",
    },
    {
      id: "TR-003",
      assetId: "AST-010",
      assetName: "Toyota Hilux Van",
      transferType: "Inter-MDA Transfer",
      fromMDA: "Transport Department",
      toMDA: "Logistics Division",
      requestDate: "2024-01-15",
      effectiveDate: "2024-02-05",
      status: "Pending Approval",
      reason: "Strategic resource reallocation",
      officer: "Mr. Chukwu Obi",
    },
  ]

  // Filter requests based on status
  const filteredRequests =
    filterStatus === "all" ? transferRequests : transferRequests.filter((r) => r.status === filterStatus)

  // Calculate stats
  const pendingCount = transferRequests.filter((r) => r.status === "Pending Approval").length
  const approvedCount = transferRequests.filter((r) => r.status === "Approved").length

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

  // Transfer type badge
  const getTransferTypeBadge = (type: string) => {
    const typeColors: Record<string, string> = {
      "Location Transfer": "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
      "Custodian Reassignment": "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
      "Inter-MDA Transfer": "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200",
    }
    return <Badge className={typeColors[type] || ""}>{type}</Badge>
  }

  const handleTransferSubmit = (transferData: any) => {
    console.log("Transfer submitted:", transferData)
    // TODO: Add API call to submit transfer request
    setIsTransferModalOpen(false)
    alert("Transfer request submitted successfully!")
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
                <h1 className="text-3xl font-bold text-foreground">Asset Transfer Management</h1>
                <p className="text-muted-foreground mt-1">Manage asset location and custodian transfers</p>
              </div>
              <Button className="gap-2" onClick={() => setIsTransferModalOpen(true)}>
                <ArrowRightLeft className="w-4 h-4" />
                New Transfer
              </Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Transfers</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-3xl font-bold text-foreground">{transferRequests.length}</div>
                    <ArrowRightLeft className="w-8 h-8 text-muted-foreground/50" />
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

            {/* Approver Queue Link */}
            <Card className="bg-indigo-50 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-900">
              <CardContent className="pt-6 flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-foreground">Approver Dashboard</p>
                  <p className="text-sm text-muted-foreground">
                    Review pending transfer approvals as a Department Head
                  </p>
                </div>
                <Link href="/transfer/approver-queue">
                  <Button variant="outline" className="gap-2 bg-transparent">
                    <Eye className="w-4 h-4" />
                    View Queue
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Transfer Requests Table */}
            <Card>
              <CardHeader>
                <CardTitle>Transfer Requests</CardTitle>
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
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRequests.map((request) => (
                        <tr
                          key={request.id}
                          className="border-b border-border hover:bg-muted/50 transition-colors cursor-pointer"
                          onClick={() => (window.location.href = `/transfer/approver-queue/review/${request.id}`)}
                        >
                          <td className="px-4 py-3 font-mono text-xs text-primary">{request.id}</td>
                          <td className="px-4 py-3">
                            <div>
                              <p className="font-medium text-foreground">{request.assetName}</p>
                              <p className="text-xs text-muted-foreground">{request.assetId}</p>
                            </div>
                          </td>
                          <td className="px-4 py-3">{getTransferTypeBadge(request.transferType)}</td>
                          <td className="px-4 py-3 text-muted-foreground">{request.officer}</td>
                          <td className="px-4 py-3 text-muted-foreground">{request.requestDate}</td>
                          <td className="px-4 py-3">{getStatusBadge(request.status)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {filteredRequests.length === 0 && (
                  <div className="text-center py-8">
                    <AlertCircle className="w-12 h-12 text-muted-foreground/50 mx-auto mb-2" />
                    <p className="text-muted-foreground">No transfer requests found for the selected filter.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <TransferInitiationModal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        onSubmit={handleTransferSubmit}
        assetId="AST-NEW"
        assetName="Select an asset from Asset Register"
        currentLocation="Nigeria > Lagos > Lagos Island > FG Complex > Room 102"
        currentCustodian="Mr. Olawale Johnson (ID: EMP-004)"
      />
    </div>
  )
}
