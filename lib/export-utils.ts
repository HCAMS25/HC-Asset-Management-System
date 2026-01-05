import { CURRENCY } from "./constants"

/**
 * Export Utilities
 * Generate PDF and Excel reports
 */

export class ExportService {
  /**
   * Export data to CSV
   */
  static exportToCSV(data: any[], filename: string) {
    if (!data || data.length === 0) {
      throw new Error("No data to export")
    }

    const headers = Object.keys(data[0])
    const csv = [
      headers.join(","),
      ...data.map((row) =>
        headers
          .map((header) => {
            const value = row[header]
            // Escape quotes and wrap in quotes if contains comma
            const stringValue = value?.toString() || ""
            return stringValue.includes(",") ? `"${stringValue.replace(/"/g, '""')}"` : stringValue
          })
          .join(","),
      ),
    ].join("\n")

    this.downloadFile(csv, filename, "text/csv")
  }

  /**
   * Export data to Excel (via API)
   */
  static async exportToExcel(data: any[], filename: string, sheetName = "Sheet1") {
    try {
      const response = await fetch("/api/export/excel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data, filename, sheetName }),
      })

      if (!response.ok) {
        throw new Error("Export failed")
      }

      const blob = await response.blob()
      this.downloadBlob(blob, filename, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
    } catch (error) {
      console.error("Excel export failed:", error)
      throw error
    }
  }

  /**
   * Export data to PDF (via API)
   */
  static async exportToPDF(data: any, filename: string, template: string) {
    try {
      const response = await fetch("/api/export/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data, template }),
      })

      if (!response.ok) {
        throw new Error("Export failed")
      }

      const blob = await response.blob()
      this.downloadBlob(blob, filename, "application/pdf")
    } catch (error) {
      console.error("PDF export failed:", error)
      throw error
    }
  }

  /**
   * Download file helper
   */
  private static downloadFile(content: string, filename: string, mimeType: string) {
    const blob = new Blob([content], { type: mimeType })
    this.downloadBlob(blob, filename, mimeType)
  }

  /**
   * Download blob helper
   */
  private static downloadBlob(blob: Blob, filename: string, mimeType: string) {
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  }

  /**
   * Format currency for exports
   */
  static formatCurrency(amount: number): string {
    return `${CURRENCY} ${amount.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  /**
   * Format date for exports
   */
  static formatDate(date: Date | string): string {
    const d = new Date(date)
    return d.toLocaleDateString("en-NG", { year: "numeric", month: "short", day: "numeric" })
  }

  /**
   * Format acquisition basis for exports
   */
  static formatBasis(basis: string): string {
    const basisLabels: Record<string, string> = {
      ORIGINAL_INVOICE: "Original Invoice",
      ORIGINAL_DOCUMENT: "Original Document",
      MARKET_VALUATION: "Market Valuation",
      PROFESSIONAL_APPRAISAL: "Professional Appraisal",
      INSURANCE_VALUE: "Insurance Value",
      COMPARABLE_ASSET: "Comparable Asset",
      DEEMED_COST: "Deemed Cost",
      DATE_OF_RECOGNITION: "Date of Recognition",
      ESTIMATED_DATE: "Estimated Date",
    }
    return basisLabels[basis] || basis
  }

  /**
   * Export assets to CSV with acquisition basis fields and tags
   */
  static async exportAssetsToCSV(assets: any[], filename = "assets.csv") {
    const assetsWithTags = await Promise.all(
      assets.map(async (asset) => {
        try {
          const tagsResponse = await fetch(`/api/assets/${asset.id}/tags`)
          const tagsData = await tagsResponse.json()
          const tagNames = tagsData.success
            ? tagsData.data
                .map((at: any) => at.tag.tag_name)
                .sort()
                .join(", ")
            : ""
          return { ...asset, tagNames }
        } catch (error) {
          console.error(`Failed to fetch tags for asset ${asset.id}:`, error)
          return { ...asset, tagNames: "" }
        }
      }),
    )

    const exportData = assetsWithTags.map((asset) => ({
      "Asset ID": asset.assetId || asset.id,
      "Asset Name": asset.name,
      Category: asset.category,
      Tags: asset.tagNames, // Added tags column with comma-separated sorted tag names
      "Acquisition Cost": this.formatCurrency(asset.acquisitionCost),
      "Acquisition Cost Basis": this.formatBasis(asset.acquisitionCostBasis),
      "Acquisition Date": this.formatDate(asset.acquisitionDate),
      "Acquisition Date Basis": this.formatBasis(asset.acquisitionDateBasis),
      "Depreciation Start Date": this.formatDate(asset.depreciationStartDate),
      "Net Book Value": this.formatCurrency(asset.netBookValue),
      Location: asset.location,
      Status: asset.status,
      Condition: asset.condition,
    }))

    this.exportToCSV(exportData, filename)
  }
}
