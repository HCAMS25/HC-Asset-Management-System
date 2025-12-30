/**
 * FAMS Application Constants
 * Fixed Asset Management System - Government MDAs
 */

// Currency Configuration
export const CURRENCY = {
  SYMBOL: "₦", // Nigerian Naira
  CODE: "NGN",
  NAME: "Nigerian Naira",
} as const

// Asset Categories
export const ASSET_CATEGORIES = ["Land", "Buildings", "Vehicles", "Furniture", "IT Equipment", "Machinery"] as const

// Asset Status
export const ASSET_STATUS = {
  DRAFT: "Draft",
  REGISTERED: "Registered",
  ACTIVE: "Active",
  IN_USE: "In-Use",
  UNDER_MAINTENANCE: "Under Maintenance",
  MISSING: "Missing",
  DISPOSED: "Disposed",
} as const

export const ACQUISITION_COST_BASIS = {
  ORIGINAL_COST: "Original Cost",
  ESTIMATED_HISTORICAL_COST: "Estimated Historical Cost",
  FAIR_VALUE_AT_RECOGNITION: "Fair Value at Recognition",
  REPLACEMENT_COST: "Replacement Cost",
  DEEMED_COST: "Deemed Cost",
} as const

export const ACQUISITION_DATE_BASIS = {
  ORIGINAL_ACQUISITION_DATE: "Original Acquisition Date",
  DATE_OF_RECOGNITION: "Date of Recognition",
} as const

// Depreciation Methods
export const DEPRECIATION_METHODS = {
  STRAIGHT_LINE: "Straight-Line",
  REDUCING_BALANCE: "Reducing Balance",
  SUM_OF_YEARS: "Sum-of-Years-Digits",
} as const

export const DISPOSAL_TYPES = {
  SALE: "Sale",
  SCRAP: "Scrap",
  DONATION: "Donation",
  WRITE_OFF: "Write-Off",
} as const

export const TRANSFER_TYPES = {
  LOCATION: "Location",
  CUSTODIAN: "Custodian",
  DEPARTMENT: "Department",
} as const

// Format currency with Naira symbol
export function formatCurrency(amount: number): string {
  return `${CURRENCY.SYMBOL}${amount.toLocaleString()}`
}

// Format currency in millions
export function formatCurrencyMillions(amount: number): string {
  return `${CURRENCY.SYMBOL}${(amount / 1000000).toFixed(1)}M`
}
