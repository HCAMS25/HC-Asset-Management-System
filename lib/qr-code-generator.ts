/**
 * QR Code Generator for FHC Fixed Asset Register
 * Generates QR codes encoding asset scan URLs
 */

import QRCode from "qrcode"
import { getPool } from "./database"
import type { RowDataPacket } from "mysql2"

export interface QRCodeData {
  assetId: string
  qrUrl: string
  qrImageDataUrl: string // Base64 data URL
  qrImageBlob?: Blob
}

export interface QRCodeScanLog {
  assetId: string
  userId: string
  deviceType?: string
  ipAddress?: string
  userAgent?: string
  gpsCoordinates?: string
  actionContext?: "VIEW" | "VERIFY" | "MOVE_REQUEST" | "ISSUE_REPORTED"
}

/**
 * Generate QR Code for asset
 * QR encodes URL: {BASE_URL}/a/{ASSET_ID}
 */
export async function generateQRCode(assetId: string, baseUrl?: string): Promise<QRCodeData> {
  const qrBaseUrl = baseUrl || process.env.NEXT_PUBLIC_APP_URL || "https://far.fhc.gov.ng"
  const qrUrl = `${qrBaseUrl}/a/${assetId}`

  try {
    // Generate QR code as data URL (base64)
    const qrImageDataUrl = await QRCode.toDataURL(qrUrl, {
      errorCorrectionLevel: "H", // High error correction for damaged labels
      type: "image/png",
      width: 300,
      margin: 2, // Quiet zone (margin) around QR
      color: {
        dark: "#000000",
        light: "#FFFFFF",
      },
    })

    return {
      assetId,
      qrUrl,
      qrImageDataUrl,
    }
  } catch (error) {
    console.error("[QR Generator] Error generating QR code:", error)
    throw new Error(`Failed to generate QR code for asset ${assetId}`)
  }
}

/**
 * Generate QR Code as SVG (for high-quality printing)
 */
export async function generateQRCodeSVG(assetId: string, baseUrl?: string): Promise<string> {
  const qrBaseUrl = baseUrl || process.env.NEXT_PUBLIC_APP_URL || "https://far.fhc.gov.ng"
  const qrUrl = `${qrBaseUrl}/a/${assetId}`

  try {
    const svgString = await QRCode.toString(qrUrl, {
      type: "svg",
      errorCorrectionLevel: "H",
      width: 300,
      margin: 2,
    })

    return svgString
  } catch (error) {
    console.error("[QR Generator] Error generating SVG QR code:", error)
    throw new Error(`Failed to generate SVG QR code for asset ${assetId}`)
  }
}

/**
 * Log QR code scan
 */
export async function logQRCodeScan(
  assetId: string,
  userId: string,
  scanDetails: Omit<QRCodeScanLog, "assetId" | "userId">,
): Promise<void> {
  const pool = getPool()
  const connection = await pool.getConnection()

  try {
    // Get asset primary key from asset_id
    const [assetRows] = await connection.query<RowDataPacket[]>("SELECT id FROM assets WHERE asset_id = ?", [assetId])

    if (!assetRows || assetRows.length === 0) {
      throw new Error(`Asset not found: ${assetId}`)
    }

    const assetPk = assetRows[0].id

    // Insert scan log
    await connection.query(
      `INSERT INTO qr_code_scans (
        asset_id, 
        scanned_by, 
        scan_device_type,
        ip_address,
        user_agent,
        scan_location_gps,
        action_context,
        scan_result
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        assetPk,
        userId,
        scanDetails.deviceType || null,
        scanDetails.ipAddress || null,
        scanDetails.userAgent || null,
        scanDetails.gpsCoordinates || null,
        scanDetails.actionContext || "VIEW",
        "success",
      ],
    )

    // Update asset scan count
    await connection.query(
      `UPDATE assets 
       SET qr_last_scanned_at = CURRENT_TIMESTAMP 
       WHERE id = ?`,
      [assetPk],
    )
  } catch (error) {
    console.error("[QR Generator] Error logging scan:", error)
    throw error
  } finally {
    connection.release()
  }
}

/**
 * Update QR code print status
 */
export async function updateQRPrintStatus(assetId: string, printJobId?: string): Promise<void> {
  const pool = getPool()
  const connection = await pool.getConnection()

  try {
    await connection.query(
      `UPDATE assets 
       SET qr_status = 'PRINTED',
           qr_print_count = qr_print_count + 1,
           qr_last_printed_at = CURRENT_TIMESTAMP
       WHERE asset_id = ?`,
      [assetId],
    )
  } catch (error) {
    console.error("[QR Generator] Error updating print status:", error)
    throw error
  } finally {
    connection.release()
  }
}
