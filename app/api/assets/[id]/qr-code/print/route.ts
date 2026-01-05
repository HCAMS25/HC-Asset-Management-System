import { type NextRequest, NextResponse } from "next/server"
import { updateQRPrintStatus } from "@/lib/qr-code-generator"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const assetId = params.id

    // Update print status in database
    await updateQRPrintStatus(assetId)

    return NextResponse.json({
      success: true,
      message: "Print status updated",
    })
  } catch (error) {
    console.error("[API] QR print log error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to log print action",
      },
      { status: 500 },
    )
  }
}
