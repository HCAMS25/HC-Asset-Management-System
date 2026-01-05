"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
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
import { ChevronLeft, CheckCircle, XCircle, Download, AlertCircle } from "lucide-react"
import { handleDisposalApproval, handleDisposalRejection } from "@/lib/disposal-actions"

export default function DisposalReviewPage({ params }: { params: { id: string } }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [reviewStatus, setReviewStatus] = useState<"pending" | "approved" | "rejected" | null>(null)
  const [notes, setNotes] = useState("")
  const [rejectionRemarks, setRejectionRemarks] = useState("")
  const [showApprovalConfirm, setShowApprovalConfirm] = useState(false)
  const [showRejectionRemarks, setShowRejectionRemarks] = useState(false)

  // Sample disposal request data (in real app, fetch based on params.id)
  const disposal = {
    id: "DSP-001",
    assetId: "FHC-EQP-2019-0001",
    assetName: "Server Room Climate Control",
    assetCategory: "HVAC Equipment",
    assetPhoto: "/hvac-equipment-server-room.jpg",
    assetLocation: "Main Office - Server Room",
    currentNBV: 1250000,
    originalCost: 2500000,
    acquisitionCostBasis: "ORIGINAL_COST",
    accumulatedDepreciation: 1250000,
    depreciationRate: "10% p.a.",
    acquisitionDate: "2019-06-15",
    acquisitionDateBasis: "ORIGINAL_ACQUISITION_DATE",
    depreciationStartDate: "2019-06-15",
    disposalType: "Sale",
    requestDate: "2024-01-15",
    proposedDate: "2024-02-15",
    initiatorName: "Mr. Olawale Johnson",
    initiatorDept: "IT Department",
    reason: "Equipment obsolete, replaced with newer system",
    proposedProceeds: 250000,
    attachments: [
      { name: "Auction_Sheet.pdf", size: "2.4 MB", type: "pdf" },
      { name: "Technical_Inspection.pdf", size: "1.8 MB", type: "pdf" },
      { name: "Market_Assessment.xlsx", size: "890 KB", type: "xlsx" },
    ],
  }

  const getDisposalTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      Sale: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
      Donation: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
      "Scrap/Write-Off": "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
      "Loss/Theft": "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
    }
    return colors[type] || ""
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const handleApproveClick = () => {
    setShowApprovalConfirm(true)
  }

  const handleConfirmApproval = async () => {
    try {
      const result = await handleDisposalApproval(
        disposal.id,
        disposal.assetName,
        disposal.currentNBV,
        "Senior Approver Name", // In real app, get from auth context
        "approver@mda.gov.ng", // In real app, get from auth context
        notes,
      )

      console.log("[v0] Approval processed:", result)
      setReviewStatus("approved")
      setShowApprovalConfirm(false)
    } catch (error) {
      console.error("[v0] Error processing approval:", error)
    }
  }

  const handleRejectClick = () => {
    setShowRejectionRemarks(true)
  }

  const handleConfirmRejection = async () => {
    try {
      const result = await handleDisposalRejection(
        disposal.id,
        disposal.assetName,
        "Senior Approver Name", // In real app, get from auth context
        "approver@mda.gov.ng", // In real app, get from auth context
        rejectionRemarks,
        notes,
      )

      console.log("[v0] Rejection processed:", result)
      setReviewStatus("rejected")
      setShowRejectionRemarks(false)
    } catch (error) {
      console.error("[v0] Error processing rejection:", error)
    }
  }

  const formatBasisLabel = (basis: string) => {
    return basis
      .split("_")
      .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
      .join(" ")
  }

  const getBasisBadgeColor = (basis: string, type: "cost" | "date") => {
    if (type === "cost") {
      if (basis === "ORIGINAL_COST") return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      if (basis === "FAIR_VALUE_AT_RECOGNITION") return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      return "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200"
    }
    if (basis === "ORIGINAL_ACQUISITION_DATE")
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
    return "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200"
  }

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
                  <h2 className="text-2xl font-bold text-foreground">Disposal Approved</h2>
                  <p className="text-muted-foreground">
                    The disposal request for {disposal.assetName} has been successfully approved. The asset will be
                    derecognized from the system.
                  </p>
                </>
              ) : (
                <>
                  <XCircle className="w-16 h-16 text-red-600 dark:text-red-400 mx-auto" />
                  <h2 className="text-2xl font-bold text-foreground">Disposal Rejected</h2>
                  <p className="text-muted-foreground">
                    The disposal request for {disposal.assetName} has been rejected. The officer will be notified of
                    your remarks.
                  </p>
                </>
              )}
              <Link href="/disposal/approver-queue">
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
            <div className="flex items-center gap-3 mb-6">
              <Link href="/disposal/approver-queue">
                <Button variant="ghost" size="sm" className="gap-2">
                  <ChevronLeft className="w-4 h-4" />
                  Back to Queue
                </Button>
              </Link>
            </div>

            {/* Split Screen Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* LEFT PANEL - Asset Context */}
              <div className="lg:col-span-1 space-y-6">
                {/* Asset Photo */}
                <Card className="overflow-hidden">
                  <div className="relative w-full h-48 bg-muted">
                    <Image
                      src={disposal.assetPhoto || "/placeholder.svg"}
                      alt={disposal.assetName}
                      fill
                      className="object-cover"
                    />
                  </div>
                </Card>

                {/* Asset Metadata */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Asset Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Asset ID</p>
                      <p className="font-mono text-sm font-medium">{disposal.assetId}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Category</p>
                      <p className="text-sm text-foreground">{disposal.assetCategory}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Location</p>
                      <p className="text-sm text-foreground">{disposal.assetLocation}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Acquisition Date</p>
                      <p className="text-sm text-foreground">{disposal.acquisitionDate}</p>
                      <Badge className={`${getBasisBadgeColor(disposal.acquisitionDateBasis, "date")} text-xs mt-1`}>
                        {formatBasisLabel(disposal.acquisitionDateBasis)}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Depreciation Start Date</p>
                      <p className="text-sm text-foreground">{disposal.depreciationStartDate}</p>
                      <p className="text-xs text-muted-foreground mt-1">Equals acquisition date per IPSAS 17</p>
                    </div>
                  </CardContent>
                </Card>

                {/* Financial Snapshot */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Financial Snapshot</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="border-b border-border pb-3">
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Acquisition Cost</p>
                      <p className="text-lg font-bold text-foreground">{formatCurrency(disposal.originalCost)}</p>
                      <Badge className={`${getBasisBadgeColor(disposal.acquisitionCostBasis, "cost")} text-xs mt-1`}>
                        {formatBasisLabel(disposal.acquisitionCostBasis)}
                      </Badge>
                    </div>
                    <div className="border-b border-border pb-3">
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Accumulated Depreciation</p>
                      <p className="text-lg font-bold text-red-600 dark:text-red-400">
                        {formatCurrency(disposal.accumulatedDepreciation)}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">{disposal.depreciationRate}</p>
                    </div>
                    <div className="pt-2">
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Current Net Book Value</p>
                      <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {formatCurrency(disposal.currentNBV)}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* RIGHT PANEL - Request Details */}
              <div className="lg:col-span-2 space-y-6">
                {/* Request Header */}
                <Card>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <CardTitle className="text-2xl">{disposal.assetName}</CardTitle>
                        <CardDescription className="mt-2">Request ID: {disposal.id}</CardDescription>
                      </div>
                      <Badge className={getDisposalTypeColor(disposal.disposalType)}>{disposal.disposalType}</Badge>
                    </div>
                  </CardHeader>
                </Card>

                {/* Request Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Request Information</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-6">
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Initiated By</p>
                      <p className="text-foreground">{disposal.initiatorName}</p>
                      <p className="text-xs text-muted-foreground">{disposal.initiatorDept}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Request Date</p>
                      <p className="text-foreground">{disposal.requestDate}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Proposed Disposal Date</p>
                      <p className="text-foreground">{disposal.proposedDate}</p>
                    </div>
                    {disposal.disposalType === "Sale" && (
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground mb-1">Proposed Proceeds</p>
                        <p className="text-lg font-bold text-green-600 dark:text-green-400">
                          {formatCurrency(disposal.proposedProceeds)}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Disposal Reason */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Disposal Reason & Justification</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-foreground bg-muted p-4 rounded-lg leading-relaxed">{disposal.reason}</p>
                  </CardContent>
                </Card>

                {/* Supporting Documents */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Supporting Documents</CardTitle>
                    <CardDescription>{disposal.attachments.length} file(s) attached</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {disposal.attachments.map((attachment, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center text-xs font-semibold text-muted-foreground">
                              {attachment.type.toUpperCase()}
                            </div>
                            <div>
                              <p className="font-medium text-foreground">{attachment.name}</p>
                              <p className="text-xs text-muted-foreground">{attachment.size}</p>
                            </div>
                          </div>
                          <Button variant="ghost" size="sm" className="gap-2">
                            <Download className="w-4 h-4" />
                            <span className="hidden sm:inline">Download</span>
                          </Button>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Review Notes */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Approver Notes</CardTitle>
                    <CardDescription>Add comments or observations for the record</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Enter any comments, observations, or conditions for this disposal decision..."
                      className="w-full min-h-[100px] p-3 border border-border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                    />
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Action Buttons - Sticky Footer */}
            <div className="sticky bottom-0 bg-background border-t border-border p-6 -mx-6 -mb-6 flex justify-end gap-3">
              <Link href="/disposal/approver-queue">
                <Button variant="outline">Cancel</Button>
              </Link>
              <Button variant="destructive" onClick={handleRejectClick} className="gap-2">
                <XCircle className="w-4 h-4" />
                Reject Request
              </Button>
              <Button onClick={handleApproveClick} className="gap-2 bg-green-600 hover:bg-green-700 text-white">
                <CheckCircle className="w-4 h-4" />
                Approve Request
              </Button>
            </div>
          </div>
        </div>
      </main>

      <Dialog open={showApprovalConfirm} onOpenChange={setShowApprovalConfirm}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <DialogTitle>Confirm Disposal Approval</DialogTitle>
            </div>
          </DialogHeader>
          <DialogDescription className="space-y-3 mt-4">
            <p>
              You are about to approve the disposal of{" "}
              <span className="font-semibold text-foreground">{disposal.assetName}</span>.
            </p>
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3 flex gap-2">
              <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-amber-800 dark:text-amber-200">
                This action will <span className="font-semibold">derecognize the asset</span> from the system. This
                cannot be undone.
              </p>
            </div>
          </DialogDescription>
          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => setShowApprovalConfirm(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirmApproval} className="bg-green-600 hover:bg-green-700 text-white gap-2">
              <CheckCircle className="w-4 h-4" />
              Yes, Approve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showRejectionRemarks} onOpenChange={setShowRejectionRemarks}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center">
                <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <DialogTitle>Reject Disposal Request</DialogTitle>
            </div>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <p className="text-sm text-muted-foreground mb-2">
                Provide your rejection remarks. The Asset Officer will be notified.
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
            <Button variant="outline" onClick={() => setShowRejectionRemarks(false)}>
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
