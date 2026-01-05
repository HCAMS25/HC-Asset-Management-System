"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Camera, MapPin, CheckCircle, XCircle, AlertTriangle, Upload } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface MobileScanInterfaceProps {
  exerciseId: string
  onScanComplete: (result: any) => void
}

export default function MobileScanInterface({ exerciseId, onScanComplete }: MobileScanInterfaceProps) {
  const [scannedAsset, setScannedAsset] = useState<any>(null)
  const [isScanning, setIsScanning] = useState(false)
  const [verificationStatus, setVerificationStatus] = useState<string | null>(null)
  const [fieldNotes, setFieldNotes] = useState("")
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [gpsCoordinates, setGpsCoordinates] = useState<string>("")
  const { toast } = useToast()

  useEffect(() => {
    // Get GPS coordinates
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setGpsCoordinates(`${position.coords.latitude},${position.coords.longitude}`)
        },
        (error) => {
          console.error("[v0] GPS error:", error)
        },
      )
    }
  }, [])

  const handleQRScan = async (assetId: string) => {
    setIsScanning(true)
    try {
      // Fetch asset details
      const response = await fetch(`/api/verification/${exerciseId}/scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assetId,
          gpsCoordinates,
          deviceInfo: navigator.userAgent,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setScannedAsset(data.asset)
        toast({
          title: "Asset Scanned",
          description: `${data.asset.name} (${data.asset.id})`,
        })
      } else {
        toast({
          title: "Scan Failed",
          description: data.error || "Asset not found in this verification exercise.",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Scan Error",
        description: "Failed to scan asset. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsScanning(false)
    }
  }

  const handleSubmitVerification = async () => {
    if (!verificationStatus) {
      toast({
        title: "Status Required",
        description: "Please select a verification status.",
        variant: "destructive",
      })
      return
    }

    try {
      const formData = new FormData()
      formData.append("exerciseId", exerciseId)
      formData.append("assetId", scannedAsset.id)
      formData.append("status", verificationStatus)
      formData.append("notes", fieldNotes)
      formData.append("gpsCoordinates", gpsCoordinates)
      if (photoFile) {
        formData.append("photo", photoFile)
      }

      const response = await fetch("/api/verification/submit", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Verification Submitted",
          description: `Asset ${scannedAsset.id} status recorded.`,
        })
        onScanComplete(data)
        // Reset form
        setScannedAsset(null)
        setVerificationStatus(null)
        setFieldNotes("")
        setPhotoFile(null)
      }
    } catch (error) {
      toast({
        title: "Submission Failed",
        description: "Failed to submit verification. Please try again.",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="space-y-4">
      {!scannedAsset ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-center">Scan QR Code</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col items-center gap-4">
              <div className="w-48 h-48 bg-muted rounded-lg flex items-center justify-center">
                <Camera className="w-16 h-16 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground text-center">
                Use your device camera to scan the asset QR code
              </p>
              <Button onClick={() => handleQRScan("AST-001")} disabled={isScanning} className="w-full">
                {isScanning ? "Scanning..." : "Simulate Scan (Demo)"}
              </Button>
            </div>

            {gpsCoordinates && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground justify-center">
                <MapPin className="w-3 h-3" />
                GPS: {gpsCoordinates}
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Scanned Asset Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Scanned Asset</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="font-mono text-sm text-primary">{scannedAsset.id}</p>
                <p className="font-semibold text-foreground">{scannedAsset.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Expected Location</p>
                <p className="text-sm text-foreground">{scannedAsset.expectedLocation}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Custodian</p>
                <p className="text-sm text-foreground">{scannedAsset.custodian}</p>
              </div>
            </CardContent>
          </Card>

          {/* Verification Status Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Verification Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <button
                onClick={() => setVerificationStatus("VERIFIED")}
                className={`w-full p-4 border-2 rounded-lg flex items-center gap-3 transition-colors ${
                  verificationStatus === "VERIFIED"
                    ? "border-green-500 bg-green-50 dark:bg-green-950"
                    : "border-border hover:bg-muted"
                }`}
              >
                <CheckCircle className="w-5 h-5 text-green-600" />
                <div className="text-left">
                  <p className="font-semibold text-foreground">Verified</p>
                  <p className="text-xs text-muted-foreground">Asset found at expected location</p>
                </div>
              </button>

              <button
                onClick={() => setVerificationStatus("MISPLACED")}
                className={`w-full p-4 border-2 rounded-lg flex items-center gap-3 transition-colors ${
                  verificationStatus === "MISPLACED"
                    ? "border-amber-500 bg-amber-50 dark:bg-amber-950"
                    : "border-border hover:bg-muted"
                }`}
              >
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                <div className="text-left">
                  <p className="font-semibold text-foreground">Misplaced</p>
                  <p className="text-xs text-muted-foreground">Asset found at different location</p>
                </div>
              </button>

              <button
                onClick={() => setVerificationStatus("MISSING")}
                className={`w-full p-4 border-2 rounded-lg flex items-center gap-3 transition-colors ${
                  verificationStatus === "MISSING"
                    ? "border-red-500 bg-red-50 dark:bg-red-950"
                    : "border-border hover:bg-muted"
                }`}
              >
                <XCircle className="w-5 h-5 text-red-600" />
                <div className="text-left">
                  <p className="font-semibold text-foreground">Missing</p>
                  <p className="text-xs text-muted-foreground">Asset not found</p>
                </div>
              </button>
            </CardContent>
          </Card>

          {/* Field Notes */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Field Notes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                placeholder="Enter any observations, condition notes, or custodian remarks..."
                rows={4}
                value={fieldNotes}
                onChange={(e) => setFieldNotes(e.target.value)}
              />

              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                  />
                  <Button variant="outline" size="sm" className="gap-2 bg-transparent" type="button">
                    <Upload className="w-4 h-4" />
                    {photoFile ? "Change Photo" : "Attach Photo"}
                  </Button>
                  {photoFile && <span className="text-sm text-muted-foreground">{photoFile.name}</span>}
                </label>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setScannedAsset(null)
                setVerificationStatus(null)
                setFieldNotes("")
                setPhotoFile(null)
              }}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button onClick={handleSubmitVerification} disabled={!verificationStatus} className="flex-1">
              Submit Verification
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
