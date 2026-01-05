"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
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
import { ChevronLeft, CheckCircle, XCircle, AlertCircle } from "lucide-react"
import { findMockAssetById, approveAssetInMockData } from "@/lib/mock-data"

export default function AssetReviewPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [reviewStatus, setReviewStatus] = useState<"pending" | "approved" | "rejected" | null>(null)
  const [notes, setNotes] = useState("")
  const [rejectionRemarks, setRejectionRemarks] = useState("")
  const [showApprovalConfirm, setShowApprovalConfirm] = useState(false)
  const [showRejectionRemarks, setShowRejectionRemarks] = useState(false)

  const asset = findMockAssetById(params.id)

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
      const response = await fetch(`/api/assets/${params.id}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          divisionCode: asset?.divisionCode,
          assetClassCode: asset?.assetClassCode,
          approverNotes: notes,
        }),
      })

      const result = await response.json()
      if (result.success) {
        approveAssetInMockData(params.id, result.data)
        setReviewStatus("approved")
        setShowApprovalConfirm(false)
      }
    } catch (error) {
      console.error("Error processing approval:", error)
    }
  }

  const handleRejectClick = () => {
    setShowRejectionRemarks(true)
  }

  const handleConfirmRejection = async () => {
    setReviewStatus("rejected")
    setShowRejectionRemarks(false)
  }

  if (!asset) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        <main className="flex-1 flex flex-col overflow-hidden">
          <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center space-y-4">
              <AlertCircle className="w-12 h-12 text-red-600 dark:text-red-400 mx-auto" />
              <h2 className="text-2xl font-bold text-foreground">Asset Not Found</h2>
              <Link href="/assets/approver-queue">
                <Button>Back to Queue</Button>
              </Link>
            </div>
          </div>
        </main>
      </div>
    )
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
                  <h2 className="text-2xl font-bold text-foreground">Asset Approved</h2>
                  <p className="text-muted-foreground">
                    Asset ID {asset.name} has been successfully approved and registered to the system.
                  </p>
                </>
              ) : (
                <>
                  <XCircle className="w-16 h-16 text-red-600 dark:text-red-400 mx-auto" />
                  <h2 className="text-2xl font-bold text-foreground">Asset Rejected</h2>
                  <p className="text-muted-foreground">
                    The asset registration has been rejected. The Asset Officer will be notified of your remarks.
                  </p>
                </>
              )}
              <Link href="/assets/approver-queue">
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
              <Link href="/assets/approver-queue">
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
                {/* Asset Metadata */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Asset Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Temp Asset ID</p>
                      <p className="font-mono text-sm font-medium">{asset.id}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Category</p>
                      <p className="text-sm text-foreground">{asset.category}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Custodian</p>
                      <p className="text-sm text-foreground">{asset.custodian}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Location</p>
                      <p className="text-sm text-foreground">{asset.location}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Acquisition Date</p>
                      <p className="text-sm text-foreground">{asset.acquisitionDate}</p>
                    </div>
                  </CardContent>
                </Card>

                {/* Financial Snapshot */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Financial Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="border-b border-border pb-3">
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Acquisition Cost</p>
                      <p className="text-lg font-bold text-foreground">{formatCurrency(asset.acquisitionCost)}</p>
                      <Badge className="text-xs mt-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                        {asset.acquisitionCostBasis.split("_").join(" ")}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Cost Basis</p>
                      <p className="text-sm text-foreground">{asset.acquisitionCostBasis}</p>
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
                        <CardTitle className="text-2xl">{asset.name}</CardTitle>
                        <CardDescription className="mt-2">Draft Asset Registration Review</CardDescription>
                      </div>
                      <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                        {asset.status}
                      </Badge>
                    </div>
                  </CardHeader>
                </Card>

                {/* Asset Details */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Asset Registration Details</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-6">
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Division Code</p>
                      <p className="text-foreground">{asset.divisionCode}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Asset Class Code</p>
                      <p className="text-foreground">{asset.assetClassCode}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Recognition Year</p>
                      <p className="text-foreground">{asset.recognitionYear}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-1">Condition</p>
                      <p className="text-foreground">{asset.condition}</p>
                    </div>
                  </CardContent>
                </Card>

                {/* Approver Notes */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Approver Notes</CardTitle>
                    <CardDescription>Add comments or observations for the approval record</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Enter your approval comments or conditions..."
                      className="w-full min-h-[100px] p-3 border border-border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                    />
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Action Buttons - Sticky Footer */}
            <div className="sticky bottom-0 bg-background border-t border-border p-6 -mx-6 -mb-6 flex justify-end gap-3">
              <Link href="/assets/approver-queue">
                <Button variant="outline">Cancel</Button>
              </Link>
              <Button variant="destructive" onClick={handleRejectClick} className="gap-2">
                <XCircle className="w-4 h-4" />
                Reject
              </Button>
              <Button onClick={handleApproveClick} className="gap-2 bg-green-600 hover:bg-green-700 text-white">
                <CheckCircle className="w-4 h-4" />
                Approve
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
              <DialogTitle>Confirm Asset Approval</DialogTitle>
            </div>
          </DialogHeader>
          <DialogDescription className="space-y-3 mt-4">
            <p>
              You are about to approve the registration of{" "}
              <span className="font-semibold text-foreground">{asset.name}</span>.
            </p>
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3 flex gap-2">
              <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-amber-800 dark:text-amber-200">
                This action will generate an Asset ID and QR code. The asset will be registered to the system.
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
              <DialogTitle>Reject Asset Registration</DialogTitle>
            </div>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <p className="text-sm text-muted-foreground mb-2">Provide your rejection remarks.</p>
              <textarea
                value={rejectionRemarks}
                onChange={(e) => setRejectionRemarks(e.target.value)}
                placeholder="Enter your rejection remarks..."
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
              Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
