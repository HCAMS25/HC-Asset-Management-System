"use client"

import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Edit2, Trash2, Eye } from "lucide-react"
import { TagDisplay } from "@/components/tags/tag-display"

interface Asset {
  id: string
  assetId?: string
  name: string
  category: string
  location: string
  custodian: string
  status: "Active" | "In-Use" | "Missing" | "Disposed" | "REGISTERED" | "ACTIVE" | "UNDER_MAINTENANCE"
  condition: string
  tags?: Array<{ tag_id: string; tag_name: string; tag_type: string; color?: string }>
}

interface AssetTableProps {
  assets: Asset[]
  onEdit?: (asset: Asset) => void
  onDelete?: (assetId: string) => void
  canEdit?: boolean
  canDelete?: boolean
}

export default function AssetTable({ assets, onEdit, onDelete, canEdit = false, canDelete = false }: AssetTableProps) {
  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case "ACTIVE":
      case "REGISTERED":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "IN-USE":
      case "UNDER_MAINTENANCE":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      case "MISSING":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      case "DISPOSED":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="border border-border rounded-lg overflow-hidden bg-card">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted border-b border-border">
            <tr>
              <th className="px-6 py-4 text-left font-semibold text-foreground">Asset ID</th>
              <th className="px-6 py-4 text-left font-semibold text-foreground">Name</th>
              <th className="px-6 py-4 text-left font-semibold text-foreground">Category</th>
              <th className="px-6 py-4 text-left font-semibold text-foreground">Location</th>
              <th className="px-6 py-4 text-left font-semibold text-foreground">Custodian</th>
              <th className="px-6 py-4 text-left font-semibold text-foreground">Status</th>
              <th className="px-6 py-4 text-left font-semibold text-foreground">Condition</th>
              <th className="px-6 py-4 text-left font-semibold text-foreground">Tags</th>
              <th className="px-6 py-4 text-center font-semibold text-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {assets.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-6 py-8 text-center text-muted-foreground">
                  No assets found. Try adjusting your filters or add a new asset.
                </td>
              </tr>
            ) : (
              assets.map((asset) => (
                <tr key={asset.id} className="hover:bg-muted/50 transition-colors">
                  <td className="px-6 py-4 font-mono text-primary font-semibold">{asset.assetId || asset.id}</td>
                  <td className="px-6 py-4 font-medium text-foreground">{asset.name}</td>
                  <td className="px-6 py-4 text-muted-foreground">{asset.category}</td>
                  <td className="px-6 py-4 text-muted-foreground text-xs">
                    <div className="max-w-xs truncate" title={asset.location}>
                      {asset.location}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{asset.custodian}</td>
                  <td className="px-6 py-4">
                    <Badge className={getStatusColor(asset.status)}>{asset.status}</Badge>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{asset.condition}</td>
                  <td className="px-6 py-4">
                    <TagDisplay tags={asset.tags || []} maxDisplay={2} />
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <Link href={`/asset-details?id=${asset.id}`}>
                        <Button variant="ghost" size="sm" title="View details">
                          <Eye className="w-4 h-4 text-muted-foreground" />
                        </Button>
                      </Link>
                      {canEdit && (
                        <Button variant="ghost" size="sm" title="Edit asset" onClick={() => onEdit?.(asset)}>
                          <Edit2 className="w-4 h-4 text-muted-foreground" />
                        </Button>
                      )}
                      {canDelete && (
                        <Button variant="ghost" size="sm" title="Delete asset" onClick={() => onDelete?.(asset.id)}>
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
