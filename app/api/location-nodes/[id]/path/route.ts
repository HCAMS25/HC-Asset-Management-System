import { type NextRequest, NextResponse } from "next/server"
import { getPool } from "@/lib/database"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const nodeId = Number.parseInt(params.id)

    const pool = getPool()
    const [rows] = await pool.query<any[]>("SELECT full_path FROM location_node WHERE id = ?", [nodeId])

    if (rows.length === 0) {
      return NextResponse.json({ error: "Location node not found" }, { status: 404 })
    }

    return NextResponse.json({ fullPath: rows[0].full_path })
  } catch (error) {
    console.error("[v0] Error fetching location path:", error)
    return NextResponse.json({ error: "Failed to fetch location path" }, { status: 500 })
  }
}
