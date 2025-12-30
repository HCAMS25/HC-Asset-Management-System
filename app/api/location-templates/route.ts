import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/database"
import { getMockLocationTemplates } from "@/lib/mock-data"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const activeOnly = searchParams.get("activeOnly") === "true"
    const tenantId = searchParams.get("tenantId") || "1" // TODO: Get from session

    let templates = getMockLocationTemplates()

    if (activeOnly) {
      templates = templates.filter((t) => t.is_active)
    }

    // Sort by template name
    templates.sort((a, b) => a.template_name.localeCompare(b.template_name))

    return NextResponse.json(templates)
  } catch (error: any) {
    console.error("[v0] Error fetching location templates:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, description, isActive, binding, tenantId = 1, createdBy = 1 } = body

    // Validate required fields
    if (!name || !binding?.contextNodeId) {
      return NextResponse.json(
        { success: false, error: "Template name and context node are required" },
        { status: 400 },
      )
    }

    // Create template
    const templateResult = await db.query(
      `INSERT INTO location_template (tenant_id, name, description, is_active, created_by)
       VALUES (?, ?, ?, ?, ?)`,
      [tenantId, name, description || null, isActive ?? true, createdBy],
    )

    const templateId = templateResult.insertId

    // Create binding
    await db.query(
      `INSERT INTO location_template_binding 
       (template_id, context_node_id, premises_node_id, building_node_id, floor_node_id, room_node_id, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        templateId,
        binding.contextNodeId,
        binding.premisesNodeId || null,
        binding.buildingNodeId || null,
        binding.floorNodeId || null,
        binding.roomNodeId || null,
        binding.notes || null,
      ],
    )

    // Fetch created template with details
    const created = await db.query(`SELECT * FROM vw_location_template_details WHERE template_id = ?`, [templateId])

    return NextResponse.json({ success: true, data: created[0] }, { status: 201 })
  } catch (error: any) {
    console.error("[v0] Error creating location template:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
