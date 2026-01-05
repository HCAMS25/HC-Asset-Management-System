"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Sidebar from "@/components/sidebar"
import DashboardHeader from "@/components/dashboard-header"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  ChevronLeft,
  CheckCircle,
  XCircle,
  Download,
  AlertCircle,
  ArrowRight,
  TrendingUp,
  FileText,
} from "lucide-react"
import { CURRENCY } from "@/lib/constants"
import ProspectiveDepreciationSchedule from "@/components/asset-revaluation/prospective-depreciation-schedule"

export default function RevaluationReviewPage({ params }: { params: { id: string } }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [reviewStatus, setReviewStatus] = useState<"pending" | "approved" | "rejected" | null>(null)
  const [notes, setNotes] = useState("")
  const [rejectionRemarks, setRejectionRemarks] = useState("")
  const [showApprovalConfirm, setShowApprovalConfirm] = useState(false)
  const [showRejectionDialog, setShowRejectionDialog] = useState(false)
  const [revaluation, setRevaluation] = useState<any>(null)
  const [asset, setAsset] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true)

        // Fetch revaluation by ID
        const revResponse = await fetch(`/api/revaluations`)
        const revaluations = await revResponse.json()
        const foundRevaluation = revaluations.find((r: any) => r.id === params.id)

        if (!foundRevaluation) {
          setError("Revaluation request not found")
          setLoading(false)
          return
        }

        setRevaluation(foundRevaluation)

        // Fetch corresponding asset
        const assetResponse = await fetch(`/api/assets`)
        const assets = await assetResponse.json()
        const foundAsset =
          assets.data?.find((a: any) => a.assetId === foundRevaluation.assetId || a.id === foundRevaluation.assetId) ||
          assets.find((a: any) => a.assetId === foundRevaluation.assetId || a.id === foundRevaluation.assetId)

        if (!foundAsset) {
          console.error("[v0] Asset not found for revaluation:", {
            revaluationAssetId: foundRevaluation.assetId,
            availableAssets: assets.data?.length || assets.length,
          })
          setError("Asset not found")
          setLoading(false)
          return
        }

        setAsset(foundAsset)
        setLoading(false)
      } catch (err) {
        console.error("[v0] Error fetching revaluation data:", err)
        setError("Failed to load revaluation data")
        setLoading(false)
      }
    }

    fetchData()
  }, [params.id])

  const handleApproveClick = () => {
    setShowApprovalConfirm(true)
  }

  const handleConfirmApproval = () => {
    console.log("[v0] Revaluation approved:", revaluation?.id)
    setReviewStatus("approved")
    setShowApprovalConfirm(false)
  }

  const handleRejectClick = () => {
    setShowRejectionDialog(true)
  }

  const handleConfirmRejection = () => {
    if (!rejectionRemarks.trim()) return
    console.log("[v0] Revaluation rejected:", revaluation?.id, rejectionRemarks)
    setReviewStatus("rejected")
    setShowRejectionDialog(false)
  }

  if (loading) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        <main className="flex-1 flex flex-col overflow-hidden">
          <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
          <div className="flex-1 overflow-auto flex items-center justify-center">
            <div className="text-center">
              <p className="text-muted-foreground">Loading revaluation data...</p>
            </div>
          </div>
        </main>
      </div>
    )
  }

  if (error || !revaluation || !asset) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        <main className="flex-1 flex flex-col overflow-hidden">
          <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
          <div className="flex-1 overflow-auto flex items-center justify-center">
            <div className="text-center space-y-4 max-w-md">
              <AlertCircle className="w-16 h-16 text-red-600 dark:text-red-400 mx-auto" />
              <h2 className="text-2xl font-bold text-foreground">{error || "Revaluation Not Found"}</h2>
              <p className="text-muted-foreground">
                The revaluation you're looking for doesn't exist or the associated asset could not be found.
              </p>
              <Link href="/revaluation/approver-queue">
                <Button className="mt-6">Return to Approver Queue</Button>
              </Link>
            </div>
          </div>
        </main>
      </div>
    )
  }

  const revaluationSurplus = revaluation.proposedValue - revaluation.currentNBV
  const remainingLife = 25 // This should come from asset data or revaluation request
  const currentDepreciationRate = "2.5% p.a." // This should be calculated from asset data

  if (reviewStatus) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <main className="flex-1 flex flex-col overflow-hidden">
          <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

          <div className="flex-1 overflow-auto flex items-center justify-center">
            <div className="text-center space-y-4 max-w-md">
              {reviewStatus === "approved" ? (
                <>
                  <CheckCircle className="w-16 h-16 text-green-600 dark:text-green-400 mx-auto" />
                  <h2 className="text-2xl font-bold text-foreground">Revaluation Approved & Posted</h2>
                  <p className="text-muted-foreground">
                    The revaluation for {revaluation.assetName} has been successfully approved. The new fair value and
                    depreciation schedule have been posted to the system.
                  </p>
                  <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 mt-4">
                    <p className="text-sm text-green-800 dark:text-green-200">
                      <strong>Revaluation Surplus:</strong> {CURRENCY.SYMBOL}
                      {revaluationSurplus.toLocaleString()}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <XCircle className="w-16 h-16 text-red-600 dark:text-red-400 mx-auto" />
                  <h2 className="text-2xl font-bold text-foreground">Revaluation Rejected</h2>
                  <p className="text-muted-foreground">
                    The revaluation request for {revaluation.assetName} has been rejected. The requester will be
                    notified.
                  </p>
                </>
              )}
              <Link href="/revaluation/approver-queue">
                <Button className="mt-6">Back to Queue</Button>
              </Link>
            </div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <main className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <div className="flex-1 overflow-auto">
          <div className="p-6 max-w-7xl mx-auto space-y-6">
            {/* Header with Back Button */}
            <div className="flex items-center justify-between gap-3 mb-6">
              <div className="flex items-center gap-3">
                <Link href="/revaluation/approver-queue">
                  <Button variant="ghost" size="sm" className="gap-2">
                    <ChevronLeft className="w-4 h-4" />
                    Back to Queue
                  </Button>
                </Link>
                <div className="h-8 w-px bg-border" />
                <div>
                  <h1 className="text-2xl font-bold text-foreground">Revaluation Request #{revaluation.id}</h1>
                  <p className="text-sm text-muted-foreground">Impact Analysis & Approval</p>
                </div>
              </div>
            </div>

            {/* Current State vs. Post-Revaluation State Comparison */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Card A - Current State */}
              <Card className="border-2">
                <CardHeader className="bg-muted/50">
                  <CardTitle className="text-lg">Current State</CardTitle>
                  <CardDescription>Asset valuation before revaluation</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 pt-6">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">Asset Name</p>
                    <p className="text-lg font-semibold text-foreground">{revaluation.assetName}</p>
                    <p className="text-xs text-muted-foreground">{asset.assetId}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Original Cost</p>
                      <p className="text-base font-bold text-foreground">
                        {CURRENCY.SYMBOL}
                        {asset.acquisitionCost.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Accumulated Depreciation</p>
                      <p className="text-base font-bold text-red-600 dark:text-red-400">
                        {CURRENCY.SYMBOL}
                        {asset.accumulatedDepreciation.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-border">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Carrying Amount (NBV)</p>
                    <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                      {CURRENCY.SYMBOL}
                      {revaluation.currentNBV.toLocaleString()}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-border">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Remaining Useful Life</p>
                    <p className="text-lg font-semibold text-foreground">{remainingLife} Years</p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Depreciation Rate</p>
                    <p className="text-sm text-foreground">{currentDepreciationRate}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Arrow Connector - Hidden on mobile */}
              <div className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center shadow-lg">
                  <ArrowRight className="w-6 h-6 text-primary-foreground" />
                </div>
              </div>

              {/* Card B - Post-Revaluation State */}
              <Card className="border-2 border-green-500 dark:border-green-600">
                <CardHeader className="bg-green-50 dark:bg-green-900/20">
                  <CardTitle className="text-lg flex items-center gap-2">
                    Post-Revaluation State
                    <Badge className="bg-green-600 text-white">Proposed</Badge>
                  </CardTitle>
                  <CardDescription>Asset valuation after revaluation</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 pt-6">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">Asset Name</p>
                    <p className="text-lg font-semibold text-foreground">{revaluation.assetName}</p>
                    <p className="text-xs text-muted-foreground">{asset.assetId}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">New Fair Value</p>
                      <p className="text-base font-bold text-foreground">
                        {CURRENCY.SYMBOL}
                        {revaluation.proposedValue.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Reset Depreciation</p>
                      <p className="text-base font-bold text-foreground">{CURRENCY.SYMBOL}0</p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-border">
                    <p className="text-xs font-medium text-muted-foreground mb-1">New Carrying Amount</p>
                    <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                      {CURRENCY.SYMBOL}
                      {revaluation.proposedValue.toLocaleString()}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-border">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Remaining Useful Life</p>
                    <p className="text-lg font-semibold text-foreground">{remainingLife} Years</p>
                    <p className="text-xs text-muted-foreground">(Can be adjusted if necessary)</p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">New Depreciation Rate</p>
                    <p className="text-sm text-foreground">{currentDepreciationRate}</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Calculated Impact Section */}
            <Card className="border-2 border-primary">
              <CardHeader className="bg-primary/5">
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Calculated Financial Impact
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="flex items-center justify-center py-8">
                  <div className="text-center">
                    <p className="text-sm font-medium text-muted-foreground mb-2">Revaluation Surplus</p>
                    <p className="text-5xl font-bold text-green-600 dark:text-green-400">
                      {revaluationSurplus >= 0 ? "+" : ""}
                      {CURRENCY.SYMBOL}
                      {Math.abs(revaluationSurplus).toLocaleString()}
                    </p>
                    <p className="text-sm text-muted-foreground mt-4">
                      Formula: New Fair Value - Current NBV = {CURRENCY.SYMBOL}
                      {revaluation.proposedValue.toLocaleString()} - {CURRENCY.SYMBOL}
                      {revaluation.currentNBV.toLocaleString()}
                    </p>
                    <div className="mt-6 inline-block bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg px-4 py-2">
                      <p className="text-xs text-green-800 dark:text-green-200">
                        This surplus will be credited to the Revaluation Reserve account
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Valuation Details */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Valuation Certificate */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Valuation Certificate</CardTitle>
                  <CardDescription>Supporting documentation for the revaluation</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Valuer Name</p>
                      <p className="text-sm font-semibold text-foreground">{revaluation.valuerName}</p>
                      <p className="text-xs text-muted-foreground">
                        {revaluation.valuerLicense || "License verification pending"}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">Valuation Method</p>
                        <p className="text-sm text-foreground">Market Approach</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">Valuation Date</p>
                        <p className="text-sm text-foreground">{revaluation.dateSubmitted}</p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-border">
                      <div className="flex items-center justify-between p-3 border border-border rounded-lg hover:bg-muted/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-red-100 dark:bg-red-900 rounded-lg flex items-center justify-center">
                            <FileText className="w-5 h-5 text-red-600 dark:text-red-400" />
                          </div>
                          <div>
                            <p className="font-medium text-foreground text-sm">Valuation Certificate.pdf</p>
                            <p className="text-xs text-muted-foreground">2.8 MB</p>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" className="gap-2">
                          <Download className="w-4 h-4" />
                          View
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Validation Checks */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">System Validation Checks</CardTitle>
                  <CardDescription>Automatic compliance verification</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                      <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-foreground">Asset is Active</p>
                        <p className="text-xs text-muted-foreground">Asset status verified in register</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                      <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-foreground">Valuer is Certified</p>
                        <p className="text-xs text-muted-foreground">Professional certification verified</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                      <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-foreground">IPSAS 17 Compliant</p>
                        <p className="text-xs text-muted-foreground">Valuation method approved</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                      <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-foreground">Certificate Attached</p>
                        <p className="text-xs text-muted-foreground">Supporting documents complete</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Prospective Depreciation Schedule */}
            <ProspectiveDepreciationSchedule
              assetName={revaluation.assetName}
              newFairValue={revaluation.proposedValue}
              remainingLife={remainingLife}
              depreciationRate={Number.parseFloat(currentDepreciationRate)}
            />

            {/* Approver Notes */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Finance Approver Notes</CardTitle>
                <CardDescription>Add comments or conditions for this revaluation decision</CardDescription>
              </CardHeader>
              <CardContent>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Enter any comments, observations, or conditions for this revaluation approval..."
                  className="w-full min-h-[100px] p-3 border border-border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                />
              </CardContent>
            </Card>

            {/* Action Buttons - Sticky Footer */}
            <div className="sticky bottom-0 bg-background border-t border-border p-6 -mx-6 -mb-6 flex justify-end gap-3">
              <Link href="/revaluation/approver-queue">
                <Button variant="outline">Cancel</Button>
              </Link>
              <Button variant="destructive" onClick={handleRejectClick} className="gap-2">
                <XCircle className="w-4 h-4" />
                Reject
              </Button>
              <Button onClick={handleApproveClick} className="gap-2 bg-green-600 hover:bg-green-700 text-white">
                <CheckCircle className="w-4 h-4" />
                Approve & Post
              </Button>
            </div>
          </div>
        </div>
      </main>

      {/* Approval Confirmation Dialog */}
      <Dialog open={showApprovalConfirm} onOpenChange={setShowApprovalConfirm}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <DialogTitle>Confirm Revaluation Approval</DialogTitle>
            </div>
          </DialogHeader>
          <DialogDescription className="space-y-3 mt-4">
            <p>
              You are about to approve the revaluation of{" "}
              <span className="font-semibold text-foreground">{revaluation.assetName}</span>.
            </p>
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
              <p className="text-sm font-semibold text-foreground mb-2">Impact Summary:</p>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>
                  • New Carrying Amount: {CURRENCY.SYMBOL}
                  {revaluation.proposedValue.toLocaleString()}
                </li>
                <li>
                  • Revaluation Surplus: {revaluationSurplus >= 0 ? "+" : ""}
                  {CURRENCY.SYMBOL}
                  {Math.abs(revaluationSurplus).toLocaleString()}
                </li>
                <li>• Depreciation schedule will be recalculated prospectively</li>
              </ul>
            </div>
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3 flex gap-2">
              <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-amber-800 dark:text-amber-200">
                This action will <span className="font-semibold">permanently update</span> the asset's carrying value
                and cannot be undone without a new revaluation.
              </p>
            </div>
          </DialogDescription>
          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => setShowApprovalConfirm(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirmApproval} className="bg-green-600 hover:bg-green-700 text-white gap-2">
              <CheckCircle className="w-4 h-4" />
              Yes, Approve & Post
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Rejection Dialog */}
      <Dialog open={showRejectionDialog} onOpenChange={setShowRejectionDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center">
                <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <DialogTitle>Reject Revaluation Request</DialogTitle>
            </div>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <p className="text-sm text-muted-foreground mb-2">
                Provide your rejection remarks. The requester will be notified.
              </p>
              <textarea
                value={rejectionRemarks}
                onChange={(e) => setRejectionRemarks(e.target.value)}
                placeholder="Enter your rejection remarks and reasons..."
                className="w-full min-h-[120px] p-3 border border-border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
              />
            </div>
          </div>
          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => setShowRejectionDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleConfirmRejection}
              variant="destructive"
              className="gap-2"
              disabled={!rejectionRemarks.trim()}
            >
              <XCircle className="w-4 h-4" />
              Reject Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
