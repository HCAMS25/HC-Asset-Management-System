"use client"

import { useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import Link from "next/link"
import Sidebar from "@/components/sidebar"
import DashboardHeader from "@/components/dashboard-header"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  ArrowLeft,
  Download,
  Info,
  TrendingDown,
  History,
  Wrench,
  Trash2,
  ArrowRight,
  RefreshCw,
  Edit,
  AlertTriangle,
  QrCode,
} from "lucide-react"
import AssetGeneralTab from "@/components/asset-details/asset-general-tab"
import AssetDepreciationTab from "@/components/asset-details/asset-depreciation-tab"
import AssetHistoryTab from "@/components/asset-details/asset-history-tab"
import AssetMaintenanceTab from "@/components/asset-details/asset-maintenance-tab"
import DisposalInitiationModal from "@/components/asset-disposal/disposal-initiation-modal"
import TransferInitiationModal from "@/components/asset-transfer/transfer-initiation-modal"
import ValuationDataEntryModal from "@/components/asset-revaluation/valuation-data-entry-modal"
import ScanHistoryCard from "@/components/qr/scan-history-card"
import { ReprintModal } from "@/components/qr/reprint-modal"
import AssetRevaluationTab from "@/components/asset-details/asset-revaluation-tab"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/lib/auth-context"

