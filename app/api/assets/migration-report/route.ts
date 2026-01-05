import { NextResponse } from "next/server"
import { db } from "@/lib/database"

export async function GET() {
  try {
    // Get summary statistics
    const summaryQuery = `
      SELECT 
        migration_status,
        COUNT(*) as count,
        ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM location_migration_log), 2) as percentage
      FROM location_migration_log
      GROUP BY migration_status
      ORDER BY 
        CASE migration_status
          WHEN 'SUCCESS' THEN 1
          WHEN 'PARTIAL' THEN 2
          WHEN 'FAILED' THEN 3
          WHEN 'SKIPPED' THEN 4
        END
    `

    const summary = await db.query(summaryQuery)

    // Get assets with incomplete mapping
    const incompleteQuery = `
      SELECT 
        a.id,
        a.asset_id,
        a.asset_name,
        a.category,
        a.location_country,
        a.location_state,
        a.location_lga,
        a.location_facility,
        a.location_room,
        a.location_full_path,
        a.context_node_id,
        a.premises_node_id,
        a.location_node_id,
        lml.migration_status,
        lml.error_message,
        lml.migrated_at
      FROM assets a
      LEFT JOIN location_migration_log lml ON lml.asset_id = a.id
      WHERE lml.migration_status IN ('PARTIAL', 'FAILED')
         OR (a.context_node_id IS NULL OR a.premises_node_id IS NULL OR a.location_node_id IS NULL)
      ORDER BY a.created_at DESC
      LIMIT 100
    `

    const incompleteAssets = await db.query(incompleteQuery)

    // Get inference success rates by field
    const fieldStatsQuery = `
      SELECT 
        SUM(CASE WHEN context_node_inferred THEN 1 ELSE 0 END) as context_inferred_count,
        SUM(CASE WHEN premises_node_inferred THEN 1 ELSE 0 END) as premises_inferred_count,
        SUM(CASE WHEN location_node_inferred THEN 1 ELSE 0 END) as location_inferred_count,
        COUNT(*) as total
      FROM location_migration_log
    `

    const fieldStats = await db.query(fieldStatsQuery)

    return NextResponse.json({
      success: true,
      data: {
        summary: summary.rows || [],
        incompleteAssets: incompleteAssets.rows || [],
        fieldStats: fieldStats.rows?.[0] || {},
        totalAssets: (incompleteAssets.rows || []).length,
      },
    })
  } catch (error) {
    console.error("[v0] Migration report error:", error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "REPORT_ERROR",
          message: "Failed to generate migration report",
        },
      },
      { status: 500 },
    )
  }
}
