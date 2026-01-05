import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { period, year, month } = body

    // Mock depreciation run
    const result = {
      period,
      year,
      month,
      assetsProcessed: 156,
      totalDepreciation: 2450000,
      status: "completed",
      completedAt: new Date().toISOString(),
    }

    return NextResponse.json({
      success: true,
      data: result,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "RUN_ERROR",
          message: "Failed to run depreciation",
        },
      },
      { status: 500 },
    )
  }
}
