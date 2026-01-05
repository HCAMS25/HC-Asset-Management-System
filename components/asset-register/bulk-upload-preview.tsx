"use client"

import { Badge } from "@/components/ui/badge"
import { AlertCircle } from "lucide-react"

interface BulkUploadPreviewProps {
  data: any[]
  errors: { row: number; message: string }[]
  warnings: { row: number; message: string }[]
  totalRows: number
  category?: string
}

export default function BulkUploadPreview({ data, errors, warnings, totalRows, category }: BulkUploadPreviewProps) {
  const formatBasis = (basis: string) => {
    const labels: Record<string, string> = {
      ORIGINAL_COST: "Original Cost",
      ESTIMATED_HISTORICAL_COST: "Est. Historical",
      FAIR_VALUE_AT_RECOGNITION: "Fair Value",
      REPLACEMENT_COST: "Replacement",
      DEEMED_COST: "Deemed Cost",
      ORIGINAL_ACQUISITION_DATE: "Original Date",
      DATE_OF_RECOGNITION: "Recognition Date",
    }
    return labels[basis] || basis
  }

  const getCategoryColumns = (cat: string) => {
    switch (cat) {
      case "Vehicle":
        return ["chassis_number", "engine_number", "registration_number", "make", "model"]
      case "Building":
        return ["land_area_sqm", "built_up_area_sqm", "number_of_floors", "plot_number"]
      case "IT Equipment":
        return ["processor", "ram_gb", "storage_gb", "serial_number", "manufacturer"]
      case "Machinery":
        return ["capacity", "power_rating", "serial_number", "manufacturer"]
      default:
        return []
    }
  }

  const categorySpecificCols = category ? getCategoryColumns(category) : []

  return (
    <div className="space-y-4">
      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900 rounded-lg p-4">
          <p className="text-sm text-green-600 dark:text-green-400 font-medium">Valid Records</p>
          <p className="text-2xl font-bold text-green-700 dark:text-green-300">{data.length}</p>
        </div>
        <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-lg p-4">
          <p className="text-sm text-red-600 dark:text-red-400 font-medium">Errors</p>
          <p className="text-2xl font-bold text-red-700 dark:text-red-300">{errors.length}</p>
        </div>
        <div className="bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-900 rounded-lg p-4">
          <p className="text-sm text-yellow-600 dark:text-yellow-400 font-medium">Total Rows</p>
          <p className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">{totalRows}</p>
        </div>
      </div>

      {/* Errors Section */}
      {errors.length > 0 && (
        <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
            <h3 className="font-semibold text-red-700 dark:text-red-300">Validation Errors ({errors.length})</h3>
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {errors.slice(0, 10).map((error, idx) => (
              <div
                key={idx}
                className="text-sm text-red-600 dark:text-red-400 bg-white/50 dark:bg-black/20 p-2 rounded"
              >
                <span className="font-mono font-semibold">Row {error.row}:</span> {error.message}
              </div>
            ))}
            {errors.length > 10 && (
              <p className="text-sm text-red-600 dark:text-red-400 italic">
                +{errors.length - 10} more errors (see error report)
              </p>
            )}
          </div>
        </div>
      )}

      {/* Preview Table */}
      {data.length > 0 && (
        <div className="border border-border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted border-b border-border">
                <tr>
                  <th className="px-4 py-2 text-left font-semibold text-foreground">Asset Name</th>
                  <th className="px-4 py-2 text-left font-semibold text-foreground">Category</th>
                  <th className="px-4 py-2 text-left font-semibold text-foreground">Location</th>
                  <th className="px-4 py-2 text-left font-semibold text-foreground">Cost (₦)</th>
                  {categorySpecificCols.map((col) => (
                    <th key={col} className="px-4 py-2 text-left font-semibold text-foreground">
                      {col
                        .split("_")
                        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                        .join(" ")}
                    </th>
                  ))}
                  <th className="px-4 py-2 text-left font-semibold text-foreground">Condition</th>
                  <th className="px-4 py-2 text-left font-semibold text-foreground">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.slice(0, 5).map((asset, idx) => (
                  <tr key={idx} className="hover:bg-muted/50">
                    <td className="px-4 py-2 text-foreground font-medium">{asset.asset_name || asset.name}</td>
                    <td className="px-4 py-2 text-muted-foreground">
                      <Badge variant="outline">{asset.category}</Badge>
                    </td>
                    <td className="px-4 py-2 text-muted-foreground text-xs">
                      {asset.context_node || asset.state} / {asset.premises || asset.lga}
                    </td>
                    <td className="px-4 py-2 text-foreground font-mono">
                      ₦{Number(asset.acquisition_cost || asset.cost).toLocaleString()}
                    </td>
                    {categorySpecificCols.map((col) => (
                      <td key={col} className="px-4 py-2 text-muted-foreground">
                        {asset.attributes?.[col] || asset[col] || "-"}
                      </td>
                    ))}
                    <td className="px-4 py-2">
                      <Badge variant="secondary" className="text-xs">
                        {asset.condition || "-"}
                      </Badge>
                    </td>
                    <td className="px-4 py-2">
                      <Badge variant="secondary" className="text-xs">
                        {asset.status || "-"}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data.length > 5 && (
            <div className="px-4 py-3 bg-muted text-sm text-muted-foreground text-center border-t border-border">
              Showing 5 of {data.length} valid records
            </div>
          )}
        </div>
      )}
    </div>
  )
}
