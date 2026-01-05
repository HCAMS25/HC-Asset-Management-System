"use client"

/**
 * FAMS (Fixed Asset Management System) API Contracts
 * Comprehensive API specifications for all frontend endpoints
 * Version: 1.0.0
 */

// ===========================================
// COMMON TYPES & INTERFACES
// ===========================================

export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  timestamp: string
}

export interface PaginatedResponse<T> {
  success: boolean
  data: T[]
  pagination: {
    page: number
    pageSize: number
    totalCount: number
    totalPages: number
  }
  timestamp: string
}

export interface ApiError {
  success: false
  error: {
    code: string
    message: string
    details?: Record<string, any>
  }
  timestamp: string
}

export type ApiResult<T> = ApiResponse<T> | ApiError

// HTTP Status Codes
export enum HttpStatus {
  OK = 200,
  CREATED = 201,
  NO_CONTENT = 204,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  CONFLICT = 409,
  UNPROCESSABLE_ENTITY = 422,
  INTERNAL_SERVER_ERROR = 500,
}

// ===========================================
// 1. ASSET MANAGEMENT APIs
// ===========================================

/**
 * GET /api/assets
 * Fetch all assets with filtering and pagination
 */
export interface GetAssetsRequest {
  page?: number // Default: 1
  pageSize?: number // Default: 50
  searchQuery?: string // Search by name or ID
  category?: string // Filter by category
  location?: string // Filter by location hierarchy
  status?: "Active" | "In-Use" | "Missing" | "Disposed"
  condition?: string
  custodian?: string
  sortBy?: "name" | "id" | "acquisitionDate" | "cost" | "category"
  sortOrder?: "asc" | "desc"
}

export interface Asset {
  id: string
  name: string
  category: string
  acquisitionDate: string // ISO 8601
  acquisitionDateBasis: "ORIGINAL_DOCUMENT" | "DATE_OF_RECOGNITION" | "ESTIMATED_DATE"
  acquisitionCost: number
  acquisitionCostBasis:
    | "ORIGINAL_INVOICE"
    | "MARKET_VALUATION"
    | "PROFESSIONAL_APPRAISAL"
    | "INSURANCE_VALUE"
    | "COMPARABLE_ASSET"
    | "DEEMED_COST"
  depreciationStartDate: string // Must equal acquisitionDate per IPSAS 17
  location: {
    country: string
    state: string
    lga: string
    facility: string
    room?: string
    fullPath: string // "Nigeria > Lagos > Lagos Island > FG Complex > Room 102"
  }
  custodian: {
    id: string
    name: string
    email: string
    department: string
  }
  status: "Active" | "In-Use" | "Missing" | "Disposed"
  condition: "Excellent" | "Good" | "Fair" | "Poor" | "Unknown"
  currentNBV: number
  accumulatedDepreciation: number
  qrCode: string // URL to QR code image
  photos?: string[] // URLs to asset photos
  attributes?: Record<string, any> // Category-specific attributes
  createdAt: string
  updatedAt: string
}

export type GetAssetsResponse = PaginatedResponse<Asset>

/**
 * POST /api/assets
 * Create a new asset
 */
export interface CreateAssetRequest {
  name: string
  category: string
  acquisitionDate: string // YYYY-MM-DD
  acquisitionDateBasis: "ORIGINAL_DOCUMENT" | "DATE_OF_RECOGNITION" | "ESTIMATED_DATE"
  acquisitionCost: number
  acquisitionCostBasis:
    | "ORIGINAL_INVOICE"
    | "MARKET_VALUATION"
    | "PROFESSIONAL_APPRAISAL"
    | "INSURANCE_VALUE"
    | "COMPARABLE_ASSET"
    | "DEEMED_COST"
  depreciationStartDate: string // Must equal acquisitionDate
  location: {
    country: string
    state: string
    lga: string
    facility: string
    room?: string
  }
  custodian: {
    id: string
    name: string
  }
  condition: string
  attributes?: Record<string, any>
  photos?: File[] // Multipart form data
}

