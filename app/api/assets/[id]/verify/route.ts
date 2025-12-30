import { type NextRequest, NextResponse } from "next/server"
import { getPool } from "@/lib/database"
import { logQRCodeScan } from "@/lib/qr-code-generator"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    const body = await request.json()
    const { verificationContext, gpsCoordinates } = body

    const pool = getPool()

    // Update asset verification status
    await pool.execute(
      `UPDATE assets 
       SET qr_status = 'TAGGED',
           qr_last_scanned_at = NOW(),
           updated_at = NOW()
       WHERE asset_id = ?`,
      [id],
    )

    // Log the scan
    await logQRCodeScan({
      assetId: id,
      userId: 1, // TODO: Get from session
      deviceType: request.headers.get("user-agent") || "unknown",
      ipAddress: request.headers.get("x-forwarded-for") || "unknown",
      userAgent: request.headers.get("user-agent") || "unknown",
      gpsLatitude: gpsCoordinates?.latitude,
      gpsLongitude: gpsCoordinates?.longitude,
      actionContext: "VERIFY",
      scanResult: "success",
    })

    return NextResponse.json({
      success: true,
      message: "Asset tag verified successfully",
    })
  } catch (error) {
    console.error("Verify tag error:", error)
    return NextResponse.json({ error: "Failed to verify tag" }, { status: 500 })
  }
}
