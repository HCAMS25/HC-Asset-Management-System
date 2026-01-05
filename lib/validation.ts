import { z } from "zod"

/**
 * Validation Schemas using Zod
 * Provides type-safe validation for all forms
 */

// Asset Schemas
export const AssetSchema = z
  .object({
    asset_name: z.string().min(1, "Asset name is required").max(200),
    asset_id: z.string().min(1, "Asset ID is required").max(50).optional(),
    category_id: z.number().int().positive(),
    acquisition_cost: z.number().positive("Cost must be greater than 0"),
    acquisition_cost_basis: z.enum(
      ["ORIGINAL_COST", "ESTIMATED_HISTORICAL_COST", "FAIR_VALUE_AT_RECOGNITION", "REPLACEMENT_COST", "DEEMED_COST"],
      {
        required_error: "Cost basis is required",
        invalid_type_error: "Invalid cost basis selected",
      },
    ),
    acquisition_date: z.date().or(z.string()),
    acquisition_date_basis: z.enum(["ORIGINAL_ACQUISITION_DATE", "DATE_OF_RECOGNITION"], {
      required_error: "Date basis is required",
      invalid_type_error: "Invalid date basis selected",
    }),
    depreciation_start_date: z.date().or(z.string()),
    useful_life_years: z.number().int().positive().max(100),
    residual_value: z.number().min(0).max(100),
    context_node_id: z.number().int().positive("Context node is required"),
    premises_node_id: z.number().int().positive("Premises is required"),
    location_node_id: z.number().int().positive().nullable().optional(),
    location_id: z.number().int().positive().optional(),
    custodian_id: z.number().int().positive(),
    condition: z.enum(["Excellent", "Good", "Fair", "Poor", "Unserviceable"]),
    status: z.enum(["Active", "Disposed", "Under Maintenance", "Missing"]),
  })
  .refine((data) => data.depreciation_start_date === data.acquisition_date, {
    message: "Depreciation start date must equal acquisition date per IPSAS 17",
    path: ["depreciation_start_date"],
  })
  .refine(
    (data) => {
      if (data.acquisition_date_basis === "DATE_OF_RECOGNITION") {
        const acqDate = new Date(data.acquisition_date)
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        acqDate.setHours(0, 0, 0, 0)
        return acqDate.getTime() === today.getTime()
      }
      return true
    },
    {
      message: "When date basis is DATE_OF_RECOGNITION, acquisition date must be today",
      path: ["acquisition_date"],
    },
  )
  .refine(
    (data) => {
      if (data.acquisition_date_basis === "ORIGINAL_ACQUISITION_DATE") {
        const acqDate = new Date(data.acquisition_date)
        const today = new Date()
        return acqDate <= today
      }
      return true
    },
    {
      message: "Original acquisition date cannot be in the future",
      path: ["acquisition_date"],
    },
  )

export const AssetUpdateSchema = z.object({
  asset_name: z.string().min(1, "Asset name is required").max(200).optional(),
  asset_id: z.string().min(1, "Asset ID is required").max(50).optional(),
  category_id: z.number().int().positive().optional(),
  acquisition_cost: z.number().positive("Cost must be greater than 0").optional(),
  acquisition_cost_basis: z
    .enum([
      "ORIGINAL_COST",
      "ESTIMATED_HISTORICAL_COST",
      "FAIR_VALUE_AT_RECOGNITION",
      "REPLACEMENT_COST",
      "DEEMED_COST",
    ])
    .optional(),
  acquisition_date: z.date().or(z.string()).optional(),
  acquisition_date_basis: z.enum(["ORIGINAL_ACQUISITION_DATE", "DATE_OF_RECOGNITION"]).optional(),
  depreciation_start_date: z.date().or(z.string()).optional(),
  useful_life_years: z.number().int().positive().max(100).optional(),
  residual_value: z.number().min(0).max(100).optional(),
  context_node_id: z.number().int().positive("Context node is required").optional(),
  premises_node_id: z.number().int().positive("Premises is required").optional(),
  location_node_id: z.number().int().positive().nullable().optional(),
  location_id: z.number().int().positive().optional(),
  custodian_id: z.number().int().positive().optional(),
  condition: z.enum(["Excellent", "Good", "Fair", "Poor", "Unserviceable"]).optional(),
  status: z.enum(["Active", "Disposed", "Under Maintenance", "Missing"]).optional(),
})

// Disposal Schemas
export const DisposalSchema = z.object({
  asset_id: z.number().int().positive(),
  disposal_type: z.enum(["Sale", "Scrap", "Donation", "Theft", "Loss"]),
  reason: z.string().min(10, "Reason must be at least 10 characters"),
  expected_proceeds: z.number().min(0).optional(),
  disposal_date: z.date().or(z.string()),
})

export const DisposalApprovalSchema = z.object({
  approval_status: z.enum(["Approved", "Rejected"]),
  approval_comments: z.string().optional(),
})

export const DisposalCompletionSchema = z.object({
  actual_disposal_date: z.date().or(z.string()),
  actual_proceeds: z.number().min(0),
})