export interface CreateAssetResponse {
  success: true
  data: {
    asset: Asset
    qrCode: string
  }
  message: "Asset created successfully"
  timestamp: string
}

/**
 * GET /api/assets/:id
 * Get single asset details
 */
export interface GetAssetByIdResponse {
  success: true
  data: Asset & {
    depreciationSchedule: DepreciationEntry[]
    transferHistory: TransferHistoryEntry[]
    maintenanceLogs: MaintenanceLog[]
    verificationHistory: VerificationEntry[]
  }
  timestamp: string
}

/**
 * PATCH /api/assets/:id
 * Update asset information
 */
export interface UpdateAssetRequest {
  name?: string
  condition?: string
  custodian?: { id: string; name: string }
  location?: { country: string; state: string; lga: string; facility: string; room?: string }
  attributes?: Record<string, any>
  photos?: File[]
}

export type UpdateAssetResponse = ApiResponse<Asset>

/**
 * DELETE /api/assets/:id
 * Soft delete an asset (mark as inactive)
 */
export type DeleteAssetResponse = ApiResponse<{ assetId: string; deletedAt: string }>

/**
 * POST /api/assets/bulk-upload
 * Bulk import assets via CSV
 */
export interface BulkUploadAssetsRequest {
  file: File // CSV file
  validateOnly?: boolean // If true, only validate without importing
}

export interface BulkUploadResult {
  totalRows: number
  successCount: number
  failureCount: number
  warnings: { row: number; message: string }[]
  errors: { row: number; message: string }[]
  createdAssets: Asset[]
}

export type BulkUploadAssetsResponse = ApiResponse<BulkUploadResult>

// ===========================================
// 2. DEPRECIATION APIs
// ===========================================

/**
 * POST /api/depreciation/run
 * Execute depreciation process for a period
 */
export interface RunDepreciationRequest {
  period: string // "2024-01" for monthly, "2024-Q1" for quarterly, "2024" for yearly
  frequency: "monthly" | "quarterly" | "yearly"
  dryRun?: boolean // If true, preview results without committing
}

export interface DepreciationEntry {
  assetId: string
  assetName: string
  category: string
  period: string
  openingCost: number
  depreciationRate: number
  depreciationExpense: number
  accumulatedDepreciation: number
  netBookValue: number
}

export interface RunDepreciationResponse {
  success: true
  data: {
    period: string
    totalAssets: number
    totalDepreciationExpense: number
    totalNBV: number
    entries: DepreciationEntry[]
  }
  message: string
  timestamp: string
}

/**
 * GET /api/depreciation/schedule
 * Get depreciation schedule for assets
 */
export interface GetDepreciationScheduleRequest {
  assetId?: string // Get schedule for specific asset
  startPeriod?: string
  endPeriod?: string
  category?: string
}

export type GetDepreciationScheduleResponse = PaginatedResponse<DepreciationEntry>

/**
 * GET /api/depreciation/summary
 * Get depreciation summary statistics
 */
export interface DepreciationSummary {
  totalNBV: number
  totalAccumulatedDepreciation: number
  currentPeriodDepreciation: number
  assetsFullyDepreciated: number
  averageDepreciationRate: number
}

export type GetDepreciationSummaryResponse = ApiResponse<DepreciationSummary>

// ===========================================
// 3. DISPOSAL WORKFLOW APIs
// ===========================================

/**
 * POST /api/disposals
 * Initiate a disposal request
 */
export interface CreateDisposalRequest {
  assetId: string
  disposalType: "Sale" | "Donation" | "Scrap/Write-Off" | "Loss/Theft" | "Damage beyond repair"
  reason: string
  proposedDate: string // YYYY-MM-DD
  proposedProceeds?: number // Required for "Sale"
  attachments: File[] // Required documents based on disposal type
}

export interface DisposalRequest {
  id: string
  assetId: string
  assetName: string
  assetNBV: number
  disposalType: string
  reason: string
  proposedDate: string
  actualDate?: string
  proposedProceeds?: number
  actualProceeds?: number
  gainLoss?: number
  status: "Pending Approval" | "Approved" | "Rejected" | "Completed"
  initiator: {
    id: string
    name: string
    email: string
  }
  approver?: {
    id: string
    name: string
    email: string
    approvedAt?: string
  }
  attachments: { filename: string; url: string }[]
  createdAt: string
  updatedAt: string
}

