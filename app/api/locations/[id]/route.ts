import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/database"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const location = await db.query("SELECT * FROM locations WHERE id = ?", [params.id])

    if (!location || location.length === 0) {
      return NextResponse.json({ error: "Location not found" }, { status: 404 })
    }

    return NextResponse.json(location[0])
  } catch (error: any) {
    console.error("[v0] Error fetching location:", error)
    return NextResponse.json({ error: "Failed to fetch location", details: error.message }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const { location_name, premises_type, address, gps_coordinates, is_active } = body

    const existing = await db.query("SELECT location_type FROM locations WHERE id = ?", [params.id])

    if (!existing || existing.length === 0) {
      return NextResponse.json({ error: "Location not found" }, { status: 404 })
    }

    const locationType = existing[0].location_type

    if (premises_type && !["building", "premise", "site"].includes(locationType)) {
      return NextResponse.json(
        { error: "premises_type can only be set for building/premises-level locations" },
        { status: 400 },
      )
    }

    await db.query(
      `UPDATE locations 
       SET location_name = ?, premises_type = ?, address = ?, gps_coordinates = ?, is_active = ?, updated_at = NOW()
       WHERE id = ?`,
      [location_name, premises_type, address, gps_coordinates, is_active, params.id],
    )

    return NextResponse.json({ message: "Location updated successfully" })
  } catch (error: any) {
    console.error("[v0] Error updating location:", error)
    return NextResponse.json({ error: "Failed to update location", details: error.message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await db.query("UPDATE locations SET is_active = false WHERE id = ?", [params.id])
    return NextResponse.json({ message: "Location deactivated successfully" })
  } catch (error: any) {
    console.error("[v0] Error deleting location:", error)
    return NextResponse.json({ error: "Failed to delete location", details: error.message }, { status: 500 })
  }
}
