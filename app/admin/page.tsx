"use client"

import { useState, useEffect } from "react"
import Sidebar from "@/components/sidebar"
import DashboardHeader from "@/components/dashboard-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Lock,
  Search,
  Download,
  Eye,
  X,
  Shield,
  Save,
  Info,
  Plus,
  Edit2,
  Trash2,
  AlertTriangle,
  Archive,
  Database,
  CheckCircle2,
  Twitch as Switch,
  Server,
  Link,
  Key,
  RefreshCw,
  EyeOff,
  Copy,
  Upload,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useFeatureFlagAdmin } from "@/hooks/use-feature-flags"
import { useABTestAdmin } from "@/hooks/use-ab-test"
import { useToast } from "@/hooks/use-toast"

const PREMISES_TYPES = [
  { value: "COURT", label: "Court" },
  { value: "RESIDENCE", label: "Residence" },
  { value: "GUEST_HOUSE", label: "Guest House" },
  { value: "WAREHOUSE", label: "Warehouse" },
  { value: "ANNEX", label: "Annex" },
  { value: "OTHER", label: "Other" },
]

const ASSET_CATEGORIES = [
  "IT Equipment",
  "Furniture",
  "Vehicles",
  "Machinery",
  "General Supplies",
  "Land",
  "Buildings",
  "Intangible Assets",
]

