import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/database"
import { validatePremisesNode } from "@/lib/services/location-context-service"

/**
 * PUT /api/admin/location-context-defaults/:id
 * Update location context default
 */
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    const body = await request.json()
    const tenantId = 1 // TODO: Get from auth
    const userId = 1 // TODO: Get from auth

    // Validate premises node if being updated
    if (body.defaultPremisesNodeId) {
      const validation = await validatePremisesNode(tenantId, body.locationNodeId, body.defaultPremisesNodeId)

      if (!validation.valid) {
        return NextResponse.json({ error: validation.reason }, { status: 400 })
      }
    }

    await db.query(
      `
      UPDATE location_context_defaults
      SET 
        default_country_id = ?,
        default_state_id = ?,
        default_institution_id = ?,
        default_premises_node_id = ?,
        default_building_node_id = ?,
        updated_by = ?,
        updated_at = NOW()
      WHERE id = ? AND tenant_id = ?
    `,
      [
        body.defaultCountryId || null,
        body.defaultStateId || null,
        body.defaultInstitutionId || null,
        body.defaultPremisesNodeId || null,
        body.defaultBuildingNodeId || null,
        userId,
        id,
        tenantId,
      ],
    )

    return NextResponse.json({
      success: true,
      message: "Context default updated successfully",
    })
  } catch (error) {
    console.error("[v0] Error updating context default:", error)
    return NextResponse.json({ error: "Failed to update default" }, { status: 500 })
  }
}

/**
 * PATCH /api/admin/location-context-defaults/:id/activate
 * Activate or deactivate a context default
 */
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    const body = await request.json()
    const tenantId = 1 // TODO: Get from auth

    await db.query(
      `
      UPDATE location_context_defaults
      SET is_active = ?, updated_at = NOW()
      WHERE id = ? AND tenant_id = ?
    `,
      [body.isActive, id, tenantId],
    )

    return NextResponse.json({
      success: true,
      message: `Context default ${body.isActive ? "activated" : "deactivated"}`,
    })
  } catch (error) {
    console.error("[v0] Error toggling context default:", error)
    return NextResponse.json({ error: "Failed to toggle default" }, { status: 500 })
  }
}
