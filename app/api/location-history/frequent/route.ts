import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/database"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const context = searchParams.get("context") || "asset_create"
    const limit = Number.parseInt(searchParams.get("limit") || "5")

    // TODO: Get actual user_id from session
    const userId = 1

    const frequentLocations = await db.query(
      `
      SELECT 
        ulh.location_node_id,
        ulh.used_at as last_used_at,
        ulh.usage_count,
        ln.name as location_name,
        ln.type as location_type,
        ln.parent_id,
        -- Get full path
        (
          SELECT string_agg(ancestor.name, ' > ' ORDER BY ancestor.depth)
          FROM location_node ancestor
          WHERE ancestor.id IN (
            WITH RECURSIVE ancestors AS (
              SELECT id, parent_id, name, 1 as depth
              FROM location_node
              WHERE id = ln.id
              
              UNION ALL
              
              SELECT p.id, p.parent_id, p.name, a.depth + 1
              FROM location_node p
              INNER JOIN ancestors a ON p.id = a.parent_id
            )
            SELECT id FROM ancestors
          )
        ) as full_path
      FROM user_location_history ulh
      INNER JOIN location_node ln ON ulh.location_node_id = ln.id
      WHERE ulh.user_id = $1
        AND ulh.context = $2
      ORDER BY ulh.usage_count DESC, ulh.used_at DESC
      LIMIT $3
    `,
      [userId, context, limit],
    )

    return NextResponse.json({
      success: true,
      data: frequentLocations.rows,
    })
  } catch (error) {
    console.error("[v0] Error fetching frequent locations:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch frequent locations" }, { status: 500 })
  }
}
