/**
 * Centralized Mock Data System
 * Ensures consistency across all mock implementations
 * Single source of truth for development and testing
 */

// ==========================
// CORE DATA STRUCTURES
// ==========================

export interface MockAsset {
  id: string
  assetId: string
  name: string
  category: string
  acquisitionCost: number
  acquisitionCostBasis: string
  acquisitionDate: string
  acquisitionDateBasis: string
  depreciationStartDate: string
  accumulatedDepreciation: number
  netBookValue: number
  location: string
  location_context: LocationContext
  location_node_id?: string
  premises_node_id?: string
  context_node_id?: string
  custodian: string
  status: string
  condition: string
  divisionCode: string
  assetClassCode: string
  recognitionYear: number
  qrCode: string
  createdAt: string
  updatedAt: string
  approvedAt?: string
  approverNotes?: string
}

export interface LocationContext {
  context_node_id: string
  context_node_name: string
  context_node_type: string
  premises_node_id: string
  premises_node_name: string
  premises_type: string
  location_node_id: string
  location_node_name: string
  location_node_type: string
  full_path: string
}

export interface MockDisposal {
  id: string
  assetId: string
  assetName: string
  currentNBV: number
  disposalType: string
  disposalDate?: string
  disposalAmount?: number
  requestDate: string
  approvalDate?: string
  initiator: string
  approver?: string
  status: string
  reason?: string
  createdAt: string
  updatedAt: string
}

