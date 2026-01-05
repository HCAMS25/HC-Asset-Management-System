"use client"

export interface ParsedAsset {
  asset_name: string
  category: string
  acquisition_date: string
  acquisition_cost: number
  acquisition_cost_basis: string
  acquisition_date_basis: string
  depreciation_start_date: string
  depreciation_method: string
  useful_life_years: number
  residual_value: number
  context_node: string
  premises: string
  building?: string
  floor?: string
  room?: string
  custodian: string
  condition: string
  status: string
  description?: string
  tags?: string[] // Added tags field to support tag names from CSV
  attributes?: Record<string, string>
}

export interface ParseResult {
  success: boolean
  data: ParsedAsset[]
  errors: { row: number; message: string }[]
  warnings: { row: number; message: string }[]
}

const REQUIRED_COLUMNS = [
  "asset_name",
  "category",
  "acquisition_date",
  "acquisition_cost",
  "acquisition_cost_basis",
  "acquisition_date_basis",
  "depreciation_start_date",
  "depreciation_method",
  "useful_life_years",
  "residual_value",
  "context_node",
  "premises",
  "custodian",
  "condition",
  "status",
]

const VALID_CATEGORIES = ["Land", "Buildings", "Vehicles", "Furniture", "IT Equipment", "Machinery"]

const VALID_COST_BASIS = [
  "Original Cost",
  "Estimated Historical Cost",
  "Fair Value at Recognition",
  "Replacement Cost",
  "Deemed Cost",
]

const VALID_DATE_BASIS = ["Original Acquisition Date", "Date of Recognition"]

const VALID_DEPRECIATION_METHODS = ["Straight-Line", "Reducing Balance", "Sum-of-Years-Digits"]

const VALID_CONDITIONS = ["Excellent", "Good", "Fair", "Poor", "Unserviceable"]

const VALID_STATUS = ["Active", "Disposed", "Under Maintenance", "Missing", "Draft", "Registered", "In-Use"]

const CATEGORY_SPECIFIC_FIELDS: Record<string, string[]> = {
  Land: ["total_area_sqm", "land_use_type", "survey_plan_ref", "boundary_status"],
  Buildings: ["land_size_sqm", "building_type", "number_of_floors", "construction_year"],
  Vehicles: ["chassis_number", "registration_number", "engine_type", "fuel_type"],
  Furniture: ["material", "quantity", "upholstery_condition"],
  "IT Equipment": ["serial_number", "brand", "model", "processor"],
  Machinery: ["serial_number", "manufacturer", "model_number", "power_rating", "installation_date"],
}

