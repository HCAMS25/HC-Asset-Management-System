"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { X, Upload, Download, Info } from "lucide-react"
import { parseCSV } from "@/lib/csv-parser"
import BulkUploadPreview from "./bulk-upload-preview"
import { generateCategoryTemplate, getAvailableTemplates, type AssetCategory } from "@/lib/csv-template-generator"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface BulkUploadModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (assets: any[]) => void
}

export default function BulkUploadModal({ isOpen, onClose, onSubmit }: BulkUploadModalProps) {
  const [selectedCategory, setSelectedCategory] = useState<AssetCategory | "">("")
  const [file, setFile] = useState<File | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const [parseResult, setParseResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const files = e.dataTransfer.files
    if (files && files[0]) {
      processFile(files[0])
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0])
    }
  }

  const processFile = async (selectedFile: File) => {
    setLoading(true)
    setFile(selectedFile)

    try {
      const content = await selectedFile.text()
      const result = parseCSV(content)
      setParseResult(result)
    } catch (error) {
      console.error("Error parsing file:", error)
      setParseResult({
        success: false,
        data: [],
        errors: [{ row: 1, message: "Failed to parse file. Please check the format." }],
        warnings: [],
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadTemplate = () => {
    if (!selectedCategory) {
      alert("Please select an asset category first")
      return
    }

    const csv = generateCategoryTemplate(selectedCategory)
    const blob = new Blob([csv], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `asset-upload-template-${selectedCategory.toLowerCase().replace(/\s+/g, "-")}.csv`
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
  }

  const handleSubmit = () => {
    console.log("[v0] BulkUploadModal - handleSubmit called")
    console.log("[v0] BulkUploadModal - parseResult:", parseResult)
    console.log("[v0] BulkUploadModal - parseResult.success:", parseResult?.success)
    console.log("[v0] BulkUploadModal - parseResult.data.length:", parseResult?.data.length)
    console.log("[v0] BulkUploadModal - selectedCategory:", selectedCategory)

    if (parseResult?.success && parseResult?.data.length > 0 && selectedCategory) {
      // Add category to each asset
      const assetsWithCategory = parseResult.data.map((asset: any) => ({
        ...asset,
        category: selectedCategory,
      }))

      console.log("[v0] BulkUploadModal - Calling onSubmit with", assetsWithCategory.length, "assets")
      console.log("[v0] BulkUploadModal - First asset:", assetsWithCategory[0])
      onSubmit(assetsWithCategory)
      console.log("[v0] BulkUploadModal - onSubmit called successfully")

      handleReset()
      onClose()
      console.log("[v0] BulkUploadModal - Form reset and modal closed")
    } else {
      console.error("[v0] BulkUploadModal - Cannot submit:", {
        success: parseResult?.success,
        dataLength: parseResult?.data.length,
        hasCategory: !!selectedCategory,
      })

      if (!selectedCategory) {
        alert("Please select an asset category before importing")
      }
    }
  }

  const handleReset = () => {
    setFile(null)
    setParseResult(null)
    setDragActive(false)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-lg max-w-2xl w-full max-h-[90vh] overflow-auto">
        {/* Header */}
        <div className="sticky top-0 bg-card border-b border-border p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Bulk Upload Assets</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Import multiple assets using category-specific templates
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Category Selection */}
          <div className="space-y-2">
            <Label htmlFor="category-select" className="text-sm font-semibold">
              Step 1: Select Asset Category
            </Label>
            <Select value={selectedCategory} onValueChange={(value) => setSelectedCategory(value as AssetCategory)}>
              <SelectTrigger id="category-select" className="w-full">
                <SelectValue placeholder="Choose asset category..." />
              </SelectTrigger>
              <SelectContent>
                {getAvailableTemplates().map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedCategory && (
              <Alert className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900">
                <Info className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <AlertDescription className="text-sm text-blue-800 dark:text-blue-200">
                  Selected template includes category-specific fields for <strong>{selectedCategory}</strong> assets
                </AlertDescription>
              </Alert>
            )}
          </div>

          {/* Template Download */}
          {selectedCategory && (
            <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-blue-900 dark:text-blue-100">
                    Step 2: Download {selectedCategory} Template
                  </p>
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    Get the template with all required fields for {selectedCategory.toLowerCase()} assets
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownloadTemplate}
                  className="gap-2 bg-white dark:bg-slate-900"
                >
                  <Download className="w-4 h-4" />
                  Download Template
                </Button>
              </div>
            </div>
          )}

          {!parseResult ? (
            <>
              {/* Upload Zone */}
              {selectedCategory && (
                <>
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold">Step 3: Upload Completed Template</Label>
                  </div>
                  <div
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                      dragActive ? "border-primary bg-primary/5" : "border-border bg-muted/30"
                    }`}
                  >
                    <Upload className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                    <p className="text-sm font-medium text-foreground">Drag and drop your CSV file here</p>
                    <p className="text-xs text-muted-foreground mt-1 mb-4">or</p>
                    <label>
                      <input
                        type="file"
                        onChange={handleFileInput}
                        className="hidden"
                        accept=".csv,.xlsx,.xls"
                        disabled={loading}
                      />
                      <span className="text-sm text-primary font-medium cursor-pointer hover:underline">
                        {loading ? "Processing..." : "Click to browse"}
                      </span>
                    </label>
                  </div>
                </>
              )}

              {/* Info Box */}
              <div className="bg-muted border border-border rounded-lg p-4 space-y-2">
                <p className="text-sm font-semibold text-foreground">Upload Requirements</p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Select a category to download the appropriate template</li>
                  <li>• Fill in all required fields in the template</li>
                  <li>• Supported formats: CSV (.csv), Excel (.xlsx, .xls)</li>
                  <li>• Maximum 1000 rows per upload</li>
                  <li>• Each upload must contain only one asset category</li>
                </ul>
              </div>
            </>
          ) : (
            <>
              {/* Preview */}
              <BulkUploadPreview
                data={parseResult.data}
                errors={parseResult.errors}
                warnings={parseResult.warnings}
                totalRows={(parseResult.data.length || 0) + (parseResult.errors.length || 0)}
                category={selectedCategory}
              />

              {/* Upload New File Link */}
              <div className="text-center">
                <button
                  onClick={handleReset}
                  className="text-sm text-primary font-medium hover:underline cursor-pointer"
                >
                  Upload different file
                </button>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 border-t border-border bg-card px-6 py-4 flex items-center justify-end gap-3">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          {parseResult && (
            <Button
              onClick={handleSubmit}
              disabled={!parseResult.success || parseResult.data.length === 0 || !selectedCategory}
              className="gap-2"
            >
              Import {parseResult.data.length} Asset{parseResult.data.length !== 1 ? "s" : ""}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