export type CreateDisposalResponse = ApiResponse<DisposalRequest>

/**
 * GET /api/disposals
 * Get all disposal requests with filters
 */
export interface GetDisposalsRequest {
  status?: "Pending Approval" | "Approved" | "Rejected" | "Completed"
  disposalType?: string
  page?: number
  pageSize?: number
}

export type GetDisposalsResponse = PaginatedResponse<DisposalRequest>

/**
 * GET /api/disposals/:id
 * Get single disposal request details
 */
export type GetDisposalByIdResponse = ApiResponse<DisposalRequest>

/**
 * POST /api/disposals/:id/approve
 * Approve a disposal request (Senior Approver)
 */
export interface ApproveDisposalRequest {
  notes?: string
  approverName: string
  approverEmail: string
}

export interface ApproveDisposalResponse {
  success: true
  data: {
    disposal: DisposalRequest
    auditId: string
  }
  message: "Disposal approved successfully"
  timestamp: string
}

/**
 * POST /api/disposals/:id/reject
 * Reject a disposal request
 */
export interface RejectDisposalRequest {
  rejectionRemarks: string
  notes?: string
  approverName: string
  approverEmail: string
}

export type RejectDisposalResponse = ApiResponse<{ disposal: DisposalRequest; auditId: string }>

/**
 * POST /api/disposals/:id/complete
 * Complete a disposal with actual values (Finance Officer)
 */
export interface CompleteDisposalRequest {
  actualDate: string // YYYY-MM-DD
  actualProceeds: number
}

export interface CompleteDisposalResponse {
  success: true
  data: {
    disposal: DisposalRequest
    gainLoss: number
    assetStatus: "Disposed"
  }
  message: "Disposal completed successfully"
  timestamp: string
}

// ===========================================
// 4. TRANSFER WORKFLOW APIs
// ===========================================

/**
 * POST /api/transfers
 * Initiate an asset transfer
 */
export interface CreateTransferRequest {
  assetId: string
  transferType: "Location Transfer" | "Custodian Reassignment" | "Inter-MDA Transfer"
  fromLocation?: string
  toLocation?: string
  fromCustodian?: string
  toCustodian?: string
  fromMDA?: string
  toMDA?: string
  reason: string
  effectiveDate: string // YYYY-MM-DD
}

export interface TransferRequest {
  id: string
  assetId: string
  assetName: string
  assetNBV: number
  transferType: string
  fromLocation?: string
  toLocation?: string
  fromCustodian?: string
  toCustodian?: string
  fromMDA?: string
  toMDA?: string
  reason: string
  requestDate: string
  effectiveDate: string
  status: "Pending Approval" | "Approved" | "Rejected" | "Completed"
  requiresInterMDAAcceptance: boolean
  validations: {
    newLocationActive: boolean
    newCustodianActive: boolean
  }
  initiator: { id: string; name: string; email: string }
  approver?: { id: string; name: string; email: string; approvedAt?: string }
  createdAt: string
  updatedAt: string
}

export type CreateTransferResponse = ApiResponse<TransferRequest>

/**
 * GET /api/transfers
 * Get all transfer requests
 */
export interface GetTransfersRequest {
  status?: string
  transferType?: string
  page?: number
  pageSize?: number
}

export type GetTransfersResponse = PaginatedResponse<TransferRequest>

/**
 * GET /api/transfers/:id
 * Get single transfer request
 */
export type GetTransferByIdResponse = ApiResponse<TransferRequest>

/**
 * POST /api/transfers/:id/approve
 * Approve a transfer request (Department Head)
 */
export interface ApproveTransferRequest {
  notes?: string
  approverName: string
  approverEmail: string
}

export type ApproveTransferResponse = ApiResponse<{ transfer: TransferRequest; auditId: string }>

