import { type NextRequest, NextResponse } from "next/server"
import { logQRCodeScan } from "@/lib/qr-code-generator"
import { getPool } from "@/lib/database"
import type { RowDataPacket } from "mysql2"

export async function POST(request: NextRequest, { params }: { params: { exerciseId: string } }) {
  try {
    const { assetId, gpsCoordinates, deviceInfo } = await request.json()
    const exerciseId = params.exerciseId

    const pool = getPool()
    const connection = await pool.getConnection()

    try {
      // Verify asset is part of this exercise
      const [assets] = await connection.query<RowDataPacket[]>(
        `SELECT a.id, a.asset_id, a.name, a.current_location, a.custodian_id
         FROM assets a
         INNER JOIN verification_exercise_assets vea ON a.id = vea.asset_id
         WHERE vea.exercise_id = (SELECT id FROM verification_exercises WHERE exercise_code = ?)
         AND a.asset_id = ?`,
        [exerciseId, assetId],
      )

      if (!assets || assets.length === 0) {
        return NextResponse.json({ success: false, error: "Asset not in this exercise" }, { status: 404 })
      }

      const asset = assets[0]

      // Log the scan
      await logQRCodeScan(assetId, "USER_ID", {
        deviceType: deviceInfo,
        gpsCoordinates,
        actionContext: "VERIFY",
      })

      return NextResponse.json({
        success: true,
        asset: {
          id: asset.asset_id,
          name: asset.name,
          expectedLocation: asset.current_location,
          custodian: "Custodian Name", // Would fetch from users table
        },
      })
    } finally {
      connection.release()
    }
  } catch (error) {
    console.error("[Verification Scan] Error:", error)
    return NextResponse.json({ error: "Scan failed" }, { status: 500 })
  }
}