export default function AdminPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeTab, setActiveTab] = useState("dashboard")
  const router = useRouter()
  const { toast } = useToast()

  // Filter states
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [selectedUser, setSelectedUser] = useState("")
  const [selectedAction, setSelectedAction] = useState<string[]>([])
  const [selectedModule, setSelectedModule] = useState("")
  const [objectId, setObjectId] = useState("")

  // Inspection modal state
  const [inspectionOpen, setInspectionOpen] = useState(false)
  const [selectedAuditEntry, setSelectedAuditEntry] = useState<any>(null)

  const [showApiKeys, setShowApiKeys] = useState<Record<string, boolean>>({})
  const [apiTestResults, setApiTestResults] = useState<Record<string, "idle" | "testing" | "success" | "error">>({})

  // Environment variables management states
  const [envVars, setEnvVars] = useState<Map<string, any>>(new Map())
  const [isAddingEnvVar, setIsAddingEnvVar] = useState(false)
  const [newEnvVar, setNewEnvVar] = useState({
    key: "",
    value: "",
    type: "server",
    category: "api",
    description: "",
    required: false,
  })

  // Lookup values management states
  const [selectedCategory, setSelectedCategory] = useState("Asset Condition")
  const [lookupCategories, setLookupCategories] = useState([
    { name: "Asset Condition", count: 5, code: "ASSET_CONDITION" },
    { name: "Asset Status", count: 7, code: "ASSET_STATUS" },
    { name: "Disposal Types", count: 5, code: "DISPOSAL_TYPES" },
    { name: "Transfer Types", count: 3, code: "TRANSFER_TYPES" },
    { name: "Verification Status", count: 4, code: "VERIFICATION_STATUS" },
    { name: "Valuation Methods", count: 3, code: "VALUATION_METHODS" },
    { name: "Department Names", count: 12, code: "DEPARTMENT_NAMES" },
    { name: "Location Types", count: 6, code: "LOCATION_TYPES" },
  ])
  const [lookupValues, setLookupValues] = useState({
    "Asset Condition": [
      { id: 1, name: "Excellent", code: "EXCELLENT", order: 1, active: true },
      { id: 2, name: "Good", code: "GOOD", order: 2, active: true },
      { id: 3, name: "Fair", code: "FAIR", order: 3, active: true },
      { id: 4, name: "Poor", code: "POOR", order: 4, active: true },
      { id: 5, name: "Beyond Repair", code: "BEYOND_REPAIR", order: 5, active: false },
    ],
    "Asset Status": [
      { id: 6, name: "Draft", code: "DRAFT", order: 1, active: true },
      { id: 7, name: "Pending Approval", code: "PENDING_APPROVAL", order: 2, active: true },
      { id: 8, name: "Approved", code: "APPROVED", order: 3, active: true },
      { id: 9, name: "Registered", code: "REGISTERED", order: 4, active: true },
      { id: 10, name: "In Use", code: "IN_USE", order: 5, active: true },
      { id: 11, name: "Under Maintenance", code: "UNDER_MAINTENANCE", order: 6, active: true },
      { id: 12, name: "Disposed", code: "DISPOSED", order: 7, active: true },
    ],
  })
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false)
  const [isAddValueOpen, setIsAddValueOpen] = useState(false)
  const [isEditValueOpen, setIsEditValueOpen] = useState(false)
  const [editingValue, setEditingValue] = useState<any>(null)
  const [newCategory, setNewCategory] = useState({ name: "", code: "", description: "" })
  const [newValue, setNewValue] = useState({ name: "", code: "", order: 1, active: true })

  // Location templates management states
  const [locationTemplates, setLocationTemplates] = useState<any[]>([])
  const [isAddTemplateOpen, setIsAddTemplateOpen] = useState(false)
  const [isEditTemplateOpen, setIsEditTemplateOpen] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<any>(null)
  const [newTemplate, setNewTemplate] = useState({
    name: "",
    description: "",
    isActive: true,
    binding: {
      contextNodeId: "",
      premisesNodeId: "",
      buildingNodeId: "",
      floorNodeId: "",
      roomNodeId: "",
      notes: "",
    },
  })

  // Location Rules management states
  const [locationRules, setLocationRules] = useState([
    {
      id: 1,
      asset_class: "IT Equipment",
      min_depth: "ROOM",
      require_premises_type: null,
      is_active: true,
    },
    {
      id: 2,
      asset_class: "Furniture",
      min_depth: "ROOM",
      require_premises_type: null,
      is_active: true,
    },
    {
      id: 3,
      asset_class: "Vehicles",
      min_depth: "PREMISES",
      require_premises_type: "MOTOR POOL",
      is_active: true,
    },
    {
      id: 4,
      asset_class: "Machinery",
      min_depth: "BUILDING",
      require_premises_type: null,
      is_active: true,
    },
    {
      id: 5,
      asset_class: "General Supplies",
      min_depth: "CONTEXT_ONLY",
      require_premises_type: null,
      is_active: false,
    },
  ])
  const [isAddLocationRuleOpen, setIsAddLocationRuleOpen] = useState(false)
  const [isEditLocationRuleOpen, setIsEditLocationRuleOpen] = useState(false)
  const [editingLocationRule, setEditingLocationRule] = useState<any>(null)
  const [newLocationRule, setNewLocationRule] = useState({
    asset_class: "",
    min_depth: "",
    require_premises_type: null,
    is_active: true,
  })

  // Tags management state variables
  const [tags, setTags] = useState<any[]>([])
  const [filteredTags, setFilteredTags] = useState<any[]>([])
  const [tagSearchTerm, setTagSearchTerm] = useState("")
  const [selectedTagCategory, setSelectedTagCategory] = useState<string>("all")
  const [isAddTagOpen, setIsAddTagOpen] = useState(false)
  const [isEditTagOpen, setIsEditTagOpen] = useState(false)
  const [editingTag, setEditingTag] = useState<any>(null)
  const [newTag, setNewTag] = useState({
    name: "",
    tag_type: "subcategory",
    category_filter: "",
    color_hex: "#64748b",
  })

  const handleAddCategory = () => {
    if (!newCategory.name || !newCategory.code) return
    setLookupCategories([...lookupCategories, { name: newCategory.name, code: newCategory.code, count: 0 }])
    setLookupValues({ ...lookupValues, [newCategory.name]: [] })
    setNewCategory({ name: "", code: "", description: "" })
    setIsAddCategoryOpen(false)
  }

  const handleAddValue = () => {
    if (!newValue.name) return
    const currentValues = lookupValues[selectedCategory] || []
    const newId = Math.max(...currentValues.map((v) => v.id), 0) + 1
    const updatedValues = [...currentValues, { ...newValue, id: newId }]
    setLookupValues({ ...lookupValues, [selectedCategory]: updatedValues })
    setLookupCategories(
      lookupCategories.map((cat) => (cat.name === selectedCategory ? { ...cat, count: updatedValues.length } : cat)),
    )
    setNewValue({ name: "", code: "", order: 1, active: true })
    setIsAddValueOpen(false)
  }

  const handleEditValue = (value: any) => {
    setEditingValue(value)
    setIsEditValueOpen(true)
  }

  const handleUpdateValue = () => {
    if (!editingValue) return
    const currentValues = lookupValues[selectedCategory] || []
    const updatedValues = currentValues.map((v) => (v.id === editingValue.id ? editingValue : v))
    setLookupValues({ ...lookupValues, [selectedCategory]: updatedValues })
    setEditingValue(null)
    setIsEditValueOpen(false)
  }

  const handleDeleteValue = (valueId: number) => {
    if (!confirm("Are you sure you want to delete this lookup value?")) return
    const currentValues = lookupValues[selectedCategory] || []
    const updatedValues = currentValues.filter((v) => v.id !== valueId)
    setLookupValues({ ...lookupValues, [selectedCategory]: updatedValues })
    setLookupCategories(
      lookupCategories.map((cat) => (cat.name === selectedCategory ? { ...cat, count: updatedValues.length } : cat)),
    )
  }

  // Location Rule Handlers
  const handleAddLocationRule = () => {
    if (!newLocationRule.asset_class || !newLocationRule.min_depth) return
    const newId = Math.max(...locationRules.map((r) => r.id), 0) + 1
    setLocationRules([...locationRules, { ...newLocationRule, id: newId }])
    setNewLocationRule({ asset_class: "", min_depth: "", require_premises_type: null, is_active: true })
    setIsAddLocationRuleOpen(false)
    toast({ title: "Success", description: "Location rule added successfully." })
  }

  const openEditLocationRuleDialog = (rule: any) => {
    setEditingLocationRule(rule)
    setIsEditLocationRuleOpen(true)
  }

  const handleUpdateLocationRule = () => {
    if (!editingLocationRule) return
    const updatedRules = locationRules.map((rule) => (rule.id === editingLocationRule.id ? editingLocationRule : rule))
    setLocationRules(updatedRules)
    setEditingLocationRule(null)
    setIsEditLocationRuleOpen(false)
    toast({ title: "Success", description: "Location rule updated successfully." })
  }

  const handleDeleteLocationRule = async (ruleId: number) => {
    if (!confirm("Are you sure you want to delete this location rule?")) return
    setLocationRules(locationRules.filter((rule) => rule.id !== ruleId))
    toast({ title: "Success", description: "Location rule deleted successfully." })
  }

  // Fetch location templates
  const fetchLocationTemplates = async () => {
    try {
      const response = await fetch("/api/location-templates?activeOnly=false")
      const result = await response.json()
      if (result.success) {
        setLocationTemplates(result.data || [])
      }
    } catch (error) {
      console.error("[v0] Error fetching location templates:", error)
    }
  }

  // Add location template
  const handleAddTemplate = async () => {
    if (!newTemplate.name || !newTemplate.binding.contextNodeId) {
      toast({
        title: "Validation Error",
        description: "Template name and context node are required",
        variant: "destructive",
      })
      return
    }

    try {
      const response = await fetch("/api/location-templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTemplate),
      })

      const result = await response.json()
      if (result.success) {
        toast({
          title: "Success",
          description: "Location template created successfully",
        })
        fetchLocationTemplates()
        setIsAddTemplateOpen(false)
        setNewTemplate({
          name: "",
          description: "",
          isActive: true,
          binding: {
            contextNodeId: "",
            premisesNodeId: "",
            buildingNodeId: "",
            floorNodeId: "",
            roomNodeId: "",
            notes: "",
          },
        })
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to create template",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("[v0] Error creating template:", error)
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    }
  }

  // Edit location template
  const handleEditTemplate = (template: any) => {
    setEditingTemplate({
      id: template.template_id,
      name: template.template_name,
      description: template.description,
      isActive: template.is_active,
      binding: {
        contextNodeId: template.context_node_id,
        premisesNodeId: template.premises_node_id,
        buildingNodeId: template.building_node_id,
        floorNodeId: template.floor_node_id,
        roomNodeId: template.room_node_id,
        notes: template.notes,
      },
    })
    setIsEditTemplateOpen(true)
  }

  // Update location template
  const handleUpdateTemplate = async () => {
    if (!editingTemplate) return

    try {
      const response = await fetch(`/api/location-templates/${editingTemplate.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingTemplate),
      })

      const result = await response.json()
      if (result.success) {
        toast({
          title: "Success",
          description: "Location template updated successfully",
        })
        fetchLocationTemplates()
        setIsEditTemplateOpen(false)
        setEditingTemplate(null)
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to update template",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("[v0] Error updating template:", error)
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    }
  }

  // Delete location template
  const handleDeleteTemplate = async (templateId: number) => {
    if (!confirm("Are you sure you want to delete this location template?")) return

    try {
      const response = await fetch(`/api/location-templates/${templateId}`, {
        method: "DELETE",
      })

      const result = await response.json()
      if (result.success) {
        toast({
          title: "Success",
          description: "Location template deleted successfully",
        })
        fetchLocationTemplates()
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to delete template",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("[v0] Error deleting template:", error)
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    }
  }

  const { updateFlag, loading: flagLoading } = useFeatureFlagAdmin()
  const { updateTest, loading: testLoading } = useABTestAdmin()

  const handleFeatureFlagToggle = async (flagKey: string, enabled: boolean) => {
    try {
      await updateFlag(flagKey as any, enabled)
      toast({
        title: "Success",
        description: `Feature flag ${flagKey} ${enabled ? "enabled" : "disabled"} successfully`,
      })
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to update feature flag: ${error.message}`,
        variant: "destructive",
      })
    }
  }

  const handleABTestUpdate = async (testKey: string, config: any) => {
    try {
      await updateTest(testKey as any, config)
      toast({
        title: "Success",
        description: `A/B test ${testKey} updated successfully`,
      })
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to update A/B test: ${error.message}`,
        variant: "destructive",
      })
    }
  }

  const toggleApiKeyVisibility = (key: string) => {
    setShowApiKeys((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const testApiConnection = async (endpoint: string) => {
    setApiTestResults((prev) => ({ ...prev, [endpoint]: "testing" }))

    // Simulate API test
    setTimeout(() => {
      const isSuccess = Math.random() > 0.2 // 80% success rate
      setApiTestResults((prev) => ({ ...prev, [endpoint]: isSuccess ? "success" : "error" }))
    }, 1500)
  }

  const handleAddEnvVar = async () => {
    try {
      const response = await fetch("/api/admin/env-vars", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newEnvVar),
      })

      const result = await response.json()

      if (result.success) {
        // Add to local state
        setEnvVars((prev) => new Map(prev).set(result.data.id, result.data))

        // Reset form
        setNewEnvVar({
          key: "",
          value: "",
          type: "server",
          category: "api",
          description: "",
          required: false,
        })
        setIsAddingEnvVar(false)

        toast({
          title: "Success",
          description: "Environment variable added successfully!",
        })
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to add environment variable",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("[v0] Error adding environment variable:", error)
      toast({
        title: "Error",
        description: "An error occurred while adding the environment variable",
        variant: "destructive",
      })
    }
  }

  const handleSaveEnvVar = async (id: string, updates: any) => {
    try {
      const response = await fetch(`/api/admin/env-vars/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      })

      const result = await response.json()

      if (result.success) {
        // Update local state
        setEnvVars((prev) => new Map(prev).set(id, result.data))
        toast({
          title: "Success",
          description: "Environment variable updated successfully!",
        })
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to update environment variable",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("[v0] Error updating environment variable:", error)
      toast({
        title: "Error",
        description: "An occurred while updating the environment variable",
        variant: "destructive",
      })
    }
  }

  const handleDeleteEnvVar = async (id: string) => {
    if (!confirm("Are you sure you want to delete this environment variable?")) return

    try {
      const response = await fetch(`/api/admin/env-vars/${id}`, {
        method: "DELETE",
      })

      const result = await response.json()

      if (result.success) {
        // Remove from local state
        setEnvVars((prev) => {
          const newMap = new Map(prev)
          newMap.delete(id)
          return newMap
        })
        toast({
          title: "Success",
          description: "Environment variable deleted successfully!",
        })
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to delete environment variable",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("[v0] Error deleting environment variable:", error)
      toast({
        title: "Error",
        description: "An occurred while deleting the environment variable",
        variant: "destructive",
      })
    }
  }

  // Mock audit data
  const auditEntries = [
    {
      id: 1,
      timestamp: "2025-05-12 14:32:18",
      user: "John Doe (EMP-004)",
      action: "Updated Asset Condition",
      module: "Asset Register",
      objectId: "AST-0045",
      objectName: "Dell Latitude 5420",
      ipAddress: "192.168.1.45",
      changes: [
        { field: "Condition", oldValue: "Good", newValue: "Damaged" },
        { field: "Notes", oldValue: "", newValue: "Screen cracked during inspection" },
      ],
    },
    {
      id: 2,
      timestamp: "2025-05-12 13:15:07",
      user: "Jane Smith (EMP-010)",
      action: "Approved Transfer",
      module: "Transfers",
      objectId: "TR-2025-143",
      objectName: "Transfer Request #143",
      ipAddress: "192.168.1.52",
      changes: [
        { field: "Status", oldValue: "Pending Approval", newValue: "Approved" },
        { field: "Approver", oldValue: "", newValue: "Jane Smith (EMP-010)" },
        { field: "Approval Date", oldValue: "", newValue: "2025-05-12" },
      ],
    },
    {
      id: 3,
      timestamp: "2025-05-12 11:28:45",
      user: "System Admin",
      action: "Ran Depreciation",
      module: "Depreciation",
      objectId: "DEP-RUN-2025-05",
      objectName: "Monthly Depreciation Run",
      ipAddress: "System",
      changes: [
        { field: "Execution Status", oldValue: "Scheduled", newValue: "Completed" },
        { field: "Assets Processed", oldValue: "0", newValue: "1,247" },
        { field: "Total Depreciation", oldValue: "₦0", newValue: "₦4,850,000" },
      ],
    },
    {
      id: 4,
      timestamp: "2025-05-12 10:18:22",
      user: "Admin User",
      action: "Updated System Config",
      module: "Admin Settings",
      objectId: "CONFIG-001",
      objectName: "System Configuration",
      ipAddress: "192.168.1.10",
      changes: [
        { field: "Depreciation Frequency", oldValue: "Monthly", newValue: "Quarterly" },
        { field: "Auto Archive Age", oldValue: "3 years", newValue: "5 years" },
      ],
    },
    {
      id: 5,
      timestamp: "2025-05-12 09:42:11",
      user: "Michael Johnson (EMP-023)",
      action: "Created Asset",
      module: "Asset Register",
      objectId: "AST-1523",
      objectName: "HP LaserJet Pro M404dn",
      ipAddress: "192.168.1.78",
      changes: [
        { field: "Asset Created", oldValue: "", newValue: "AST-1523" },
        { field: "Category", oldValue: "", newValue: "IT Equipment" },
        { field: "Cost", oldValue: "", newValue: "₦85,000" },
      ],
    },
    {
      id: 6,
      timestamp: "2025-05-11 16:55:33",
      user: "Sarah Williams (EMP-015)",
      action: "Approved Disposal",
      module: "Disposal",
      objectId: "DSP-REQ-089",
      objectName: "Disposal Request #089",
      ipAddress: "192.168.1.63",
      changes: [
        { field: "Status", oldValue: "Pending Review", newValue: "Approved" },
        { field: "Disposal Type", oldValue: "", newValue: "Sale" },
        { field: "Proceeds", oldValue: "", newValue: "₦120,000" },
      ],
    },
  ]

  const actionTypes = [
    "Asset Created",
    "Asset Updated",
    "Asset Deleted",
    "Location Changed",
    "Custodian Changed",
    "Depreciation Run",
    "Disposal Approved",
    "Transfer Approved",
    "Revaluation Recorded",
    "Admin Action",
    "User Login",
    "Permission Changed",
  ]

  const modules = [
    "Asset Register",
    "Transfers",
    "Disposal",
    "Depreciation",
    "Revaluation",
    "Verification",
    "Admin Settings",
    "User Management",
  ]

  const users = [
    "John Doe (EMP-004)",
    "Jane Smith (EMP-010)",
    "Michael Johnson (EMP-023)",
    "Sarah Williams (EMP-015)",
    "System Admin",
    "Admin User",
  ]

  const hasActiveFilters = dateFrom || dateTo || selectedUser || selectedAction.length > 0 || selectedModule || objectId

  const clearFilters = () => {
    setDateFrom("")
    setDateTo("")
    setSelectedUser("")
    setSelectedAction([])
    setSelectedModule("")
    setObjectId("")
  }

  const handleInspect = (entry: any) => {
    setSelectedAuditEntry(entry)
    setInspectionOpen(true)
  }

  const handleExport = () => {
    alert("Exporting filtered audit log to Excel/PDF...")
  }

  // Fetch tags
  const fetchTags = async () => {
    try {
      const response = await fetch("/api/tags?include_all=true")
      if (response.ok) {
        const data = await response.json()
        setTags(data)
        setFilteredTags(data)
      }
    } catch (error) {
      console.error("Error fetching tags:", error)
      toast({
        title: "Error",
        description: "Failed to fetch tags",
        variant: "destructive",
      })
    }
  }

  // Tag management handlers
  const handleCreateTag = async () => {
    if (!newTag.name.trim()) {
      toast({
        title: "Error",
        description: "Tag name is required",
        variant: "destructive",
      })
      return
    }

    try {
      const response = await fetch("/api/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newTag.name,
          tag_type: newTag.tag_type,
          scope_category_id: newTag.category_filter || null,
          color_hex: newTag.color_hex,
        }),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "Tag created successfully",
        })
        setIsAddTagOpen(false)
        setNewTag({ name: "", tag_type: "subcategory", category_filter: "", color_hex: "#64748b" })
        fetchTags()
      } else {
        const error = await response.json()
        toast({
          title: "Error",
          description: error.error || "Failed to create tag",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create tag",
        variant: "destructive",
      })
    }
  }

  const handleUpdateTag = async () => {
    if (!editingTag) return

    try {
      const response = await fetch(`/api/tags/${editingTag.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editingTag.tag_name,
          is_active: editingTag.is_active,
        }),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "Tag updated successfully",
        })
        setIsEditTagOpen(false)
        setEditingTag(null)
        fetchTags()
      } else {
        const error = await response.json()
        toast({
          title: "Error",
          description: error.error || "Failed to update tag",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update tag",
        variant: "destructive",
      })
    }
  }

  const handleToggleTagStatus = async (tag: any) => {
    try {
      const response = await fetch(`/api/tags/${tag.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          is_active: !tag.is_active,
        }),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: `Tag ${!tag.is_active ? "enabled" : "disabled"} successfully`,
        })
        fetchTags()
      } else {
        const error = await response.json()
        toast({
          title: "Error",
          description: error.error || "Failed to update tag status",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update tag status",
        variant: "destructive",
      })
    }
  }

  const openEditTagDialog = (tag: any) => {
    setEditingTag({ ...tag })
    setIsEditTagOpen(true)
  }

  useEffect(() => {
    // Fetch initial data on mount
    fetchLocationTemplates()
  }, [])

  // Filter tags based on search term and category
  useEffect(() => {
    let filtered = tags

    // Filter by search term
    if (tagSearchTerm) {
      filtered = filtered.filter((tag) => tag.tag_name.toLowerCase().includes(tagSearchTerm.toLowerCase()))
    }

    // Filter by category
    if (selectedTagCategory !== "all") {
      filtered = filtered.filter((tag) => {
        if (selectedTagCategory === "global") {
          return !tag.category_filter
        }
        return tag.category_filter === selectedTagCategory
      })
    }

    setFilteredTags(filtered)
  }, [tags, tagSearchTerm, selectedTagCategory])

  // Fetch tags when the 'tags' tab is active
  useEffect(() => {
    if (activeTab === "tags") {
      fetchTags()
    }
  }, [activeTab])

  console.log("[v0] Admin page rendering")

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <div className="flex-1 flex flex-col">
        <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-[1600px] mx-auto space-y-6">
            {/* Page Header */}
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-muted rounded-lg">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">System Administration</h1>
                  <p className="text-muted-foreground">Audit logs, security settings, and system configuration</p>
                </div>
              </div>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="inline-flex h-auto w-full flex-nowrap overflow-x-auto lg:grid lg:grid-cols-10 lg:w-auto">
                <TabsTrigger value="dashboard" className="whitespace-nowrap">
                  Dashboard
                </TabsTrigger>
                <TabsTrigger value="system-defaults" className="whitespace-nowrap">
                  System Defaults
                </TabsTrigger>
                <TabsTrigger value="security" className="whitespace-nowrap">
                  Security & Access
                </TabsTrigger>
                <TabsTrigger value="api-config" className="whitespace-nowrap">
                  API Configuration
                </TabsTrigger>
                <TabsTrigger value="env-vars" className="whitespace-nowrap">
                  Environment Variables
                </TabsTrigger>
                <TabsTrigger value="lookups" className="whitespace-nowrap">
                  Lookup Values
                </TabsTrigger>
                <TabsTrigger value="tags" className="whitespace-nowrap">
                  Tags
                </TabsTrigger>
                <TabsTrigger value="location-rules" className="whitespace-nowrap">
                  Location Rules
                </TabsTrigger>
                <TabsTrigger value="data-governance" className="whitespace-nowrap">
                  Data Governance
                </TabsTrigger>
                <TabsTrigger value="audit-log" className="whitespace-nowrap">
                  Audit Log
                </TabsTrigger>
              </TabsList>

              <TabsContent value="data-governance" className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">Data Governance & Retention</h3>
                  <p className="text-sm text-muted-foreground">
                    Configure data lifecycle policies, backup schedules, and export controls
                  </p>
                </div>

                {/* Data Retention Policies */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Archive className="w-5 h-5 text-primary" />
                      <CardTitle>Data Retention Policies</CardTitle>
                    </div>
                    <CardDescription>
                      Configure how long different types of data are retained before archival or deletion
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="audit-retention">Audit Logs Retention *</Label>
                        <Select defaultValue="7">
                          <SelectTrigger id="audit-retention">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1">1 Year</SelectItem>
                            <SelectItem value="3">3 Years</SelectItem>
                            <SelectItem value="5">5 Years</SelectItem>
                            <SelectItem value="7">7 Years (Recommended)</SelectItem>
                            <SelectItem value="10">10 Years</SelectItem>
                            <SelectItem value="permanent">Permanent</SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground">
                          Regulatory compliance: IPSAS recommends 7 years minimum
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="disposal-retention">Disposal Records Retention *</Label>
                        <Select defaultValue="10">
                          <SelectTrigger id="disposal-retention">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="5">5 Years</SelectItem>
                            <SelectItem value="7">7 Years</SelectItem>
                            <SelectItem value="10">10 Years (Recommended)</SelectItem>
                            <SelectItem value="permanent">Permanent</SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground">Keep disposal approvals and gain/loss records</p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="verification-retention">Verification Exercise Data *</Label>
                        <Select defaultValue="5">
                          <SelectTrigger id="verification-retention">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="3">3 Years</SelectItem>
                            <SelectItem value="5">5 Years (Recommended)</SelectItem>
                            <SelectItem value="7">7 Years</SelectItem>
                            <SelectItem value="permanent">Permanent</SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground">Field photos and exception reports</p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="document-retention">Supporting Documents *</Label>
                        <Select defaultValue="permanent">
                          <SelectTrigger id="document-retention">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="7">7 Years</SelectItem>
                            <SelectItem value="10">10 Years</SelectItem>
                            <SelectItem value="permanent">Permanent (Recommended)</SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground">
                          Purchase orders, valuation certificates, title deeds
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 pt-4 border-t">
                      <Switch id="auto-archive" defaultChecked />
                      <div className="space-y-0.5">
                        <Label htmlFor="auto-archive" className="cursor-pointer">
                          Enable Automatic Archival
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          Automatically move expired data to cold storage based on retention policies
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Backup & Recovery */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Database className="w-5 h-5 text-primary" />
                      <CardTitle>Backup & Recovery</CardTitle>
                    </div>
                    <CardDescription>Configure automated backup schedules and recovery procedures</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="backup-frequency">Backup Frequency *</Label>
                        <Select defaultValue="daily">
                          <SelectTrigger id="backup-frequency">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="hourly">Hourly</SelectItem>
                            <SelectItem value="daily">Daily (Recommended)</SelectItem>
                            <SelectItem value="weekly">Weekly</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="backup-time">Backup Time</Label>
                        <Input id="backup-time" type="time" defaultValue="02:00" />
                        <p className="text-xs text-muted-foreground">Scheduled during low-activity hours</p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="backup-retention">Backup Retention Period *</Label>
                        <Select defaultValue="30">
                          <SelectTrigger id="backup-retention">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="7">7 Days</SelectItem>
                            <SelectItem value="30">30 Days (Recommended)</SelectItem>
                            <SelectItem value="90">90 Days</SelectItem>
                            <SelectItem value="365">1 Year</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="backup-location">Backup Location</Label>
                        <Input id="backup-location" defaultValue="Azure Blob Storage" disabled />
                        <p className="text-xs text-muted-foreground">Managed by IT Infrastructure</p>
                      </div>
                    </div>

                    <div className="space-y-3 pt-4 border-t">
                      <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className="w-5 h-5 text-green-600" />
                          <div>
                            <p className="text-sm font-medium text-foreground">Last Backup</p>
                            <p className="text-xs text-muted-foreground">Today at 02:00 AM - 2.3 GB</p>
                          </div>
                        </div>
                        <Button size="sm" variant="outline">
                          <Download className="w-4 h-4 mr-2" />
                          Download
                        </Button>
                      </div>

                      <Button variant="outline" className="w-full bg-transparent">
                        <Database className="w-4 h-4 mr-2" />
                        Trigger Manual Backup Now
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Data Export Controls */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Download className="w-5 h-5 text-primary" />
                      <CardTitle>Data Export Controls</CardTitle>
                    </div>
                    <CardDescription>Manage permissions and restrictions for data export operations</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-foreground">Asset Register Export</p>
                          <p className="text-xs text-muted-foreground">Allow users to export full asset register</p>
                        </div>
                        <Switch defaultChecked />
                      </div>

                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-foreground">Financial Reports Export</p>
                          <p className="text-xs text-muted-foreground">IPSAS schedules and depreciation reports</p>
                        </div>
                        <Switch defaultChecked />
                      </div>

                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-foreground">Audit Log Export</p>
                          <p className="text-xs text-muted-foreground">Restrict to Super Admin and Auditors only</p>
                        </div>
                        <Switch defaultChecked />
                      </div>

                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-foreground">Verification Photos Export</p>
                          <p className="text-xs text-muted-foreground">Include photos in verification reports</p>
                        </div>
                        <Switch defaultChecked />
                      </div>

                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-foreground">Watermark Exported Documents</p>
                          <p className="text-xs text-muted-foreground">Add agency name and export timestamp to PDFs</p>
                        </div>
                        <Switch defaultChecked />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Save Button */}
                <div className="flex items-center justify-between pt-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Lock className="w-4 h-4" />
                    <span>All changes are logged as Admin Actions in the Audit Trail</span>
                  </div>
                  <Button size="lg">
                    <Save className="w-4 h-4 mr-2" />
                    Save Data Governance Settings
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="audit-log" className="space-y-6">
                {/* Immutability Banner */}
                <Card className="border-blue-500/20 bg-blue-50/50 dark:bg-blue-950/20">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <Lock className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                      <div>
                        <p className="font-semibold text-blue-900 dark:text-blue-100">Immutable Audit Trail</p>
                        <p className="text-sm text-blue-800 dark:text-blue-200 mt-1">
                          All audit records are read-only and tamper-proof. This log provides a complete, permanent
                          history of all system activities for governance and compliance purposes.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Filter Panel */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Filter Audit Log</CardTitle>
                        <CardDescription>Apply filters to search audit records</CardDescription>
                      </div>
                      {hasActiveFilters && (
                        <Button variant="ghost" size="sm" onClick={clearFilters}>
                          <X className="w-4 h-4 mr-2" />
                          Clear Filters
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="date-from">Date From</Label>
                        <Input
                          id="date-from"
                          type="date"
                          value={dateFrom}
                          onChange={(e) => setDateFrom(e.target.value)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="date-to">Date To</Label>
                        <Input id="date-to" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="user">User/Actor</Label>
                        <Select value={selectedUser} onValueChange={setSelectedUser}>
                          <SelectTrigger id="user">
                            <SelectValue placeholder="All users" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All users</SelectItem>
                            {users.map((user) => (
                              <SelectItem key={user} value={user}>
                                {user}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="module">Module</Label>
                        <Select value={selectedModule} onValueChange={setSelectedModule}>
                          <SelectTrigger id="module">
                            <SelectValue placeholder="All modules" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All modules</SelectItem>
                            {modules.map((module) => (
                              <SelectItem key={module} value={module}>
                                {module}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="object-id">Object ID</Label>
                        <Input
                          id="object-id"
                          placeholder="e.g., AST-0045"
                          value={objectId}
                          onChange={(e) => setObjectId(e.target.value)}
                        />
                      </div>

                      <div className="flex items-end">
                        <Button className="w-full">
                          <Search className="w-4 h-4 mr-2" />
                          Apply Filters
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Audit Records Table */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Audit Records</CardTitle>
                        <CardDescription>Showing {auditEntries.length} entries</CardDescription>
                      </div>
                      <Button variant="outline" onClick={handleExport}>
                        <Download className="w-4 h-4 mr-2" />
                        Export
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-[180px]">Timestamp</TableHead>
                            <TableHead>User/System</TableHead>
                            <TableHead>Action</TableHead>
                            <TableHead>Module</TableHead>
                            <TableHead>Object ID/Name</TableHead>
                            <TableHead className="text-right">Details</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {auditEntries.map((entry) => (
                            <TableRow key={entry.id} className="hover:bg-muted/50">
                              <TableCell className="font-mono text-sm">{entry.timestamp}</TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  {entry.user === "System Admin" || entry.user === "Admin User" ? (
                                    <Shield className="w-4 h-4 text-orange-500" />
                                  ) : (
                                    <div className="w-4 h-4" />
                                  )}
                                  <span>{entry.user}</span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline">{entry.action}</Badge>
                              </TableCell>
                              <TableCell>{entry.module}</TableCell>
                              <TableCell>
                                <div>
                                  <p className="font-medium text-sm">{entry.objectId}</p>
                                  <p className="text-xs text-muted-foreground">{entry.objectName}</p>
                                </div>
                              </TableCell>
                              <TableCell className="text-right">
                                <Button variant="ghost" size="sm" onClick={() => handleInspect(entry)}>
                                  <Eye className="w-4 h-4 mr-1" />
                                  Inspect
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* System Settings Tab */}
              <TabsContent value="settings" className="space-y-6">
                <Card className="border-amber-500/20 bg-amber-50/50 dark:bg-amber-950/20">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5" />
                      <div>
                        <p className="font-semibold text-amber-900 dark:text-amber-100">
                          Configuration Changes Are Logged
                        </p>
                        <p className="text-sm text-amber-800 dark:text-amber-200 mt-1">
                          Your changes will be logged in the Audit Trail as an Admin Action for governance purposes.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Financial Settings */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Financial Settings</CardTitle>
                      <CardDescription>Configure depreciation and financial rules</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="dep-frequency">Depreciation Frequency</Label>
                        <Select defaultValue="monthly">
                          <SelectTrigger id="dep-frequency">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="monthly">Monthly</SelectItem>
                            <SelectItem value="quarterly">Quarterly</SelectItem>
                            <SelectItem value="annually">Annually</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="useful-life">Default Useful Life (Years)</Label>
                        <Input id="useful-life" type="number" defaultValue="5" />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="threshold">Capitalization Threshold (₦)</Label>
                        <Input id="threshold" type="number" defaultValue="50000" />
                        <p className="text-xs text-muted-foreground">
                          Assets below this value are expensed immediately
                        </p>
                      </div>

                      <Button className="w-full">
                        <Save className="w-4 h-4 mr-2" />
                        Save Financial Settings
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Data Retention */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Data Retention & Archival</CardTitle>
                      <CardDescription>Configure data archival policies</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="archive-age">Archive Audit Logs Older Than</Label>
                        <Select defaultValue="5">
                          <SelectTrigger id="archive-age">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1">1 Year</SelectItem>
                            <SelectItem value="3">3 Years</SelectItem>
                            <SelectItem value="5">5 Years</SelectItem>
                            <SelectItem value="7">7 Years</SelectItem>
                            <SelectItem value="10">10 Years</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="backup-frequency">Backup Frequency</Label>
                        <Select defaultValue="daily">
                          <SelectTrigger id="backup-frequency">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="daily">Daily</SelectItem>
                            <SelectItem value="weekly">Weekly</SelectItem>
                            <SelectItem value="monthly">Monthly</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="retention-period">Data Retention Period</Label>
                        <Select defaultValue="indefinite">
                          <SelectTrigger id="retention-period">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="indefinite">Indefinite</SelectItem>
                            <SelectItem value="10">10 Years</SelectItem>
                            <SelectItem value="7">7 Years</SelectItem>
                            <SelectItem value="5">5 Years</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <Button className="w-full">
                        <Save className="w-4 h-4 mr-2" />
                        Save Retention Settings
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Security Tab */}
              <TabsContent value="security" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Role & Permission Manager */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Role & Permission Manager</CardTitle>
                      <CardDescription>Configure user roles and access permissions</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <p className="font-medium">System Administrator</p>
                            <p className="text-sm text-muted-foreground">Full system access</p>
                          </div>
                          <Button variant="outline" size="sm">
                            Edit
                          </Button>
                        </div>

                        <div className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <p className="font-medium">Asset Manager</p>
                            <p className="text-sm text-muted-foreground">Manage assets and registers</p>
                          </div>
                          <Button variant="outline" size="sm">
                            Edit
                          </Button>
                        </div>

                        <div className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <p className="font-medium">Finance Officer</p>
                            <p className="text-sm text-muted-foreground">Financial reports and approvals</p>
                          </div>
                          <Button variant="outline" size="sm">
                            Edit
                          </Button>
                        </div>

                        <div className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <p className="font-medium">Auditor (Read-Only)</p>
                            <p className="text-sm text-muted-foreground">View-only access</p>
                          </div>
                          <Button variant="outline" size="sm">
                            Edit
                          </Button>
                        </div>
                      </div>

                      <Button className="w-full bg-transparent" variant="outline">
                        Add New Role
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Password Rules */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Password Rules</CardTitle>
                      <CardDescription>Configure password security requirements</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="min-length">Minimum Password Length</Label>
                        <Input id="min-length" type="number" defaultValue="8" min="6" max="32" />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="expiry">Password Expiry (Days)</Label>
                        <Input id="expiry" type="number" defaultValue="90" />
                      </div>

                      <div className="space-y-3">
                        <Label>Password Requirements</Label>
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <input type="checkbox" id="uppercase" defaultChecked className="rounded" />
                            <label htmlFor="uppercase" className="text-sm cursor-pointer">
                              Require uppercase letters
                            </label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <input type="checkbox" id="lowercase" defaultChecked className="rounded" />
                            <label htmlFor="lowercase" className="text-sm cursor-pointer">
                              Require lowercase letters
                            </label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <input type="checkbox" id="numbers" defaultChecked className="rounded" />
                            <label htmlFor="numbers" className="text-sm cursor-pointer">
                              Require numbers
                            </label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <input type="checkbox" id="special" defaultChecked className="rounded" />
                            <label htmlFor="special" className="text-sm cursor-pointer">
                              Require special characters
                            </label>
                          </div>
                        </div>
                      </div>

                      <Button className="w-full">
                        <Save className="w-4 h-4 mr-2" />
                        Save Password Rules
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="api-config" className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">API Configuration</h3>
                  <p className="text-sm text-muted-foreground">
                    Configure backend API endpoints, authentication credentials, and integration settings
                  </p>
                </div>

                {/* Security Warning */}
                <Card className="border-red-500/20 bg-red-50/50 dark:bg-red-950/20">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <Lock className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-semibold text-red-900 dark:text-red-100">
                          Sensitive Configuration - Admin Access Only
                        </p>
                        <p className="text-sm text-red-800 dark:text-red-200 mt-1">
                          API credentials and URLs are encrypted at rest. All configuration changes are logged in the
                          Audit Trail. Never share API keys or credentials.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Base API Configuration */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Server className="w-5 h-5 text-primary" />
                      <CardTitle>Base API Configuration</CardTitle>
                    </div>
                    <CardDescription>Configure the primary backend API server settings</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="api-base-url">Base API URL *</Label>
                        <Input
                          id="api-base-url"
                          type="url"
                          placeholder="https://api.fams.gov.ng"
                          defaultValue="https://api.fams.gov.ng"
                        />
                        <p className="text-xs text-muted-foreground">Primary backend API endpoint (include protocol)</p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="api-timeout">Request Timeout (seconds)</Label>
                        <Input id="api-timeout" type="number" defaultValue="30" min="5" max="300" />
                        <p className="text-xs text-muted-foreground">Maximum time to wait for API responses</p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="api-retry">Retry Attempts</Label>
                        <Input id="api-retry" type="number" defaultValue="3" min="0" max="10" />
                        <p className="text-xs text-muted-foreground">Number of retry attempts for failed requests</p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="api-version">API Version</Label>
                        <Select defaultValue="v1">
                          <SelectTrigger id="api-version">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="v1">v1 (Current)</SelectItem>
                            <SelectItem value="v2">v2 (Beta)</SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground">API version to use for requests</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 pt-4 border-t">
                      <Switch id="api-ssl-verify" defaultChecked />
                      <div className="space-y-0.5">
                        <Label htmlFor="api-ssl-verify" className="cursor-pointer">
                          Enable SSL Certificate Verification
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          Verify SSL certificates for secure connections (recommended for production)
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t">
                      <div className="flex items-center gap-2">
                        {apiTestResults["base"] === "testing" && (
                          <RefreshCw className="w-4 h-4 text-blue-600 animate-spin" />
                        )}
                        {apiTestResults["base"] === "success" && <CheckCircle2 className="w-4 h-4 text-green-600" />}
                        {apiTestResults["base"] === "error" && <AlertTriangle className="w-4 h-4 text-red-600" />}
                        {apiTestResults["base"] && (
                          <span className="text-sm text-muted-foreground">
                            {apiTestResults["base"] === "testing" && "Testing connection..."}
                            {apiTestResults["base"] === "success" && "Connection successful"}
                            {apiTestResults["base"] === "error" && "Connection failed"}
                          </span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          onClick={() => testApiConnection("base")}
                          disabled={apiTestResults["base"] === "testing"}
                        >
                          <RefreshCw className="w-4 h-4 mr-2" />
                          Test Connection
                        </Button>
                        <Button>
                          <Save className="w-4 h-4 mr-2" />
                          Save
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Authentication Configuration */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Key className="w-5 h-5 text-primary" />
                      <CardTitle>Authentication & API Keys</CardTitle>
                    </div>
                    <CardDescription>Configure API authentication methods and credentials</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="auth-method">Authentication Method *</Label>
                      <Select defaultValue="bearer">
                        <SelectTrigger id="auth-method">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="bearer">Bearer Token (Recommended)</SelectItem>
                          <SelectItem value="apikey">API Key</SelectItem>
                          <SelectItem value="oauth">OAuth 2.0</SelectItem>
                          <SelectItem value="basic">Basic Authentication</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">Authentication method for API requests</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="api-key">API Key / Token *</Label>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Input
                            id="api-key"
                            type={showApiKeys["main"] ? "text" : "password"}
                            placeholder="sk_live_••••••••••••••••"
                            defaultValue="sk_live_aBcDeFgHiJkLmNoPqRsTuVwXyZ123456"
                          />
                        </div>
                        <Button variant="outline" size="icon" onClick={() => toggleApiKeyVisibility("main")}>
                          {showApiKeys["main"] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground">Primary API key for backend authentication</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="refresh-token">Refresh Token (Optional)</Label>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Input
                            id="refresh-token"
                            type={showApiKeys["refresh"] ? "text" : "password"}
                            placeholder="rt_live_••••••••••••••••"
                          />
                        </div>
                        <Button variant="outline" size="icon" onClick={() => toggleApiKeyVisibility("refresh")}>
                          {showApiKeys["refresh"] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground">Token for refreshing expired access tokens</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t">
                      <div className="space-y-2">
                        <Label htmlFor="token-expiry">Token Expiry (minutes)</Label>
                        <Input id="token-expiry" type="number" defaultValue="60" min="5" max="1440" />
                        <p className="text-xs text-muted-foreground">Access token validity period</p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="refresh-before">Refresh Before Expiry (minutes)</Label>
                        <Input id="refresh-before" type="number" defaultValue="5" min="1" max="30" />
                        <p className="text-xs text-muted-foreground">Refresh token this many minutes before expiry</p>
                      </div>
                    </div>

                    <div className="flex justify-end pt-4 border-t">
                      <Button>
                        <Save className="w-4 h-4 mr-2" />
                        Save Authentication Settings
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Endpoint Configuration */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Link className="w-5 h-5 text-primary" />
                        <div>
                          <CardTitle>API Endpoint Configuration</CardTitle>
                          <CardDescription>Configure specific endpoints for different modules</CardDescription>
                        </div>
                      </div>
                      <Button size="sm" variant="outline">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Custom Endpoint
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Module</TableHead>
                          <TableHead>Endpoint Path</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {[
                          { module: "Assets", path: "/api/v1/assets", status: "active" },
                          { module: "Depreciation", path: "/api/v1/depreciation", status: "active" },
                          { module: "Disposal", path: "/api/v1/disposal", status: "active" },
                          { module: "Transfer", path: "/api/v1/transfer", status: "active" },
                          { module: "Revaluation", path: "/api/v1/revaluation", status: "active" },
                          { module: "Verification", path: "/api/v1/verification", status: "active" },
                          { module: "Reports", path: "/api/v1/reports", status: "active" },
                          { module: "Audit", path: "/api/v1/audit", status: "active" },
                          { module: "Authentication", path: "/api/v1/auth", status: "active" },
                          { module: "File Upload", path: "/api/v1/upload", status: "active" },
                        ].map((endpoint, idx) => (
                          <TableRow key={idx}>
                            <TableCell className="font-medium">{endpoint.module}</TableCell>
                            <TableCell className="font-mono text-xs">{endpoint.path}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Badge variant={endpoint.status === "active" ? "default" : "secondary"}>
                                  {endpoint.status}
                                </Badge>
                                {apiTestResults[endpoint.module] === "testing" && (
                                  <RefreshCw className="w-3 h-3 text-blue-600 animate-spin" />
                                )}
                                {apiTestResults[endpoint.module] === "success" && (
                                  <CheckCircle2 className="w-3 h-3 text-green-600" />
                                )}
                                {apiTestResults[endpoint.module] === "error" && (
                                  <AlertTriangle className="w-3 h-3 text-red-600" />
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-2">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => testApiConnection(endpoint.module)}
                                  disabled={apiTestResults[endpoint.module] === "testing"}
                                >
                                  <RefreshCw className="w-4 h-4" />
                                </Button>
                                <Button size="sm" variant="ghost">
                                  <Edit2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>

                {/* Advanced Settings */}
                <Card>
                  <CardHeader>
                    <CardTitle>Advanced API Settings</CardTitle>
                    <CardDescription>Configure caching, rate limiting, and error handling</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="cache-duration">Response Cache Duration (seconds)</Label>
                        <Input id="cache-duration" type="number" defaultValue="300" min="0" max="3600" />
                        <p className="text-xs text-muted-foreground">
                          Cache API responses for this duration (0 to disable)
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="rate-limit">Rate Limit (requests/minute)</Label>
                        <Input id="rate-limit" type="number" defaultValue="100" min="10" max="1000" />
                        <p className="text-xs text-muted-foreground">Maximum API requests per minute per user</p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="max-file-size">Max File Upload Size (MB)</Label>
                        <Input id="max-file-size" type="number" defaultValue="10" min="1" max="100" />
                        <p className="text-xs text-muted-foreground">Maximum file size for uploads</p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="batch-size">Batch Request Size</Label>
                        <Input id="batch-size" type="number" defaultValue="50" min="10" max="500" />
                        <p className="text-xs text-muted-foreground">Maximum items per batch operation</p>
                      </div>
                    </div>

                    <div className="space-y-3 pt-4 border-t">
                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-foreground">Enable Response Compression</p>
                          <p className="text-xs text-muted-foreground">Compress API responses using gzip</p>
                        </div>
                        <Switch defaultChecked />
                      </div>

                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-foreground">Enable Request Logging</p>
                          <p className="text-xs text-muted-foreground">Log all API requests for debugging</p>
                        </div>
                        <Switch defaultChecked />
                      </div>

                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-foreground">Automatic Error Retry</p>
                          <p className="text-xs text-muted-foreground">Automatically retry failed requests</p>
                        </div>
                        <Switch defaultChecked />
                      </div>

                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-foreground">Offline Mode Support</p>
                          <p className="text-xs text-muted-foreground">Queue requests when offline</p>
                        </div>
                        <Switch />
                      </div>
                    </div>

                    <div className="flex justify-end pt-4 border-t">
                      <Button>
                        <Save className="w-4 h-4 mr-2" />
                        Save Advanced Settings
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Test All Connections */}
                <Card className="border-blue-500/20 bg-blue-50/50 dark:bg-blue-950/20">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-start gap-3">
                        <Info className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        <div>
                          <p className="font-semibold text-blue-900 dark:text-blue-100">Test API Configuration</p>
                          <p className="text-sm text-blue-800 dark:text-blue-200 mt-1">
                            Verify all API endpoints are accessible and authentication is working correctly before
                            saving changes.
                          </p>
                        </div>
                      </div>
                      <Button variant="default" size="lg">
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Test All Connections
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Environment Variables Tab */}
              <TabsContent value="env-vars" className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">Environment Variables Configuration</h3>
                  <p className="text-sm text-muted-foreground">
                    Manage system-wide environment variables for API endpoints, credentials, and feature flags
                  </p>
                </div>

                {/* Critical Security Warning */}
                <Card className="border-red-500/20 bg-red-50/50 dark:bg-red-950/20">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <Lock className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="font-semibold text-red-900 dark:text-red-100">
                          Critical Security Area - Handle with Extreme Care
                        </p>
                        <p className="text-sm text-red-800 dark:text-red-200 mt-1">
                          Environment variables contain sensitive credentials and system configuration. All changes are
                          encrypted, logged in the Audit Trail, and require administrator privileges. Server restart may
                          be required for changes to take effect.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Environment Variable Groups */}
                <Tabs defaultValue="api" className="space-y-4">
                  <TabsList className="inline-flex h-auto w-full flex-nowrap overflow-x-auto lg:grid lg:grid-cols-5">
                    <TabsTrigger value="api" className="whitespace-nowrap">
                      API & Services
                    </TabsTrigger>
                    <TabsTrigger value="database" className="whitespace-nowrap">
                      Database
                    </TabsTrigger>
                    <TabsTrigger value="auth" className="whitespace-nowrap">
                      Authentication
                    </TabsTrigger>
                    <TabsTrigger value="integrations" className="whitespace-nowrap">
                      Integrations
                    </TabsTrigger>
                    <TabsTrigger value="features" className="whitespace-nowrap">
                      Feature Flags
                    </TabsTrigger>
                  </TabsList>

                  {/* API & Services Variables */}
                  <TabsContent value="api" className="space-y-4">
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle>API Endpoints & Services</CardTitle>
                            <CardDescription>Configure backend API URLs and service endpoints</CardDescription>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setNewEnvVar({ ...newEnvVar, category: "api" })
                              setIsAddingEnvVar(true)
                            }}
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            Add Variable
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {/* API Base URL */}
                          <div className="p-4 border rounded-lg space-y-3">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <Label className="font-mono text-sm">NEXT_PUBLIC_API_URL</Label>
                                  <Badge variant="secondary" className="text-xs">
                                    Public
                                  </Badge>
                                  <Badge variant="outline" className="text-xs">
                                    Required
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">Base URL for backend API services</p>
                              </div>
                              <div className="flex gap-2">
                                <Button variant="ghost" size="sm">
                                  <Edit2 className="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="sm">
                                  <Copy className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Input
                                defaultValue="https://api.fams.gov.ng"
                                className="font-mono text-sm"
                                placeholder="https://api.example.com"
                              />
                              <Button variant="outline" size="sm">
                                Test
                              </Button>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <CheckCircle2 className="w-3 h-3 text-green-600" />
                              <span>Last verified: 2 hours ago</span>
                            </div>
                          </div>

                          {/* API Version */}
                          <div className="p-4 border rounded-lg space-y-3">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <Label className="font-mono text-sm">NEXT_PUBLIC_API_VERSION</Label>
                                  <Badge variant="secondary" className="text-xs">
                                    Public
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">API version to use (v1, v2, etc.)</p>
                              </div>
                              <div className="flex gap-2">
                                <Button variant="ghost" size="sm">
                                  <Edit2 className="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="sm">
                                  <Trash2 className="w-4 h-4 text-red-600" />
                                </Button>
                              </div>
                            </div>
                            <Input defaultValue="v1" className="font-mono text-sm" placeholder="v1" />
                          </div>

                          {/* API Timeout */}
                          <div className="p-4 border rounded-lg space-y-3">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <Label className="font-mono text-sm">API_TIMEOUT</Label>
                                  <Badge variant="default" className="text-xs">
                                    Server
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                  Request timeout in milliseconds (default: 30000)
                                </p>
                              </div>
                              <Button variant="ghost" size="sm">
                                <Edit2 className="w-4 h-4" />
                              </Button>
                            </div>
                            <Input
                              defaultValue="30000"
                              type="number"
                              className="font-mono text-sm"
                              placeholder="30000"
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  {/* Database Variables */}
                  <TabsContent value="database" className="space-y-4">
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle>Database Configuration</CardTitle>
                            <CardDescription>Database connection strings and credentials</CardDescription>
                          </div>
                          <Button variant="outline" size="sm">
                            <Plus className="w-4 h-4 mr-2" />
                            Add Variable
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {/* Database URL */}
                          <div className="p-4 border rounded-lg space-y-3">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <Label className="font-mono text-sm">DATABASE_URL</Label>
                                  <Badge variant="default" className="text-xs">
                                    Server
                                  </Badge>
                                  <Badge variant="destructive" className="text-xs">
                                    Secret
                                  </Badge>
                                  <Badge variant="outline" className="text-xs">
                                    Required
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">PostgreSQL connection string</p>
                              </div>
                              <div className="flex gap-2">
                                <Button variant="ghost" size="sm">
                                  <Eye className="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="sm">
                                  <Edit2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Input
                                type="password"
                                defaultValue="postgresql://user:****@localhost:5432/fams"
                                className="font-mono text-sm"
                                placeholder="postgresql://..."
                              />
                              <Button variant="outline" size="sm">
                                Test
                              </Button>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <CheckCircle2 className="w-3 h-3 text-green-600" />
                              <span>Connection verified</span>
                            </div>
                          </div>

                          {/* Database Pool Size */}
                          <div className="p-4 border rounded-lg space-y-3">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <Label className="font-mono text-sm">DATABASE_POOL_SIZE</Label>
                                  <Badge variant="default" className="text-xs">
                                    Server
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                  Maximum database connection pool size
                                </p>
                              </div>
                              <Button variant="ghost" size="sm">
                                <Edit2 className="w-4 h-4" />
                              </Button>
                            </div>
                            <Input defaultValue="20" type="number" className="font-mono text-sm" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  {/* Authentication Variables */}
                  <TabsContent value="auth" className="space-y-4">
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle>Authentication & Security</CardTitle>
                            <CardDescription>JWT secrets, session keys, and OAuth credentials</CardDescription>
                          </div>
                          <Button variant="outline" size="sm">
                            <Plus className="w-4 h-4 mr-2" />
                            Add Variable
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {/* JWT Secret */}
                          <div className="p-4 border rounded-lg space-y-3">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <Label className="font-mono text-sm">JWT_SECRET</Label>
                                  <Badge variant="default" className="text-xs">
                                    Server
                                  </Badge>
                                  <Badge variant="destructive" className="text-xs">
                                    Secret
                                  </Badge>
                                  <Badge variant="outline" className="text-xs">
                                    Required
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">Secret key for JWT token signing</p>
                              </div>
                              <div className="flex gap-2">
                                <Button variant="ghost" size="sm">
                                  <Eye className="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="sm">
                                  <RefreshCw className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                            <Input
                              type="password"
                              defaultValue="••••••••••••••••••••••••••••••••"
                              className="font-mono text-sm"
                            />
                            <div className="flex items-center gap-2">
                              <Button variant="outline" size="sm">
                                <RefreshCw className="w-4 h-4 mr-2" />
                                Generate New Secret
                              </Button>
                              <p className="text-xs text-amber-600 dark:text-amber-400">
                                Will invalidate all existing sessions
                              </p>
                            </div>
                          </div>

                          {/* Session Timeout */}
                          <div className="p-4 border rounded-lg space-y-3">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <Label className="font-mono text-sm">SESSION_TIMEOUT</Label>
                                  <Badge variant="default" className="text-xs">
                                    Server
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                  Session timeout in seconds (default: 1800)
                                </p>
                              </div>
                              <Button variant="ghost" size="sm">
                                <Edit2 className="w-4 h-4" />
                              </Button>
                            </div>
                            <Input defaultValue="1800" type="number" className="font-mono text-sm" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  {/* Integration Variables */}
                  <TabsContent value="integrations" className="space-y-4">
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle>Third-Party Integrations</CardTitle>
                            <CardDescription>API keys for external services and integrations</CardDescription>
                          </div>
                          <Button variant="outline" size="sm">
                            <Plus className="w-4 h-4 mr-2" />
                            Add Variable
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {/* Email Service */}
                          <div className="p-4 border rounded-lg space-y-3">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <Label className="font-mono text-sm">SMTP_HOST</Label>
                                  <Badge variant="default" className="text-xs">
                                    Server
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                  SMTP server for email notifications
                                </p>
                              </div>
                              <Button variant="ghost" size="sm">
                                <Edit2 className="w-4 h-4" />
                              </Button>
                            </div>
                            <Input defaultValue="smtp.gov.ng" className="font-mono text-sm" />
                          </div>

                          {/* File Storage */}
                          <div className="p-4 border rounded-lg space-y-3">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <Label className="font-mono text-sm">STORAGE_BUCKET</Label>
                                  <Badge variant="default" className="text-xs">
                                    Server
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                  Cloud storage bucket for asset documents
                                </p>
                              </div>
                              <Button variant="ghost" size="sm">
                                <Edit2 className="w-4 h-4" />
                              </Button>
                            </div>
                            <Input defaultValue="fams-documents" className="font-mono text-sm" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  {/* Feature Flags */}
                  <TabsContent value="features" className="space-y-4">
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle>Feature Flags & Toggles</CardTitle>
                            <CardDescription>Enable or disable system features dynamically</CardDescription>
                          </div>
                          <Button variant="outline" size="sm">
                            <Plus className="w-4 h-4 mr-2" />
                            Add Flag
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {/* Enable Bulk Upload */}
                          <div className="p-4 border rounded-lg">
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <Label className="font-mono text-sm">enableBulkOperations</Label>
                                  <Badge variant="secondary" className="text-xs">
                                    Public
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                  Allow users to bulk upload assets via CSV/Excel
                                </p>
                              </div>
                              <Switch
                                defaultChecked
                                onCheckedChange={(checked) => handleFeatureFlagToggle("enableBulkOperations", checked)}
                                disabled={flagLoading}
                              />
                            </div>
                          </div>

                          {/* Enable Revaluation */}
                          <div className="p-4 border rounded-lg">
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <Label className="font-mono text-sm">enableAssetRevaluation</Label>
                                  <Badge variant="secondary" className="text-xs">
                                    Public
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">Enable asset revaluation workflow</p>
                              </div>
                              <Switch
                                defaultChecked
                                onCheckedChange={(checked) =>
                                  handleFeatureFlagToggle("enableAssetRevaluation", checked)
                                }
                                disabled={flagLoading}
                              />
                            </div>
                          </div>

                          {/* Enable WebSockets */}
                          <div className="p-4 border rounded-lg">
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <Label className="font-mono text-sm">enableWebSockets</Label>
                                  <Badge variant="secondary" className="text-xs">
                                    Public
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                  Enable real-time updates via WebSocket connections
                                </p>
                              </div>
                              <Switch
                                defaultChecked={false}
                                onCheckedChange={(checked) => handleFeatureFlagToggle("enableWebSockets", checked)}
                                disabled={flagLoading}
                              />
                            </div>
                          </div>

                          {/* Beta AI Assistant */}
                          <div className="p-4 border rounded-lg">
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <Label className="font-mono text-sm">betaAIAssistant</Label>
                                  <Badge variant="outline" className="text-xs border-purple-500 text-purple-700">
                                    Beta
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                  AI-powered assistant for asset management (experimental)
                                </p>
                              </div>
                              <Switch
                                defaultChecked={false}
                                onCheckedChange={(checked) => handleFeatureFlagToggle("betaAIAssistant", checked)}
                                disabled={flagLoading}
                              />
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>A/B Testing Experiments</CardTitle>
                        <CardDescription>Manage active experiments and rollout percentages</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {/* New Dashboard Test */}
                          <div className="p-4 border rounded-lg">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <Label className="font-semibold">New Dashboard Layout</Label>
                                  <Badge variant="outline" className="text-xs">
                                    Active
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                  Test new dashboard layout with improved metrics visualization
                                </p>
                              </div>
                              <Switch
                                defaultChecked={false}
                                onCheckedChange={(checked) => handleABTestUpdate("newDashboard", { enabled: checked })}
                                disabled={testLoading}
                              />
                            </div>
                            <div className="flex items-center gap-2">
                              <Label className="text-xs">Rollout:</Label>
                              <span className="text-xs font-mono">50%</span>
                              <div className="flex-1 bg-muted rounded-full h-2">
                                <div className="bg-primary rounded-full h-2" style={{ width: "50%" }} />
                              </div>
                            </div>
                          </div>

                          {/* Enhanced Search Test */}
                          <div className="p-4 border rounded-lg">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <Label className="font-semibold">Enhanced Search Algorithm</Label>
                                  <Badge variant="secondary" className="text-xs">
                                    Inactive
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                  Test new search algorithm with better relevance
                                </p>
                              </div>
                              <Switch
                                defaultChecked={false}
                                onCheckedChange={(checked) =>
                                  handleABTestUpdate("enhancedSearch", { enabled: checked })
                                }
                                disabled={testLoading}
                              />
                            </div>
                            <div className="flex items-center gap-2">
                              <Label className="text-xs">Rollout:</Label>
                              <span className="text-xs font-mono">30%</span>
                              <div className="flex-1 bg-muted rounded-full h-2">
                                <div className="bg-primary rounded-full h-2" style={{ width: "30%" }} />
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>

                {/* Global Actions */}
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Info className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        <div>
                          <p className="text-sm font-medium">Configuration Status</p>
                          <p className="text-xs text-muted-foreground">
                            Changes are saved automatically. Server restart may be required.
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline">
                          <Download className="w-4 h-4 mr-2" />
                          Export All Variables
                        </Button>
                        <Button variant="outline">
                          <Upload className="w-4 h-4 mr-2" />
                          Import from .env
                        </Button>
                        <Button>
                          <Save className="w-4 h-4 mr-2" />
                          Save All Changes
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>

      {/* Audit Detail Inspection Modal */}
      <Dialog open={inspectionOpen} onOpenChange={setInspectionOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5" />
              Audit Detail Inspection
            </DialogTitle>
            <DialogDescription>Detailed view of audit entry showing what changed</DialogDescription>
          </DialogHeader>

          {selectedAuditEntry && (
            <div className="space-y-6">
              {/* Action Header */}
              <div className="p-4 bg-muted rounded-lg">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Action</p>
                    <p className="font-semibold mt-1">{selectedAuditEntry.action}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Timestamp</p>
                    <p className="font-mono mt-1">{selectedAuditEntry.timestamp}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">User</p>
                    <p className="font-semibold mt-1">{selectedAuditEntry.user}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Object ID</p>
                    <p className="font-mono mt-1">{selectedAuditEntry.objectId}</p>
                  </div>
                </div>
              </div>

              {/* Changes Comparison */}
              <div>
                <h3 className="font-semibold mb-4">Changes Made</h3>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-1/3">Field</TableHead>
                        <TableHead className="w-1/3">Old Value (Before)</TableHead>
                        <TableHead className="w-1/3">New Value (After)</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedAuditEntry.changes.map((change: any, index: number) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{change.field}</TableCell>
                          <TableCell>
                            <div className="p-2 bg-red-50 dark:bg-red-950/20 rounded text-sm">
                              {change.oldValue || <span className="text-muted-foreground italic">(empty)</span>}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="p-2 bg-green-50 dark:bg-green-950/20 rounded text-sm">
                              {change.newValue || <span className="text-muted-foreground italic">(empty)</span>}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              {/* Source Information */}
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-semibold mb-3">Source Information</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">IP Address</p>
                    <p className="font-mono mt-1">{selectedAuditEntry.ipAddress}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Module</p>
                    <p className="mt-1">{selectedAuditEntry.module}</p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <Button variant="outline" onClick={() => setInspectionOpen(false)}>
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Add Location Rule Dialog */}
      {/* Update Add Location Rule dialog to include premises type selector */}
      <Dialog open={isAddLocationRuleOpen} onOpenChange={setIsAddLocationRuleOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Location Rule</DialogTitle>
            <DialogDescription>Create a new location depth requirement for an asset class</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Asset Class *</Label>
              <Input
                value={newLocationRule.asset_class}
                onChange={(e) => setNewLocationRule((prev) => ({ ...prev, asset_class: e.target.value }))}
                placeholder="e.g., IT Equipment, Furniture"
                className="mt-2"
              />
            </div>
            <div>
              <Label>Minimum Depth Required *</Label>
              <Select
                value={newLocationRule.min_depth}
                onValueChange={(value) => setNewLocationRule((prev) => ({ ...prev, min_depth: value }))}
              >
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Select minimum depth" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CONTEXT_ONLY">Context Only (Division)</SelectItem>
                  <SelectItem value="PREMISES">Premises (Site)</SelectItem>
                  <SelectItem value="BUILDING">Building</SelectItem>
                  <SelectItem value="FLOOR">Floor</SelectItem>
                  <SelectItem value="ROOM">Room/Space</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Required Premises Type (Optional)</Label>
              <Select
                value={newLocationRule.require_premises_type || "ANY"}
                onValueChange={(value) =>
                  setNewLocationRule((prev) => ({ ...prev, require_premises_type: value === "ANY" ? null : value }))
                }
              >
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Any premises type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ANY">Any premises type</SelectItem>
                  {PREMISES_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">
                If specified, assets of this class must be located at premises of this type
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddLocationRuleOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddLocationRule}>Create Rule</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Location Rule Dialog */}
      <Dialog open={isEditLocationRuleOpen} onOpenChange={setIsEditLocationRuleOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Location Rule</DialogTitle>
            <DialogDescription>
              Update the minimum location depth requirement for {editingLocationRule?.asset_class}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Asset Class</Label>
              <Input value={editingLocationRule?.asset_class || ""} disabled className="mt-2" />
            </div>
            <div>
              <Label>Minimum Depth Required *</Label>
              <Select
                value={editingLocationRule?.min_depth}
                onValueChange={(value) =>
                  setEditingLocationRule((prev) => (prev ? { ...prev, min_depth: value } : null))
                }
              >
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CONTEXT_ONLY">Context Only (Division)</SelectItem>
                  <SelectItem value="PREMISES">Premises (Site)</SelectItem>
                  <SelectItem value="BUILDING">Building</SelectItem>
                  <SelectItem value="FLOOR">Floor</SelectItem>
                  <SelectItem value="ROOM">Room/Space</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Specific Premises Type (Optional)</Label>
              <Select
                value={editingLocationRule?.require_premises_type || "ANY"}
                onValueChange={(value) =>
                  setEditingLocationRule((prev) =>
                    prev ? { ...prev, require_premises_type: value === "ANY" ? null : value } : null,
                  )
                }
              >
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Any premises type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ANY">Any premises type</SelectItem>
                  {PREMISES_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">
                If specified, assets of this class must be located at premises of this type
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="rule-active"
                checked={editingLocationRule?.is_active ?? true}
                onChange={(e) =>
                  setEditingLocationRule((prev) => (prev ? { ...prev, is_active: e.target.checked } : null))
                }
                className="rounded border-border"
              />
              <Label htmlFor="rule-active" className="cursor-pointer">
                Active
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditLocationRuleOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateLocationRule}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
