import { type NextRequest, NextResponse } from "next/server"
import { getMockTags, updateMockTag } from "@/lib/mock-data"
import { requirePermission } from "@/lib/permission-utils"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const tagId = params.id
    const tags = getMockTags()
    const tag = tags.find((t) => t.tag_id === tagId || t.id.toString() === tagId)

    if (!tag) {
      return NextResponse.json({ error: "Tag not found" }, { status: 404 })
    }

    return NextResponse.json(tag)
  } catch (error) {
    console.error("[API] Error fetching tag:", error)
    return NextResponse.json({ error: "Failed to fetch tag" }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    // Require tags.update permission (admin or asset_manager)
    const user = await requirePermission(request, "tags.update")

    const tagId = params.id
    const body = await request.json()

    const tags = getMockTags()
    const tag = tags.find((t) => t.tag_id === tagId || t.id.toString() === tagId)

    if (!tag) {
      return NextResponse.json({ error: "Tag not found" }, { status: 404 })
    }

    // Cannot edit system tags
    if (tag.is_system_tag) {
      return NextResponse.json({ error: "Cannot modify system tags" }, { status: 403 })
    }

    if (body.name !== undefined) {
      const newName = body.name.trim()
      if (!newName) {
        return NextResponse.json({ error: "Tag name cannot be empty" }, { status: 400 })
      }

      // Check uniqueness for new name
      const duplicate = tags.find(
        (t) =>
          t.id !== tag.id &&
          t.tag_name.toLowerCase() === newName.toLowerCase() &&
          t.category_filter === tag.category_filter &&
          t.is_active,
      )

      if (duplicate) {
        return NextResponse.json({ error: `Tag "${newName}" already exists` }, { status: 409 })
      }

      tag.tag_name = newName
    }

    if (body.is_active !== undefined) {
      tag.is_active = Boolean(body.is_active)
    }

    tag.updated_at = new Date().toISOString()
    updateMockTag(tag)

    console.log(`[API] Tag updated by ${user.email}:`, tag)

    return NextResponse.json(tag)
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Insufficient permissions to update tags" }, { status: 403 })
    }

    console.error("[API] Error updating tag:", error)
    return NextResponse.json({ error: "Failed to update tag" }, { status: 500 })
  }
}

// DELETE kept as soft delete (sets is_active to false) - no permission changes needed
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const tagId = params.id
    const tags = getMockTags()
    const tag = tags.find((t) => t.tag_id === tagId || t.id.toString() === tagId)

    if (!tag) {
      return NextResponse.json({ error: "Tag not found" }, { status: 404 })
    }

    if (tag.is_system_tag) {
      return NextResponse.json({ error: "Cannot delete system tags" }, { status: 403 })
    }

    // Soft delete by setting is_active to false
    tag.is_active = false
    tag.updated_at = new Date().toISOString()
    updateMockTag(tag)

    return NextResponse.json({ message: "Tag deleted successfully" })
  } catch (error) {
    console.error("[API] Error deleting tag:", error)
    return NextResponse.json({ error: "Failed to delete tag" }, { status: 500 })
  }
}
