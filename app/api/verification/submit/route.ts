import { type NextRequest, NextResponse } from "next/server"
import { getPool } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const exerciseId = formData.get("exerciseId") as string
    const assetId = formData.get("assetId") as string
    const status = formData.get("status") as string
    const notes = formData.get("notes") as string
    const gpsCoordinates = formData.get("gpsCoordinates") as string
    const photo = formData.get("photo") as File | null

    const pool = getPool()
    const connection = await pool.getConnection()

    try {
      // Get asset and exercise IDs
      const [assetRows] = await connection.query("SELECT id FROM assets WHERE asset_id = ?", [assetId])
      const [exerciseRows] = await connection.query("SELECT id FROM verification_exercises WHERE exercise_code = ?", [
        exerciseId,
      ])

      if (!assetRows || !exerciseRows) {
        return NextResponse.json({ error: "Asset or exercise not found" }, { status: 404 })
      }

      const assetPk = (assetRows as any)[0].id
      const exercisePk = (exerciseRows as any)[0].id

      // Insert verification record
      await connection.query(
        `INSERT INTO asset_verification_records 
         (exercise_id, asset_id, verification_status, field_notes, gps_coordinates, verified_by, verified_at)
         VALUES (?, ?, ?, ?, ?, ?, NOW())`,
        [exercisePk, assetPk, status, notes, gpsCoordinates, 1], // Using hardcoded user ID for demo
      )

      // Update exercise progress
      await connection.query(
        `UPDATE verification_exercises 
         SET assets_verified = assets_verified + 1,
             last_activity_at = NOW()
         WHERE id = ?`,
        [exercisePk],
      )

      return NextResponse.json({
        success: true,
        message: "Verification submitted successfully",
      })
    } finally {
      connection.release()
    }
  } catch (error) {
    console.error("[Verification Submit] Error:", error)
    return NextResponse.json({ error: "Submission failed" }, { status: 500 })
  }
}
