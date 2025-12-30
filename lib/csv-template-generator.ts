import { ASSET_CATEGORIES, ACQUISITION_COST_BASIS, ACQUISITION_DATE_BASIS, DEPRECIATION_METHODS } from "./constants"

export type AssetCategory = (typeof ASSET_CATEGORIES)[number]

// Common fields for all asset categories
const COMMON_FIELDS = [
  "asset_name",
  "category",
  "acquisition_cost",
  "acquisition_cost_basis",
  "acquisition_date",
  "acquisition_date_basis",
  "depreciation_start_date",
  "depreciation_method",
  "useful_life_years",
  "residual_value",
  "context_node",
  "premises",
  "building",
  "floor",
  "room",
  "custodian",
  "condition",
  "status",
  "description",
  "tags",
]

// Category-specific attribute definitions
const CATEGORY_SPECIFIC_FIELDS: Record<AssetCategory, string[]> = {
  Land: ["total_area_sqm", "land_use_type", "survey_plan_ref", "boundary_status"],
  Buildings: ["land_size_sqm", "building_type", "number_of_floors", "construction_year"],
  Vehicles: ["chassis_number", "registration_number", "engine_type", "fuel_type"],
  Furniture: ["material", "quantity", "upholstery_condition"],
  "IT Equipment": ["serial_number", "brand", "model", "processor"],
  Machinery: ["serial_number", "manufacturer", "model_number", "power_rating", "installation_date"],
}

// Category-specific example data
const CATEGORY_EXAMPLES: Record<AssetCategory, Record<string, string>[]> = {
  Land: [
    {
      asset_name: "Office Plot - Victoria Island",
      total_area_sqm: "2500",
      land_use_type: "Commercial",
      survey_plan_ref: "LP-2020-VI-001",
      boundary_status: "Fenced",
    },
    {
      asset_name: "Residential Land - Lekki Phase 1",
      total_area_sqm: "1800",
      land_use_type: "Residential",
      survey_plan_ref: "LP-2019-LK-045",
      boundary_status: "Surveyed",
    },
  ],
  Buildings: [
    {
      asset_name: "Headquarters Building",
      land_size_sqm: "5000",
      building_type: "Office Complex",
      number_of_floors: "8",
      construction_year: "2018",
    },
    {
      asset_name: "Staff Quarters Block A",
      land_size_sqm: "1200",
      building_type: "Residential",
      number_of_floors: "3",
      construction_year: "2015",
    },
  ],
  Vehicles: [
    {
      asset_name: "Toyota Hilux 2022",
      chassis_number: "JTFDE626500123456",
      registration_number: "FG-001-LAG",
      engine_type: "2.8L Diesel",
      fuel_type: "Diesel",
    },
    {
      asset_name: "Honda Accord 2021",
      chassis_number: "1HGBH41JXMN109186",
      registration_number: "FG-045-ABJ",
      engine_type: "2.4L Petrol",
      fuel_type: "Petrol",
    },
  ],
  Furniture: [
    {
      asset_name: "Executive Office Chair",
      material: "Leather",
      quantity: "25",
      upholstery_condition: "Excellent",
    },
    {
      asset_name: "Conference Table",
      material: "Mahogany Wood",
      quantity: "5",
      upholstery_condition: "Good",
    },
  ],
  "IT Equipment": [
    {
      asset_name: "Dell Latitude 5520 Laptop",
      serial_number: "SN-2023-LAP-001",
      brand: "Dell",
      model: "Latitude 5520",
      processor: "Intel Core i7-1185G7",
    },
    {
      asset_name: "HP LaserJet Pro M404dn Printer",
      serial_number: "SN-2023-PRT-012",
      brand: "HP",
      model: "LaserJet Pro M404dn",
      processor: "N/A",
    },
  ],
  Machinery: [
    {
      asset_name: "Industrial Generator 250KVA",
      serial_number: "GEN-2022-001",
      manufacturer: "Caterpillar",
      model_number: "C9-250",
      power_rating: "250KVA",
      installation_date: "2022-06-15",
    },
    {
      asset_name: "HVAC Cooling System",
      serial_number: "HVAC-2021-015",
      manufacturer: "Carrier",
      model_number: "AquaEdge 19DV",
      power_rating: "150 Tons",
      installation_date: "2021-11-20",
    },
  ],
}

/**
 * Generate category-specific CSV template
 */