/**
 * POST /api/transfers/:id/reject
 * Reject a transfer request
 */
export interface RejectTransferRequest {
  rejectionRemarks: string
  notes?: string
  approverName: string
  approverEmail: string
}

export type RejectTransferResponse = ApiResponse<{ transfer: TransferRequest; auditId: string }>

// ===========================================
// 5. REVALUATION APIs
// ===========================================

/**
 * POST /api/revaluations
 * Record an asset revaluation
 */
export interface CreateRevaluationRequest {
  assetId: string
  valuationDate: string // YYYY-MM-DD (past or present only)
  valuationMethod: "Market Approach" | "Income Approach" | "Cost Approach"
  newFairValue: number
  valuerName: string
  valuationCertificate: File // PDF certificate
}

export interface RevaluationRequest {
  id: string
  assetId: string
  assetName: string
  currentNBV: number
  newFairValue: number
  revaluationSurplus: number
  surplusPercentage: number
  valuationDate: string
  valuationMethod: string
  valuerName: string
  valuationCertificate: { filename: string; url: string }
  status: "Pending Approval" | "Approved" | "Rejected"
  prospectiveDepreciationSchedule: DepreciationEntry[]
  initiator: { id: string; name: string; email: string }
  approver?: { id: string; name: string; email: string; approvedAt?: string }
  createdAt: string
  updatedAt: string
}

export type CreateRevaluationResponse = ApiResponse<RevaluationRequest>

/**
 * GET /api/revaluations
 * Get all revaluation requests
 */
export interface GetRevaluationsRequest {
  status?: string
  page?: number
  pageSize?: number
}

export type GetRevaluationsResponse = PaginatedResponse<RevaluationRequest>

/**
 * GET /api/revaluations/:id
 * Get single revaluation request
 */
export type GetRevaluationByIdResponse = ApiResponse<RevaluationRequest>

/**
 * POST /api/revaluations/:id/approve
 * Approve revaluation and update depreciation (Finance Approver)
 */
export interface ApproveRevaluationRequest {
  notes?: string
  approverName: string
  approverEmail: string
}

export type ApproveRevaluationResponse = ApiResponse<{ revaluation: RevaluationRequest; auditId: string }>

/**
 * POST /api/revaluations/:id/reject
 * Reject revaluation request
 */
export interface RejectRevaluationRequest {
  rejectionRemarks: string
  notes?: string
}

export type RejectRevaluationResponse = ApiResponse<{ revaluation: RevaluationRequest; auditId: string }>

// ===========================================
// 6. VERIFICATION APIs
// ===========================================

/**
 * POST /api/verification/exercises
 * Create a verification exercise
 */
export interface CreateVerificationExerciseRequest {
  exerciseName: string
  startDate: string // YYYY-MM-DD
  endDate: string // YYYY-MM-DD
  scope: {
    categories?: string[]
    locations?: string[]
    assetIds?: string[]
  }
  teamAssignments: {
    userId: string
    userName: string
    assignedLocations: string[]
  }[]
}

export interface VerificationExercise {
  id: string
  exerciseName: string
  startDate: string
  endDate: string
  status: "Active" | "Completed" | "Cancelled"
  scope: { categories?: string[]; locations?: string[]; assetIds?: string[] }
  progress: {
    totalAssets: number
    verified: number
    unverified: number
    missing: number
    misplaced: number
    percentageComplete: number
  }
  teamAssignments: { userId: string; userName: string; assignedLocations: string[] }[]
  createdBy: { id: string; name: string }
  createdAt: string
  updatedAt: string
}

export type CreateVerificationExerciseResponse = ApiResponse<VerificationExercise>

/**
 * GET /api/verification/exercises
 * Get all verification exercises
 */
export type GetVerificationExercisesResponse = PaginatedResponse<VerificationExercise>

/**
 * GET /api/verification/exercises/:id
 * Get single verification exercise with detailed progress
 */
export type GetVerificationExerciseByIdResponse = ApiResponse<VerificationExercise>

