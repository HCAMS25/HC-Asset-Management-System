import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/database"

const DEFAULT_TENANT_ID = "00000000-0000-0000-0000-000000000001"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const assetClass = searchParams.get("assetClass")

    let query = `
      SELECT 
        id, 
        tenant_id, 
        asset_class, 
        min_depth, 
        require_premises_type,
        is_active,
        created_at,
        updated_at
      FROM asset_location_rule
      WHERE tenant_id = $1 AND is_active = true
    `
    const params = [DEFAULT_TENANT_ID]

    if (assetClass) {
      query += ` AND asset_class = $2`
      params.push(assetClass)
    }

    query += ` ORDER BY asset_class ASC`

    const result = await db.query(query, params)

    return NextResponse.json({
      success: true,
      data: result.rows,
    })
  } catch (error) {
    console.error("[v0] Error fetching location rules:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch location rules" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { asset_class, min_depth, require_premises_type } = body

    if (!asset_class || !min_depth) {
      return NextResponse.json({ success: false, error: "Asset class and min depth are required" }, { status: 400 })
    }

    const validDepths = ["CONTEXT_ONLY", "PREMISES", "BUILDING", "FLOOR", "ROOM"]
    if (!validDepths.includes(min_depth)) {
      return NextResponse.json({ success: false, error: "Invalid min_depth value" }, { status: 400 })
    }

    const result = await db.query(
      `INSERT INTO asset_location_rule 
       (tenant_id, asset_class, min_depth, require_premises_type, is_active)
       VALUES ($1, $2, $3, $4, true)
       ON CONFLICT (tenant_id, asset_class) 
       DO UPDATE SET 
         min_depth = EXCLUDED.min_depth,
         require_premises_type = EXCLUDED.require_premises_type,
         is_active = EXCLUDED.is_active,
         updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [DEFAULT_TENANT_ID, asset_class, min_depth, require_premises_type || null],
    )

    return NextResponse.json({
      success: true,
      data: result.rows[0],
    })
  } catch (error) {
    console.error("[v0] Error creating/updating location rule:", error)
    return NextResponse.json({ success: false, error: "Failed to save location rule" }, { status: 500 })
  }
}
