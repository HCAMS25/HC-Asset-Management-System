import { type NextRequest, NextResponse } from "next/server"
import { getMockAssetTags, getMockTags, addMockAssetTag, removeMockAssetTag, type MockAssetTag } from "@/lib/mock-data"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const assetId = params.id
    const assetTags = getMockAssetTags()
    const tags = getMockTags()

    // Get all tags for this asset
    const assetTagRecords = assetTags.filter((at) => at.asset_id === assetId)

    // Join with tag details
    const tagDetails = assetTagRecords.map((at) => {
      const tag = tags.find((t) => t.tag_id === at.tag_id)
      return {
        ...at,
        tag_details: tag,
      }
    })

    return NextResponse.json(tagDetails)
  } catch (error) {
    console.error("[API] Error fetching asset tags:", error)
    return NextResponse.json({ error: "Failed to fetch asset tags" }, { status: 500 })
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const assetId = params.id
    const body = await request.json()

    if (!body.tag_id) {
      return NextResponse.json({ error: "tag_id is required" }, { status: 400 })
    }

    // Check if tag exists
    const tags = getMockTags()
    const tag = tags.find((t) => t.tag_id === body.tag_id)
    if (!tag) {
      return NextResponse.json({ error: "Tag not found" }, { status: 404 })
    }

    // Check if asset already has this tag
    const assetTags = getMockAssetTags()
    const existingTag = assetTags.find((at) => at.asset_id === assetId && at.tag_id === body.tag_id)
    if (existingTag) {
      return NextResponse.json({ error: "Asset already has this tag" }, { status: 409 })
    }

    // Create new asset tag
    const newId = Math.max(...assetTags.map((at) => at.id), 0) + 1
    const newAssetTag: MockAssetTag = {
      id: newId,
      asset_id: assetId,
      tag_id: body.tag_id,
      assigned_at: new Date().toISOString(),
      assigned_by: body.assigned_by || "User",
    }

    addMockAssetTag(newAssetTag)

    return NextResponse.json(newAssetTag, { status: 201 })
  } catch (error) {
    console.error("[API] Error adding asset tag:", error)
    return NextResponse.json({ error: "Failed to add asset tag" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const assetId = params.id
    const { searchParams } = new URL(request.url)
    const tagId = searchParams.get("tag_id")

    if (!tagId) {
      return NextResponse.json({ error: "tag_id is required" }, { status: 400 })
    }

    removeMockAssetTag(assetId, tagId)

    return NextResponse.json({ message: "Tag removed from asset successfully" })
  } catch (error) {
    console.error("[API] Error removing asset tag:", error)
    return NextResponse.json({ error: "Failed to remove asset tag" }, { status: 500 })
  }
}
