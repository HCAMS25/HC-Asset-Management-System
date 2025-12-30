import { type NextRequest, NextResponse } from "next/server"
import { getMockTags, addMockTag, type MockTag } from "@/lib/mock-data"
import { requirePermission } from "@/lib/permission-utils"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const categoryId = searchParams.get("category_id")
    const includeGlobal = searchParams.get("include_global") === "true"

    let tags = getMockTags()

    // Only return active tags
    tags = tags.filter((tag) => tag.is_active)

    // Filter by category_id
    if (categoryId) {
      tags = tags.filter((tag) => {
        // Include tags scoped to this category
        if (tag.category_filter === categoryId) return true
        // Optionally include global tags (where scope_category_id is NULL)
        if (includeGlobal && !tag.category_filter) return true
        return false
      })
    } else if (!includeGlobal) {
      // If no category specified and not including global, only return global tags
      tags = tags.filter((tag) => !tag.category_filter)
    }

    return NextResponse.json(tags)
  } catch (error) {
    console.error("[API] Error fetching tags:", error)
    return NextResponse.json({ error: "Failed to fetch tags" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    // Require tags.create permission (admin or asset_manager)
    const user = await requirePermission(request, "tags.create")

    const body = await request.json()

    const tagName = body.name?.trim()
    if (!tagName) {
      return NextResponse.json({ error: "Tag name is required and cannot be empty" }, { status: 400 })
    }

    // Validate scope_category_id if provided
    const scopeCategoryId = body.scope_category_id || null

    const existingTags = getMockTags()
    const duplicate = existingTags.find(
      (t) => t.tag_name.toLowerCase() === tagName.toLowerCase() && t.category_filter === scopeCategoryId && t.is_active,
    )

    if (duplicate) {
      return NextResponse.json(
        {
          error: `Tag "${tagName}" already exists${scopeCategoryId ? ` for this category` : ` as a global tag`}`,
        },
        { status: 409 },
      )
    }

    // Generate new tag
    const newId = Math.max(...existingTags.map((t) => t.id), 0) + 1

    const newTag: MockTag = {
      id: newId,
      tag_id: `TAG-${String(newId).padStart(4, "0")}`,
      tag_name: tagName,
      tag_type: body.tag_type || "custom",
      category_filter: scopeCategoryId,
      color_hex: body.color_hex || "#64748b",
      is_system_tag: false,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    addMockTag(newTag)

    console.log(`[API] Tag created by ${user.email}:`, newTag)

    return NextResponse.json(newTag, { status: 201 })
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Insufficient permissions to create tags" }, { status: 403 })
    }

    console.error("[API] Error creating tag:", error)
    return NextResponse.json({ error: "Failed to create tag" }, { status: 500 })
  }
}