export function generateCategoryTemplate(category: AssetCategory): string {
  const specificFields = CATEGORY_SPECIFIC_FIELDS[category] || []
  const allFields = [...COMMON_FIELDS, ...specificFields]

  // Create header row
  const headers = allFields.join(",")

  // Create example rows with category-specific data
  const examples = CATEGORY_EXAMPLES[category] || []
  const exampleRows = examples.map((example) => {
    return allFields
      .map((field) => {
        // Common field values
        if (field === "asset_name") return example.asset_name
        if (field === "category") return category
        if (field === "acquisition_cost") return "150000"
        if (field === "acquisition_cost_basis") return "Original Cost"
        if (field === "acquisition_date") return "2023-01-15"
        if (field === "acquisition_date_basis") return "Original Acquisition Date"
        if (field === "depreciation_start_date") return "2023-01-15"
        if (field === "depreciation_method") return "Straight-Line"
        if (field === "useful_life_years") return "10"
        if (field === "residual_value") return "15000"
        if (field === "context_node") return "Court of Appeal Lagos"
        if (field === "premises") return "Main Court Complex"
        if (field === "building") return "Admin Block"
        if (field === "floor") return "Ground Floor"
        if (field === "room") return "Office 101"
        if (field === "custodian") return "John Doe"
        if (field === "condition") return "Good"
        if (field === "status") return "Active"
        if (field === "description") return `Sample ${category} asset`
        if (field === "tags") return "tag1;tag2;tag3"

        // Category-specific field values
        return example[field] || ""
      })
      .join(",")
  })

  return [headers, ...exampleRows].join("\n")
}

/**
 * Get all available templates
 */
export function getAvailableTemplates(): AssetCategory[] {
  return [...ASSET_CATEGORIES]
}

/**
 * Get field descriptions for a category
 */
export function getCategoryFieldDescriptions(category: AssetCategory): Record<string, string> {
  const descriptions: Record<string, string> = {
    // Common field descriptions
    asset_name: "Full name/description of the asset",
    category: "Asset category (auto-filled based on template)",
    acquisition_cost: "Total cost of acquiring the asset in Naira",
    acquisition_cost_basis: `One of: ${Object.values(ACQUISITION_COST_BASIS).join(", ")}`,
    acquisition_date: "Date asset was acquired (YYYY-MM-DD)",
    acquisition_date_basis: `One of: ${Object.values(ACQUISITION_DATE_BASIS).join(", ")}`,
    depreciation_start_date: "Date depreciation begins (YYYY-MM-DD, must equal acquisition_date per IPSAS 17)",
    depreciation_method: `One of: ${Object.values(DEPRECIATION_METHODS).join(", ")}`,
    useful_life_years: "Expected useful life in years",
    residual_value: "Expected value at end of useful life",
    context_node: "Division/Department name",
    premises: "Premises/facility name",
    building: "Building name (optional)",
    floor: "Floor location (optional)",
    room: "Room number/name (optional)",
    custodian: "Name of person responsible for the asset",
    condition: "Physical condition (e.g., Excellent, Good, Fair, Poor)",
    status: "Asset status (e.g., Active, In-Use, Under Maintenance)",
    description: "Additional notes or description",
    tags: "Tag names separated by semicolons (e.g., tag1;tag2;tag3)",
  }

  // Add category-specific descriptions
  const specificFields = CATEGORY_SPECIFIC_FIELDS[category] || []
  specificFields.forEach((field) => {
    descriptions[field] = getCategorySpecificFieldDescription(category, field)
  })

  return descriptions
}

function getCategorySpecificFieldDescription(category: AssetCategory, field: string): string {
  const fieldDescriptions: Record<string, Record<string, string>> = {
    Land: {
      total_area_sqm: "Total land area in square meters",
      land_use_type: "Designated use (e.g., Commercial, Residential, Industrial)",
      survey_plan_ref: "Survey plan reference number",
      boundary_status: "Boundary demarcation status (e.g., Fenced, Surveyed, Open)",
    },
    Buildings: {
      land_size_sqm: "Land area occupied by building in square meters",
      building_type: "Type of building (e.g., Office Complex, Residential, Warehouse)",
      number_of_floors: "Total number of floors/stories",
      construction_year: "Year building was constructed",
    },
    Vehicles: {
      chassis_number: "Vehicle chassis/VIN number",
      registration_number: "Vehicle registration/plate number",
      engine_type: "Engine specification (e.g., 2.0L Petrol)",
      fuel_type: "Fuel type (e.g., Petrol, Diesel, Electric)",
    },
    Furniture: {
      material: "Primary material (e.g., Wood, Metal, Plastic, Leather)",
      quantity: "Number of units (if part of a set)",
      upholstery_condition: "Condition of upholstery/covering",
    },
    "IT Equipment": {
      serial_number: "Manufacturer serial number",
      brand: "Brand/manufacturer name",
      model: "Model number/name",
      processor: "Processor/chip specification (for computers)",
    },
    Machinery: {
      serial_number: "Manufacturer serial number",
      manufacturer: "Equipment manufacturer",
      model_number: "Model number",
      power_rating: "Power rating/capacity",
      installation_date: "Date equipment was installed (YYYY-MM-DD)",
    },
  }

  return fieldDescriptions[category]?.[field] || "Category-specific field"
}
