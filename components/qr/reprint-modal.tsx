"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AlertTriangle, Printer } from "lucide-react"
import { toast } from "@/hooks/use-toast"

interface ReprintModalProps {
  isOpen: boolean
  onClose: () => void
  assetId: string
  assetName: string
  currentPrintCount: number
}

export function ReprintModal({ isOpen, onClose, assetId, assetName, currentPrintCount }: ReprintModalProps) {
  const [reason, setReason] = useState<string>("")
  const [customReason, setCustomReason] = useState<string>("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const reprintReasons = [
    { value: "DAMAGED", label: "Damaged Label" },
    { value: "MISSING", label: "Missing/Lost Label" },
    { value: "FADED", label: "Faded/Unreadable" },
    { value: "RELOCATION", label: "Asset Relocated" },
    { value: "QUALITY", label: "Poor Print Quality" },
    { value: "OTHER", label: "Other (Specify)" },
  ]

  const handleReprint = async () => {
    if (!reason) {
      toast({
        title: "Reason Required",
        description: "Please select a reason for reprinting",
        variant: "destructive",
      })
      return
    }

    if (reason === "OTHER" && !customReason.trim()) {
      toast({
        title: "Details Required",
        description: "Please provide details for the reprint reason",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch(`/api/assets/${assetId}/qr-code/reprint`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reason: reason === "OTHER" ? customReason : reason,
          reasonCode: reason,
        }),
      })

      if (!response.ok) throw new Error("Failed to reprint QR code")

      const data = await response.json()

      toast({
        title: "QR Code Reprinted",
        description: `Label for ${assetName} has been queued for printing. Total prints: ${data.printCount}`,
      })

      // Trigger print
      window.open(`/api/assets/${assetId}/qr-code/print`, "_blank")

      onClose()
    } catch (error) {
      console.error("Reprint error:", error)
      toast({
        title: "Reprint Failed",
        description: "Unable to reprint QR code. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Printer className="w-5 h-5" />
            Reprint QR Code
          </DialogTitle>
          <DialogDescription>
            Reprinting QR code for <strong>{assetName}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5" />
              <div className="text-sm text-amber-900 dark:text-amber-100">
                <p className="font-medium">Reprint Tracking</p>
                <p className="text-xs mt-1">
                  This will be reprint #{currentPrintCount + 1}. All reprints are logged for audit purposes.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Reason for Reprint *</Label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger id="reason">
                <SelectValue placeholder="Select a reason" />
              </SelectTrigger>
              <SelectContent>
                {reprintReasons.map((r) => (
                  <SelectItem key={r.value} value={r.value}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {reason === "OTHER" && (
            <div className="space-y-2">
              <Label htmlFor="custom-reason">Please specify reason *</Label>
              <Textarea
                id="custom-reason"
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                placeholder="Describe why this label needs to be reprinted..."
                rows={3}
              />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button onClick={handleReprint} disabled={isSubmitting}>
            {isSubmitting ? "Reprinting..." : "Reprint QR Code"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
