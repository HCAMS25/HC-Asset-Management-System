import { type NextRequest, NextResponse } from "next/server"
import { getMockDisposals } from "@/lib/mock-data"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get("status") || ""
    const assetId = searchParams.get("assetId")

    const mockDisposals = getMockDisposals()

    let filtered = status ? mockDisposals.filter((d) => d.status === status) : mockDisposals

    if (assetId) {
      filtered = filtered.filter((d) => d.assetId === assetId || d.assetId.includes(assetId))
    }

    return NextResponse.json({
      success: true,
      data: filtered,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "FETCH_ERROR",
          message: "Failed to fetch disposals",
        },
      },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const newDisposal = {
      id: `DSP-${Date.now()}`,
      ...body,
      status: "Pending",
      createdAt: new Date().toISOString(),
    }

    return NextResponse.json({
      success: true,
      data: newDisposal,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "CREATE_ERROR",
          message: "Failed to create disposal",
        },
      },
      { status: 500 },
    )
  }
}
