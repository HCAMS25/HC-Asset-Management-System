/**
 * Asset ID Generator for FHC Fixed Asset Register
 * Generates immutable Asset IDs in format: FHC-{DIVISION}-{CLASS}-{YEAR}-{SEQUENCE}
 */

import { getPool } from "./database"
import type { RowDataPacket } from "mysql2"

export interface AssetIdComponents {
  institutionCode: string // "FHC"
  divisionCode: string // "ABJ01", "LAG02", etc.
  assetClassCode: string // "LND", "BLD", "PLT", "EQP", "FUR", "ITA"
  recognitionYear: number // YYYY
  sequenceNumber: number // 000001, 000002, etc.
}

export interface GeneratedAssetId {
  assetId: string // Full formatted ID
  components: AssetIdComponents
}

/**
 * Asset Class Codes (IPSAS 17 compliant)
 */
export const ASSET_CLASS_CODES = {
  LAND: "LND",
  BUILDINGS: "BLD",
  PLANT_MACHINERY: "PLT",
  EQUIPMENT: "EQP",
  FURNITURE: "FUR",
  IT_ASSETS: "ITA",
  MOTOR_VEHICLES: "VHC",
} as const

/**
 * Division Codes (Federal High Court Divisions)
 */
export const DIVISION_CODES = {
  ABUJA_01: "ABJ01",
  LAGOS_01: "LAG01",
  LAGOS_02: "LAG02",
  KANO_01: "KAN01",
  PORT_HARCOURT_01: "PHC01",
  // Add more divisions as needed
} as const

/**
 * Generate Asset ID (Backend only - never from frontend)
 */
export async function generateAssetId(
  divisionCode: string,
  assetClassCode: string,
  recognitionYear?: number,
): Promise<GeneratedAssetId> {
  const pool = getPool()
  const connection = await pool.getConnection()

  try {
    await connection.beginTransaction()

    const year = recognitionYear || new Date().getFullYear()
    const institutionCode = "FHC"

    // Call stored procedure to generate sequence
    const [results] = await connection.query<RowDataPacket[]>(
      "CALL sp_generate_asset_id(?, ?, ?, @asset_id, @sequence_number)",
      [divisionCode, assetClassCode, year],
    )

    // Get output parameters
    const [output] = await connection.query<RowDataPacket[]>(
      "SELECT @asset_id as assetId, @sequence_number as sequenceNumber",
    )

    if (!output || output.length === 0) {
      throw new Error("Failed to generate Asset ID")
    }

    const { assetId, sequenceNumber } = output[0]

    await connection.commit()

    return {
      assetId,
      components: {
        institutionCode,
        divisionCode,
        assetClassCode,
        recognitionYear: year,
        sequenceNumber,
      },
    }
  } catch (error) {
    await connection.rollback()
    console.error("[Asset ID Generator] Error:", error)
    throw new Error(`Failed to generate Asset ID: ${error.message}`)
  } finally {
    connection.release()
  }
}

/**
 * Validate Asset ID format
 */
export function validateAssetIdFormat(assetId: string): boolean {
  const pattern = /^FHC-[A-Z0-9]+-[A-Z]+-\d{4}-\d{6}$/
  return pattern.test(assetId)
}

/**
 * Parse Asset ID into components
 */
export function parseAssetId(assetId: string): AssetIdComponents | null {
  if (!validateAssetIdFormat(assetId)) {
    return null
  }

  const parts = assetId.split("-")

  return {
    institutionCode: parts[0],
    divisionCode: parts[1],
    assetClassCode: parts[2],
    recognitionYear: Number.parseInt(parts[3], 10),
    sequenceNumber: Number.parseInt(parts[4], 10),
  }
}

/**
 * Get asset class code from category name
 */
export function getAssetClassCodeFromCategory(category: string): string {
  const normalized = category.toLowerCase()

  if (normalized.includes("land")) return ASSET_CLASS_CODES.LAND
  if (normalized.includes("building")) return ASSET_CLASS_CODES.BUILDINGS
  if (normalized.includes("plant") || normalized.includes("machinery")) return ASSET_CLASS_CODES.PLANT_MACHINERY
  if (normalized.includes("furniture")) return ASSET_CLASS_CODES.FURNITURE
  if (normalized.includes("it") || normalized.includes("computer") || normalized.includes("equipment"))
    return ASSET_CLASS_CODES.IT_ASSETS
  if (normalized.includes("vehicle") || normalized.includes("motor")) return ASSET_CLASS_CODES.MOTOR_VEHICLES

  return ASSET_CLASS_CODES.EQUIPMENT // Default
}