/**
 * POST /api/verification/exercises/:id/assets/:assetId/verify
 * Mark an asset as verified (Field Officer)
 */
export interface VerifyAssetRequest {
  status: "Verified" | "Missing" | "Misplaced"
  actualLocation?: string
  condition?: string
  photos?: File[]
  notes?: string
  verifiedBy: string
}

export interface VerificationEntry {
  id: string
  exerciseId: string
  assetId: string
  assetName: string
  expectedLocation: string
  actualLocation?: string
  status: "Verified" | "Missing" | "Misplaced"
  condition?: string
  photos?: string[]
  notes?: string
  verifiedBy: string
  verifiedAt: string
}

export type VerifyAssetResponse = ApiResponse<VerificationEntry>

/**
 * POST /api/verification/exercises/:id/exceptions/:exceptionId/resolve
 * Resolve a verification exception
 */
export interface ResolveExceptionRequest {
  resolution: "Write-Off" | "Transfer" | "Continue Search" | "Found - Update Location"
  notes: string
  resolvedBy: string
}

export type ResolveExceptionResponse = ApiResponse<{ exception: VerificationEntry; auditId: string }>

/**
 * POST /api/verification/exercises/:id/close
 * Close verification exercise and generate report
 */
export interface CloseVerificationExerciseRequest {
  finalRemarks?: string
  closedBy: string
}

export interface VerificationReport {
  exerciseId: string
  exerciseName: string
  overallAccuracy: number // Percentage
  statistics: {
    totalAssets: number
    verified: number
    missing: number
    misplaced: number
    unverified: number
  }
  unresolvedAssets: VerificationEntry[]
  reportUrl: string // PDF download URL
  closedAt: string
  closedBy: string
}

export type CloseVerificationExerciseResponse = ApiResponse<VerificationReport>

// ===========================================
// 7. REPORTING APIs
// ===========================================

/**
 * POST /api/reports/generate
 * Generate a report with parameters
 */
export interface GenerateReportRequest {
  reportType:
    | "ipsas-ppe-schedule"
    | "asset-register"
    | "depreciation-schedule"
    | "disposal-register"
    | "transfer-register"
    | "revaluation-register"
    | "custodian-report"
    | "location-report"
    | "verification-exception"
    | "audit-trail"
  parameters: Record<string, any> // Report-specific parameters
  format: "pdf" | "excel" | "csv"
}

export interface GenerateReportResponse {
  success: true
  data: {
    reportId: string
    reportType: string
    downloadUrl: string
    expiresAt: string // ISO 8601
  }
  message: "Report generated successfully"
  timestamp: string
}

/**
 * GET /api/reports/ipsas-ppe-schedule
 * Get IPSAS 17 PPE Schedule data
 */
export interface GetIPSASPPEScheduleRequest {
  financialYear: string // "2024"
  scope: "all" | "category"
  category?: string
}

export interface IPSASPPEScheduleEntry {
  category: string
  openingBalance: number
  additions: number
  disposals: number
  transfersIn: number
  transfersOut: number
  revaluations: number
  impairments: number
  depreciation: number
  closingBalance: number
  netBookValue: number
  contributingAssets?: Asset[] // For drill-down
}

export type GetIPSASPPEScheduleResponse = ApiResponse<IPSASPPEScheduleEntry[]>

// ===========================================
// 8. AUDIT LOG APIs
// ===========================================

/**
 * GET /api/audit-logs
 * Get audit trail with filters
 */
export interface GetAuditLogsRequest {
  startDate?: string // YYYY-MM-DD
  endDate?: string
  userId?: string
  userName?: string
  action?:
    | "Created"
    | "Updated"
    | "Deleted"
    | "Approved"
    | "Rejected"
    | "Transferred"
    | "Disposed"
    | "Revalued"
    | "Verified"
  module?: "Assets" | "Disposals" | "Transfers" | "Revaluations" | "Verification" | "Admin" | "Depreciation"
  objectId?: string
  page?: number
  pageSize?: number
}

