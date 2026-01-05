import { type NextRequest, NextResponse } from "next/server"
import { generateAssetId } from "@/lib/asset-id-generator"
import { generateQRCode } from "@/lib/qr-code-generator"
import { findMockAssetById } from "@/lib/mock-data"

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

    const body = await request.json()
    const { divisionCode, assetClassCode, approverNotes } = body

    if (!divisionCode || !assetClassCode) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "MISSING_FIELDS",
            message: "Division code and asset class code are required for approval",
          },
        },
        { status: 400 },
      )
    }

    const recognitionYear = new Date().getFullYear()
    const generatedId = await generateAssetId(divisionCode, assetClassCode, recognitionYear)
    const qrData = await generateQRCode(generatedId.assetId)

    return NextResponse.json({
      success: true,
      data: {
        assetId: generatedId.assetId,
        qrCode: qrData.qrImageDataUrl,
        status: "REGISTERED",
        approvedAt: new Date().toISOString(),
      },
      message: "Asset approved and Asset ID generated successfully",
    })
  } catch (error) {
    console.error("[API] Asset approval error:", error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "APPROVAL_ERROR",
          message: error.message || "Failed to approve asset",
        },
      },
      { status: 500 },
    )
  }
}
