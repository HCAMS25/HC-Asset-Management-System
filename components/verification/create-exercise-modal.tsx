"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Calendar, Users, MapPin, Package } from "lucide-react"

interface CreateVerificationExerciseModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function CreateVerificationExerciseModal({ isOpen, onClose }: CreateVerificationExerciseModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    startDate: "",
    endDate: "",
    mda: "",
    location: "",
    category: "",
    assignedOfficers: [] as string[],
  })

  const [scopePreview, setScopePreview] = useState(0)

  const mdas = ["Ministry of Works", "Ministry of Finance", "Ministry of Education", "Ministry of Transportation"]
  const locations = ["Kano State", "Lagos State", "FCT Abuja", "Rivers State"]
  const categories = ["Buildings", "Vehicles", "IT Equipment", "Furniture", "Machinery"]
  const officers = ["John Doe", "Jane Smith", "Michael Chen", "Sarah Johnson", "Ahmed Ibrahim"]

  const handleSubmit = () => {
    console.log("[v0] Creating verification exercise:", formData)
    alert("Verification exercise created successfully!")
    onClose()
  }

  // Simulate scope calculation
  const calculateScope = () => {
    const count = Math.floor(Math.random() * 500) + 100
    setScopePreview(count)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Create Verification Exercise</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Exercise Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Exercise Name *</Label>
            <Input
              id="name"
              placeholder="e.g., 2025 Q1 Audit - Kano Zonal Office"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          {/* Timeline */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date *</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="startDate"
                  type="date"
                  className="pl-10"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">End Date *</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="endDate"
                  type="date"
                  className="pl-10"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* Scope Filters */}
          <div className="space-y-4 p-4 bg-muted/30 rounded-lg border border-border">
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Scope Filters (Who & Where)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="mda">MDA</Label>
                <select
                  id="mda"
                  className="w-full px-3 py-2 bg-background border border-input rounded-md text-sm"
                  value={formData.mda}
                  onChange={(e) => {
                    setFormData({ ...formData, mda: e.target.value })
                    calculateScope()
                  }}
                >
                  <option value="">Select MDA</option>
                  {mdas.map((mda) => (
                    <option key={mda} value={mda}>
                      {mda}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <select
                  id="location"
                  className="w-full px-3 py-2 bg-background border border-input rounded-md text-sm"
                  value={formData.location}
                  onChange={(e) => {
                    setFormData({ ...formData, location: e.target.value })
                    calculateScope()
                  }}
                >
                  <option value="">Select Location</option>
                  {locations.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <select
                  id="category"
                  className="w-full px-3 py-2 bg-background border border-input rounded-md text-sm"
                  value={formData.category}
                  onChange={(e) => {
                    setFormData({ ...formData, category: e.target.value })
                    calculateScope()
                  }}
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Team Assignment */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Assign Field Officers
            </Label>
            <select
              multiple
              className="w-full px-3 py-2 bg-background border border-input rounded-md text-sm min-h-[100px]"
              value={formData.assignedOfficers}
              onChange={(e) => {
                const selected = Array.from(e.target.selectedOptions, (option) => option.value)
                setFormData({ ...formData, assignedOfficers: selected })
              }}
            >
              {officers.map((officer) => (
                <option key={officer} value={officer}>
                  {officer}
                </option>
              ))}
            </select>
            <p className="text-xs text-muted-foreground">Hold Ctrl/Cmd to select multiple officers</p>
          </div>

          {/* Scope Preview */}
          {scopePreview > 0 && (
            <div className="p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 rounded-lg">
              <div className="flex items-center gap-3">
                <Package className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                <div>
                  <p className="font-semibold text-foreground">Scope Preview</p>
                  <p className="text-sm text-muted-foreground">
                    This scope covers <span className="font-bold text-blue-600 dark:text-blue-400">{scopePreview}</span>{" "}
                    assets
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-border">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!formData.name || !formData.startDate || !formData.endDate}>
            Save & Launch
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