// Transfer Schemas
export const TransferSchema = z.object({
  asset_id: z.number().int().positive(),
  transfer_type: z.enum(["Location", "Custodian", "Both", "Inter-MDA"]),
  new_location_id: z.number().int().positive().optional(),
  new_custodian_id: z.number().int().positive().optional(),
  reason: z.string().min(10),
  effective_date: z.date().or(z.string()),
})

// Revaluation Schemas
export const RevaluationSchema = z.object({
  asset_id: z.number().int().positive(),
  valuation_date: z
    .date()
    .or(z.string())
    .refine((date) => new Date(date) <= new Date(), "Valuation date cannot be in the future"),
  valuation_method: z.enum(["Market Approach", "Income Approach", "Cost Approach"]),
  new_fair_value: z.number().positive(),
  valuer_id: z.number().int().positive(),
  valuation_certificate_url: z.string().url(),
})

// Verification Schemas
export const VerificationExerciseSchema = z.object({
  exercise_name: z.string().min(1).max(200),
  start_date: z.date().or(z.string()),
  end_date: z.date().or(z.string()),
  scope_filters: z.object({
    categories: z.array(z.number()).optional(),
    locations: z.array(z.number()).optional(),
    departments: z.array(z.number()).optional(),
  }),
})

export const AssetVerificationSchema = z.object({
  verification_status: z.enum(["Verified", "Missing", "Misplaced", "Damaged"]),
  actual_location_id: z.number().int().positive().optional(),
  field_notes: z.string().optional(),
  photo_url: z.string().url().optional(),
})

// User Schemas
export const LoginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
})

export const UserSchema = z.object({
  full_name: z.string().min(1).max(200),
  email: z.string().email(),
  password: z
    .string()
    .min(8)
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      "Password must contain uppercase, lowercase, number, and special character",
    ),
  role: z.enum(["Super Admin", "Admin", "Asset Officer", "Finance Officer", "Approver", "Viewer"]),
  department_id: z.number().int().positive().optional(),
})

export const UserUpdateSchema = UserSchema.partial().omit({ password: true })

// Report Parameter Schema
export const ReportParametersSchema = z.object({
  report_type: z.string(),
  parameters: z.record(z.any()),
  format: z.enum(["PDF", "Excel", "CSV"]),
})

// Bulk Upload Schema
export const BulkUploadSchema = z.object({
  file: z
    .instanceof(File)
    .refine((file) => file.size <= 10 * 1024 * 1024, "File size must be less than 10MB")
    .refine(
      (file) =>
        [
          "text/csv",
          "application/vnd.ms-excel",
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        ].includes(file.type),
      "File must be CSV or Excel format",
    ),
})

// Helper function to validate data
export function validateData<T>(
  schema: z.ZodSchema<T>,
  data: unknown,
): { success: true; data: T } | { success: false; errors: string[] } {
  try {
    const validData = schema.parse(data)
    return { success: true, data: validData }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        errors: error.errors.map((err) => `${err.path.join(".")}: ${err.message}`),
      }
    }
    return {
      success: false,
      errors: ["Validation failed"],
    }
  }
}

// Helper function to validate location depth based on asset class
export async function validateLocationDepth(
  assetClass: string,
  locationNodeId: number | null,
  premisesNodeId: number | null,
  contextNodeId: number | null,
): Promise<{ valid: boolean; error?: string }> {
  try {
    // Fetch the location rule for this asset class
    const response = await fetch(`/api/location-rules?assetClass=${encodeURIComponent(assetClass)}`)
    const data = await response.json()

    if (!data.success || data.data.length === 0) {
      // No rule found, allow any depth
      return { valid: true }
    }

    const rule = data.data[0]
    const minDepth = rule.min_depth

    // Check based on min_depth requirement
    switch (minDepth) {
      case "CONTEXT_ONLY":
        if (!contextNodeId) {
          return { valid: false, error: `${assetClass} requires at least Context-level location` }
        }
        break

      case "PREMISES":
        if (!contextNodeId || !premisesNodeId) {
          return {
            valid: false,
            error: `${assetClass} requires Premises-level location. Please select a Premises/Site.`,
          }
        }
        break

      case "BUILDING":
        if (!contextNodeId || !premisesNodeId || !locationNodeId) {
          return { valid: false, error: `${assetClass} requires Building-level location. Please select a Building.` }
        }
        break

      case "FLOOR":
        if (!contextNodeId || !premisesNodeId || !locationNodeId) {
          return { valid: false, error: `${assetClass} requires Floor-level location. Please select a Floor.` }
        }
        // Additional check for floor node type could be added here
        break

      case "ROOM":
        if (!contextNodeId || !premisesNodeId || !locationNodeId) {
          return { valid: false, error: `${assetClass} requires Room-level location. Please select a Room/Space.` }
        }
        break

      default:
        return { valid: true }
    }

    return { valid: true }
  } catch (error) {
    console.error("[v0] Error validating location depth:", error)
    // On error, allow submission but log the issue
    return { valid: true }
  }
}