export interface MockRevaluation {
  id: string
  assetId: string
  assetName: string
  currentNBV: number
  proposedValue: number
  revaluationDate?: string
  valuerName: string
  valuerLicense?: string
  dateSubmitted: string
  approvalDate?: string
  status: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface MockTransfer {
  id: string
  assetId: string
  assetName: string
  currentNBV: number
  transferType: string
  fromLocation: string
  toLocation: string
  fromCustodian?: string
  toCustodian?: string
  requestDate: string
  approvalDate?: string
  completionDate?: string
  initiator: string
  approver?: string
  status: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface MockLocationNode {
  id: number
  node_type: string
  node_name: string
  full_path: string
  parent_id: number | null
  context_branch_id: number
  premises_type?: string
  is_active: boolean
}

export interface MockLocationTemplate {
  id: number
  template_id: number
  template_name: string
  full_path: string
  context_node_id: number
  premises_node_id: number | null
  location_node_id: number | null
  is_active: boolean
  description: string | null
}

export interface MockTag {
  id: number
  tag_id: string
  tag_name: string
  tag_type: "SUBCATEGORY" | "DESCRIPTIVE" | "STATUS" | "LOCATION" | "CUSTOM"
  category_filter?: string
  color_hex?: string
  is_system_tag: boolean
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface MockAssetTag {
  id: number
  asset_id: string
  tag_id: string
  assigned_at: string
  assigned_by: string
}

export interface MockAssetApproval {
  id: string
  assetId: string
  assetName: string
  category: string
  acquisitionCost: number
  custodian: string
  createdAt: string
  approverNotes?: string
  approvedAt?: string
}

export interface MockAuditTrail {
  id: string
  assetId: string
  action: string // "CREATED", "APPROVED", "REJECTED", "UPDATED"
  performedBy: string
  timestamp: string
  details: string
  status: string // "DRAFT" -> "REGISTERED" or "REJECTED"
}

// ==========================
// CONFIG CONFIG
// ==========================

export const MOCK_CONFIG = {
  COST_BASIS_OPTIONS: [
    "ORIGINAL_COST",
    "ESTIMATED_HISTORICAL_COST",
    "FAIR_VALUE_AT_RECOGNITION",
    "REPLACEMENT_COST",
    "DEEMED_COST",
  ],
  DATE_BASIS_OPTIONS: ["ORIGINAL_ACQUISITION_DATE", "DATE_OF_RECOGNITION"],
  DIVISIONS: ["FHC", "CAD", "ABA", "LAG", "OYO", "KAN"],
  CATEGORIES: ["Land", "Buildings", "Vehicles", "Furniture", "IT Equipment", "Machinery"],
  STATUSES: ["DRAFT", "REGISTERED", "ACTIVE", "UNDER_MAINTENANCE", "MISSING", "DISPOSED"],
  CONDITIONS: ["Excellent", "Good", "Fair", "Poor"],
  DISPOSAL_TYPES: ["Sale", "Scrap", "Donation", "Write-Off"],
  TRANSFER_TYPES: ["Location", "Custodian", "Department"],
  PREMISES_TYPES: ["COURT", "RESIDENCE", "WAREHOUSE", "OFFICE", "HOSPITAL"],
  TAG_TYPES: ["SUBCATEGORY", "DESCRIPTIVE", "STATUS", "LOCATION", "CUSTOM"],
} as const

// ==========================
// HELPER FUNCTIONS
// ==========================

function getAssetClassCode(category: string): string {
  const codes: Record<string, string> = {
    Land: "LND",
    Buildings: "BLD",
    Vehicles: "VEH",
    Furniture: "FUR",
    "IT Equipment": "ITE",
    Machinery: "MCH",
  }
  return codes[category] || "UNK"
}

function generateLocationContext(index: number, division: string): LocationContext {
  return {
    context_node_id: `CTX-${String(index).padStart(4, "0")}`,
    context_node_name: `${division} Division`,
    context_node_type: "ADMIN_UNIT",
    premises_node_id: `PRM-${String(index).padStart(4, "0")}`,
    premises_node_name: `Building ${(index % 10) + 1}`,
    premises_type: MOCK_CONFIG.PREMISES_TYPES[index % MOCK_CONFIG.PREMISES_TYPES.length],
    location_node_id: `LOC-${String(index).padStart(4, "0")}`,
    location_node_name: `Room ${(index % 50) + 101}`,
    location_node_type: "ROOM",
    full_path: `Nigeria > ${division} State > ${division} LGA > Building ${(index % 10) + 1} > Room ${(index % 50) + 101}`,
  }
}

// ==========================
// MOCK DATA GENERATORS
// ==========================

export function generateMockAssets(count = 50): MockAsset[] {
  const assets: MockAsset[] = []

  for (let i = 1; i <= count; i++) {
    const category = MOCK_CONFIG.CATEGORIES[i % MOCK_CONFIG.CATEGORIES.length]
    const division = MOCK_CONFIG.DIVISIONS[i % MOCK_CONFIG.DIVISIONS.length]
    const year = 2020 + (i % 5)
    const sequence = String(i).padStart(4, "0")
    const classCode = getAssetClassCode(category)
    const assetId = `FHC-${division}-${classCode}-${year}-${sequence}`

    const acquisitionCost = Math.floor(Math.random() * 1000000) + 100000
    const accumulatedDepreciation = Math.floor(Math.random() * (acquisitionCost * 0.5))
    const netBookValue = acquisitionCost - accumulatedDepreciation

    const locationContext = generateLocationContext(i, division)

    const assetDisplayId = `ASSET-${String(i).padStart(5, "0")}`
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&ecc=H&qzone=2&data=${encodeURIComponent(`https://v0-hc-asset-management-system.vercel.app/asset-details?id=${assetDisplayId}`)}`

    assets.push({
      id: assetDisplayId,
      assetId: assetId,
      name: `${category} Item ${i}`,
      category: category,
      acquisitionCost: acquisitionCost,
      acquisitionCostBasis: MOCK_CONFIG.COST_BASIS_OPTIONS[i % MOCK_CONFIG.COST_BASIS_OPTIONS.length],
      acquisitionDate: new Date(year, i % 12, (i % 28) + 1).toISOString().split("T")[0],
      acquisitionDateBasis: MOCK_CONFIG.DATE_BASIS_OPTIONS[i % MOCK_CONFIG.DATE_BASIS_OPTIONS.length],
      depreciationStartDate: new Date(year, i % 12, (i % 28) + 1).toISOString().split("T")[0],
      accumulatedDepreciation: accumulatedDepreciation,
      netBookValue: netBookValue,
      location: `${division} Division - Floor ${(i % 5) + 1}`,
      location_context: locationContext,
      location_node_id: locationContext.location_node_id,
      premises_node_id: locationContext.premises_node_id,
      context_node_id: locationContext.context_node_id,
      custodian: `Officer ${String((i % 20) + 1).padStart(3, "0")}`,
      status: MOCK_CONFIG.STATUSES[(i % 3) + 1], // Skip DRAFT status
      condition: MOCK_CONFIG.CONDITIONS[i % MOCK_CONFIG.CONDITIONS.length],
      divisionCode: division,
      assetClassCode: classCode,
      recognitionYear: year,
      qrCode: qrCodeUrl,
      createdAt: new Date(year, i % 12, (i % 28) + 1).toISOString(),
      updatedAt: new Date().toISOString(),
    })
  }

  return assets
}

export function generateMockDisposals(assets: MockAsset[]): MockDisposal[] {
  const disposals: MockDisposal[] = []

  // Generate 10 disposal records
  for (let i = 0; i < 10; i++) {
    const asset = assets[i % assets.length]
    const isPending = i % 3 === 0
    const isApproved = i % 3 === 1
    const isCompleted = i % 3 === 2

    const requestDate = new Date(2024, i % 12, (i % 28) + 1)
    const approvalDate = !isPending ? new Date(requestDate.getTime() + 7 * 24 * 60 * 60 * 1000) : undefined
    const disposalDate = isCompleted ? new Date(approvalDate!.getTime() + 14 * 24 * 60 * 60 * 1000) : undefined

    disposals.push({
      id: `DSP-${String(i + 1).padStart(3, "0")}`,
      assetId: asset.assetId,
      assetName: asset.name,
      currentNBV: asset.netBookValue,
      disposalType: MOCK_CONFIG.DISPOSAL_TYPES[i % MOCK_CONFIG.DISPOSAL_TYPES.length],
      disposalDate: disposalDate?.toISOString().split("T")[0],
      disposalAmount: isCompleted ? Math.floor(asset.netBookValue * (0.5 + Math.random() * 0.5)) : undefined,
      requestDate: requestDate.toISOString().split("T")[0],
      approvalDate: approvalDate?.toISOString().split("T")[0],
      initiator: `User ${String((i % 5) + 1).padStart(2, "0")}`,
      approver: !isPending ? `Manager ${String((i % 3) + 1).padStart(2, "0")}` : undefined,
      status: isPending ? "Pending" : isApproved ? "Approved" : "Completed",
      reason: `Asset disposal request for ${asset.name}`,
      createdAt: requestDate.toISOString(),
      updatedAt: new Date().toISOString(),
    })
  }

  return disposals
}

export function generateMockRevaluations(assets: MockAsset[]): MockRevaluation[] {
  const revaluations: MockRevaluation[] = []

  // Select specific assets that make sense for revaluation (higher value items)
  const revaluableAssets = [
    assets[0], // First asset
    assets[14], // Buildings typically at index 14
    assets[21], // Land typically around index 21
    assets[7], // Vehicles
    assets[28], // Machinery
    assets[35], // IT Equipment
    assets[42], // More buildings
    assets[49], // Last asset
  ].filter(Boolean) // Filter out any undefined

  for (let i = 0; i < Math.min(8, revaluableAssets.length); i++) {
    const asset = revaluableAssets[i]
    const isPending = i % 3 === 0
    const isApproved = i % 3 === 1
    const isCompleted = i % 3 === 2

    const submittedDate = new Date(2024, 0, 15 + i * 2) // Jan 15, 17, 19, etc.
    const approvalDate = !isPending ? new Date(submittedDate.getTime() + 14 * 24 * 60 * 60 * 1000) : undefined
    const revaluationDate = isCompleted ? new Date(approvalDate!.getTime() + 7 * 24 * 60 * 60 * 1000) : undefined

    // More realistic revaluation value changes
    // Land and Buildings typically appreciate, Equipment depreciates
    const isAppreciating = asset.category === "Land" || asset.category === "Buildings"
    const percentageChange = isAppreciating
      ? 1.1 + Math.random() * 0.5 // 10-60% increase
      : 0.85 + Math.random() * 0.1 // 5-15% decrease

    const proposedValue = Math.floor(asset.netBookValue * percentageChange)

    const valuers = [
      "Henry Okonkwo & Associates",
      "Folake Adebayo Valuations Ltd",
      "Charles Ifeanyi Professional Valuers",
      "Zainab Adeyemi Valuation Services",
      "Tunde Bakare & Co.",
      "Professional Asset Valuers Ltd",
      "Nigerian Valuation Consortium",
      "Elite Property Appraisers",
    ]

    const methods = ["Market Approach", "Cost Approach", "Income Approach"]

    revaluations.push({
      id: `RV-${String(i + 1).padStart(3, "0")}`,
      assetId: asset.assetId, // Use full formatted asset ID
      assetName: asset.name,
      currentNBV: asset.netBookValue,
      proposedValue: proposedValue,
      revaluationDate: revaluationDate?.toISOString().split("T")[0],
      valuerName: valuers[i % valuers.length],
      valuerLicense: `VL-${String(2024001 + i).padStart(7, "0")}`,
      dateSubmitted: submittedDate.toISOString().split("T")[0],
      approvalDate: approvalDate?.toISOString().split("T")[0],
      status: isPending ? "Pending" : isApproved ? "Approved" : "Completed",
      notes: `Professional ${methods[i % methods.length]} revaluation of ${asset.name} (${asset.category})`,
      createdAt: submittedDate.toISOString(),
      updatedAt: new Date().toISOString(),
    })
  }

  return revaluations
}

export function generateMockTransfers(assets: MockAsset[]): MockTransfer[] {
  const transfers: MockTransfer[] = []

  // Generate 12 transfer records
  for (let i = 0; i < 12; i++) {
    const asset = assets[i % assets.length]
    const isPending = i % 4 === 0
    const isApproved = i % 4 === 1
    const isInTransit = i % 4 === 2
    const isCompleted = i % 4 === 3

    const requestDate = new Date(2024, i % 12, (i % 28) + 1)
    const approvalDate = !isPending ? new Date(requestDate.getTime() + 3 * 24 * 60 * 60 * 1000) : undefined
    const completionDate = isCompleted ? new Date(approvalDate!.getTime() + 7 * 24 * 60 * 60 * 1000) : undefined

    const transferType = MOCK_CONFIG.TRANSFER_TYPES[i % MOCK_CONFIG.TRANSFER_TYPES.length]

    transfers.push({
      id: `TR-${String(i + 1).padStart(3, "0")}`,
      assetId: asset.assetId,
      assetName: asset.name,
      currentNBV: asset.netBookValue,
      transferType: transferType,
      fromLocation: asset.location,
      toLocation: `${MOCK_CONFIG.DIVISIONS[(i + 1) % MOCK_CONFIG.DIVISIONS.length]} Division - Floor ${((i + 1) % 5) + 1}`,
      fromCustodian: asset.custodian,
      toCustodian: `Officer ${String(((i + 10) % 20) + 1).padStart(3, "0")}`,
      requestDate: requestDate.toISOString().split("T")[0],
      approvalDate: approvalDate?.toISOString().split("T")[0],
      completionDate: completionDate?.toISOString().split("T")[0],
      initiator: `User ${String((i % 5) + 1).padStart(2, "0")}`,
      approver: !isPending ? `Manager ${String((i % 3) + 1).padStart(2, "0")}` : undefined,
      status: isPending ? "Pending" : isApproved ? "Approved" : isInTransit ? "In Transit" : "Completed",
      notes: `${transferType} transfer of ${asset.name}`,
      createdAt: requestDate.toISOString(),
      updatedAt: new Date().toISOString(),
    })
  }

  return transfers
}

export function generateMockLocationNodes(): MockLocationNode[] {
  const nodes: MockLocationNode[] = []
  let nodeId = 1

  // Generate context nodes (divisions/departments)
  const divisions = [
    { name: "Federal High Court Abuja", code: "FHC-ABJ" },
    { name: "Court of Appeal Lagos", code: "CA-LAG" },
    { name: "Federal High Court Lagos", code: "FHC-LAG" },
    { name: "Supreme Court Abuja", code: "SC-ABJ" },
    { name: "National Industrial Court", code: "NIC-ABJ" },
  ]

  divisions.forEach((division, divIndex) => {
    const contextId = nodeId
    nodes.push({
      id: contextId,
      node_type: "ADMIN_UNIT",
      node_name: division.name,
      full_path: division.code,
      parent_id: null,
      context_branch_id: contextId,
      is_active: true,
    })
    nodeId++

    // Generate premises for each division
    const premisesTypes = ["COURT", "RESIDENCE", "OFFICE", "WAREHOUSE"]
    for (let p = 0; p < 3; p++) {
      const premisesId = nodeId
      const premisesType = premisesTypes[p % premisesTypes.length]
      const premisesName = `${premisesType.charAt(0)}${premisesType.slice(1).toLowerCase()} Building ${p + 1}`

      nodes.push({
        id: premisesId,
        node_type: "PREMISES",
        node_name: premisesName,
        full_path: `${division.name} > ${premisesName}`,
        parent_id: contextId,
        context_branch_id: contextId,
        premises_type: premisesType,
        is_active: true,
      })
      nodeId++

      // Generate buildings for some premises
      if (p < 2) {
        for (let b = 0; b < 2; b++) {
          const buildingId = nodeId
          const buildingName = `Block ${String.fromCharCode(65 + b)}`

          nodes.push({
            id: buildingId,
            node_type: "BUILDING",
            node_name: buildingName,
            full_path: `${division.name} > ${premisesName} > ${buildingName}`,
            parent_id: premisesId,
            context_branch_id: contextId,
            is_active: true,
          })
          nodeId++

          // Generate floors for buildings
          for (let f = 0; f < 3; f++) {
            const floorId = nodeId
            const floorName = f === 0 ? "Ground Floor" : `${f} Floor`

            nodes.push({
              id: floorId,
              node_type: "FLOOR",
              node_name: floorName,
              full_path: `${division.name} > ${premisesName} > ${buildingName} > ${floorName}`,
              parent_id: buildingId,
              context_branch_id: contextId,
              is_active: true,
            })
            nodeId++

            // Generate rooms for floors
            for (let r = 0; r < 4; r++) {
              const roomId = nodeId
              const roomNumber = 100 * (f + 1) + r + 1
              const roomName = `Room ${roomNumber}`

              nodes.push({
                id: roomId,
                node_type: "ROOM",
                node_name: roomName,
                full_path: `${division.name} > ${premisesName} > ${buildingName} > ${floorName} > ${roomName}`,
                parent_id: floorId,
                context_branch_id: contextId,
                is_active: true,
              })
              nodeId++
            }
          }
        }
      }
    }
  })

  return nodes
}

export function generateMockLocationTemplates(): MockLocationTemplate[] {
  const nodes = getMockLocationNodes()
  const templates: MockLocationTemplate[] = []

  // Find some representative location nodes to create templates from
  const contextNodes = nodes.filter((n) => n.node_type === "ADMIN_UNIT")
  const premisesNodes = nodes.filter((n) => n.node_type === "PREMISES")
  const roomNodes = nodes.filter((n) => n.node_type === "ROOM")

  let templateId = 1

  // Template 1: Quick office locations
  const officeNodes = nodes.filter((n) => n.node_type === "ROOM" && n.full_path.includes("Office"))
  officeNodes.slice(0, 5).forEach((node) => {
    templates.push({
      id: templateId,
      template_id: templateId,
      template_name: `Quick Access - ${node.node_name}`,
      full_path: node.full_path,
      context_node_id: node.context_branch_id,
      premises_node_id: node.parent_id,
      location_node_id: node.id,
      is_active: true,
      description: `Quick access template for ${node.full_path}`,
    })
    templateId++
  })

  // Template 2: Court locations
  const courtNodes = nodes.filter((n) => n.node_type === "ROOM" && n.full_path.includes("Court"))
  courtNodes.slice(0, 5).forEach((node) => {
    templates.push({
      id: templateId,
      template_id: templateId,
      template_name: `Court Room - ${node.node_name}`,
      full_path: node.full_path,
      context_node_id: node.context_branch_id,
      premises_node_id: node.parent_id,
      location_node_id: node.id,
      is_active: true,
      description: `Court room template for ${node.full_path}`,
    })
    templateId++
  })

  // Template 3: Premises-level templates (for land/buildings)
  premisesNodes.slice(0, 5).forEach((node) => {
    templates.push({
      id: templateId,
      template_id: templateId,
      template_name: `${node.node_name} - Premises Level`,
      full_path: node.full_path,
      context_node_id: node.context_branch_id,
      premises_node_id: node.id,
      location_node_id: null,
      is_active: true,
      description: `Premises-level template for large assets like buildings and land`,
    })
    templateId++
  })

  return templates
}

function generateMockTags(): MockTag[] {
  const tags: MockTag[] = []
  let tagId = 1

  // Subcategory tags for each category
  const subcategoryTags = [
    { category: "Land", tags: ["Residential Plot", "Commercial Land", "Agricultural Land"] },
    { category: "Buildings", tags: ["Office Building", "Residential Building", "Warehouse"] },
    { category: "Vehicles", tags: ["Sedan", "SUV", "Truck", "Motorcycle"] },
    { category: "Furniture", tags: ["Office Desk", "Chair", "Filing Cabinet", "Conference Table"] },
    { category: "IT Equipment", tags: ["Desktop Computer", "Laptop", "Server", "Printer", "Network Device"] },
    { category: "Machinery", tags: ["Industrial Equipment", "Power Tools", "HVAC System"] },
  ]

  subcategoryTags.forEach(({ category, tags: subTags }) => {
    subTags.forEach((tagName) => {
      tags.push({
        id: tagId,
        tag_id: `TAG-${String(tagId).padStart(4, "0")}`,
        tag_name: tagName,
        tag_type: "SUBCATEGORY",
        category_filter: category,
        color_hex: "#3b82f6",
        is_system_tag: true,
        is_active: true,
        created_at: new Date(2024, 0, 1).toISOString(),
        updated_at: new Date(2024, 0, 1).toISOString(),
      })
      tagId++
    })
  })

  // Descriptive tags
  const descriptiveTags = ["High Value", "Critical", "Under Warranty", "Requires Maintenance", "New Purchase"]
  descriptiveTags.forEach((tagName) => {
    tags.push({
      id: tagId,
      tag_id: `TAG-${String(tagId).padStart(4, "0")}`,
      tag_name: tagName,
      tag_type: "DESCRIPTIVE",
      color_hex: "#10b981",
      is_system_tag: true,
      is_active: true,
      created_at: new Date(2024, 0, 1).toISOString(),
      updated_at: new Date(2024, 0, 1).toISOString(),
    })
    tagId++
  })

  return tags
}

function generateMockAssetTags(assets: MockAsset[], tags: MockTag[]): MockAssetTag[] {
  const assetTags: MockAssetTag[] = []
  let id = 1

  // Assign subcategory tags to assets based on category
  assets.forEach((asset, index) => {
    const categoryTags = tags.filter((tag) => tag.tag_type === "SUBCATEGORY" && tag.category_filter === asset.category)

    if (categoryTags.length > 0) {
      const randomTag = categoryTags[index % categoryTags.length]
      assetTags.push({
        id: id++,
        asset_id: asset.id,
        tag_id: randomTag.tag_id,
        assigned_at: asset.createdAt,
        assigned_by: "System",
      })
    }

    // Randomly assign descriptive tags
    if (index % 3 === 0) {
      const descriptiveTags = tags.filter((tag) => tag.tag_type === "DESCRIPTIVE")
      if (descriptiveTags.length > 0) {
        const randomDescriptive = descriptiveTags[index % descriptiveTags.length]
        assetTags.push({
          id: id++,
          asset_id: asset.id,
          tag_id: randomDescriptive.tag_id,
          assigned_at: asset.createdAt,
          assigned_by: "Admin",
        })
      }
    }
  })

  return assetTags
}

// ==========================
// SINGLETON INSTANCES
// ==========================

let _mockAssets: MockAsset[] | null = null
let _mockDisposals: MockDisposal[] | null = null
let _mockRevaluations: MockRevaluation[] | null = null
let _mockTransfers: MockTransfer[] | null = null
let _mockLocationNodes: MockLocationNode[] | null = null
let _mockLocationTemplates: MockLocationTemplate[] | null = null
let _mockTags: MockTag[] | null = null
let _mockAssetTags: MockAssetTag[] | null = null

let _mockAuditTrail: MockAuditTrail[] = []

// User profile and settings storage
const mockUserProfiles: Record<string, any> = {}
const mockUserSettings: Record<string, any> = {}

// ==========================
// GETTER FUNCTIONS
// ==========================

export function getMockAssets(): MockAsset[] {
  if (!_mockAssets) {
    _mockAssets = generateMockAssets(50)
  }
  return _mockAssets
}

export function getMockDisposals(): MockDisposal[] {
  if (!_mockDisposals) {
    _mockDisposals = generateMockDisposals(getMockAssets())
  }
  return _mockDisposals
}

export function getMockRevaluations(): MockRevaluation[] {
  if (!_mockRevaluations) {
    _mockRevaluations = generateMockRevaluations(getMockAssets())
  }
  return _mockRevaluations
}

export function getMockTransfers(): MockTransfer[] {
  if (!_mockTransfers) {
    _mockTransfers = generateMockTransfers(getMockAssets())
  }
  return _mockTransfers
}

export function getMockLocationNodes(): MockLocationNode[] {
  if (!_mockLocationNodes) {
    _mockLocationNodes = generateMockLocationNodes()
  }
  return _mockLocationNodes
}

export function getMockLocationTemplates(): MockLocationTemplate[] {
  if (!_mockLocationTemplates) {
    _mockLocationTemplates = generateMockLocationTemplates()
  }
  return _mockLocationTemplates
}

export function getMockTags(): MockTag[] {
  if (!_mockTags) {
    _mockTags = generateMockTags()
  }
  return _mockTags
}

export function getMockAssetTags(): MockAssetTag[] {
  if (!_mockAssetTags) {
    const assets = getMockAssets()
    const tags = getMockTags()
    _mockAssetTags = generateMockAssetTags(assets, tags)
  }
  return _mockAssetTags
}

export function getMockUserProfile(userId: string) {
  return mockUserProfiles[userId] || null
}

export function updateMockUserProfile(userId: string, updates: any) {
  mockUserProfiles[userId] = {
    ...mockUserProfiles[userId],
    ...updates,
    updatedAt: new Date().toISOString(),
  }
  return mockUserProfiles[userId]
}

export function getMockUserSettings(userId: string) {
  return (
    mockUserSettings[userId] || {
      notifications: {
        email: true,
        push: true,
        assetUpdates: true,
        approvalRequests: true,
        systemAlerts: true,
      },
      appearance: {
        theme: "light",
        compactMode: false,
        sidebarCollapsed: false,
      },
      preferences: {
        language: "en",
        timezone: "Africa/Lagos",
        dateFormat: "DD/MM/YYYY",
        currency: "NGN",
      },
    }
  )
}

export function updateMockUserSettings(userId: string, updates: any) {
  const currentSettings = getMockUserSettings(userId)
  mockUserSettings[userId] = {
    ...currentSettings,
    ...updates,
    updatedAt: new Date().toISOString(),
  }
  return mockUserSettings[userId]
}

// ==========================
// UTILITY FUNCTIONS
// ==========================

export function resetMockData(): void {
  _mockAssets = null
  _mockDisposals = null
  _mockRevaluations = null
  _mockTransfers = null
  _mockLocationNodes = null
  _mockLocationTemplates = null
  _mockTags = null
  _mockAssetTags = null
  _mockAuditTrail = [] // Reset audit trail
}

export function findMockAssetById(id: string): MockAsset | undefined {
  return getMockAssets().find((asset) => asset.id === id || asset.assetId === id)
}

export function filterMockAssets(filters: {
  search?: string
  category?: string
  location?: string
  status?: string
  tagIds?: string[]
}): MockAsset[] {
  let filtered = getMockAssets()

  if (filters.search) {
    filtered = filtered.filter(
      (a) =>
        a.name.toLowerCase().includes(filters.search!.toLowerCase()) ||
        a.assetId.toLowerCase().includes(filters.search!.toLowerCase()),
    )
  }

  if (filters.category) {
    filtered = filtered.filter((a) => a.category === filters.category)
  }

  if (filters.location) {
    filtered = filtered.filter((a) => a.location === filters.location)
  }

  if (filters.status) {
    filtered = filtered.filter((a) => a.status === filters.status)
  }

  if (filters.tagIds && filters.tagIds.length > 0) {
    const assetTags = getMockAssetTags()
    const assetIdsWithTags = new Set(
      assetTags.filter((at) => filters.tagIds!.includes(at.tag_id)).map((at) => at.asset_id),
    )
    filtered = filtered.filter((a) => assetIdsWithTags.has(a.id))
  }

  return filtered
}

export function getPendingAssetApprovals(): MockAsset[] {
  const assets = getMockAssets()
  return assets.filter((asset) => asset.status === "DRAFT")
}

// ==========================
// MUTATION FUNCTIONS
// ==========================

export function addMockAsset(asset: MockAsset): void {
  if (!_mockAssets) {
    _mockAssets = generateMockAssets(50)
  }
  console.log("[v0] Adding asset to mock data:", asset.id)
  _mockAssets.push(asset)
}

export function addMockAssets(assets: MockAsset[]): void {
  if (!_mockAssets) {
    _mockAssets = generateMockAssets(50)
  }
  console.log("[v0] Adding multiple assets to mock data:", assets.length)
  _mockAssets.push(...assets)
}

export function updateMockAsset(id: string, updates: Partial<MockAsset>): MockAsset | null {
  if (!_mockAssets) {
    _mockAssets = generateMockAssets(50)
  }
  const index = _mockAssets.findIndex((a) => a.id === id)
  if (index !== -1) {
    _mockAssets[index] = {
      ..._mockAssets[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    }
    return _mockAssets[index]
  }
  return null
}

export function addMockTag(tag: MockTag): void {
  if (!_mockTags) {
    _mockTags = generateMockTags()
  }
  _mockTags.push(tag)
}

export function updateMockTag(updatedTag: MockTag): void {
  if (!_mockTags) {
    _mockTags = generateMockTags()
  }
  const index = _mockTags.findIndex((t) => t.id === updatedTag.id)
  if (index !== -1) {
    _mockTags[index] = updatedTag
  }
}

export function addMockAssetTag(assetTag: MockAssetTag): void {
  if (!_mockAssetTags) {
    const assets = getMockAssets()
    const tags = getMockTags()
    _mockAssetTags = generateMockAssetTags(assets, tags)
  }
  _mockAssetTags.push(assetTag)
}

export function removeMockAssetTag(assetId: string, tagId: string): void {
  if (!_mockAssetTags) {
    const assets = getMockAssets()
    const tags = getMockTags()
    _mockAssetTags = generateMockAssetTags(assets, tags)
  }
  _mockAssetTags = _mockAssetTags.filter((at) => !(at.asset_id === assetId && at.tag_id === tagId))
}

export function recordAuditTrail(event: Omit<MockAuditTrail, "id">): MockAuditTrail {
  const auditEntry: MockAuditTrail = {
    id: `AUDIT-${Date.now()}`,
    ...event,
  }
  _mockAuditTrail.push(auditEntry)
  return auditEntry
}

export function getAssetAuditTrail(assetId: string): MockAuditTrail[] {
  return _mockAuditTrail.filter((trail) => trail.assetId === assetId)
}

export function approveAssetInMockData(assetId: string, approvalData: any): MockAsset | null {
  const assets = getMockAssets()
  const asset = assets.find((a) => a.id === assetId)

  if (asset) {
    asset.assetId = approvalData.assetId
    asset.status = "REGISTERED"
    asset.qrCode = approvalData.qrCode
    asset.approvedAt = new Date().toISOString()
    asset.approverNotes = approvalData.approverNotes
    asset.updatedAt = new Date().toISOString()

    recordAuditTrail({
      assetId: assetId,
      action: "APPROVED",
      performedBy: approvalData.approverName || "System Admin",
      timestamp: new Date().toISOString(),
      details: `Asset approved with ID ${approvalData.assetId}. Notes: ${approvalData.approverNotes || "None"}`,
      status: "REGISTERED",
    })
  }

  return asset || null
}

export function rejectAssetInMockData(assetId: string, rejectionData: any): MockAsset | null {
  const assets = getMockAssets()
  const asset = assets.find((a) => a.id === assetId)

  if (asset) {
    asset.status = "REJECTED"
    asset.approverNotes = rejectionData.rejectionReason
    asset.updatedAt = new Date().toISOString()

    recordAuditTrail({
      assetId: assetId,
      action: "REJECTED",
      performedBy: rejectionData.approverName || "System Admin",
      timestamp: new Date().toISOString(),
      details: `Asset rejected. Reason: ${rejectionData.rejectionReason || "None"}`,
      status: "REJECTED",
    })
  }

  return asset || null
}
