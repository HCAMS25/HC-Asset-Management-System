import { type NextRequest, NextResponse } from "next/server"
import { getMockTransfers } from "@/lib/mock-data"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const assetId = searchParams.get("assetId")

    let mockTransfers = getMockTransfers()

    if (assetId) {
      mockTransfers = mockTransfers.filter(
        (transfer) => transfer.assetId === assetId || transfer.assetId.includes(assetId),
      )
    }

    return NextResponse.json({
      success: true,
      data: mockTransfers,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "FETCH_ERROR",
          message: "Failed to fetch transfers",
        },
      },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const newTransfer = {
      id: `TR-${Date.now()}`,
      ...body,
      status: "Pending",
      createdAt: new Date().toISOString(),
    }

    return NextResponse.json({
      success: true,
      data: newTransfer,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "CREATE_ERROR",
          message: "Failed to create transfer",
        },
      },
      { status: 500 },
    )
  }
}
