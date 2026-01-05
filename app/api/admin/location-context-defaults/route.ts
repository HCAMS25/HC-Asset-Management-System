import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/database"
import { validatePremisesNode } from "@/lib/services/location-context-service"

/**
 * GET /api/admin/location-context-defaults
 * List all location context defaults for tenant
 */
export async function GET(request: NextRequest) {
  try {
    const tenantId = 1 // TODO: Get from auth context

    const defaults = await db.query(
      `
      SELECT 
        lcd.*,
        l.location_name as node_name,
        l.location_type as node_type,
        state.location_name as default_state_name,
        premises.location_name as default_premises_name
      FROM location_context_defaults lcd
      INNER JOIN locations l ON lcd.location_node_id = l.id
      LEFT JOIN locations state ON lcd.default_state_id = state.id
      LEFT JOIN locations premises ON lcd.default_premises_node_id = premises.id
      WHERE lcd.tenant_id = ?
      ORDER BY lcd.created_at DESC
    `,
      [tenantId],
    )

    return NextResponse.json({
      success: true,
      data: defaults,
    })
  } catch (error) {
    console.error("[v0] Error fetching location context defaults:", error)
    return NextResponse.json({ error: "Failed to fetch defaults" }, { status: 500 })
  }
}

/**
 * POST /api/admin/location-context-defaults
 * Create new location context default
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const tenantId = 1 // TODO: Get from auth context
    const userId = 1 // TODO: Get from auth context

    const {
      locationNodeId,
      defaultCountryId,
      defaultStateId,
      defaultInstitutionId,
      defaultAdminUnitId,
      defaultPremisesNodeId,
      defaultBuildingNodeId,
    } = body

    // Validate premises node if provided
    if (defaultPremisesNodeId) {
      const validation = await validatePremisesNode(tenantId, locationNodeId, defaultPremisesNodeId)

      if (!validation.valid) {
        return NextResponse.json({ error: validation.reason }, { status: 400 })
      }
    }

    // Insert new context default
    const result = await db.query(
      `
      INSERT INTO location_context_defaults (
        tenant_id,
        location_node_id,
        default_country_id,
        default_state_id,
        default_institution_id,
        default_admin_unit_id,
        default_premises_node_id,
        default_building_node_id,
        created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
      [
        tenantId,
        locationNodeId,
        defaultCountryId || null,
        defaultStateId || null,
        defaultInstitutionId || null,
        defaultAdminUnitId || null,
        defaultPremisesNodeId || null,
        defaultBuildingNodeId || null,
        userId,
      ],
    )

    return NextResponse.json(
      {
        success: true,
        data: { id: result.insertId },
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("[v0] Error creating location context default:", error)
    return NextResponse.json({ error: "Failed to create default", details: error.message }, { status: 500 })
  }
}
