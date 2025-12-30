"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { AlertCircle, CheckCircle, MapPin, User, DollarSign, ArrowRight, AlertTriangle } from "lucide-react"
import { CURRENCY } from "@/lib/constants"
import { useToast } from "@/hooks/use-toast"

/**
 * Asset Scan View (Accessed via QR Code)
 * Route: /a/:assetId
 */
export default function AssetScanPage() {
  const params = useParams()
  const router = useRouter()
  const assetId = params.assetId as string

  const [asset, setAsset] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [requiresAuth, setRequiresAuth] = useState(false)
  const [verifyModalOpen, setVerifyModalOpen] = useState(false)
  const [reportIssueModalOpen, setReportIssueModalOpen] = useState(false)
  const [issueDescription, setIssueDescription] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    fetchAssetDetails()
  }, [assetId])

  const fetchAssetDetails = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/a/${assetId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("fams_token") || ""}`,
        },
      })

      const data = await response.json()

      if (data.success) {
        if (data.data.requiresAuth) {
          setRequiresAuth(true)
          // Redirect to login with return URL
          router.push(`/login?redirect=/a/${assetId}`)
        } else {
          setAsset(data.data)
        }
      }
    } catch (error) {
      console.error("[Asset Scan] Error:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyTag = async () => {
    setIsSubmitting(true)
    try {
      const response = await fetch(`/api/assets/${assetId}/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("fams_token") || ""}`,
        },
        body: JSON.stringify({
          verificationContext: "FIELD_VERIFICATION",
          gpsCoordinates: await getGPSCoordinates(),
        }),
      })

      if (!response.ok) throw new Error("Verification failed")

      toast({
        title: "Tag Verified",
        description: "Asset tag has been successfully verified and logged.",
      })

      setVerifyModalOpen(false)
      fetchAssetDetails() // Refresh asset data
    } catch (error) {
      console.error("[Asset Scan] Verify error:", error)
      toast({
        title: "Verification Failed",
        description: "Unable to verify tag. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleReportIssue = async () => {
    if (!issueDescription.trim()) {
      toast({
        title: "Description Required",
        description: "Please describe the issue with this asset.",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)
    try {
      const response = await fetch(`/api/assets/${assetId}/report-issue`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("fams_token") || ""}`,
        },
        body: JSON.stringify({
          issueType: "QR_LABEL_ISSUE",
          description: issueDescription,
          gpsCoordinates: await getGPSCoordinates(),
        }),
      })

      if (!response.ok) throw new Error("Failed to report issue")

      toast({
        title: "Issue Reported",
        description: "Your report has been submitted and will be reviewed.",
      })

      setReportIssueModalOpen(false)
      setIssueDescription("")
    } catch (error) {
      console.error("[Asset Scan] Report issue error:", error)
      toast({
        title: "Report Failed",
        description: "Unable to submit issue report. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const getGPSCoordinates = (): Promise<{ latitude: number; longitude: number } | null> => {
    return new Promise((resolve) => {
      if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            })
          },
          () => resolve(null),
        )
      } else {
        resolve(null)
      }
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading asset details...</p>
        </div>
      </div>
    )
  }

  if (requiresAuth) {
    return null // Will redirect to login
  }

  if (!asset) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="w-5 h-5" />
              Asset Not Found
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">The asset ID "{assetId}" could not be found in the system.</p>
            <Button onClick={() => router.push("/")} className="w-full">
              Return to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {asset.disposalBanner && (
          <Card className="border-destructive bg-destructive/10">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-destructive mt-0.5" />
                <div>
                  <p className="font-semibold text-destructive">{asset.disposalBanner.message}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    This asset has been removed from active inventory. All actions are disabled.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Asset Header */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <CardTitle className="text-2xl">{asset.assetName}</CardTitle>
                <p className="text-sm text-muted-foreground">Asset ID: {asset.assetId}</p>
              </div>
              <Badge
                className={asset.status === "Active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}
              >
                {asset.status}
              </Badge>
            </div>
          </CardHeader>
        </Card>

        {/* Primary Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Current Location
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div>
                <span className="text-muted-foreground">State:</span> {asset.currentLocation.state}
              </div>
              <div>
                <span className="text-muted-foreground">LGA:</span> {asset.currentLocation.lga}
              </div>
              <div>
                <span className="text-muted-foreground">Facility:</span> {asset.currentLocation.facility}
              </div>
              <div>
                <span className="text-muted-foreground">Room:</span> {asset.currentLocation.room}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <User className="w-4 h-4" />
                Custodian
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div>
                <span className="text-muted-foreground">Name:</span> {asset.custodian.name}
              </div>
              <div>
                <span className="text-muted-foreground">Department:</span> {asset.custodian.department}
              </div>
              <div>
                <span className="text-muted-foreground">Email:</span> {asset.custodian.email}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              Valuation & Financial Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Acquisition Cost:</span>
                <div className="font-semibold">
                  {CURRENCY}
                  {asset.acquisitionCost.toLocaleString()}
                </div>
                <Badge variant="outline" className="mt-1 text-xs">
                  {asset.acquisitionCostBasis.replace(/_/g, " ")}
                </Badge>
              </div>
              <div>
                <span className="text-muted-foreground">Acquisition Date:</span>
                <div className="font-semibold">{new Date(asset.acquisitionDate).toLocaleDateString()}</div>
                <Badge variant="outline" className="mt-1 text-xs">
                  {asset.acquisitionDateBasis.replace(/_/g, " ")}
                </Badge>
              </div>
              <div>
                <span className="text-muted-foreground">Net Book Value:</span>
                <div className="font-semibold text-primary">
                  {CURRENCY}
                  {asset.netBookValue.toLocaleString()}
                </div>
              </div>
              <div>
                <span className="text-muted-foreground">Accumulated Depreciation:</span>
                <div className="font-semibold">
                  {CURRENCY}
                  {asset.accumulatedDepreciation.toLocaleString()}
                </div>
              </div>
              <div>
                <span className="text-muted-foreground">Condition:</span>
                <div className="font-semibold">{asset.condition}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {asset.allowedActions && asset.allowedActions.length > 0 && !asset.disposalBanner && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Available Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {asset.allowedActions.includes("VERIFY_TAG") && (
                  <Button onClick={() => setVerifyModalOpen(true)} variant="default" className="gap-2">
                    <CheckCircle className="w-4 h-4" />
                    Verify Tag
                  </Button>
                )}
                {asset.allowedActions.includes("REPORT_ISSUE") && (
                  <Button onClick={() => setReportIssueModalOpen(true)} variant="outline" className="gap-2">
                    <AlertCircle className="w-4 h-4" />
                    Report Issue
                  </Button>
                )}
                {asset.allowedActions.includes("INITIATE_TRANSFER") && (
                  <Button
                    onClick={() => router.push(`/transfer?assetId=${assetId}`)}
                    variant="outline"
                    className="gap-2"
                  >
                    <ArrowRight className="w-4 h-4" />
                    Initiate Transfer
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <Dialog open={verifyModalOpen} onOpenChange={setVerifyModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Verify Asset Tag</DialogTitle>
            <DialogDescription>
              Confirm that the physical asset tag is present and matches this asset record.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-blue-900 dark:text-blue-100">Verification Checklist</p>
                  <ul className="mt-2 space-y-1 text-blue-800 dark:text-blue-200">
                    <li>✓ Asset ID matches the QR code</li>
                    <li>✓ Asset is physically present at this location</li>
                    <li>✓ QR label is legible and undamaged</li>
                    <li>✓ Asset matches the description</li>
                  </ul>
                </div>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              This action will log your verification with timestamp and GPS coordinates (if available).
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setVerifyModalOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button onClick={handleVerifyTag} disabled={isSubmitting}>
              {isSubmitting ? "Verifying..." : "Confirm Verification"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={reportIssueModalOpen} onOpenChange={setReportIssueModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report Asset Issue</DialogTitle>
            <DialogDescription>Report problems with the asset tag, location, or condition.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="issue-description">Issue Description *</Label>
              <Textarea
                id="issue-description"
                value={issueDescription}
                onChange={(e) => setIssueDescription(e.target.value)}
                placeholder="Describe the issue... (e.g., QR label damaged, asset not found at location, condition different than recorded)"
                rows={4}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Common issues: Damaged/missing label, wrong location, asset condition mismatch, unreadable QR code
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReportIssueModalOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button onClick={handleReportIssue} disabled={isSubmitting}>
              {isSubmitting ? "Submitting..." : "Submit Report"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
