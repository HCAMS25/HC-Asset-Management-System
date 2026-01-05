"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { X, ChevronRight, Upload, Trash2 } from "lucide-react"

interface DisposalInitiationModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (disposal: any) => void
  assetId: string
  assetName: string
}

export default function DisposalInitiationModal({
  isOpen,
  onClose,
  onSubmit,
  assetId,
  assetName,
}: DisposalInitiationModalProps) {
  const [formData, setFormData] = useState({
    disposalType: "",
    reason: "",
    proposedDate: "",
    proposedProceeds: "",
    attachments: [] as File[],
  })

  const [dragActive, setDragActive] = useState(false)

  // Define disposal types and their required documents
  const disposalTypes = [
    { value: "sale", label: "Sale", requiredDocs: ["Auction Sheet", "Valuation Report"] },
    { value: "donation", label: "Donation", requiredDocs: ["Donation Letter", "Recipient Details"] },
    { value: "scrap", label: "Scrap/Write-Off", requiredDocs: ["Scrap Certificate", "Condition Report"] },
    { value: "theft", label: "Loss/Theft", requiredDocs: ["Police Report", "Incident Report"] },
    { value: "damage", label: "Damage beyond repair", requiredDocs: ["Damage Assessment", "Technical Report"] },
  ]

  const selectedType = disposalTypes.find((t) => t.value === formData.disposalType)
  const requiredDocs = selectedType?.requiredDocs || []

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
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
    if (files) {
      addFiles(Array.from(files))
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files
    if (files) {
      addFiles(Array.from(files))
    }
  }

  const addFiles = (newFiles: File[]) => {
    setFormData((prev) => ({
      ...prev,
      attachments: [...prev.attachments, ...newFiles],
    }))
  }

  const removeFile = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index),
    }))
  }

  const validateForm = () => {
    if (!formData.disposalType) {
      alert("Please select a disposal type")
      return false
    }
    if (!formData.reason.trim()) {
      alert("Please provide a reason for disposal")
      return false
    }
    if (!formData.proposedDate) {
      alert("Please select a proposed disposal date")
      return false
    }
    if (formData.disposalType === "sale" && !formData.proposedProceeds) {
      alert("Please enter proposed proceeds amount")
      return false
    }
    if (formData.attachments.length === 0) {
      alert("Please attach required documents")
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
        status: "Pending Approval",
      })
      handleReset()
    }
  }

  const handleReset = () => {
    setFormData({
      disposalType: "",
      reason: "",
      proposedDate: "",
      proposedProceeds: "",
      attachments: [],
    })
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-lg max-w-2xl w-full max-h-[90vh] overflow-auto">
        {/* Header */}
        <div className="sticky top-0 bg-card border-b border-border p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Initiate Asset Disposal</h2>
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
          {/* Disposal Type */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">
              Disposal Type <span className="text-red-500">*</span>
            </label>
            <select
              name="disposalType"
              value={formData.disposalType}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-border rounded-md bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select disposal type</option>
              {disposalTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
            {selectedType && (
              <p className="text-xs text-muted-foreground mt-2">
                Required documents: {selectedType.requiredDocs.join(", ")}
              </p>
            )}
          </div>

          {/* Reason */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">
              Reason for Disposal <span className="text-red-500">*</span>
            </label>
            <textarea
              name="reason"
              value={formData.reason}
              onChange={handleInputChange}
              placeholder="Provide detailed justification for this disposal request..."
              rows={4}
              className="w-full px-3 py-2 border border-border rounded-md bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            />
          </div>

          {/* Proposed Disposal Date */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">
              Proposed Disposal Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              name="proposedDate"
              value={formData.proposedDate}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-border rounded-md bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* CHANGE: Show Proposed Proceeds field only for Sale disposal type */}
          {formData.disposalType === "sale" && (
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">
                Proposed Proceeds (₦) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="proposedProceeds"
                value={formData.proposedProceeds}
                onChange={handleInputChange}
                placeholder="Enter expected proceeds amount"
                className="w-full px-3 py-2 border border-border rounded-md bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          )}

          {/* Attachments */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">
              Attach Required Documents <span className="text-red-500">*</span>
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
              <p className="text-sm font-medium text-foreground">Drag and drop files here</p>
              <p className="text-xs text-muted-foreground mt-1 mb-3">or</p>
              <label>
                <input
                  type="file"
                  multiple
                  onChange={handleFileInput}
                  className="hidden"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                />
                <span className="text-sm text-primary font-medium cursor-pointer hover:underline">Click to browse</span>
              </label>
            </div>

            {/* Attached Files List */}
            {formData.attachments.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground font-medium">
                  {formData.attachments.length} file(s) attached
                </p>
                <div className="space-y-1">
                  {formData.attachments.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-2 bg-muted rounded-md border border-border"
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <div className="w-8 h-8 bg-primary/10 rounded flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-semibold text-primary">
                            {file.name.split(".").pop()?.toUpperCase().slice(0, 3)}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-foreground truncate">{file.name}</p>
                          <p className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => removeFile(index)} className="flex-shrink-0">
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 rounded-md p-4">
            <p className="text-sm text-blue-900 dark:text-blue-100">
              <span className="font-semibold">Note:</span> This disposal request will be submitted for approval to a
              Senior Approver. Once approved, the asset status will be updated to "Disposed".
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
            disabled={!formData.disposalType || !formData.reason || !formData.proposedDate}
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
