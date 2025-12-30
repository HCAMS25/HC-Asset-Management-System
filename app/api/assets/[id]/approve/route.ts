import { type NextRequest, NextResponse } from "next/server"
import { generateAssetId } from "@/lib/asset-id-generator"
import { generateQRCode } from "@/lib/qr-code-generator"

/**
 * POST /api/assets/:id/approve
 * Approve asset and generate Asset ID + QR Code
 */
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    // In production, fetch asset from database
    // For now, simulate approval workflow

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

    // Update asset status to REGISTERED
    // In production: UPDATE assets SET status = 'REGISTERED', asset_id = ?, ... WHERE id = ?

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