export function parseCSV(content: string): ParseResult {
  const lines = content.split("\n").filter((line) => line.trim())
  const errors: { row: number; message: string }[] = []
  const warnings: { row: number; message: string }[] = []
  const data: ParsedAsset[] = []

  if (lines.length < 2) {
    return {
      success: false,
      data: [],
      errors: [{ row: 1, message: "File is empty or has no data rows" }],
      warnings: [],
    }
  }

  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase().replace(/\s+/g, "_"))

  // Validate headers
  const missingColumns = REQUIRED_COLUMNS.filter((col) => !headers.includes(col.toLowerCase()))
  if (missingColumns.length > 0) {
    return {
      success: false,
      data: [],
      errors: [{ row: 1, message: `Missing required columns: ${missingColumns.join(", ")}` }],
      warnings: [],
    }
  }

  // Parse data rows
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(",").map((v) => v.trim())
    const rowData: Record<string, string> = {}

    headers.forEach((header, index) => {
      rowData[header] = values[index] || ""
    })

    // Validate required fields
    const rowErrors: string[] = []

    if (!rowData.asset_name) rowErrors.push("Asset name is required")
    if (!rowData.category) rowErrors.push("Category is required")
    if (!VALID_CATEGORIES.includes(rowData.category)) {
      rowErrors.push(`Invalid category. Must be one of: ${VALID_CATEGORIES.join(", ")}`)
    }
    if (!rowData.acquisition_date) rowErrors.push("Acquisition date is required")
    if (!rowData.acquisition_cost) rowErrors.push("Acquisition cost is required")

    if (!rowData.acquisition_cost_basis) {
      rowErrors.push("Acquisition cost basis is required")
    } else if (!VALID_COST_BASIS.includes(rowData.acquisition_cost_basis)) {
      rowErrors.push(`Invalid cost basis. Must be one of: ${VALID_COST_BASIS.join(", ")}`)
    }

    if (!rowData.acquisition_date_basis) {
      rowErrors.push("Acquisition date basis is required")
    } else if (!VALID_DATE_BASIS.includes(rowData.acquisition_date_basis)) {
      rowErrors.push(`Invalid date basis. Must be one of: ${VALID_DATE_BASIS.join(", ")}`)
    }

    if (!rowData.depreciation_start_date) rowErrors.push("Depreciation start date is required")

    if (!rowData.depreciation_method) {
      rowErrors.push("Depreciation method is required")
    } else if (!VALID_DEPRECIATION_METHODS.includes(rowData.depreciation_method)) {
      rowErrors.push(`Invalid depreciation method. Must be one of: ${VALID_DEPRECIATION_METHODS.join(", ")}`)
    }

    if (!rowData.useful_life_years) rowErrors.push("Useful life years is required")
    if (!rowData.residual_value) rowErrors.push("Residual value is required")
    if (!rowData.context_node) rowErrors.push("Context node (Division/Department) is required")
    if (!rowData.premises) rowErrors.push("Premises is required")
    if (!rowData.custodian) rowErrors.push("Custodian is required")

    if (!rowData.condition) {
      rowErrors.push("Condition is required")
    } else if (!VALID_CONDITIONS.includes(rowData.condition)) {
      rowErrors.push(`Invalid condition. Must be one of: ${VALID_CONDITIONS.join(", ")}`)
    }

    if (!rowData.status) {
      rowErrors.push("Status is required")
    } else if (!VALID_STATUS.includes(rowData.status)) {
      rowErrors.push(`Invalid status. Must be one of: ${VALID_STATUS.join(", ")}`)
    }

    if (rowErrors.length > 0) {
      errors.push({ row: i + 1, message: rowErrors.join("; ") })
      continue
    }

    // Validate date formats
    if (!isValidDate(rowData.acquisition_date)) {
      errors.push({ row: i + 1, message: "Invalid acquisition date format (use YYYY-MM-DD)" })
      continue
    }

    if (!isValidDate(rowData.depreciation_start_date)) {
      errors.push({ row: i + 1, message: "Invalid depreciation start date format (use YYYY-MM-DD)" })
      continue
    }

    if (rowData.depreciation_start_date !== rowData.acquisition_date) {
      errors.push({
        row: i + 1,
        message: "Depreciation start date must equal acquisition date per IPSAS 17",
      })
      continue
    }

    // Validate numeric fields
    if (isNaN(Number(rowData.acquisition_cost)) || Number(rowData.acquisition_cost) <= 0) {
      errors.push({ row: i + 1, message: "Acquisition cost must be a positive number" })
      continue
    }

    if (isNaN(Number(rowData.useful_life_years)) || Number(rowData.useful_life_years) <= 0) {
      errors.push({ row: i + 1, message: "Useful life years must be a positive number" })
      continue
    }

    if (isNaN(Number(rowData.residual_value)) || Number(rowData.residual_value) < 0) {
      errors.push({ row: i + 1, message: "Residual value must be a non-negative number" })
      continue
    }

    let parsedTags: string[] | undefined
    if (rowData.tags && rowData.tags.trim()) {
      parsedTags = rowData.tags
        .split(";")
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0)
    }

    const categorySpecificFields = CATEGORY_SPECIFIC_FIELDS[rowData.category] || []
    const attributes: Record<string, string> = {}

    categorySpecificFields.forEach((field) => {
      if (rowData[field]) {
        // Convert snake_case to Title Case for display
        const displayName = field
          .split("_")
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(" ")
        attributes[displayName] = rowData[field]
      }
    })

    const asset: ParsedAsset = {
      asset_name: rowData.asset_name,
      category: rowData.category,
      acquisition_date: rowData.acquisition_date,
      acquisition_cost: Number(rowData.acquisition_cost),
      acquisition_cost_basis: rowData.acquisition_cost_basis,
      acquisition_date_basis: rowData.acquisition_date_basis,
      depreciation_start_date: rowData.depreciation_start_date,
      depreciation_method: rowData.depreciation_method,
      useful_life_years: Number(rowData.useful_life_years),
      residual_value: Number(rowData.residual_value),
      context_node: rowData.context_node,
      premises: rowData.premises,
      building: rowData.building || "",
      floor: rowData.floor || "",
      room: rowData.room || "",
      custodian: rowData.custodian,
      condition: rowData.condition,
      status: rowData.status,
      description: rowData.description || "",
      tags: parsedTags, // Include parsed tags
      attributes: Object.keys(attributes).length > 0 ? attributes : undefined,
    }

    data.push(asset)
  }

  return {
    success: errors.length === 0,
    data,
    errors,
    warnings,
  }
}

function isValidDate(dateString: string): boolean {
  const regex = /^\d{4}-\d{2}-\d{2}$/
  if (!regex.test(dateString)) return false
  const date = new Date(dateString)
  return date instanceof Date && !isNaN(date.getTime())
}

export function generateCSVTemplate(): string {
  console.warn("generateCSVTemplate is deprecated. Use generateCategoryTemplate from csv-template-generator.ts")
  return ""
}
