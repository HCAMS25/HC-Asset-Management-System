"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import Sidebar from "@/components/sidebar"
import DashboardHeader from "@/components/dashboard-header"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ArrowLeft, CheckCircle, AlertCircle, ArrowRight, MapPin, User, Building2, Download } from "lucide-react"

export default function TransferReviewPage() {
  const router = useRouter()
  const params = useParams()
  const transferId = params.id as string
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [rejectNotes, setRejectNotes] = useState("")
  const [showApproveConfirm, setShowApproveConfirm] = useState(false)
  const [showRejectConfirm, setShowRejectConfirm] = useState(false)
  const [reviewNotes, setReviewNotes] = useState("")

  // Sample transfer request data
  const transfer = {
    id: transferId,
    assetId: "AST-001",
    assetName: "Server Room Climate Control",
    assetCategory: "Building System",
    currentNBV: 1250000,
    acquisitionCost: 1250000,
    accumulatedDepreciation: 0,
    transferType: "Location Transfer",
    requestDate: "2024-01-18",
    effectiveDate: "2024-02-01",
    initiatorName: "Mr. Olawale Johnson",
    initiatorDept: "IT Department",
    currentLocation: "Room 102, FG Complex, Lagos Island",
    currentCustodian: "Mr. Olawale Johnson (EMP-004)",
    proposedLocation: "Room 305, Abuja Office, Federal Territory",
    proposedCustodian: "Ms. Chioma Eze (EMP-012)",
    reason: "Relocation to new headquarters for enhanced operational efficiency",
    isInterMDA: false,
    documents: [
      { name: "Transfer Request Form", type: "pdf", size: "2.4 MB" },
      { name: "Facility Location Map", type: "pdf", size: "1.8 MB" },
    ],
  }

  const handleApprove = () => {
    console.log("[v0] Transfer approved:", {
      transferId,
      reviewNotes,
      approver: "Dr. Ibrahim Hassan",
      timestamp: new Date().toISOString(),
    })
    setShowApproveConfirm(false)
    alert("Transfer request approved successfully!")
    router.push("/transfer/approver-queue")
  }

  const handleReject = () => {
    console.log("[v0] Transfer rejected:", {
      transferId,
      rejectNotes,
      rejector: "Dr. Ibrahim Hassan",
      timestamp: new Date().toISOString(),
    })
    setShowRejectConfirm(false)
    alert("Transfer request rejected successfully!")
    router.push("/transfer/approver-queue")
  }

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
            {/* Back Button */}
            <div className="flex items-center gap-2">
              <Link href="/transfer/approver-queue">
                <Button variant="ghost" size="sm" className="gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  Back to Queue
                </Button>
              </Link>
            </div>

            {/* Header */}
            <div className="bg-card border border-border rounded-lg p-6">
              <div className="space-y-3">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-3xl font-bold text-foreground">Transfer Request #{transfer.id}</h1>
                  <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                    Pending Review
                  </Badge>
                </div>
                <p className="text-muted-foreground">
                  Requested on {transfer.requestDate} • Effective from {transfer.effectiveDate}
                </p>
              </div>
            </div>

            {/* Inter-MDA Alert */}
            {transfer.isInterMDA && (
              <Card className="border-orange-200 bg-orange-50 dark:bg-orange-950/20 dark:border-orange-900">
                <CardContent className="pt-6 flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-orange-900 dark:text-orange-100">Inter-MDA Transfer Alert</p>
                    <p className="text-sm text-orange-800 dark:text-orange-200">
                      This transfer requires acceptance by the receiving MDA before finalization.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Current State vs Proposed State */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
              {/* Current State Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-blue-600" />
                    Current State
                  </CardTitle>
                  <CardDescription>Existing asset location and custodian</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Asset</p>
                    <p className="font-semibold text-foreground">{transfer.assetName}</p>
                    <p className="text-xs text-muted-foreground">{transfer.assetId}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Location</p>
                    <p className="font-semibold text-foreground flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      {transfer.currentLocation}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Custodian</p>
                    <p className="font-semibold text-foreground flex items-center gap-2">
                      <User className="w-4 h-4" />
                      {transfer.currentCustodian}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-border">
                    <p className="text-sm text-muted-foreground mb-1">Current NBV</p>
                    <p className="text-lg font-bold text-foreground">{formatCurrency(transfer.currentNBV)}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Arrow Connector */}
              <div className="hidden md:flex items-center justify-center absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-4 py-2">
                  <ArrowRight className="w-5 h-5 text-blue-600" />
                  <span className="text-sm font-semibold text-foreground">Transfer To</span>
                </div>
              </div>

              {/* Proposed State Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-green-600" />
                    Proposed State
                  </CardTitle>
                  <CardDescription>New asset location and custodian</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Asset</p>
                    <p className="font-semibold text-foreground">{transfer.assetName}</p>
                    <p className="text-xs text-muted-foreground">{transfer.assetId}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">New Location</p>
                    <p className="font-semibold text-foreground flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      {transfer.proposedLocation}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">New Custodian</p>
                    <p className="font-semibold text-foreground flex items-center gap-2">
                      <User className="w-4 h-4" />
                      {transfer.proposedCustodian}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-border">
                    <p className="text-sm text-muted-foreground mb-1">NBV (Unchanged)</p>
                    <p className="text-lg font-bold text-green-600">{formatCurrency(transfer.currentNBV)}</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Validation Checks */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Validation Checks</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-900">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-semibold text-green-900 dark:text-green-100">New Location is Active</p>
                    <p className="text-sm text-green-800 dark:text-green-200">Abuja Office, Room 305 is operational</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-900">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-semibold text-green-900 dark:text-green-100">New Custodian is Active</p>
                    <p className="text-sm text-green-800 dark:text-green-200">Ms. Chioma Eze is an active employee</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Transfer Details */}
            <Card>
              <CardHeader>
                <CardTitle>Transfer Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Transfer Type</p>
                    <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                      {transfer.transferType}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Effective Date</p>
                    <p className="font-semibold text-foreground">{transfer.effectiveDate}</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-2">Reason</p>
                  <p className="text-foreground bg-muted/50 p-3 rounded-lg">{transfer.reason}</p>
                </div>

                {transfer.documents.length > 0 && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Supporting Documents</p>
                    <div className="space-y-2">
                      {transfer.documents.map((doc, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-3 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                        >
                          <span className="text-sm font-medium text-foreground">{doc.name}</span>
                          <Button variant="ghost" size="sm" className="gap-1">
                            <Download className="w-4 h-4" />
                            Download
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Review Notes */}
            <Card>
              <CardHeader>
                <CardTitle>Review Notes</CardTitle>
                <CardDescription>Add comments or concerns before making a decision</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Enter your review comments here..."
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  className="min-h-24"
                />
              </CardContent>
            </Card>

            {/* Decision Footer */}
            <div className="flex gap-3 flex-wrap">
              <Button variant="destructive" onClick={() => setShowRejectConfirm(true)} className="gap-2">
                <AlertCircle className="w-4 h-4" />
                Reject Request
              </Button>
              <Button className="gap-2 bg-green-600 hover:bg-green-700" onClick={() => setShowApproveConfirm(true)}>
                <CheckCircle className="w-4 h-4" />
                Approve Transfer
              </Button>
            </div>
          </div>
        </div>
      </main>

      {/* Approve Confirmation Modal */}
      <Dialog open={showApproveConfirm} onOpenChange={setShowApproveConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve Transfer Request?</DialogTitle>
            <DialogDescription>
              This action will authorize the transfer of {transfer.assetName} to the new location and custodian.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-4 text-sm">
            <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-900">
              <p className="font-semibold text-blue-900 dark:text-blue-100">Transfer Details:</p>
              <p className="text-blue-800 dark:text-blue-200">• Asset: {transfer.assetName}</p>
              <p className="text-blue-800 dark:text-blue-200">• Effective: {transfer.effectiveDate}</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowApproveConfirm(false)}>
              Cancel
            </Button>
            <Button className="bg-green-600 hover:bg-green-700" onClick={handleApprove}>
              Approve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Confirmation Modal */}
      <Dialog open={showRejectConfirm} onOpenChange={setShowRejectConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Transfer Request?</DialogTitle>
            <DialogDescription>Provide rejection remarks that will be communicated to the initiator.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-4">
            <Textarea
              placeholder="Enter rejection remarks..."
              value={rejectNotes}
              onChange={(e) => setRejectNotes(e.target.value)}
              className="min-h-20"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectConfirm(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleReject}>
              Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
