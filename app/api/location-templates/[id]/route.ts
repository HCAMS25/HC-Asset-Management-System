import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/database"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const templateId = params.id

    const template = await db.query(`SELECT * FROM vw_location_template_details WHERE template_id = ?`, [templateId])

    if (!template || template.length === 0) {
      return NextResponse.json({ success: false, error: "Template not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: template[0] })
  } catch (error: any) {
    console.error("[v0] Error fetching location template:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const templateId = params.id
    const body = await request.json()
    const { name, description, isActive, binding } = body

    // Update template
    await db.query(
      `UPDATE location_template 
       SET name = ?, description = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [name, description || null, isActive ?? true, templateId],
    )

    // Update binding if provided
    if (binding) {
      await db.query(
        `UPDATE location_template_binding 
         SET context_node_id = ?, 
             premises_node_id = ?, 
             building_node_id = ?,
             floor_node_id = ?,
             room_node_id = ?,
             notes = ?
         WHERE template_id = ?`,
        [
          binding.contextNodeId,
          binding.premisesNodeId || null,
          binding.buildingNodeId || null,
          binding.floorNodeId || null,
          binding.roomNodeId || null,
          binding.notes || null,
          templateId,
        ],
      )
    }

    // Fetch updated template
    const updated = await db.query(`SELECT * FROM vw_location_template_details WHERE template_id = ?`, [templateId])

    return NextResponse.json({ success: true, data: updated[0] })
  } catch (error: any) {
    console.error("[v0] Error updating location template:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const templateId = params.id

    // Delete template (bindings will cascade)
    await db.query(`DELETE FROM location_template WHERE id = ?`, [templateId])

    return NextResponse.json({ success: true, message: "Template deleted successfully" })
  } catch (error: any) {
    console.error("[v0] Error deleting location template:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
