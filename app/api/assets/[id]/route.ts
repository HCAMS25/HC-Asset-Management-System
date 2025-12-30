import { type NextRequest, NextResponse } from "next/server"
import { validateLocationDepth } from "@/lib/validation"
import { findMockAssetById, getMockTags, getMockAssetTags, addMockAssetTag, removeMockAssetTag } from "@/lib/mock-data"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

    const asset = findMockAssetById(id)

    if (!asset) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "ASSET_NOT_FOUND",
            message: "Asset not found",
          },
        },
        { status: 404 },
      )
    }

    return NextResponse.json({
      success: true,
      data: asset,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "FETCH_ERROR",
          message: "Failed to fetch asset",
        },
      },
      { status: 500 },
    )
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()

    const { tag_ids, ...assetData } = body

    // Depreciation start date must equal acquisition date per IPSAS 17 (Lock Point LP-008)
    if (assetData.acquisitionDate && assetData.depreciationStartDate) {
      const acqDate = new Date(assetData.acquisitionDate).toISOString().split("T")[0]
      const depDate = new Date(assetData.depreciationStartDate).toISOString().split("T")[0]

      if (acqDate !== depDate) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "VALIDATION_ERROR",
              message: "Depreciation start date must equal acquisition date per IPSAS 17",
            },
          },
          { status: 400 },
        )
      }
    }

    if (assetData.acquisitionCostBasis) {
      const validCostBasis = [
        "ORIGINAL_COST",
        "ESTIMATED_HISTORICAL_COST",
        "FAIR_VALUE_AT_RECOGNITION",
        "REPLACEMENT_COST",
        "DEEMED_COST",
      ]
      if (!validCostBasis.includes(assetData.acquisitionCostBasis)) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "INVALID_COST_BASIS",
              message: `Invalid acquisition_cost_basis. Must be one of: ${validCostBasis.join(", ")}`,
            },
          },
          { status: 400 },
        )
      }
    }

    if (assetData.acquisitionDateBasis) {
      const validDateBasis = ["ORIGINAL_ACQUISITION_DATE", "DATE_OF_RECOGNITION"]
      if (!validDateBasis.includes(assetData.acquisitionDateBasis)) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "INVALID_DATE_BASIS",
              message: `Invalid acquisition_date_basis. Must be one of: ${validDateBasis.join(", ")}`,
            },
          },
          { status: 400 },
        )
      }
    }

    if (
      assetData.category &&
      (assetData.location_node_id !== undefined ||
        assetData.premises_node_id !== undefined ||
        assetData.context_node_id !== undefined)
    ) {
      const locationValidation = await validateLocationDepth(
        assetData.category,
        assetData.location_node_id || null,
        assetData.premises_node_id || null,
        assetData.context_node_id || null,
      )

      if (!locationValidation.valid) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "LOCATION_DEPTH_ERROR",
              message: locationValidation.error,
            },
          },
          { status: 400 },
        )
      }
    }

    if (tag_ids !== undefined) {
      if (!Array.isArray(tag_ids)) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "INVALID_TAG_IDS",
              message: "tag_ids must be an array",
            },
          },
          { status: 400 },
        )
      }

      // Get current asset to access its category
      const currentAsset = findMockAssetById(id)
      if (!currentAsset) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "ASSET_NOT_FOUND",
              message: "Asset not found",
            },
          },
          { status: 404 },
        )
      }

      const assetCategory = assetData.category || currentAsset.category
      const allTags = getMockTags()

      // Validate each tag
      for (const tagId of tag_ids) {
        const tag = allTags.find((t) => t.tag_id === tagId)

        // Tag must exist and be active
        if (!tag) {
          return NextResponse.json(
            {
              success: false,
              error: {
                code: "TAG_NOT_FOUND",
                message: `Tag ${tagId} not found`,
              },
            },
            { status: 400 },
          )
        }

        if (!tag.is_active) {
          return NextResponse.json(
            {
              success: false,
              error: {
                code: "TAG_INACTIVE",
                message: `Tag ${tagId} is inactive`,
              },
            },
            { status: 400 },
          )
        }

        // If tag has category_filter (scope_category_id equivalent), it must match asset category
        if (tag.category_filter && tag.category_filter !== assetCategory) {
          return NextResponse.json(
            {
              success: false,
              error: {
                code: "TAG_CATEGORY_MISMATCH",
                message: `Tag ${tagId} is scoped to category '${tag.category_filter}' but asset is category '${assetCategory}'`,
              },
            },
            { status: 400 },
          )
        }
      }

      // Remove all existing tags for this asset
      const existingAssetTags = getMockAssetTags().filter((at) => at.asset_id === id)
      existingAssetTags.forEach((at) => {
        removeMockAssetTag(id, at.tag_id)
      })

      // Add new tags with assigned_at and assigned_by metadata
      const assignedBy = "System" // In real implementation, extract from JWT token
      const assignedAt = new Date().toISOString()

      tag_ids.forEach((tagId) => {
        addMockAssetTag({
          id: Date.now() + Math.random(), // Generate unique ID
          asset_id: id,
          tag_id: tagId,
          assigned_at: assignedAt,
          assigned_by: assignedBy,
        })
      })

      console.log(`[v0] Updated tags for asset ${id}: ${tag_ids.length} tags assigned`)
    }

    // Update asset
    const updatedAsset = {
      id,
      ...assetData,
      updatedAt: new Date().toISOString(),
    }

    return NextResponse.json({
      success: true,
      data: updatedAsset,
      ...(tag_ids !== undefined && { tags_updated: true, tag_count: tag_ids.length }),
    })
  } catch (error) {
    console.error("[v0] Asset update error:", error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "UPDATE_ERROR",
          message: error.message || "Failed to update asset",
        },
      },
      { status: 500 },
    )
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

    return NextResponse.json({
      success: true,
      data: { id },
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "DELETE_ERROR",
          message: "Failed to delete asset",
        },
      },
      { status: 500 },
    )
  }
}
