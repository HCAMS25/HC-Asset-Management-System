import { type NextRequest, NextResponse } from "next/server"
import { generateAssetId, getAssetClassCodeFromCategory } from "@/lib/asset-id-generator"
import { generateQRCode } from "@/lib/qr-code-generator"
import { db } from "@/lib/database"
import { validateLocationDepth } from "@/lib/validation"
import { getMockAssets, filterMockAssets, addMockAsset } from "@/lib/mock-data"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const search = searchParams.get("search") || ""
    const categoryParam = searchParams.get("category") || ""
    const locationParam = searchParams.get("location") || ""
    const statusParam = searchParams.get("status") || ""
    const tagsParam = searchParams.get("tags") || ""
    const tagIds = tagsParam ? tagsParam.split(",").filter(Boolean) : []

    const mockAssets = getMockAssets()
    const filteredAssets = filterMockAssets({
      search: search || undefined,
      category: categoryParam || undefined,
      location: locationParam || undefined,
      status: statusParam || undefined,
      tagIds: tagIds.length > 0 ? tagIds : undefined,
    })

    // Pagination
    const total = filteredAssets.length
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedAssets = filteredAssets.slice(startIndex, endIndex)

    return NextResponse.json({
      success: true,
      data: paginatedAssets,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "FETCH_ERROR",
          message: "Failed to fetch assets",
        },
      },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const requiredFields = [
      "name",
      "category",
      "acquisitionCost",
      "acquisitionCostBasis",
      "acquisitionDate",
      "acquisitionDateBasis",
      "divisionCode",
      "context_node_id",
      "premises_node_id",
      "custodian",
    ]

    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "VALIDATION_ERROR",
              message: `Missing required field: ${field}`,
            },
          },
          { status: 400 },
        )
      }
    }

    const validCostBasis = [
      "ORIGINAL_COST",
      "ESTIMATED_HISTORICAL_COST",
      "FAIR_VALUE_AT_RECOGNITION",
      "REPLACEMENT_COST",
      "DEEMED_COST",
    ]
    if (!validCostBasis.includes(body.acquisitionCostBasis)) {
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

    const validDateBasis = ["ORIGINAL_ACQUISITION_DATE", "DATE_OF_RECOGNITION"]
    if (!validDateBasis.includes(body.acquisitionDateBasis)) {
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

    if (body.acquisitionDateBasis === "DATE_OF_RECOGNITION") {
      const today = new Date().toISOString().split("T")[0]
      const providedDate = new Date(body.acquisitionDate).toISOString().split("T")[0]
      if (providedDate !== today) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "DATE_MISMATCH",
              message: "When acquisition_date_basis is DATE_OF_RECOGNITION, acquisition_date must be today's date",
            },
          },
          { status: 400 },
        )
      }
    }

    if (body.acquisitionDateBasis === "ORIGINAL_ACQUISITION_DATE") {
      const acqDate = new Date(body.acquisitionDate)
      const today = new Date()
      if (acqDate > today) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "FUTURE_DATE",
              message: "Original acquisition date cannot be in the future",
            },
          },
          { status: 400 },
        )
      }
    }

    const locationValidation = await validateLocationDepth(
      body.category,
      body.location_node_id || null,
      body.premises_node_id || null,
      body.context_node_id || null,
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

    const assetClassCode = getAssetClassCodeFromCategory(body.category)
    const recognitionYear = new Date().getFullYear()

    const isDraft = body.status !== "REGISTERED"

    let assetId = null
    let qrCode = null

    if (!isDraft) {
      const generatedId = await generateAssetId(body.divisionCode, assetClassCode, recognitionYear)
      assetId = generatedId.assetId

      const qrData = await generateQRCode(assetId)
      qrCode = qrData.qrImageDataUrl
    }

    const newAsset = {
      id: assetId || `DRAFT-${Date.now()}`,
      assetId: assetId,
      name: body.name,
      category: body.category,
      acquisitionCost: body.acquisitionCost,
      acquisitionCostBasis: body.acquisitionCostBasis,
      acquisitionDate: body.acquisitionDate,
      acquisitionDateBasis: body.acquisitionDateBasis,
      depreciationStartDate: body.acquisitionDate,
      divisionCode: body.divisionCode,
      assetClassCode: assetClassCode,
      recognitionYear: recognitionYear,
      status: body.status || "DRAFT",
      qrCode: qrCode,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      location_node_id: body.location_node_id,
      context_node_id: body.context_node_id,
      premises_node_id: body.premises_node_id,
      custodian: body.custodian,
      accumulatedDepreciation: 0,
      netBookValue: body.acquisitionCost,
      location: body.location || "Unknown Location",
      location_context: {
        division: body.divisionCode,
        premises: body.premises_node_id?.toString() || "",
        building: body.location_node_id?.toString() || "",
        floor: "",
        room: "",
      },
      condition: body.condition || "GOOD",
      attributes: body.attributes || {},
      tags: body.tags || [],
    }

    addMockAsset(newAsset)
    console.log("[v0] Asset persisted to mock data:", newAsset.id)

    if (body.tags && Array.isArray(body.tags) && body.tags.length > 0) {
      try {
        const tagResponse = await fetch(`${request.nextUrl.origin}/api/assets/${newAsset.id}/tags`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tagIds: body.tags }),
        })

        if (!tagResponse.ok) {
          console.error("[v0] Failed to associate tags with asset")
        } else {
          console.log("[v0] Tags associated with asset:", body.tags)
        }
      } catch (error) {
        console.error("[v0] Error associating tags:", error)
      }
    }

    if (body.location_node_id) {
      try {
        const userId = 1

        await db.query("SELECT record_location_usage($1, $2, $3)", [userId, body.location_node_id, "asset_create"])
      } catch (error) {
        console.error("[v0] Failed to record location usage:", error)
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        asset: newAsset,
        qrCode: qrCode,
      },
      message: isDraft
        ? "Asset draft created. Asset ID will be generated upon approval."
        : "Asset registered successfully",
    })
  } catch (error) {
    console.error("[v0] Asset creation error:", error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "CREATE_ERROR",
          message: error.message || "Failed to create asset",
        },
      },
      { status: 500 },
    )
  }
}
