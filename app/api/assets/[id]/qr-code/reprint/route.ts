import { type NextRequest, NextResponse } from "next/server"
import { getPool } from "@/lib/database"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    const body = await request.json()
    const { reason, reasonCode } = body

    if (!reason) {
      return NextResponse.json({ error: "Reprint reason is required" }, { status: 400 })
    }

    const pool = getPool()

    const [result] = await pool.execute(
      `UPDATE assets 
       SET qr_print_count = qr_print_count + 1,
           qr_last_printed_at = NOW(),
           qr_status = 'REPRINTED',
           updated_at = NOW()
       WHERE asset_id = ?`,
      [id],
    )

    // Log reprint event in audit log
    await pool.execute(
      `INSERT INTO audit_log 
       (table_name, record_id, action, user_id, details, ip_address, created_at)
       VALUES (?, ?, ?, ?, ?, ?, NOW())`,
      [
        "assets",
        id,
        "QR_REPRINT",
        1, // TODO: Get from session
        JSON.stringify({ reason, reasonCode }),
        request.headers.get("x-forwarded-for") || "unknown",
      ],
    )

    // Get updated print count
    const [assets] = await pool.execute<any[]>(`SELECT qr_print_count FROM assets WHERE asset_id = ?`, [id])

    return NextResponse.json({
      success: true,
      message: "QR code reprint logged successfully",
      printCount: assets[0]?.qr_print_count || 0,
    })
  } catch (error) {
    console.error("QR reprint error:", error)
    return NextResponse.json({ error: "Failed to process reprint" }, { status: 500 })
  }
}
