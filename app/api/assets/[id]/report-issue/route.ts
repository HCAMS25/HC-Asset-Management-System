import { type NextRequest, NextResponse } from "next/server"
import { getPool } from "@/lib/database"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    const body = await request.json()
    const { issueType, description, gpsCoordinates } = body

    const pool = getPool()

    // Create issue record
    await pool.execute(
      `INSERT INTO asset_issues 
       (asset_id, issue_type, description, reported_by, gps_latitude, gps_longitude, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'OPEN', NOW())`,
      [id, issueType, description, 1, gpsCoordinates?.latitude || null, gpsCoordinates?.longitude || null],
    )

    // Log in audit trail
    await pool.execute(
      `INSERT INTO audit_log 
       (table_name, record_id, action, user_id, details, created_at)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      ["assets", id, "ISSUE_REPORTED", 1, JSON.stringify({ issueType, description })],
    )

    return NextResponse.json({
      success: true,
      message: "Issue reported successfully",
    })
  } catch (error) {
    console.error("Report issue error:", error)
    return NextResponse.json({ error: "Failed to report issue" }, { status: 500 })
  }
}
