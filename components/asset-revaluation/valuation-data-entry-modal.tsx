"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { X, Upload, Trash2, ChevronRight } from "lucide-react"

interface ValuationDataEntryModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (valuation: any) => void
  assetId: string
  assetName: string
}

export default function ValuationDataEntryModal({
  isOpen,
  onClose,
  onSubmit,
  assetId,
  assetName,
}: ValuationDataEntryModalProps) {
  const [formData, setFormData] = useState({
    valuationDate: "",
    valuationMethod: "",
    newFairValue: "",
    valuerName: "",
    certificateFile: null as File | null,
  })

  const [dragActive, setDragActive] = useState(false)
  const [currentNBV] = useState(1250000) // Sample current NBV

  const valuationMethods = [
    { value: "market", label: "Market Approach" },
    { value: "income", label: "Income Approach" },
    { value: "cost", label: "Cost Approach" },
  ]

  const valuerOptions = [
    "Mr. Henry Okonkwo",
    "Ms. Folake Adebayo",
    "Mr. Charles Ifeanyi",
    "Ms. Zainab Adeyemi",
    "Mr. Adebayo Okafor",
  ]

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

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
      setFormData((prev) => ({
        ...prev,
        certificateFile: files[0],
      }))
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files
    if (files && files[0]) {
      setFormData((prev) => ({
        ...prev,
        certificateFile: files[0],
      }))
    }
  }

  const removeFile = () => {
    setFormData((prev) => ({
      ...prev,
      certificateFile: null,
    }))
  }

  const validateForm = () => {
    if (!formData.valuationDate) {
      alert("Please select a valuation date")
      return false
    }
    if (!formData.valuationMethod) {
      alert("Please select a valuation method")
      return false
    }
    if (!formData.newFairValue) {
      alert("Please enter the new fair value")
      return false
    }
    if (!formData.valuerName) {
      alert("Please enter or select a valuer name")
      return false
    }
    if (!formData.certificateFile) {
      alert("Please upload the signed valuation certificate")
      return false
    }
    return true
  }

  const handleSubmit = () => {
    if (validateForm()) {
      onSubmit({
        assetId,
        assetName,
        ...formData,
        currentNBV,
        revaluationGain: Number.parseInt(formData.newFairValue) - currentNBV,
        status: "Pending Approval",
      })
      handleReset()
    }
  }

  const handleReset = () => {
    setFormData({
      valuationDate: "",
      valuationMethod: "",
      newFairValue: "",
      valuerName: "",
      certificateFile: null,
    })
  }

  const gainLoss = formData.newFairValue ? Number.parseInt(formData.newFairValue) - currentNBV : 0

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-lg max-w-2xl w-full max-h-[90vh] overflow-auto">
        {/* Header */}
        <div className="sticky top-0 bg-card border-b border-border p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Record New Valuation</h2>
            <p className="text-sm text-muted-foreground mt-1">
              {assetName} (ID: {assetId})
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Current NBV Display */}
          <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 rounded-md p-4">
            <p className="text-sm font-semibold text-foreground mb-1">Current Net Book Value (NBV)</p>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">₦{currentNBV.toLocaleString()}</p>
          </div>

          {/* Valuation Date */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">
              Valuation Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              name="valuationDate"
              value={formData.valuationDate}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-border rounded-md bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <p className="text-xs text-muted-foreground">Past or present date only</p>
          </div>

          {/* Valuation Method */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">
              Valuation Method <span className="text-red-500">*</span>
            </label>
            <select
              name="valuationMethod"
              value={formData.valuationMethod}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-border rounded-md bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select valuation method</option>
              {valuationMethods.map((method) => (
                <option key={method.value} value={method.value}>
                  {method.label}
                </option>
              ))}
            </select>
          </div>

          {/* New Fair Value */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">
              New Fair Value (₦) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="newFairValue"
              value={formData.newFairValue}
              onChange={handleInputChange}
              placeholder="e.g., 12500000"
              className="w-full px-3 py-2 border border-border rounded-md bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Valuer Name */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">
              Valuer Name <span className="text-red-500">*</span>
            </label>
            <select
              name="valuerName"
              value={formData.valuerName}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-border rounded-md bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select or enter valuer name</option>
              {valuerOptions.map((valuer) => (
                <option key={valuer} value={valuer}>
                  {valuer}
                </option>
              ))}
            </select>
          </div>

          {/* Valuation Certificate Upload */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">
              Upload Signed Valuation Certificate <span className="text-red-500">*</span>
            </label>

            {/* Drag and Drop Zone */}
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragActive ? "border-primary bg-primary/5" : "border-border bg-muted/30"
              }`}
            >
              <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
              <p className="text-sm font-medium text-foreground">Drag and drop certificate here</p>
              <p className="text-xs text-muted-foreground mt-1 mb-3">or</p>
              <label>
                <input type="file" onChange={handleFileInput} className="hidden" accept=".pdf,.doc,.docx" />
                <span className="text-sm text-primary font-medium cursor-pointer hover:underline">Click to browse</span>
              </label>
            </div>

            {/* File Display */}
            {formData.certificateFile && (
              <div className="flex items-center justify-between p-3 bg-muted rounded-md border border-border">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <div className="w-8 h-8 bg-primary/10 rounded flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-semibold text-primary">
                      {formData.certificateFile.name.split(".").pop()?.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground truncate">{formData.certificateFile.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(formData.certificateFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={removeFile} className="flex-shrink-0">
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            )}
          </div>

          {/* Gain/Loss Preview */}
          {formData.newFairValue && (
            <div
              className={`border rounded-lg p-4 ${
                gainLoss > 0
                  ? "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900"
                  : gainLoss < 0
                    ? "bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900"
                    : "bg-muted border-border"
              }`}
            >
              <p className="text-sm font-semibold text-muted-foreground mb-2">Revaluation Summary</p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Current NBV</p>
                  <p className="text-lg font-bold text-foreground">₦{currentNBV.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Proposed Value</p>
                  <p className="text-lg font-bold text-foreground">
                    ₦{Number.parseInt(formData.newFairValue || "0").toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-current/20">
                <p className="text-xs text-muted-foreground mb-1">Gain/Loss</p>
                <p
                  className={`text-2xl font-bold ${
                    gainLoss > 0
                      ? "text-green-600 dark:text-green-400"
                      : gainLoss < 0
                        ? "text-red-600 dark:text-red-400"
                        : "text-foreground"
                  }`}
                >
                  {gainLoss > 0 ? "+" : ""}₦{gainLoss.toLocaleString()}
                </p>
              </div>
            </div>
          )}

          {/* Info Box */}
          <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 rounded-md p-4">
            <p className="text-sm text-blue-900 dark:text-blue-100">
              <span className="font-semibold">Note:</span> This revaluation will be submitted for approval by the
              Finance Officer. The valuation certificate must be signed by a licensed valuer.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 border-t border-border bg-card px-6 py-4 flex items-center justify-end gap-3">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!formData.valuationDate || !formData.valuationMethod || !formData.newFairValue}
            className="gap-2"
          >
            Submit for Approval
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
