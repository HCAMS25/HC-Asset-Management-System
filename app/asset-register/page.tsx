"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Sidebar from "@/components/sidebar"
import DashboardHeader from "@/components/dashboard-header"
import AssetTable from "@/components/asset-register/asset-table"
import BulkUploadModal from "@/components/asset-register/bulk-upload-modal"
import BatchPrintModal from "@/components/qr/batch-print-modal"
import { Button } from "@/components/ui/button"
import { Plus, Upload, Printer, Download } from "lucide-react"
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
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/lib/auth-context"
import { Badge } from "@/components/ui/badge"
import { ExportService } from "@/lib/export-utils"

export default function AssetRegisterPage() {
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isBulkUploadOpen, setIsBulkUploadOpen] = useState(false)
  const [isBatchPrintOpen, setIsBatchPrintOpen] = useState(false)
  const [selectedForPrint, setSelectedForPrint] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [locationFilter, setLocationFilter] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("")
  const [tagFilter, setTagFilter] = useState<string[]>([])
  const [editingAsset, setEditingAsset] = useState<any>(null)
  const [deletingAssetId, setDeletingAssetId] = useState<string | null>(null)
  const { toast } = useToast()
  const { user, hasPermission } = useAuth()

  const [assets, setAssets] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [availableTags, setAvailableTags] = useState<any[]>([])

  useEffect(() => {
    const fetchTags = async () => {
      try {
        const response = await fetch("/api/tags?is_active=true")
        const data = await response.json()
        if (data.success) {
          setAvailableTags(data.data)
        }
      } catch (error) {
        console.error("Failed to fetch tags:", error)
      }
    }
    fetchTags()
  }, [])

  useEffect(() => {
    const fetchAssets = async () => {
      try {
        const params = new URLSearchParams({ limit: "50" })
        if (tagFilter.length > 0) {
          params.set("tags", tagFilter.join(","))
        }

        const response = await fetch(`/api/assets?${params.toString()}`)
        const data = await response.json()
        if (data.success) {
          setAssets(data.data)
        }
      } catch (error) {
        console.error("Failed to fetch assets:", error)
        toast({
          title: "Error",
          description: "Failed to load assets. Please refresh the page.",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }
    fetchAssets()
  }, [tagFilter])

  const handleAddAsset = async (newAsset: any) => {
    try {
      const response = await fetch("/api/assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newAsset),
      })

      const data = await response.json()

      if (data.success) {
        setAssets([...assets, data.data.asset])
        router.push("/asset-create")
        toast({
          title: "Asset Created",
          description:
            data.message || `Asset ${data.data.asset.assetId || data.data.asset.id} has been successfully created.`,
        })
      } else {
        toast({
          title: "Error",
          description: data.error?.message || "Failed to create asset.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Failed to create asset:", error)
      toast({
        title: "Error",
        description: "Failed to create asset. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleEditAsset = (asset: any) => {
    router.push(`/asset-create?mode=edit&id=${asset.id}`)
  }

  const handleUpdateAsset = (updatedAsset: any) => {
    setAssets(assets.map((a) => (a.id === editingAsset.id ? { ...updatedAsset, id: editingAsset.id } : a)))
    router.push("/asset-register")
    setEditingAsset(null)
    toast({
      title: "Asset Updated",
      description: `Asset ${editingAsset.id} has been successfully updated.`,
    })
  }

  const handleDeleteClick = (assetId: string) => {
    if (!hasPermission("assets.delete")) {
      toast({
        title: "Permission Denied",
        description: "You do not have permission to delete assets.",
        variant: "destructive",
      })
      return
    }
    setDeletingAssetId(assetId)
  }

  const handleDeleteConfirm = () => {
    if (deletingAssetId) {
      setAssets(assets.filter((a) => a.id !== deletingAssetId))
      toast({
        title: "Asset Deleted",
        description: `Asset ${deletingAssetId} has been successfully deleted.`,
        variant: "destructive",
      })
      setDeletingAssetId(null)
    }
  }

  const handleBulkUpload = async (bulkAssets: any[]) => {
    try {
      const category = bulkAssets[0]?.category

      if (!category) {
        throw new Error("Category not found in bulk upload data")
      }

      const formData = new FormData()

      const headers = Object.keys(bulkAssets[0])

      const csvContent = [
        headers.join(","),
        ...bulkAssets.map((asset) =>
          headers
            .map((h) => {
              const value = asset[h]
              if (typeof value === "object" && value !== null) {
                return JSON.stringify(value)
              }
              return value || ""
            })
            .join(","),
        ),
      ].join("\n")

      const blob = new Blob([csvContent], { type: "text/csv" })
      formData.append("file", blob, "bulk-upload.csv")
      formData.append("category", category)

      const response = await fetch("/api/assets/bulk-upload", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()

      if (data.success) {
        const assetsResponse = await fetch("/api/assets?limit=1000")
        const assetsData = await assetsResponse.json()

        if (assetsData.success) {
          setAssets(assetsData.data)
        }

        toast({
          title: "Bulk Upload Successful",
          description: `Successfully imported ${data.data.imported} asset${data.data.imported !== 1 ? "s" : ""}. ${
            data.data.failed > 0 ? `${data.data.failed} failed.` : ""
          }`,
        })
      } else {
        toast({
          title: "Bulk Upload Failed",
          description: data.error?.message || "Some assets failed to import. Please check the errors.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Bulk upload error:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to upload assets. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleExportCSV = async () => {
    try {
      await ExportService.exportAssetsToCSV(assets, "assets-export.csv")
      toast({
        title: "Export Successful",
        description: `Exported ${assets.length} assets to CSV`,
      })
    } catch (error) {
      console.error("Export failed:", error)
      toast({
        title: "Export Failed",
        description: "Failed to export assets. Please try again.",
        variant: "destructive",
      })
    }
  }

  const filteredAssets = assets.filter((asset) => {
    const matchesSearch =
      asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.id.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesLocation = !locationFilter || asset.location.includes(locationFilter)
    const matchesCategory = !categoryFilter || asset.category === categoryFilter
    return matchesSearch && matchesLocation && matchesCategory
  })

  return (
    <div className="flex h-screen bg-background">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <main className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <div className="flex-1 overflow-auto">
          <div className="p-6 max-w-full mx-auto space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <h1 className="text-3xl font-bold text-foreground">Asset Register</h1>
                <p className="text-muted-foreground">Manage and track all organizational assets</p>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleExportCSV}
                  variant="outline"
                  className="gap-2 bg-transparent"
                  disabled={filteredAssets.length === 0}
                >
                  <Download className="w-4 h-4" />
                  Export CSV
                </Button>
                <Button
                  onClick={() => setIsBatchPrintOpen(true)}
                  variant="outline"
                  className="gap-2"
                  disabled={filteredAssets.length === 0}
                >
                  <Printer className="w-4 h-4" />
                  Print QR Codes
                </Button>
                <Button onClick={() => setIsBulkUploadOpen(true)} variant="outline" className="gap-2">
                  <Upload className="w-4 h-4" />
                  Bulk Upload
                </Button>
                {hasPermission("assets.create") && (
                  <Button onClick={() => router.push("/asset-create")} className="gap-2">
                    <Plus className="w-4 h-4" />
                    Add New Asset
                  </Button>
                )}
              </div>
            </div>

            <div className="bg-card border border-border rounded-lg p-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="text-sm font-medium text-foreground">Search</label>
                  <input
                    type="text"
                    placeholder="Search by Asset ID or Name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="mt-2 w-full px-3 py-2 border border-border rounded-md bg-input text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground">Location Hierarchy</label>
                  <select
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                    className="mt-2 w-full px-3 py-2 border border-border rounded-md bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="">All Locations</option>
                    <option value="Lagos">Lagos</option>
                    <option value="Abuja">Abuja</option>
                    <option value="Port Harcourt">Port Harcourt</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground">Category</label>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="mt-2 w-full px-3 py-2 border border-border rounded-md bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="">All Categories</option>
                    <option value="Building">Building</option>
                    <option value="Vehicle">Vehicle</option>
                    <option value="Land">Land</option>
                    <option value="IT Equipment">IT Equipment</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Building System">Building System</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground">Tags</label>
                  <select
                    multiple
                    value={tagFilter}
                    onChange={(e) => {
                      const selected = Array.from(e.target.selectedOptions, (option) => option.value)
                      setTagFilter(selected)
                    }}
                    className="mt-2 w-full px-3 py-2 border border-border rounded-md bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    size={3}
                  >
                    {availableTags.map((tag) => (
                      <option key={tag.tag_id} value={tag.tag_id}>
                        {tag.tag_name}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-xs text-muted-foreground">Hold Ctrl/Cmd to select multiple</p>
                </div>
              </div>

              {tagFilter.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm text-muted-foreground">Filtering by tags:</span>
                  {tagFilter.map((tagId) => {
                    const tag = availableTags.find((t) => t.tag_id === tagId)
                    return tag ? (
                      <Badge
                        key={tagId}
                        variant="secondary"
                        className="cursor-pointer"
                        onClick={() => setTagFilter(tagFilter.filter((id) => id !== tagId))}
                      >
                        {tag.tag_name} ×
                      </Badge>
                    ) : null
                  })}
                  <Button variant="ghost" size="sm" onClick={() => setTagFilter([])} className="text-xs">
                    Clear all tags
                  </Button>
                </div>
              )}

              <div className="text-sm text-muted-foreground">
                {filteredAssets.length} asset{filteredAssets.length !== 1 ? "s" : ""} found
              </div>
            </div>

            {isLoading ? (
              <div>Loading assets...</div>
            ) : (
              <AssetTable
                assets={filteredAssets}
                onEdit={handleEditAsset}
                onDelete={handleDeleteClick}
                canEdit={hasPermission("assets.update")}
                canDelete={hasPermission("assets.delete")}
              />
            )}
          </div>
        </div>
      </main>

      <BulkUploadModal
        isOpen={isBulkUploadOpen}
        onClose={() => setIsBulkUploadOpen(false)}
        onSubmit={handleBulkUpload}
      />

      <BatchPrintModal isOpen={isBatchPrintOpen} onClose={() => setIsBatchPrintOpen(false)} assets={filteredAssets} />

      <AlertDialog open={!!deletingAssetId} onOpenChange={(open) => !open && setDeletingAssetId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete asset {deletingAssetId}. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
