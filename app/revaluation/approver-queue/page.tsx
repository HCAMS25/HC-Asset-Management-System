"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Sidebar from "@/components/sidebar"
import DashboardHeader from "@/components/dashboard-header"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Clock, TrendingUp, TrendingDown, ArrowUp, ArrowDown } from "lucide-react"
import { CURRENCY } from "@/lib/constants"

export default function RevaluationApproverQueuePage() {
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [pendingRevaluations, setPendingRevaluations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/revaluations")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          const pending = data.data
            .filter((item: any) => item.status === "Pending")
            .map((item: any) => ({
              id: item.id,
              assetId: item.assetId,
              assetName: item.assetName,
              assetCategory: item.notes?.match(/$$([^)]+)$$$/)?.[1] || "Unknown",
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
              valuerName: item.valuerName,
              submittedDate: item.dateSubmitted,
              remainingLife: 10,
              revaluationDifference: item.proposedValue - item.currentNBV,
            }))
          setPendingRevaluations(pending)
        }
        setLoading(false)
      })
      .catch((error) => {
        console.error("[v0] Failed to fetch revaluations:", error)
        setLoading(false)
      })
  }, [])

  const totalPending = pendingRevaluations.length
  const totalCurrentNBV = pendingRevaluations.reduce((sum, r) => sum + r.currentNBV, 0)
  const totalProposedValue = pendingRevaluations.reduce((sum, r) => sum + r.proposedValue, 0)
  const netImpact = totalProposedValue - totalCurrentNBV

  const getValueIndicator = (difference: number) => {
    if (difference > 0) {
      return <ArrowUp className="w-4 h-4 text-green-600 dark:text-green-400" />
    }
    if (difference < 0) {
      return <ArrowDown className="w-4 h-4 text-red-600 dark:text-red-400" />
    }
    return null
  }

  const getProposedValueColor = (difference: number) => {
    if (difference > 0) return "text-green-600 dark:text-green-400"
    if (difference < 0) return "text-red-600 dark:text-red-400"
    return "text-foreground"
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <main className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <div className="flex-1 overflow-auto">
          <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-5 h-5 text-yellow-600" />
                <h1 className="text-3xl font-bold text-foreground">Revaluation Approval Queue</h1>
              </div>
              <p className="text-muted-foreground">
                Review asset revaluation requests and approve financial impact updates
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Pending Valuations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">{totalPending}</div>
                    <Clock className="w-8 h-8 text-yellow-200" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Current Total NBV</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xl font-bold text-foreground">
                    {CURRENCY.SYMBOL}
                    {(totalCurrentNBV / 1000000).toFixed(1)}M
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Proposed Total Value</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xl font-bold text-foreground">
                    {CURRENCY.SYMBOL}
                    {(totalProposedValue / 1000000).toFixed(1)}M
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Net Impact</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div
                      className={`text-xl font-bold ${netImpact >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}
                    >
                      {netImpact >= 0 ? "+" : ""}
                      {CURRENCY.SYMBOL}
                      {(Math.abs(netImpact) / 1000000).toFixed(1)}M
                    </div>
                    {netImpact >= 0 ? (
                      <TrendingUp className="w-8 h-8 text-green-200" />
                    ) : (
                      <TrendingDown className="w-8 h-8 text-red-200" />
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Pending Revaluation Approvals</CardTitle>
                <CardDescription>
                  {loading ? "Loading..." : "Click on any row to review financial impact and approve the revaluation"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">Loading pending revaluations...</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left px-4 py-3 font-semibold text-foreground">Asset Name</th>
                          <th className="text-right px-4 py-3 font-semibold text-foreground">Current Book Value</th>
                          <th className="text-right px-4 py-3 font-semibold text-foreground">Proposed Value</th>
                          <th className="text-left px-4 py-3 font-semibold text-foreground">Valuer Name</th>
                          <th className="text-left px-4 py-3 font-semibold text-foreground">Date Submitted</th>
                          <th className="text-center px-4 py-3 font-semibold text-foreground">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pendingRevaluations.map((revaluation) => (
                          <tr
                            key={revaluation.id}
                            className="border-b border-border hover:bg-muted/50 transition-colors cursor-pointer"
                            onClick={() => router.push(`/revaluation/approver-queue/review/${revaluation.id}`)}
                          >
                            <td className="px-4 py-3">
                              <div>
                                <p className="font-medium text-foreground">{revaluation.assetName}</p>
                                <p className="text-xs text-muted-foreground">{revaluation.assetId}</p>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-right font-semibold text-foreground">
                              {CURRENCY.SYMBOL}
                              {revaluation.currentNBV.toLocaleString()}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="flex items-center justify-end gap-2">
                                {getValueIndicator(revaluation.revaluationDifference)}
                                <span
                                  className={`font-semibold ${getProposedValueColor(revaluation.revaluationDifference)}`}
                                >
                                  {CURRENCY.SYMBOL}
                                  {revaluation.proposedValue.toLocaleString()}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-muted-foreground">{revaluation.valuerName}</td>
                            <td className="px-4 py-3 text-muted-foreground">{revaluation.submittedDate}</td>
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
                )}
              </CardContent>
            </Card>

            <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900">
              <CardContent className="pt-6">
                <div className="space-y-2">
                  <h3 className="font-semibold text-foreground">Approval Guidelines</h3>
                  <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                    <li>Review valuation certificates and methodology before approving</li>
                    <li>Verify that the valuer is certified and qualified</li>
                    <li>Assess the financial impact on depreciation schedules</li>
                    <li>Ensure compliance with IPSAS 17 revaluation standards</li>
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