export default function AssetDetailsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeTab, setActiveTab] = useState("general")
  const [disposalModalOpen, setDisposalModalOpen] = useState(false)
  const [transferModalOpen, setTransferModalOpen] = useState(false)
  const [revaluationModalOpen, setRevaluationModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [isPrinting, setIsPrinting] = useState(false)
  const [reprintModalOpen, setReprintModalOpen] = useState(false)
  const [qrPreviewOpen, setQrPreviewOpen] = useState(false)
  const [asset, setAsset] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const searchParams = useSearchParams()
  const router = useRouter()
  const { toast } = useToast()
  const { hasPermission } = useAuth()

  const assetId = searchParams.get("id") || "ASSET-00001"

  useEffect(() => {
    const fetchAsset = async () => {
      try {
        const response = await fetch("/api/assets?limit=50")
        const data = await response.json()
        if (data.success) {
          const foundAsset = data.data.find((a: any) => a.id === assetId || a.assetId === assetId)
          if (foundAsset) {
            setAsset(foundAsset)
          } else {
            toast({
              title: "Asset Not Found",
              description: `Asset with ID ${assetId} could not be found.`,
              variant: "destructive",
            })
          }
        }
      } catch (error) {
        console.error("[v0] Failed to fetch asset:", error)
        toast({
          title: "Error",
          description: "Failed to load asset details.",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }
    fetchAsset()
  }, [assetId])

  if (isLoading) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading asset details...</p>
          </div>
        </main>
      </div>
    )
  }

  if (!asset) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <AlertTriangle className="w-16 h-16 text-destructive mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Asset Not Found</h2>
            <p className="text-muted-foreground mb-4">The asset you're looking for doesn't exist.</p>
            <Button onClick={() => router.push("/asset-register")}>Return to Asset Register</Button>
          </div>
        </main>
      </div>
    )
  }

  const handleDisposalSubmit = (disposalData: any) => {
    console.log("[v0] Disposal request submitted:", disposalData)
    setDisposalModalOpen(false)
    alert("Disposal request submitted successfully for approval!")
  }

  const handleTransferSubmit = (transferData: any) => {
    console.log("[v0] Transfer request submitted:", transferData)
    setTransferModalOpen(false)
    alert("Transfer request submitted successfully for approval!")
  }

  const handleRevaluationSubmit = (revaluationData: any) => {
    console.log("[v0] Revaluation request submitted:", revaluationData)
    setRevaluationModalOpen(false)
    alert("Revaluation request submitted successfully for approval!")
  }

  const handleEdit = () => {
    router.push(`/asset-create?mode=edit&id=${assetId}`)
  }

  const handleUpdateAsset = (updatedAsset: any) => {
    console.log("[v0] Asset updated:", updatedAsset)
    setEditModalOpen(false)
    toast({
      title: "Asset Updated",
      description: `Asset ${assetId} has been successfully updated.`,
    })
  }

  const handleDelete = () => {
    if (!hasPermission("assets.delete")) {
      toast({
        title: "Permission Denied",
        description: "You do not have permission to delete assets.",
        variant: "destructive",
      })
      return
    }
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = () => {
    console.log("[v0] Asset deleted:", assetId)
    toast({
      title: "Asset Deleted",
      description: `Asset ${assetId} has been successfully deleted.`,
      variant: "destructive",
    })
    setDeleteDialogOpen(false)
    router.push("/asset-register")
  }

  const handlePrintQRCode = () => {
    setQrPreviewOpen(true)
  }

  const handlePrintFromModal = async () => {
    setIsPrinting(true)
    try {
      // Generate QR code
      const qrData = await fetch(`/api/assets/${assetId}/qr-code`).then((res) => res.json())

      // Create print window
      const printWindow = window.open("", "_blank")
      if (!printWindow) {
        throw new Error("Pop-up blocked. Please allow pop-ups for this site.")
      }

      // Generate printable HTML with FHC label format
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Asset QR Code - ${asset.id}</title>
            <style>
              @page {
                size: 4cm 4.5cm;
                margin: 0;
              }
              body {
                margin: 0;
                padding: 2mm;
                font-family: Arial, sans-serif;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: flex-start;
              }
              .label-container {
                width: 100%;
                height: 100%;
                display: flex;
                flex-direction: column;
                align-items: center;
              }
              .header {
                font-size: 8pt;
                font-weight: bold;
                text-align: center;
                margin-bottom: 2mm;
                line-height: 1.1;
              }
              .qr-code {
                margin: 2mm auto;
              }
              .asset-id {
                font-size: 13pt;
                font-weight: bold;
                margin: 2mm 0 1mm 0;
                text-align: center;
              }
              .division {
                font-size: 9pt;
                margin: 0 0 1.5mm 0;
                text-align: center;
              }
              .asset-name {
                font-size: 8pt;
                margin: 1mm 0;
                text-align: center;
                line-height: 1.2;
              }
              .warning {
                font-size: 8pt;
                font-weight: bold;
                color: #dc2626;
                margin-top: 2mm;
                text-align: center;
              }
              @media print {
                body {
                  width: 4cm;
                  height: 4.5cm;
                }
              }
            </style>
          </head>
          <body>
            <div class="label-container">
              <div class="header">PROPERTY OF THE<br/>FEDERAL HIGH COURT OF NIGERIA</div>
              <img src="${qrData.qrCode}" class="qr-code" width="100" height="100" />
              <div class="asset-id">${asset.assetId || asset.id}</div>
              <div class="division">${asset.divisionCode || ""}</div>
              <div class="asset-name">${asset.name ? (asset.name.length > 35 ? asset.name.substring(0, 35) + "..." : asset.name) : ""}</div>
              <div class="warning">DO NOT REMOVE</div>
            </div>
          </body>
        </html>
      `)

      printWindow.document.close()

      // Wait for content to load, then print
      printWindow.onload = () => {
        setTimeout(() => {
          printWindow.print()
          printWindow.close()
        }, 250)
      }

      // Log print action
      await fetch(`/api/assets/${assetId}/qr-code/print`, {
        method: "POST",
      })

      toast({
        title: "QR Code Print Initiated",
        description: "The QR code label is ready for printing.",
      })

      setQrPreviewOpen(false)
    } catch (error) {
      console.error("[v0] QR print error:", error)
      toast({
        title: "Print Failed",
        description: error instanceof Error ? error.message : "Unable to print QR code. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsPrinting(false)
    }
  }

  const handleReprint = () => {
    setReprintModalOpen(true)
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
              <Link href="/asset-register">
                <Button variant="ghost" size="sm" className="gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  Back to Asset Register
                </Button>
              </Link>
            </div>

            {/* Asset Header */}
            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex-1 space-y-3 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h1 className="text-3xl font-bold text-foreground">{asset.name}</h1>
                    <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 text-base px-3 py-1">
                      {asset.status}
                    </Badge>
                    {asset.approval_status && (
                      <Badge
                        className={
                          asset.approval_status === "DRAFT"
                            ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                            : asset.approval_status === "APPROVED"
                              ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                              : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                        }
                      >
                        {asset.approval_status}
                      </Badge>
                    )}
                  </div>
                  <p className="text-muted-foreground">Asset ID: {asset.id}</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                    <div>
                      <p className="text-sm text-muted-foreground">Category</p>
                      <p className="font-semibold text-foreground">{asset.category}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Custodian</p>
                      <p className="font-semibold text-foreground">{asset.custodian}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Condition</p>
                      <p className="font-semibold text-foreground">{asset.condition}</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2 min-w-[300px]">
                  {/* Row 1: Edit and QR Actions */}
                  <div className="flex gap-2">
                    {hasPermission("assets.update") && (
                      <Button variant="outline" onClick={handleEdit} className="gap-2 bg-transparent flex-1">
                        <Edit className="w-4 h-4" />
                        Edit
                      </Button>
                    )}
                    <Button onClick={handlePrintQRCode} disabled={isPrinting} className="gap-2 flex-1">
                      <QrCode className="w-4 h-4" />
                      QR Code
                    </Button>
                    <Button variant="outline" onClick={handleReprint} className="gap-2 bg-transparent flex-1">
                      <RefreshCw className="w-4 h-4" />
                      Reprint
                    </Button>
                  </div>

                  {/* Row 2: Asset Operations */}
                  <div className="flex gap-2">
                    <Button variant="secondary" onClick={() => setRevaluationModalOpen(true)} className="gap-2 flex-1">
                      <RefreshCw className="w-4 h-4" />
                      Revalue
                    </Button>
                    <Button variant="secondary" onClick={() => setTransferModalOpen(true)} className="gap-2 flex-1">
                      <ArrowRight className="w-4 h-4" />
                      Transfer
                    </Button>
                  </div>

                  {/* Row 3: Critical Actions */}
                  <div className="flex gap-2">
                    <Button variant="destructive" onClick={() => setDisposalModalOpen(true)} className="gap-2 flex-1">
                      <Trash2 className="w-4 h-4" />
                      Dispose
                    </Button>
                    {hasPermission("assets.delete") && (
                      <Button variant="destructive" onClick={handleDelete} className="gap-2 flex-1">
                        <AlertTriangle className="w-4 h-4" />
                        Delete
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="general" className="gap-2">
                  <Info className="w-4 h-4" />
                  General
                </TabsTrigger>
                <TabsTrigger value="depreciation" className="gap-2">
                  <TrendingDown className="w-4 h-4" />
                  Depreciation
                </TabsTrigger>
                <TabsTrigger value="revaluation" className="gap-2">
                  <RefreshCw className="w-4 h-4" />
                  Revaluation
                </TabsTrigger>
                <TabsTrigger value="history" className="gap-2">
                  <History className="w-4 h-4" />
                  History
                </TabsTrigger>
                <TabsTrigger value="maintenance" className="gap-2">
                  <Wrench className="w-4 h-4" />
                  Maintenance
                </TabsTrigger>
              </TabsList>

              <TabsContent value="general">
                <AssetGeneralTab asset={asset} />
              </TabsContent>

              <TabsContent value="depreciation">
                <AssetDepreciationTab asset={asset} />
              </TabsContent>

              <TabsContent value="revaluation">
                <AssetRevaluationTab asset={asset} />
              </TabsContent>

              <TabsContent value="history">
                <AssetHistoryTab asset={asset} />
              </TabsContent>

              <TabsContent value="maintenance">
                <AssetMaintenanceTab asset={asset} />
              </TabsContent>
            </Tabs>

            {/* Scan History Section */}
            <ScanHistoryCard assetId={assetId} />
          </div>
        </div>
      </main>

      {/* Disposal Initiation Modal */}
      <DisposalInitiationModal
        isOpen={disposalModalOpen}
        onClose={() => setDisposalModalOpen(false)}
        onSubmit={handleDisposalSubmit}
        assetId={asset.id}
        assetName={asset.name}
      />

      <TransferInitiationModal
        isOpen={transferModalOpen}
        onClose={() => setTransferModalOpen(false)}
        onSubmit={handleTransferSubmit}
        assetId={asset.id}
        assetName={asset.name}
        currentLocation={asset.location}
        currentCustodian={asset.custodian}
      />

      {/* Valuation Data Entry Modal */}
      <ValuationDataEntryModal
        isOpen={revaluationModalOpen}
        onClose={() => setRevaluationModalOpen(false)}
        onSubmit={handleRevaluationSubmit}
        assetId={asset.id}
        assetName={asset.name}
      />

      {/* Edit Modal */}
      {/* <AssetCreateModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        onSubmit={handleUpdateAsset}
        initialData={asset}
        mode="edit"
      /> */}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Asset?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete asset {assetId} ({asset.name})? This action cannot be undone and will
              permanently remove all associated data including depreciation records, maintenance history, and audit
              logs.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground">
              Delete Permanently
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reprint Modal */}
      <ReprintModal
        isOpen={reprintModalOpen}
        onClose={() => setReprintModalOpen(false)}
        assetId={assetId}
        assetName={asset.name}
        currentPrintCount={3}
      />

      {/* QR Code Preview Modal */}
      <Dialog open={qrPreviewOpen} onOpenChange={setQrPreviewOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl">QR Code Label Preview</DialogTitle>
            <DialogDescription>This is exactly how the label will appear when printed (4cm × 4.5cm)</DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Actual Label Preview - 4cm x 4.5cm (scaled 4x for screen visibility) */}
            <div
              className="border-2 border-gray-800 rounded bg-white mx-auto shadow-lg"
              style={{ width: "240px", height: "270px" }}
            >
              <div className="h-full flex flex-col items-center justify-center p-2">
                {/* Header Text */}
                <div className="text-[10px] font-bold text-gray-900 text-center leading-tight tracking-wide mb-1.5">
                  PROPERTY OF THE
                  <br />
                  FEDERAL HIGH COURT OF NIGERIA
                </div>

                {/* QR Code */}
                <div className="flex-shrink-0 my-1.5">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&ecc=H&qzone=2&data=${encodeURIComponent(
                      `${typeof window !== "undefined" ? window.location.origin : "https://v0-hc-asset-management-system.vercel.app"}/asset-details?id=${asset.id}`,
                    )}`}
                    alt={`QR Code for ${asset.id}`}
                    className="w-[100px] h-[100px]"
                    onError={(e) => {
                      console.log("[v0] QR code failed to load, using fallback")
                      e.currentTarget.src = "/placeholder.svg?height=200&width=200&text=QR"
                    }}
                  />
                </div>

                {/* Asset ID - without label */}
                <div className="text-[15px] font-bold text-gray-900 text-center mt-1.5">
                  {asset.assetId || asset.id}
                </div>

                {/* Division Code - without label */}
                {asset.divisionCode && (
                  <div className="text-[11px] text-gray-700 text-center mt-0.5">{asset.divisionCode}</div>
                )}

                {/* Asset Name - Truncated */}
                {asset.name && (
                  <div className="text-[10px] text-gray-700 leading-tight text-center px-2 mt-1">
                    {asset.name.substring(0, 35)}
                    {asset.name.length > 35 ? "..." : ""}
                  </div>
                )}

                {/* Warning */}
                <div className="text-[10px] text-red-600 font-bold mt-1.5 text-center">DO NOT REMOVE</div>
              </div>
            </div>

            {/* Print Instructions */}
            <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-2">Print Instructions</h4>
              <ul className="text-xs text-blue-800 dark:text-blue-200 space-y-1">
                <li>• Label size: 4cm × 4.5cm (40mm × 45mm)</li>
                <li>• Print on durable adhesive label paper</li>
                <li>• Ensure QR code is sharp and scannable</li>
                <li>• Test scan before affixing to asset</li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setQrPreviewOpen(false)}>
                Close
              </Button>
              <Button onClick={handlePrintFromModal} disabled={isPrinting} className="gap-2">
                <Download className="w-4 h-4" />
                {isPrinting ? "Preparing..." : "Print Label"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
