import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { locationNodeId, context = "asset_create" } = body

    if (!locationNodeId) {
      return NextResponse.json({ success: false, error: "Location node ID is required" }, { status: 400 })
    }

    // TODO: Get actual user_id from session
    const userId = 1

    await db.query("SELECT record_location_usage($1, $2, $3)", [userId, locationNodeId, context])

    return NextResponse.json({
      success: true,
      message: "Location usage recorded",
    })
  } catch (error) {
    console.error("[v0] Error recording location usage:", error)
    return NextResponse.json({ success: false, error: "Failed to record location usage" }, { status: 500 })
  }
}
