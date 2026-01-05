import { type NextRequest, NextResponse } from "next/server"
import { getMockRevaluations } from "@/lib/mock-data"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const assetId = searchParams.get("assetId")

    let mockRevaluations = getMockRevaluations()

    // Filter by asset ID if provided
    if (assetId) {
      mockRevaluations = mockRevaluations.filter((rev) => rev.assetId === assetId || rev.assetId.includes(assetId))
    }

    return NextResponse.json({
      success: true,
      data: mockRevaluations,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "FETCH_ERROR",
          message: "Failed to fetch revaluations",
        },
      },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const newRevaluation = {
      id: `RV-${Date.now()}`,
      ...body,
      status: "Pending",
      createdAt: new Date().toISOString(),
    }

    return NextResponse.json({
      success: true,
      data: newRevaluation,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "CREATE_ERROR",
          message: "Failed to create revaluation",
        },
      },
      { status: 500 },
    )
  }
}
