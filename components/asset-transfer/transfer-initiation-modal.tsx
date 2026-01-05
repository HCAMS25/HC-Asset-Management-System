"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { X, ChevronRight } from "lucide-react"

interface TransferInitiationModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (transfer: any) => void
  assetId: string
  assetName: string
  currentLocation: string
  currentCustodian: string
}

export default function TransferInitiationModal({
  isOpen,
  onClose,
  onSubmit,
  assetId,
  assetName,
  currentLocation,
  currentCustodian,
}: TransferInitiationModalProps) {
  const [formData, setFormData] = useState({
    transferType: "location",
    newLocation: "",
    newCustodian: "",
    reason: "",
    effectiveDate: "",
  })

  const [dragActive, setDragActive] = useState(false)

  const locationHierarchy: Record<string, Record<string, Record<string, string[]>>> = {
    Nigeria: {
      Lagos: {
        "Lagos Island": ["FG Complex", "Ministry Tower", "State House"],
        "Lagos Mainland": ["Administrative Building", "Maintenance Center"],
      },
      Abuja: {
        "Federal Capital Territory": ["Treasury Department", "Main Office", "Storage Facility"],
        "Lokoja LGA": ["Regional Office"],
      },
      "Port Harcourt": {
        "Rivers State": ["Rivers State Ministry", "Warehouse", "Service Center"],
      },
    },
  }

  const custodians = [
    "Mr. Olawale Johnson",
    "Ms. Chioma Okafor",
    "Mr. Emeka Nwosu",
    "Ms. Zainab Ahmed",
    "Mr. Ibrahim Adeyemi",
  ]

  const handleTransferTypeChange = (type: string) => {
    setFormData((prev) => ({
      ...prev,
      transferType: type,
      newLocation: "",
      newCustodian: "",
    }))
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLTextAreaElement | HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const validateForm = () => {
    if (!formData.reason.trim()) {
      alert("Please provide a reason for transfer")
      return false
    }
    if (!formData.effectiveDate) {
      alert("Please select an effective date")
      return false
    }
    if (formData.transferType === "location" && !formData.newLocation) {
      alert("Please select a new location")
      return false
    }
    if (formData.transferType === "custodian" && !formData.newCustodian) {
      alert("Please select a new custodian")
      return false
    }
    if (formData.transferType === "inter-mda" && !formData.newCustodian) {
      alert("Please select a receiving MDA custodian")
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
      transferType: "location",
      newLocation: "",
      newCustodian: "",
      reason: "",
      effectiveDate: "",
    })
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-lg max-w-4xl w-full max-h-[90vh] overflow-auto">
        {/* Header */}
        <div className="sticky top-0 bg-card border-b border-border p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Transfer Asset</h2>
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
          {/* Two-Column Comparison */}
          <div className="grid grid-cols-2 gap-6">
            {/* Left Column - Current Status (Read-Only) */}
            <div className="space-y-4 p-4 bg-muted/30 rounded-lg border border-border">
              <h3 className="text-lg font-semibold text-foreground">Current Status</h3>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground uppercase">Current Location</label>
                  <p className="text-sm font-semibold text-foreground mt-1 p-2 bg-background rounded border border-border">
                    {currentLocation}
                  </p>
                </div>

                <div>
                  <label className="text-xs font-medium text-muted-foreground uppercase">Current Custodian</label>
                  <p className="text-sm font-semibold text-foreground mt-1 p-2 bg-background rounded border border-border">
                    {currentCustodian}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column - New Assignment */}
            <div className="space-y-4 p-4 bg-primary/5 rounded-lg border border-primary/20">
              <h3 className="text-lg font-semibold text-foreground">New Assignment</h3>

              {/* Transfer Type Selection */}
              <div className="space-y-3">
                <label className="text-xs font-medium text-muted-foreground uppercase">Transfer Type</label>
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      id="location"
                      name="transferType"
                      value="location"
                      checked={formData.transferType === "location"}
                      onChange={() => handleTransferTypeChange("location")}
                      className="w-4 h-4"
                    />
                    <label htmlFor="location" className="text-sm font-medium text-foreground cursor-pointer">
                      Location Transfer
                    </label>
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      id="custodian"
                      name="transferType"
                      value="custodian"
                      checked={formData.transferType === "custodian"}
                      onChange={() => handleTransferTypeChange("custodian")}
                      className="w-4 h-4"
                    />
                    <label htmlFor="custodian" className="text-sm font-medium text-foreground cursor-pointer">
                      Custodian Reassignment
                    </label>
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      id="inter-mda"
                      name="transferType"
                      value="inter-mda"
                      checked={formData.transferType === "inter-mda"}
                      onChange={() => handleTransferTypeChange("inter-mda")}
                      className="w-4 h-4"
                    />
                    <label htmlFor="inter-mda" className="text-sm font-medium text-foreground cursor-pointer">
                      Inter-MDA Transfer
                    </label>
                  </div>
                </div>
              </div>

              {/* Location Transfer Form */}
              {(formData.transferType === "location" || formData.transferType === "inter-mda") && (
                <div className="space-y-3">
                  <label className="text-xs font-medium text-muted-foreground uppercase">New Location</label>
                  <div className="space-y-2">
                    <select
                      name="state"
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-border rounded-md bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                    >
                      <option value="">Select State</option>
                      <option value="Lagos">Lagos</option>
                      <option value="Abuja">Abuja</option>
                      <option value="Port Harcourt">Port Harcourt</option>
                    </select>

                    <select
                      name="lga"
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-border rounded-md bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                    >
                      <option value="">Select LGA</option>
                    </select>

                    <select
                      name="facility"
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-border rounded-md bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                    >
                      <option value="">Select Facility</option>
                    </select>

                    <input
                      type="text"
                      name="room"
                      placeholder="Room/Area"
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-border rounded-md bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                    />
                  </div>
                </div>
              )}

              {/* Custodian Transfer Form */}
              {(formData.transferType === "custodian" || formData.transferType === "inter-mda") && (
                <div className="space-y-3">
                  <label className="text-xs font-medium text-muted-foreground uppercase">
                    {formData.transferType === "inter-mda" ? "Receiving MDA Custodian" : "New Custodian"}
                  </label>
                  <select
                    name="newCustodian"
                    value={formData.newCustodian}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-border rounded-md bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="">Search and select custodian</option>
                    {custodians.map((custodian) => (
                      <option key={custodian} value={custodian}>
                        {custodian}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Reason for Transfer */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">
              Reason for Transfer <span className="text-red-500">*</span>
            </label>
            <textarea
              name="reason"
              value={formData.reason}
              onChange={handleInputChange}
              placeholder="Provide detailed justification for this transfer request..."
              rows={4}
              className="w-full px-3 py-2 border border-border rounded-md bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            />
          </div>

          {/* Effective Date */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">
              Effective Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              name="effectiveDate"
              value={formData.effectiveDate}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-border rounded-md bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 rounded-md p-4">
            <p className="text-sm text-blue-900 dark:text-blue-100">
              <span className="font-semibold">Note:</span> This transfer request will be submitted for approval to the
              Department Head. Once approved, the asset location and/or custodian information will be updated.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 border-t border-border bg-card px-6 py-4 flex items-center justify-end gap-3">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!formData.reason || !formData.effectiveDate} className="gap-2">
            Submit Transfer Request
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
