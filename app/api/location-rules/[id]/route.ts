import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/database"

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const { min_depth, require_premises_type, is_active } = body

    const validDepths = ["CONTEXT_ONLY", "PREMISES", "BUILDING", "FLOOR", "ROOM"]
    if (min_depth && !validDepths.includes(min_depth)) {
      return NextResponse.json({ success: false, error: "Invalid min_depth value" }, { status: 400 })
    }

    const result = await db.query(
      `UPDATE asset_location_rule 
       SET min_depth = COALESCE($1, min_depth),
           require_premises_type = $2,
           is_active = COALESCE($3, is_active),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING *`,
      [min_depth, require_premises_type, is_active, params.id],
    )

    if (result.rows.length === 0) {
      return NextResponse.json({ success: false, error: "Location rule not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: result.rows[0],
    })
  } catch (error) {
    console.error("[v0] Error updating location rule:", error)
    return NextResponse.json({ success: false, error: "Failed to update location rule" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const result = await db.query(`DELETE FROM asset_location_rule WHERE id = $1 RETURNING *`, [params.id])

    if (result.rows.length === 0) {
      return NextResponse.json({ success: false, error: "Location rule not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      message: "Location rule deleted successfully",
    })
  } catch (error) {
    console.error("[v0] Error deleting location rule:", error)
    return NextResponse.json({ success: false, error: "Failed to delete location rule" }, { status: 500 })
  }
}