export interface AuditLogEntry {
  id: string
  timestamp: string
  userId: string
  userName: string
  userEmail: string
  action: string
  module: string
  objectId: string
  objectType: string
  beforeValues?: Record<string, any>
  afterValues?: Record<string, any>
  ipAddress: string
  userAgent: string
  sessionId: string
}

export type GetAuditLogsResponse = PaginatedResponse<AuditLogEntry>

/**
 * GET /api/audit-logs/:id
 * Get detailed audit log entry
 */
export type GetAuditLogByIdResponse = ApiResponse<AuditLogEntry>

// ===========================================
// 9. ADMIN & SYSTEM SETTINGS APIs
// ===========================================

/**
 * GET /api/admin/settings
 * Get all system settings
 */
export interface SystemSettings {
  financial: {
    defaultDepreciationMethod: "straight-line" | "declining-balance"
    defaultDepreciationFrequency: "monthly" | "quarterly" | "yearly"
    defaultUsefulLife: Record<string, number> // Category -> years
    defaultResidualValueRate: number
  }
  general: {
    assetIdPrefix: string
    assetIdLength: number
    assetIdFormat: string
  }
  security: {
    passwordMinLength: number
    passwordRequireUppercase: boolean
    passwordRequireNumbers: boolean
    passwordRequireSpecialChars: boolean
    sessionTimeoutMinutes: number
  }
  dataGovernance: {
    auditLogRetentionYears: number
    disposalRecordRetentionYears: number
    verificationDataRetentionYears: number
    documentRetentionYears: number
    backupFrequency: string
    lastBackupDate: string
  }
}

export type GetSystemSettingsResponse = ApiResponse<SystemSettings>

/**
 * PATCH /api/admin/settings
 * Update system settings
 */
export interface UpdateSystemSettingsRequest {
  financial?: Partial<SystemSettings["financial"]>
  general?: Partial<SystemSettings["general"]>
  security?: Partial<SystemSettings["security"]>
  dataGovernance?: Partial<SystemSettings["dataGovernance"]>
  updatedBy: string
}

export type UpdateSystemSettingsResponse = ApiResponse<SystemSettings>

/**
 * GET /api/admin/lookup-values
 * Get all lookup values
 */
