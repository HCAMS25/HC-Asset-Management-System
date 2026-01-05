import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const assetId = params.id

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://v0-hc-asset-management-system.vercel.app"
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&ecc=H&qzone=2&data=${encodeURIComponent(`${baseUrl}/asset-details?id=${assetId}`)}`

    return NextResponse.json({
      success: true,
      data: {
        assetId,
        qrCode: qrCodeUrl,
        scanUrl: `${baseUrl}/asset-details?id=${assetId}`,
        generatedAt: new Date().toISOString(),
      },
    })
  } catch (error) {
    console.error("[API] QR code generation error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to generate QR code",
      },
      { status: 500 },
    )
  }
}
