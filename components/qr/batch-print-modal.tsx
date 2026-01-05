"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Printer, CheckCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface BatchPrintModalProps {
  isOpen: boolean
  onClose: () => void
  assets: Array<{
    id: string
    name: string
    category: string
    qrStatus?: string
  }>
}

export default function BatchPrintModal({ isOpen, onClose, assets }: BatchPrintModalProps) {
  const [selectedAssets, setSelectedAssets] = useState<string[]>([])
  const [isPrinting, setIsPrinting] = useState(false)
  const { toast } = useToast()

  const handleSelectAll = () => {
    if (selectedAssets.length === assets.length) {
      setSelectedAssets([])
    } else {
      setSelectedAssets(assets.map((a) => a.id))
    }
  }

  const handleToggleAsset = (assetId: string) => {
    setSelectedAssets((prev) => (prev.includes(assetId) ? prev.filter((id) => id !== assetId) : [...prev, assetId]))
  }

  const handleBatchPrint = async () => {
    if (selectedAssets.length === 0) {
      toast({
        title: "No Assets Selected",
        description: "Please select at least one asset to print.",
        variant: "destructive",
      })
      return
    }

    setIsPrinting(true)

    try {
      const response = await fetch("/api/qr/batch-print", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assetIds: selectedAssets }),
      })

      if (!response.ok) throw new Error("Failed to generate batch print")

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `QR_Labels_${new Date().toISOString().split("T")[0]}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      toast({
        title: "QR Codes Generated",
        description: `${selectedAssets.length} QR code labels ready for printing.`,
      })

      onClose()
    } catch (error) {
      toast({
        title: "Print Failed",
        description: "Failed to generate QR code labels. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsPrinting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Batch Print QR Codes</DialogTitle>
          <DialogDescription>
            Select assets to print QR code labels. Labels will be formatted at 4" × 2" (10cm × 5cm) for standard label
            printers.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-auto space-y-4">
          {/* Summary Stats */}
          <div className="flex items-center justify-between bg-muted p-3 rounded-lg">
            <div className="text-sm">
              <span className="font-medium">{selectedAssets.length}</span> of {assets.length} assets selected
            </div>
            <Button variant="outline" size="sm" onClick={handleSelectAll}>
              {selectedAssets.length === assets.length ? "Deselect All" : "Select All"}
            </Button>
          </div>

          {/* Asset List */}
          <div className="space-y-2">
            {assets.map((asset) => (
              <div
                key={asset.id}
                className="flex items-center gap-3 p-3 border border-border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <Checkbox
                  checked={selectedAssets.includes(asset.id)}
                  onCheckedChange={() => handleToggleAsset(asset.id)}
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm text-primary">{asset.id}</span>
                    <Badge variant="outline" className="text-xs">
                      {asset.category}
                    </Badge>
                    {asset.qrStatus === "PRINTED" && (
                      <Badge variant="secondary" className="text-xs gap-1">
                        <CheckCircle className="w-3 h-3" />
                        Previously Printed
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{asset.name}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <div className="text-sm text-muted-foreground">
            {selectedAssets.length > 0 && `${selectedAssets.length} labels will be generated`}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose} disabled={isPrinting}>
              Cancel
            </Button>
            <Button onClick={handleBatchPrint} disabled={isPrinting || selectedAssets.length === 0} className="gap-2">
              <Printer className="w-4 h-4" />
              {isPrinting ? "Generating..." : "Generate Labels"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