export interface LookupValue {
  id: string
  category: "Asset Condition" | "Disposal Type" | "Department" | "Location" | "Category"
  value: string
  sortOrder: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type GetLookupValuesResponse = ApiResponse<LookupValue[]>

/**
 * POST /api/admin/lookup-values
 * Add a new lookup value
 */
export interface CreateLookupValueRequest {
  category: string
  value: string
  sortOrder?: number
  isActive?: boolean
}

export type CreateLookupValueResponse = ApiResponse<LookupValue>

/**
 * PATCH /api/admin/lookup-values/:id
 * Update a lookup value
 */
export interface UpdateLookupValueRequest {
  value?: string
  sortOrder?: number
  isActive?: boolean
}

export type UpdateLookupValueResponse = ApiResponse<LookupValue>

// ===========================================
// 10. AUTHENTICATION & USER MANAGEMENT APIs
// ===========================================

/**
 * POST /api/auth/login
 * User login
 */
export interface LoginRequest {
  email: string
  password: string
}

export interface UserSession {
  userId: string
  userName: string
  email: string
  role: "Admin" | "Asset Officer" | "Finance Officer" | "Approver" | "Field Officer" | "Viewer"
  permissions: string[]
  sessionToken: string
  expiresAt: string
}

export type LoginResponse = ApiResponse<UserSession>

/**
 * POST /api/auth/logout
 * User logout
 */
export type LogoutResponse = ApiResponse<{ message: "Logged out successfully" }>

/**
 * GET /api/users/me
 * Get current user profile
 */
export interface UserProfile {
  id: string
  name: string
  email: string
  role: string
  department: string
  permissions: string[]
  lastLogin: string
  createdAt: string
}

export type GetUserProfileResponse = ApiResponse<UserProfile>

// ===========================================
// ERROR HANDLING SPECIFICATIONS
// ===========================================

export const ERROR_CODES = {
  // Authentication & Authorization (4xx)
  UNAUTHORIZED: "AUTH_001",
  FORBIDDEN: "AUTH_002",
  INVALID_CREDENTIALS: "AUTH_003",
  SESSION_EXPIRED: "AUTH_004",

  // Validation Errors (4xx)
  VALIDATION_ERROR: "VAL_001",
  MISSING_REQUIRED_FIELD: "VAL_002",
  INVALID_FORMAT: "VAL_003",
  INVALID_DATE_RANGE: "VAL_004",

  // Resource Errors (4xx)
  RESOURCE_NOT_FOUND: "RES_001",
  RESOURCE_ALREADY_EXISTS: "RES_002",
  RESOURCE_CONFLICT: "RES_003",

  // Business Logic Errors (4xx)
  ASSET_ALREADY_DISPOSED: "BUS_001",
  ASSET_ALREADY_TRANSFERRED: "BUS_002",
  INVALID_STATUS_TRANSITION: "BUS_003",
  INSUFFICIENT_PERMISSIONS: "BUS_004",
  DISPOSAL_ALREADY_APPROVED: "BUS_005",

  // Server Errors (5xx)
  INTERNAL_SERVER_ERROR: "SRV_001",
  DATABASE_ERROR: "SRV_002",
  FILE_UPLOAD_ERROR: "SRV_003",
  EMAIL_SERVICE_ERROR: "SRV_004",
} as const

export interface ValidationErrorDetail {
  field: string
  message: string
  value?: any
}

// ===========================================
// LOADING STATES & DATA FETCHING PATTERNS
// ===========================================

/**
 * React Hook Pattern for API Calls
 * All components should follow this pattern for data fetching
 */

export interface UseApiState<T> {
  data: T | null
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
}

/**
 * Example implementation pattern:
 *
 * \`\`\`typescript
 * export function useAssets(filters: GetAssetsRequest) {
 *   const [state, setState] = useState<UseApiState<Asset[]>>({
 *     data: null,
 *     loading: true,
 *     error: null,
 *     refetch: async () => {}
 *   })
 *
 *   useEffect(() => {
 *     fetchAssets()
 *   }, [filters])
 *
 *   const fetchAssets = async () => {
 *     setState(prev => ({ ...prev, loading: true, error: null }))
 *     try {
 *       const response = await fetch('/api/assets', {
 *         method: 'GET',
 *         headers: { 'Content-Type': 'application/json' },
 *         body: JSON.stringify(filters)
 *       })
 *       const result = await response.json()
 *
 *       if (!result.success) {
 *         throw new Error(result.error.message)
 *       }
 *
 *       setState({ data: result.data, loading: false, error: null, refetch: fetchAssets })
 *     } catch (error) {
 *       setState(prev => ({
 *         ...prev,
 *         loading: false,
 *         error: error.message
 *       }))
 *     }
 *   }
 *
 *   return state
 * }
 * \`\`\`
 */

// ===========================================
// API CLIENT CONFIGURATION
// ===========================================

export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || "/api",
  TIMEOUT: 30000, // 30 seconds
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second
}

/**
 * Standard Headers for all requests
 */
export const getDefaultHeaders = (includeAuth = true) => {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  }

  if (includeAuth && typeof window !== "undefined") {
    const token = localStorage.getItem("sessionToken")
    if (token) {
      headers["Authorization"] = `Bearer ${token}`
    }
  }

  return headers
}

/**
 * File Upload Headers
 */
export const getFileUploadHeaders = () => {
  const headers: Record<string, string> = {}

  if (typeof window !== "undefined") {
    const token = localStorage.getItem("sessionToken")
    if (token) {
      headers["Authorization"] = `Bearer ${token}`
    }
  }

  // Don't set Content-Type for multipart/form-data - browser will set it with boundary
  return headers
}

// Declare missing interfaces
export interface TransferHistoryEntry {
  id: string
  assetId: string
  fromLocation: string
  toLocation: string
  transferDate: string
  notes: string
}

export interface MaintenanceLog {
  id: string
  assetId: string
  logDate: string
  description: string
  photos?: string[]
}
