"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { X, ChevronRight, ChevronLeft, Info, Check, AlertCircle, Lock } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import QRCode from "qrcode"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { RecentLocationsShortcuts } from "@/components/location/recent-locations-shortcuts"
import Sidebar from "@/components/sidebar"
import DashboardHeader from "@/components/dashboard-header"
import { TagSelector } from "@/components/tags/tag-selector"
import { TagDisplay } from "@/components/tags/tag-display"

export default function AssetCreatePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [step, setStep] = useState(1)
  const [showPreview, setShowPreview] = useState(false)
  const [qrCode, setQrCode] = useState<string>("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [editMode, setEditMode] = useState(false)
  const [editAssetId, setEditAssetId] = useState<string | null>(null)
  const [isLoadingAsset, setIsLoadingAsset] = useState(false)
  const [isLoadingEditData, setIsLoadingEditData] = useState(false)
  const [hasLoadedEditData, setHasLoadedEditData] = useState(false)

  const [locationMode, setLocationMode] = useState<"template" | "manual">("template")
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null)
  const [templates, setTemplates] = useState<any[]>([])
  const [contextNode, setContextNode] = useState<any>(null)
  const [contextNodes, setContextNodes] = useState<any[]>([])
  const [premisesNodes, setPremisesNodes] = useState<any[]>([])
  const [buildingNodes, setBuildingNodes] = useState<any[]>([])
  const [floorNodes, setFloorNodes] = useState<any[]>([])
  const [roomNodes, setRoomNodes] = useState<any[]>([])

  const [locationData, setLocationData] = useState({
    context_node_id: null as number | null,
    premises_node_id: null as number | null,
    location_node_id: null as number | null,
  })

  const [resolvedLocation, setResolvedLocation] = useState<string>("")
  const [showAdvancedLocation, setShowAdvancedLocation] = useState(false)

  const [basicInfo, setBasicInfo] = useState({
    name: "",
    category: "",
    acquisitionDate: "",
    cost: "",
  })

  const [attributes, setAttributes] = useState<Record<string, string>>({})

  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [allTags, setAllTags] = useState<any[]>([])

  const [assignment, setAssignment] = useState({
    custodian: "",
  })

  const [acquisitionBasis, setAcquisitionBasis] = useState({
    costBasis: "",
    dateBasis: "",
  })

  const [locationRules, setLocationRules] = useState<any[]>([])
  const [currentLocationRule, setCurrentLocationRule] = useState<any>(null)
  const [locationDepthError, setLocationDepthError] = useState<string | null>(null)

  const [isSessionLocked, setIsSessionLocked] = useState(false)
  const [sessionLockedLocation, setSessionLockedLocation] = useState<{
    locationNodeId: number
    fullPath: string
  } | null>(null)

  const categoryAttributes: Record<string, string[]> = {
    Vehicle: ["Chassis Number", "Registration Number", "Engine Type", "Fuel Type"],
    Building: ["Land Size (sqm)", "Building Type", "Number of Floors", "Construction Year"],
    "IT Equipment": ["Serial Number", "Brand", "Model", "Processor"],
    Land: ["Total Area (sqm)", "Land Use Type", "Survey Plan Ref", "Boundary Status"],
    Furniture: ["Material", "Quantity", "Upholstery Condition"],
    "Building System": ["System Type", "Manufacturer", "Installation Date", "Warranty Expiry"],
  }

  const currentAttributes = categoryAttributes[basicInfo.category] || []

  useEffect(() => {
    loadSessionLock()
  }, [])

  useEffect(() => {
    const mode = searchParams.get("mode")
    const id = searchParams.get("id")

    if (mode === "edit" && id) {
      setEditMode(true)
      setEditAssetId(id)
      setIsLoadingEditData(true)
      loadAssetForEdit(id)
    }
  }, [searchParams])

  useEffect(() => {
    if (basicInfo.category) {
      fetchLocationRules(basicInfo.category)
    } else {
      setCurrentLocationRule(null)
    }
  }, [basicInfo.category])

  useEffect(() => {
    if (locationMode === "template") {
      fetchTemplates()
    }
  }, [locationMode])

  useEffect(() => {
    if (locationMode === "manual") {
      fetchContextNodes()
    }
  }, [locationMode])

  useEffect(() => {
    if (isLoadingEditData || (editMode && !hasLoadedEditData)) return

    if (locationData.context_node_id) {
      fetchPremisesNodes(locationData.context_node_id)
    } else {
      setPremisesNodes([])
    }
  }, [locationData.context_node_id, isLoadingEditData, editMode, hasLoadedEditData])

  useEffect(() => {
    if (isLoadingEditData || (editMode && !hasLoadedEditData)) return

    if (locationData.premises_node_id) {
      if (!showAdvancedLocation) {
        setShowAdvancedLocation(true)
      }
      fetchBuildingNodes(locationData.premises_node_id)
    } else {
      setBuildingNodes([])
    }
  }, [locationData.premises_node_id, isLoadingEditData, editMode, hasLoadedEditData])

  useEffect(() => {
    if (acquisitionBasis.dateBasis === "DATE_OF_RECOGNITION") {
      const today = new Date().toISOString().split("T")[0]
      setBasicInfo((prev) => ({ ...prev, acquisitionDate: today }))
    }
  }, [acquisitionBasis.dateBasis])

  useEffect(() => {
    fetchAllTags()
  }, [])

  const fetchTemplates = async () => {
    try {
      const response = await fetch("/api/location-templates")
      if (response.ok) {
        const data = await response.json()
        setTemplates(data)
      }
    } catch (error) {
      console.error("Failed to fetch templates:", error)
    }
  }

  const fetchContextNodes = async () => {
    try {
      const response = await fetch("/api/location-nodes?level=context")
      if (response.ok) {
        const data = await response.json()
        setContextNodes(data)
      }
    } catch (error) {
      console.error("Failed to fetch context nodes:", error)
    }
  }

  const handleTemplateSelect = async (templateId: string) => {
    const template = templates.find((t) => t.id === Number.parseInt(templateId))
    setSelectedTemplate(template)

    if (template) {
      setLocationData({
        context_node_id: template.context_node_id,
        premises_node_id: template.premises_node_id,
        location_node_id: template.location_node_id,
      })

      await updateResolvedLocation(template.location_node_id || template.premises_node_id)
      // Removed: setLocationMode("manual") - keep template mode active
    }
  }

  const handleContextNodeSelect = async (nodeId: string) => {
    const numericNodeId = Number.parseInt(nodeId)
    setLocationData({
      context_node_id: numericNodeId,
      premises_node_id: null,
      location_node_id: null,
    })
    setPremisesNodes([])
    setBuildingNodes([])
    setFloorNodes([])
    setRoomNodes([])
    setResolvedLocation("")

    await fetchPremisesNodes(numericNodeId)
  }

  const fetchPremisesNodes = async (contextNodeId: number) => {
    try {
      const response = await fetch(`/api/location-nodes?level=premises&contextId=${contextNodeId}`)
      if (response.ok) {
        const data = await response.json()
        if (Array.isArray(data) && data.length > 0) {
          setPremisesNodes(data)
        } else {
          setPremisesNodes([])
        }
      } else {
        const errorText = await response.text()
        console.error("Failed to fetch premises:", errorText)
        setPremisesNodes([])
      }
    } catch (error) {
      console.error("Error fetching premises:", error)
      setPremisesNodes([])
    }
  }

  const handlePremisesSelect = async (nodeId: string) => {
    const numericNodeId = Number.parseInt(nodeId)
    setLocationData((prev) => ({ ...prev, premises_node_id: numericNodeId, location_node_id: null }))
    setBuildingNodes([])
    setFloorNodes([])
    setRoomNodes([])
    await updateResolvedLocation(numericNodeId)

    setShowAdvancedLocation(true)
    await fetchBuildingNodes(numericNodeId)
  }

  const fetchBuildingNodes = async (premisesNodeId: number) => {
    try {
      const response = await fetch(`/api/location-nodes?level=building&parentId=${premisesNodeId}`)
      if (response.ok) {
        const data = await response.json()
        setBuildingNodes(data)
      } else {
        console.error("Failed to fetch buildings, status:", response.status)
        setBuildingNodes([])
      }
    } catch (error) {
      console.error("Failed to fetch buildings:", error)
      setBuildingNodes([])
    }
  }

  const handleBuildingSelect = async (nodeId: string) => {
    const numericNodeId = Number.parseInt(nodeId)
    setLocationData((prev) => ({ ...prev, location_node_id: numericNodeId }))
    await updateResolvedLocation(numericNodeId)
    await fetchFloorNodes(numericNodeId)
  }

  const fetchFloorNodes = async (buildingNodeId: number) => {
    try {
      const response = await fetch(`/api/location-nodes?level=floor&parentId=${buildingNodeId}`)
      if (response.ok) {
        const data = await response.json()
        setFloorNodes(data)
      }
    } catch (error) {
      console.error("Failed to fetch floors:", error)
    }
  }

  const handleFloorSelect = async (nodeId: string) => {
    const numericNodeId = Number.parseInt(nodeId)
    setLocationData((prev) => ({ ...prev, location_node_id: numericNodeId }))
    await updateResolvedLocation(numericNodeId)
    await fetchRoomNodes(numericNodeId)
  }

  const fetchRoomNodes = async (floorNodeId: number) => {
    try {
      const response = await fetch(`/api/location-nodes?level=room&parentId=${floorNodeId}`)
      if (response.ok) {
        const data = await response.json()
        setRoomNodes(data)
      }
    } catch (error) {
      console.error("Failed to fetch rooms:", error)
    }
  }

  const handleRoomSelect = async (nodeId: string) => {
    const numericNodeId = Number.parseInt(nodeId)
    setLocationData((prev) => ({ ...prev, location_node_id: numericNodeId }))
    await updateResolvedLocation(numericNodeId)
  }

  const updateResolvedLocation = async (nodeId: number | null) => {
    if (!nodeId) {
      setResolvedLocation("")
      return
    }
    try {
      const response = await fetch(`/api/location-nodes/${nodeId}/path`)
      if (response.ok) {
        const data = await response.json()
        setResolvedLocation(data.fullPath)
      }
    } catch (error) {
      console.error("Failed to fetch location path:", error)
    }
  }

  const handleClearLocation = () => {
    setLocationData({
      context_node_id: null,
      premises_node_id: null,
      location_node_id: null,
    })
    setResolvedLocation("")
    setSelectedTemplate(null)
    setContextNode(null)
    setPremisesNodes([])
    setBuildingNodes([])
    setFloorNodes([])
    setRoomNodes([])
    setShowAdvancedLocation(false)
    setLocationMode("template")
  }

  const loadSessionLock = async () => {
    try {
      const response = await fetch("/api/location-history/session-lock?context=asset_create")
      const data = await response.json()

      if (data.success && data.data) {
        setIsSessionLocked(true)
        setSessionLockedLocation({
          locationNodeId: data.data.locationNodeId,
          fullPath: data.data.fullPath,
        })

        setLocationData((prev) => ({
          ...prev,
          location_node_id: data.data.locationNodeId,
        }))
        setResolvedLocation(data.data.fullPath)
        setLocationMode("manual")
      }
    } catch (error) {
      console.error("Error loading session lock:", error)
    }
  }

  const toggleSessionLock = async () => {
    try {
      if (isSessionLocked) {
        await fetch("/api/location-history/session-lock?context=asset_create", {
          method: "DELETE",
        })
        setIsSessionLocked(false)
        setSessionLockedLocation(null)
        toast({ title: "Location unlocked for this session" })
      } else {
        if (!locationData.location_node_id) {
          toast({ title: "Please select a location first", variant: "destructive" })
          return
        }

        await fetch("/api/location-history/session-lock", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            context: "asset_create",
            locationNodeId: locationData.location_node_id,
            fullPath: resolvedLocation,
          }),
        })

        setIsSessionLocked(true)
        setSessionLockedLocation({
          locationNodeId: locationData.location_node_id,
          fullPath: resolvedLocation,
        })
        toast({ title: "Location locked for this session" })
      }
    } catch (error) {
      console.error("Error toggling session lock:", error)
      toast({ title: "Failed to toggle session lock", variant: "destructive" })
    }
  }

  const handleNext = () => {
    if (step === 4 && !qrCode) {
      generateQRCode(`AST-${Date.now()}`)
    }
    if (step < 4) {
      setStep(step + 1)
    }
  }

  const handlePrevious = () => {
    if (step > 1) {
      setStep(step - 1)
    }
  }

  const handleAttributeChange = (key: string, value: string) => {
    setAttributes((prev) => ({ ...prev, [key]: value }))
  }

  const fetchLocationRules = async (assetClass: string) => {
    try {
      const response = await fetch(`/api/location-rules?assetClass=${encodeURIComponent(assetClass)}`)
      const data = await response.json()

      if (data.success && data.data.length > 0) {
        setCurrentLocationRule(data.data[0])
        setLocationRules(data.data)
      } else {
        setCurrentLocationRule(null)
        setLocationRules([])
      }
    } catch (error) {
      console.error("Error fetching location rules:", error)
      setCurrentLocationRule(null)
      setLocationRules([])
    }
  }

  const validateLocationDepth = (): boolean => {
    if (!currentLocationRule) {
      return true
    }

    const minDepth = currentLocationRule.min_depth
    let isValid = true
    let errorMsg = ""

    const { context_node_id, premises_node_id, location_node_id } = locationData

    switch (minDepth) {
      case "CONTEXT_ONLY":
        if (!context_node_id) {
          isValid = false
          errorMsg = `${basicInfo.category} requires at least Division/Department level location.`
        }
        break
      case "PREMISES":
        if (!context_node_id || !premises_node_id) {
          isValid = false
          errorMsg = `${basicInfo.category} requires Premises-level location. Please select a Site/Premises.`
        }
        break
      case "BUILDING":
      case "FLOOR":
      case "ROOM":
        if (!context_node_id || !premises_node_id || !location_node_id) {
          const levelName = minDepth === "BUILDING" ? "Building" : minDepth === "FLOOR" ? "Floor" : "Room/Space"
          isValid = false
          errorMsg = `${basicInfo.category} requires ${levelName}-level location. Please select a ${levelName}.`
        }
        break
      default:
        break
    }

    setLocationDepthError(isValid ? null : errorMsg)
    return isValid
  }

  const handlePreviewSubmit = async () => {
    if (locationMode === "manual" && !validateLocationDepth()) {
      setStep(2)
      toast({
        title: "Location Requirement Not Met",
        description: locationDepthError,
        variant: "destructive",
      })
      return
    }

    if (!isStep1Valid()) {
      setStep(1)
      toast({
        title: "Incomplete Basic Information",
        description: "Please fill in all required fields for Basic Information.",
        variant: "destructive",
      })
      return
    }

    setShowPreview(true)
  }

  const handleFinalSubmit = async () => {
    setIsSubmitting(true)

    try {
      const assetId = editAssetId || `AST-${Date.now()}`
      const qrCodeData = await QRCode.toDataURL(assetId)

      const payload = {
        id: assetId,
        asset_name: basicInfo.name,
        category: basicInfo.category,
        acquisition_date: basicInfo.acquisitionDate,
        acquisition_date_basis: acquisitionBasis.dateBasis,
        cost: Number.parseFloat(basicInfo.cost),
        cost_basis: acquisitionBasis.costBasis,
        depreciation_start_date: basicInfo.acquisitionDate,
        depreciation_start_date_basis: acquisitionBasis.dateBasis,
        useful_life_years: 5,
        residual_value: 0,
        context_node_id: locationData.context_node_id,
        premises_node_id: locationData.premises_node_id,
        location_node_id: locationData.location_node_id,
        custodian: assignment.custodian,
        condition: "Good",
        status: "Active",
        qr_code: qrCodeData,
        attributes,
        tags: selectedTags,
      }

      const url = editMode && editAssetId ? `/api/assets/${editAssetId}` : "/api/assets"
      const method = editMode && editAssetId ? "PATCH" : "POST"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || `Failed to ${editMode ? "update" : "create"} asset`)
      }

      toast({
        title: editMode ? "Asset Updated" : "Asset Created",
        description: editMode
          ? `Asset ${basicInfo.name} has been successfully updated.`
          : `Asset ${basicInfo.name} has been successfully created with ID: ${assetId}`,
      })

      router.push("/asset-register")
    } catch (error: any) {
      console.error("Submission failed:", error)
      toast({
        title: "Error",
        description: error.message || `Failed to ${editMode ? "update" : "create"} asset. Please try again.`,
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleBackFromPreview = () => {
    setShowPreview(false)
  }

  const generateQRCode = async (data: string) => {
    try {
      const qr = await QRCode.toDataURL(data)
      setQrCode(qr)
    } catch (err) {
      console.error("Error generating QR code:", err)
    }
  }

  const handleBasicInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setBasicInfo((prev) => ({ ...prev, [name]: value }))
  }

  const handleAssignmentChange = (field: string, value: string) => {
    setAssignment((prev) => ({ ...prev, [field]: value }))
  }

  const handleAcquisitionBasisChange = (field: "costBasis" | "dateBasis", value: string) => {
    setAcquisitionBasis((prev) => ({ ...prev, [field]: value }))
  }

  const getCostBasisHelpText = () => {
    switch (acquisitionBasis.costBasis) {
      case "ORIGINAL_COST":
        return "The actual historical cost paid to acquire this asset."
      case "ESTIMATED_HISTORICAL_COST":
        return "An estimated historical cost when actual records are unavailable."
      case "FAIR_VALUE_AT_RECOGNITION":
        return "The fair market value at the time of recognition in the register."
      case "REPLACEMENT_COST":
        return "The current cost to replace the asset with a similar one."
      case "DEEMED_COST":
        return "A value deemed appropriate for initial recognition (typically for legacy assets)."
      default:
        return "Select a basis to understand how the cost was determined."
    }
  }

  const getDateBasisHelpText = () => {
    switch (acquisitionBasis.dateBasis) {
      case "ORIGINAL_ACQUISITION_DATE":
        return "The actual date when the asset was originally purchased or acquired."
      case "DATE_OF_RECOGNITION":
        return "The date when the asset was first recognized in the Fixed Asset Register. This will be set to today's date automatically."
      default:
        return "Select a basis to understand how the acquisition date was determined."
    }
  }

  const isStep1Valid = () => {
    return (
      basicInfo.name &&
      basicInfo.category &&
      basicInfo.acquisitionDate &&
      basicInfo.cost &&
      acquisitionBasis.costBasis &&
      acquisitionBasis.dateBasis
    )
  }

  const getBasisLabel = (basis: string) => {
    const labels: Record<string, string> = {
      ORIGINAL_COST: "Original Cost",
      FAIR_VALUE: "Fair Value",
      DEEMED_COST: "Deemed Cost",
      REVALUED_AMOUNT: "Revalued Amount",
      ORIGINAL_ACQUISITION_DATE: "Original Acquisition Date",
      DATE_OF_RECOGNITION: "Date of Recognition",
      ESTIMATED_HISTORICAL_COST: "Estimated Historical Cost",
      FAIR_VALUE_AT_RECOGNITION: "Fair Value at Recognition",
      REPLACEMENT_COST: "Replacement Cost",
    }
    return labels[basis] || basis
  }

  const handleLocationShortcutSelect = async (locationNodeId: number, fullPath: string) => {
    setLocationData((prev) => ({
      ...prev,
      location_node_id: locationNodeId,
    }))

    await updateResolvedLocation(locationNodeId)
    setLocationMode("manual")
  }

  const handleSubmit = async () => {
    if (locationMode === "manual" && !validateLocationDepth()) {
      setStep(2)
      toast({
        title: "Location Requirement Not Met",
        description: locationDepthError,
        variant: "destructive",
      })
      return
    }

    if (!isStep1Valid()) {
      setStep(1)
      toast({
        title: "Incomplete Basic Information",
        description: "Please fill in all required fields for Basic Information.",
        variant: "destructive",
      })
      return
    }

    if (step < 4) {
      handleNext()
      return
    }

    setShowPreview(true)
  }

  const fetchAllTags = async () => {
    try {
      const response = await fetch("/api/tags")
      if (response.ok) {
        const data = await response.json()
        setAllTags(data)
      }
    } catch (error) {
      console.error("Failed to fetch tags:", error)
    }
  }

  const loadAssetForEdit = async (assetId: string) => {
    setIsLoadingAsset(true)
    try {
      const response = await fetch(`/api/assets/${assetId}`)

      if (!response.ok) {
        throw new Error("Failed to load asset")
      }

      const result = await response.json()
      const asset = result.data || result // Handle both wrapped and unwrapped responses

      setBasicInfo({
        name: asset.asset_name || asset.name || "",
        category: asset.category || "",
        acquisitionDate: asset.acquisition_date || asset.acquisitionDate || "",
        cost: asset.cost?.toString() || asset.acquisitionCost?.toString() || "",
      })

      setLocationData({
        context_node_id: asset.context_node_id || null,
        premises_node_id: asset.premises_node_id || null,
        location_node_id: asset.location_node_id || null,
      })

      if (asset.attributes) {
        setAttributes(asset.attributes)
      }

      setAssignment({
        custodian: asset.custodian || "",
      })

      setAcquisitionBasis({
        costBasis: asset.cost_basis || asset.acquisitionCostBasis || "",
        dateBasis: asset.acquisition_date_basis || asset.acquisitionDateBasis || "",
      })

      const tagsResponse = await fetch(`/api/assets/${assetId}/tags`)
      if (tagsResponse.ok) {
        const tagsData = await tagsResponse.json()
        const tagIds = tagsData.map((t: any) => t.tag_id)
        setSelectedTags(tagIds)
      }

      if (asset.location_node_id) {
        await updateResolvedLocation(asset.location_node_id)
      } else if (asset.premises_node_id) {
        await updateResolvedLocation(asset.premises_node_id)
      } else if (asset.context_node_id) {
        await updateResolvedLocation(asset.context_node_id)
      }

      toast({
        title: "Asset Loaded",
        description: `Editing asset: ${asset.asset_name || asset.name}`,
      })
    } catch (error) {
      console.error("Failed to load asset:", error)
      toast({
        title: "Error",
        description: "Failed to load asset for editing.",
        variant: "destructive",
      })
    } finally {
      setIsLoadingEditData(false)
      setHasLoadedEditData(true)
      setIsLoadingAsset(false)
    }
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader setSidebarOpen={setSidebarOpen} />
        <main className="flex-1 overflow-y-auto">
          {/* Adjust padding for better spacing */}
          <div className="p-8 max-w-5xl mx-auto">
            {isLoadingAsset ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Loading asset data...</p>
                </div>
              </div>
            ) : showPreview ? (
              <div className="bg-card rounded-lg border shadow-sm">
                <div className="border-b p-6">
                  <h1 className="text-2xl font-bold">Confirm Asset Details</h1>
                  <p className="text-sm text-muted-foreground mt-1">
                    Please review the information below before creating the asset.
                  </p>
                </div>

                <div className="p-6 space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Basic Information</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Asset Name</p>
                        <p className="font-medium">{basicInfo.name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Category</p>
                        <p className="font-medium">{basicInfo.category}</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Financial Information</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Acquisition Cost</p>
                        <p className="font-medium">₦{Number.parseFloat(basicInfo.cost).toLocaleString()}</p>
                        <Badge variant="outline" className="mt-1 bg-blue-50 text-blue-700 border-blue-200">
                          {getBasisLabel(acquisitionBasis.costBasis)}
                        </Badge>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Acquisition Date</p>
                        <p className="font-medium">{basicInfo.acquisitionDate}</p>
                        <Badge variant="outline" className="mt-1 bg-purple-50 text-purple-700 border-purple-200">
                          {getBasisLabel(acquisitionBasis.dateBasis)}
                        </Badge>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Depreciation Start Date</p>
                        <p className="font-medium">{basicInfo.acquisitionDate}</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Location Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div>
                        <p className="text-sm text-muted-foreground">Full Location</p>
                        <p className="font-medium">{resolvedLocation || "Location not set"}</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Assignment</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div>
                        <p className="text-sm text-muted-foreground">Custodian</p>
                        <p className="font-medium">{assignment.custodian}</p>
                      </div>
                    </CardContent>
                  </Card>

                  {Object.keys(attributes).length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Category-Specific Attributes</CardTitle>
                      </CardHeader>
                      <CardContent className="grid grid-cols-2 gap-4">
                        {Object.entries(attributes).map(([key, value]) => (
                          <div key={key}>
                            <p className="text-sm text-muted-foreground">{key}</p>
                            <p className="font-medium">{value}</p>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  )}

                  {selectedTags.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Tags</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <TagDisplay tags={allTags.filter((tag) => selectedTags.includes(tag.tag_id))} />
                      </CardContent>
                    </Card>
                  )}

                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      Once created, the asset will be assigned a unique Asset ID and QR code. Please verify all details
                      are correct.
                    </AlertDescription>
                  </Alert>
                </div>

                <div className="flex items-center justify-between p-6 border-t">
                  <Button
                    variant="outline"
                    onClick={handleBackFromPreview}
                    className="gap-2 bg-transparent"
                    disabled={isSubmitting}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Back to Edit
                  </Button>
                  <Button onClick={handleFinalSubmit} className="gap-2" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Creating Asset...
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        Confirm & Create Asset
                      </>
                    )}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="bg-card rounded-lg border shadow-sm">
                <div className="border-b p-6 flex items-center justify-between">
                  <div>
                    <h1 className="text-2xl font-bold">{editMode ? "Edit Asset" : "Add New Asset"}</h1>
                    <p className="text-sm text-muted-foreground mt-1">Step {step} of 4</p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => router.push("/asset-register")}>
                    <X className="w-5 h-5" />
                  </Button>
                </div>

                <div className="px-6 pt-6">
                  <div className="flex gap-2">
                    {[1, 2, 3, 4].map((s) => (
                      <div
                        key={s}
                        className={`h-2 flex-1 rounded-full transition-colors ${s <= step ? "bg-primary" : "bg-muted"}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="p-6 space-y-6">
                  {step === 1 && (
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">Basic Information</h3>

                      <div>
                        <Label>Asset Name *</Label>
                        <Input
                          type="text"
                          name="name"
                          value={basicInfo.name}
                          onChange={handleBasicInfoChange}
                          placeholder="e.g., Toyota Hilux Van 2023"
                          className="mt-2"
                        />
                      </div>

                      <div>
                        <Label>Category *</Label>
                        <Select
                          value={basicInfo.category}
                          onValueChange={(value) => setBasicInfo((prev) => ({ ...prev, category: value }))}
                        >
                          <SelectTrigger className="mt-2">
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Building">Building</SelectItem>
                            <SelectItem value="Vehicle">Vehicle</SelectItem>
                            <SelectItem value="Land">Land</SelectItem>
                            <SelectItem value="IT Equipment">IT Equipment</SelectItem>
                            <SelectItem value="Furniture">Furniture</SelectItem>
                            <SelectItem value="Building System">Building System</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-3 p-4 bg-muted/30 rounded-lg border">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-semibold">Acquisition Cost *</h4>
                          <Info className="w-4 h-4 text-muted-foreground" />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>Cost Amount (₦) *</Label>
                            <Input
                              type="number"
                              name="cost"
                              value={basicInfo.cost}
                              onChange={handleBasicInfoChange}
                              placeholder="0.00"
                              min="0.01"
                              step="0.01"
                              className="mt-2"
                            />
                          </div>

                          <div>
                            <Label>Cost Basis *</Label>
                            <Select
                              value={acquisitionBasis.costBasis}
                              onValueChange={(value) => handleAcquisitionBasisChange("costBasis", value)}
                            >
                              <SelectTrigger className="mt-2">
                                <SelectValue placeholder="Select basis" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="ORIGINAL_COST">Original Cost</SelectItem>
                                <SelectItem value="ESTIMATED_HISTORICAL_COST">Estimated Historical Cost</SelectItem>
                                <SelectItem value="FAIR_VALUE_AT_RECOGNITION">Fair Value at Recognition</SelectItem>
                                <SelectItem value="REPLACEMENT_COST">Replacement Cost</SelectItem>
                                <SelectItem value="DEEMED_COST">Deemed Cost</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        {acquisitionBasis.costBasis && (
                          <Alert className="bg-blue-50 border-blue-200">
                            <AlertDescription className="text-sm text-blue-800">
                              {getCostBasisHelpText()}
                            </AlertDescription>
                          </Alert>
                        )}
                      </div>

                      <div className="space-y-3 p-4 bg-muted/30 rounded-lg border">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-semibold">Acquisition Date *</h4>
                          <Info className="w-4 h-4 text-muted-foreground" />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>Date *</Label>
                            <Input
                              type="date"
                              name="acquisitionDate"
                              value={basicInfo.acquisitionDate}
                              onChange={handleBasicInfoChange}
                              disabled={acquisitionBasis.dateBasis === "DATE_OF_RECOGNITION"}
                              max={new Date().toISOString().split("T")[0]}
                              className="mt-2"
                            />
                          </div>

                          <div>
                            <Label>Date Basis *</Label>
                            <Select
                              value={acquisitionBasis.dateBasis}
                              onValueChange={(value) => handleAcquisitionBasisChange("dateBasis", value)}
                            >
                              <SelectTrigger className="mt-2">
                                <SelectValue placeholder="Select basis" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="ORIGINAL_ACQUISITION_DATE">Original Acquisition Date</SelectItem>
                                <SelectItem value="DATE_OF_RECOGNITION">Date of Recognition</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        {acquisitionBasis.dateBasis && (
                          <Alert
                            className={
                              acquisitionBasis.dateBasis === "DATE_OF_RECOGNITION"
                                ? "bg-amber-50 border-amber-200"
                                : "bg-blue-50 border-blue-200"
                            }
                          >
                            <AlertDescription
                              className={`text-sm ${acquisitionBasis.dateBasis === "DATE_OF_RECOGNITION" ? "text-amber-800" : "text-blue-800"}`}
                            >
                              {getDateBasisHelpText()}
                            </AlertDescription>
                          </Alert>
                        )}

                        {basicInfo.acquisitionDate && (
                          <div className="text-xs text-muted-foreground bg-muted p-2 rounded">
                            <strong>Depreciation Start Date:</strong> {basicInfo.acquisitionDate} (automatically set to
                            equal acquisition date per IPSAS 17)
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold">Location</h3>
                        {locationData.location_node_id && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={toggleSessionLock}
                            className="gap-2 bg-transparent"
                          >
                            <Lock className={`h-4 w-4 ${isSessionLocked ? "text-primary" : ""}`} />
                            {isSessionLocked ? "Unlock Location" : "Lock Location"}
                          </Button>
                        )}
                      </div>

                      {isSessionLocked && sessionLockedLocation && (
                        <div className="bg-primary/10 border border-primary/20 rounded-lg p-3">
                          <div className="flex items-start gap-2">
                            <Lock className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                            <div className="flex-1">
                              <p className="text-sm font-medium text-primary">Location Locked</p>
                              <p className="text-xs text-muted-foreground mt-1">{sessionLockedLocation.fullPath}</p>
                              <p className="text-xs text-muted-foreground mt-1">
                                All new assets will use this location. Click "Unlock Location" to change.
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      <RecentLocationsShortcuts context="asset_create" onSelect={handleLocationShortcutSelect} />

                      <div className="space-y-4">
                        <Label>Location Selection Mode</Label>
                        <div className="flex gap-4">
                          <button
                            type="button"
                            onClick={() => setLocationMode("template")}
                            disabled={isSessionLocked}
                            className={`flex-1 p-4 border-2 rounded-lg transition-all ${
                              locationMode === "template"
                                ? "border-blue-600 bg-blue-50 dark:bg-blue-900/20"
                                : "border-border hover:border-blue-300"
                            } ${isSessionLocked ? "opacity-50 cursor-not-allowed" : ""}`}
                          >
                            <div className="text-left">
                              <div className="font-semibold">Use Template</div>
                              <div className="text-sm text-muted-foreground mt-1">
                                Quick selection from saved locations (Recommended)
                              </div>
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setLocationMode("manual")}
                            disabled={isSessionLocked}
                            className={`flex-1 p-4 border-2 rounded-lg transition-all ${
                              locationMode === "manual"
                                ? "border-blue-600 bg-blue-50 dark:bg-blue-900/20"
                                : "border-border hover:border-blue-300"
                            } ${isSessionLocked ? "opacity-50 cursor-not-allowed" : ""}`}
                          >
                            <div className="text-left">
                              <div className="font-semibold">Manual Selection</div>
                              <div className="text-sm text-muted-foreground mt-1">Step-by-step location hierarchy</div>
                            </div>
                          </button>
                        </div>
                      </div>

                      {locationMode === "template" && (
                        <div className="space-y-4">
                          <div>
                            <Label>Select Location Template *</Label>
                            <Select value={selectedTemplate?.id?.toString()} onValueChange={handleTemplateSelect}>
                              <SelectTrigger className="mt-2">
                                <SelectValue placeholder="Search and select a template..." />
                              </SelectTrigger>
                              <SelectContent>
                                {templates.map((template) => (
                                  <SelectItem key={template.id} value={template.id.toString()}>
                                    {template.template_name} - {template.full_path}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      )}

                      {locationMode === "manual" && (
                        <div className="space-y-4">
                          {currentLocationRule && (
                            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                              <div className="flex items-start gap-2">
                                <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5" />
                                <div className="text-sm">
                                  <p className="font-medium text-blue-900 dark:text-blue-100">
                                    Location Requirement for {basicInfo.category}
                                  </p>
                                  <p className="text-blue-700 dark:text-blue-300 mt-1">
                                    Minimum depth: <strong>{currentLocationRule.min_depth}</strong>
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}

                          {locationDepthError && (
                            <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                              <div className="flex items-start gap-2">
                                <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400 mt-0.5" />
                                <p className="text-sm text-red-700 dark:text-red-300">{locationDepthError}</p>
                              </div>
                            </div>
                          )}

                          <div className={isSessionLocked ? "pointer-events-none opacity-50" : ""}>
                            <div>
                              <Label>Context Node (Division/Department) *</Label>
                              <Select
                                value={locationData.context_node_id?.toString()}
                                onValueChange={handleContextNodeSelect}
                              >
                                <SelectTrigger className="mt-2">
                                  <SelectValue placeholder="Select context..." />
                                </SelectTrigger>
                                <SelectContent>
                                  {contextNodes.map((node) => (
                                    <SelectItem key={node.id} value={node.id.toString()}>
                                      {node.full_path}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>

                            {locationData.context_node_id && (
                              <div>
                                <Label>Premises *</Label>
                                <Select
                                  value={locationData.premises_node_id?.toString()}
                                  onValueChange={handlePremisesSelect}
                                >
                                  <SelectTrigger className="mt-2">
                                    <SelectValue placeholder="Select premises..." />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {premisesNodes.length === 0 && (
                                      <div className="px-2 py-1.5 text-sm text-muted-foreground">
                                        Loading premises...
                                      </div>
                                    )}
                                    {premisesNodes.map((node) => (
                                      <SelectItem key={node.id} value={node.id.toString()}>
                                        {node.node_name}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            )}

                            {locationData.premises_node_id && (
                              <>
                                <div>
                                  <Label>Building (Optional)</Label>
                                  <Select
                                    value={locationData.location_node_id?.toString()}
                                    onValueChange={handleBuildingSelect}
                                  >
                                    <SelectTrigger className="mt-2">
                                      <SelectValue placeholder="Select building..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {buildingNodes.length === 0 && (
                                        <div className="px-2 py-1.5 text-sm text-muted-foreground">
                                          No buildings available
                                        </div>
                                      )}
                                      {buildingNodes.map((node) => (
                                        <SelectItem key={node.id} value={node.id.toString()}>
                                          {node.node_name}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>

                                {buildingNodes.length > 0 && locationData.location_node_id && (
                                  <div>
                                    <Label>Floor (Optional)</Label>
                                    <Select
                                      value={locationData.location_node_id?.toString()}
                                      onValueChange={handleFloorSelect}
                                    >
                                      <SelectTrigger className="mt-2">
                                        <SelectValue placeholder="Select floor..." />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {floorNodes.map((node) => (
                                          <SelectItem key={node.id} value={node.id.toString()}>
                                            {node.node_name}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                )}

                                {floorNodes.length > 0 && locationData.location_node_id && (
                                  <div>
                                    <Label>Room/Space (Optional)</Label>
                                    <Select
                                      value={locationData.location_node_id?.toString()}
                                      onValueChange={handleRoomSelect}
                                    >
                                      <SelectTrigger className="mt-2">
                                        <SelectValue placeholder="Select room..." />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {roomNodes.map((node) => (
                                          <SelectItem key={node.id} value={node.id.toString()}>
                                            {node.node_name}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      )}

                      {resolvedLocation && (
                        <div className="rounded-lg bg-muted p-4 border">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="text-sm font-medium text-muted-foreground mb-2">Resolved Location:</div>
                              <div className="text-sm font-mono">{resolvedLocation}</div>
                            </div>
                            {!isSessionLocked && (
                              <button
                                type="button"
                                onClick={handleClearLocation}
                                className="text-sm text-red-600 hover:text-red-700 underline"
                              >
                                Clear
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {step === 3 && (
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">Category-Specific Attributes</h3>

                      {currentAttributes.length > 0 ? (
                        <>
                          <Alert className="bg-blue-50 border-blue-200">
                            <Info className="h-4 w-4 text-blue-600" />
                            <AlertDescription className="text-sm text-blue-800">
                              The following attributes are specific to the <strong>{basicInfo.category}</strong>{" "}
                              category. Fill in as much information as available.
                            </AlertDescription>
                          </Alert>

                          <div className="grid grid-cols-2 gap-4">
                            {currentAttributes.map((attribute) => (
                              <div key={attribute}>
                                <Label>{attribute}</Label>
                                <Input
                                  type="text"
                                  value={attributes[attribute] || ""}
                                  onChange={(e) => handleAttributeChange(attribute, e.target.value)}
                                  placeholder={`Enter ${attribute.toLowerCase()}`}
                                  className="mt-2"
                                />
                              </div>
                            ))}
                          </div>
                        </>
                      ) : (
                        <Alert>
                          <Info className="h-4 w-4" />
                          <AlertDescription>
                            No specific attributes are required for the {basicInfo.category || "selected"} category.
                            Click Next to continue.
                          </AlertDescription>
                        </Alert>
                      )}

                      <div className="pt-4 border-t">
                        <div className="mb-3">
                          <Label>Tags (Optional)</Label>
                          <p className="text-sm text-muted-foreground mt-1">
                            Add tags to help classify and organize this asset
                          </p>
                        </div>
                        <TagSelector
                          selectedTags={selectedTags}
                          onTagsChange={setSelectedTags}
                          category={basicInfo.category}
                        />
                      </div>
                    </div>
                  )}

                  {step === 4 && (
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">Assignment & QR Code</h3>

                      <div>
                        <Label>Custodian *</Label>
                        <Select
                          value={assignment.custodian}
                          onValueChange={(value) => handleAssignmentChange("custodian", value)}
                        >
                          <SelectTrigger className="mt-2">
                            <SelectValue placeholder="Select custodian" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Mr. Olawale Johnson">Mr. Olawale Johnson</SelectItem>
                            <SelectItem value="Ms. Chioma Okafor">Ms. Chioma Okafor</SelectItem>
                            <SelectItem value="Mr. Emeka Nwosu">Mr. Emeka Nwosu</SelectItem>
                            <SelectItem value="Ms. Zainab Ahmed">Ms. Zainab Ahmed</SelectItem>
                            <SelectItem value="Mr. Ibrahim Adeyemi">Mr. Ibrahim Adeyemi</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center bg-muted/30">
                        {qrCode ? (
                          <>
                            <img src={qrCode || "/placeholder.svg"} alt="Asset QR Code" className="w-40 h-40 mb-4" />
                            <p className="text-sm text-muted-foreground text-center">
                              QR Code will be generated upon creation
                            </p>
                          </>
                        ) : (
                          <div className="text-center">
                            <div className="w-16 h-16 bg-border rounded-lg mx-auto mb-3 flex items-center justify-center">
                              <span className="text-xs text-muted-foreground">QR Preview</span>
                            </div>
                            <p className="text-sm text-muted-foreground">Auto-generated on asset creation</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="border-t p-6 flex items-center justify-between">
                  <Button
                    variant="outline"
                    onClick={handlePrevious}
                    disabled={step === 1}
                    className="gap-2 bg-transparent"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </Button>

                  <div className="flex gap-3">
                    <Button variant="outline" onClick={() => router.push("/asset-register")}>
                      Cancel
                    </Button>
                    {step < 4 ? (
                      <Button onClick={handleNext} disabled={step === 1 && !isStep1Valid()} className="gap-2">
                        Next
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    ) : (
                      <Button onClick={handleSubmit} disabled={!isStep1Valid()} className="gap-2">
                        Create Asset
                        <Check className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
