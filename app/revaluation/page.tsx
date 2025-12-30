"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Sidebar from "@/components/sidebar"
import DashboardHeader from "@/components/dashboard-header"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Eye, CheckCircle, Clock, Download, Filter, TrendingUp } from "lucide-react"
import ValuationDataEntryModal from "@/components/asset-revaluation/valuation-data-entry-modal"
import { CURRENCY } from "@/lib/constants"

export default function RevaluationPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [valuationModalOpen, setValuationModalOpen] = useState(false)
  const [filterStatus, setFilterStatus] = useState("all")
  const [valuationRequests, setValuationRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/revaluations")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          const transformed = data.data.map((item: any) => ({
            id: item.id,
            assetId: item.assetId,
            assetName: item.assetName,
            currentNBV: item.currentNBV,
            proposedValue: item.proposedValue,
            valuationMethod: item.notes?.includes("Market")
              ? "Market Approach"
              : item.notes?.includes("Cost")
                ? "Cost Approach"
                : item.notes?.includes("Income")
                  ? "Income Approach"
                  : "Market Approach",
            valuationDate: item.revaluationDate || item.dateSubmitted,
            valuer: item.valuerName,
            status: item.status === "Pending" ? "Pending Approval" : item.status,
            revaluationGain: item.proposedValue - item.currentNBV,
          }))
          setValuationRequests(transformed)
        }
        setLoading(false)
      })
      .catch((error) => {
        console.error("[v0] Failed to fetch revaluations:", error)
        setLoading(false)
      })
  }, [])

  const filteredRequests =
    filterStatus === "all" ? valuationRequests : valuationRequests.filter((r) => r.status === filterStatus)

  const pendingCount = valuationRequests.filter((r) => r.status === "Pending Approval" || r.status === "Pending").length
  const approvedCount = valuationRequests.filter((r) => r.status === "Approved").length
  const totalRevaluationGain = valuationRequests
    .filter((r) => r.status === "Approved" || r.status === "Completed")
    .reduce((sum, r) => sum + r.revaluationGain, 0)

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

  const getGainLossBadge = (amount: number) => {
    if (amount > 0) {
      return (
        <span className="text-green-600 dark:text-green-400 font-semibold">
          +{CURRENCY.SYMBOL}
          {amount.toLocaleString()}
        </span>
      )
    }
    if (amount < 0) {
      return (
        <span className="text-red-600 dark:text-red-400 font-semibold">
          -{CURRENCY.SYMBOL}
          {Math.abs(amount).toLocaleString()}
        </span>
      )
    }
    return (
      <span className="text-foreground font-semibold">
        {CURRENCY.SYMBOL}
        {amount.toLocaleString()}
      </span>
    )
  }

  const handleValuationSubmit = (valuationData: any) => {
    console.log("[v0] New valuation request submitted:", valuationData)
    setValuationModalOpen(false)
    alert("Valuation request submitted successfully!")
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <main className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <div className="flex-1 overflow-auto">
          <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Asset Revaluation Management</h1>
                <p className="text-muted-foreground mt-1">Record and approve asset revaluations</p>
              </div>
              <Button onClick={() => setValuationModalOpen(true)} className="gap-2">
                <Plus className="w-4 h-4" />
                Record Revaluation
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Valuations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-3xl font-bold text-foreground">{valuationRequests.length}</div>
                    <TrendingUp className="w-8 h-8 text-muted-foreground/50" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Pending Review</CardTitle>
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

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Gain (Approved)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {CURRENCY.SYMBOL}
                      {totalRevaluationGain.toLocaleString()}
                    </div>
                    <TrendingUp className="w-8 h-8 text-green-200" />
                  </div>
                </CardContent>
              </Card>
            </div>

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

            <Card>
              <CardHeader>
                <CardTitle>Valuation Requests</CardTitle>
                <CardDescription>
                  {loading ? "Loading..." : `${filteredRequests.length} request(s) matching current filter`}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">Loading revaluation data...</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left px-4 py-3 font-semibold text-foreground">Request ID</th>
                          <th className="text-left px-4 py-3 font-semibold text-foreground">Asset</th>
                          <th className="text-left px-4 py-3 font-semibold text-foreground">Current NBV</th>
                          <th className="text-left px-4 py-3 font-semibold text-foreground">Proposed Value</th>
                          <th className="text-left px-4 py-3 font-semibold text-foreground">Gain/Loss</th>
                          <th className="text-left px-4 py-3 font-semibold text-foreground">Valuer</th>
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
                            <td className="px-4 py-3 text-muted-foreground">
                              {CURRENCY.SYMBOL}
                              {request.currentNBV.toLocaleString()}
                            </td>
                            <td className="px-4 py-3 text-muted-foreground">
                              {CURRENCY.SYMBOL}
                              {request.proposedValue.toLocaleString()}
                            </td>
                            <td className="px-4 py-3">{getGainLossBadge(request.revaluationGain)}</td>
                            <td className="px-4 py-3 text-muted-foreground">{request.valuer}</td>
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
                )}
              </CardContent>
            </Card>

            <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900">
              <CardContent className="pt-6 flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-foreground">Download Revaluation Report</p>
                  <p className="text-sm text-muted-foreground">
                    Export all revaluation records for audit and compliance
                  </p>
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

      <ValuationDataEntryModal
        isOpen={valuationModalOpen}
        onClose={() => setValuationModalOpen(false)}
        onSubmit={handleValuationSubmit}
        assetId="AST-NEW"
        assetName="New Asset"
      />
    </div>
  )
}
