import { type NextRequest, NextResponse } from "next/server"
import { getPool } from "@/lib/database"
import type { RowDataPacket } from "mysql2"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const assetId = params.id
    const pool = getPool()
    const connection = await pool.getConnection()

    try {
      const [scans] = await connection.query<RowDataPacket[]>(
        `SELECT 
          qcs.id,
          qcs.scanned_at,
          u.name as scanned_by,
          qcs.scan_device_type as device_type,
          qcs.scan_location_gps as location,
          qcs.action_context,
          qcs.scan_result
         FROM qr_code_scans qcs
         LEFT JOIN users u ON qcs.scanned_by = u.id
         INNER JOIN assets a ON qcs.asset_id = a.id
         WHERE a.asset_id = ?
         ORDER BY qcs.scanned_at DESC
         LIMIT 50`,
        [assetId],
      )

      return NextResponse.json({
        success: true,
        scans: scans.map((scan) => ({
          id: scan.id,
          scannedAt: scan.scanned_at,
          scannedBy: scan.scanned_by || "Unknown User",
          deviceType: scan.device_type,
          location: scan.location,
          actionContext: scan.action_context,
          scanResult: scan.scan_result,
        })),
      })
    } finally {
      connection.release()
    }
  } catch (error) {
    console.error("[Scan History] Error:", error)
    return NextResponse.json({ error: "Failed to fetch scan history" }, { status: 500 })
  }
}
