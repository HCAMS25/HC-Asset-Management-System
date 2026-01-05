import { type NextRequest, NextResponse } from "next/server"
import { findMockAssetById, updateMockAsset } from "@/lib/mock-data"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = await params

    const asset = findMockAssetById(id)
    if (!asset) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "ASSET_NOT_FOUND",
            message: `Asset with ID ${id} not found`,
          },
        },
        { status: 404 },
      )
    }

    if (asset.status !== "DRAFT") {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_STATUS",
            message: `Cannot reject asset with status ${asset.status}. Only DRAFT assets can be rejected.`,
          },
        },
        { status: 400 },
      )
    }

    const body = await request.json()
    const { rejectionReason, rejectionNotes } = body

    if (!rejectionReason) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "MISSING_FIELDS",
            message: "Rejection reason is required",
          },
        },
        { status: 400 },
      )
    }

    const rejectedAsset = {
      ...asset,
      status: "REJECTED",
      rejectionReason,
      rejectionNotes: rejectionNotes || "",
      rejectedAt: new Date().toISOString(),
      rejectedBy: "current-user-id",
    }

    updateMockAsset(id, rejectedAsset)

    return NextResponse.json({
      success: true,
      data: {
        id: asset.id,
        name: asset.name,
        status: "REJECTED",
        rejectionReason,
        rejectionNotes: rejectionNotes || "",
        rejectedAt: new Date().toISOString(),
      },
      message: "Asset rejected successfully",
    })
  } catch (error) {
    console.error("[API] Asset rejection error:", error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "REJECTION_ERROR",
          message: error.message || "Failed to reject asset",
        },
      },
      { status: 500 },
    )
  }
}
