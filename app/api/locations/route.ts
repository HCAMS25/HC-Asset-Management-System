import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/database"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const parentId = searchParams.get("parentId")
    const locationType = searchParams.get("locationType")
    const premisesType = searchParams.get("premisesType")

    let query = "SELECT * FROM locations WHERE is_active = true"
    const params: any[] = []

    if (parentId) {
      query += " AND parent_id = ?"
      params.push(parentId)
    }

    if (locationType) {
      query += " AND location_type = ?"
      params.push(locationType)
    }

    if (premisesType) {
      query += " AND premises_type = ?"
      params.push(premisesType)
    }

    query += " ORDER BY location_name ASC"

    const locations = await db.query(query, params)

    return NextResponse.json(locations)
  } catch (error: any) {
    console.error("[v0] Error fetching locations:", error)
    return NextResponse.json({ error: "Failed to fetch locations", details: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { parent_id, location_type, location_code, location_name, premises_type, address, gps_coordinates } = body

    if (premises_type && !["building", "premise", "site"].includes(location_type)) {
      return NextResponse.json(
        { error: "premises_type can only be set for building/premises-level locations" },
        { status: 400 },
      )
    }

    if (["building", "premise", "site"].includes(location_type) && !premises_type) {
      return NextResponse.json(
        { error: "premises_type is required for building/premises-level locations" },
        { status: 400 },
      )
    }

    const result = await db.query(
      `INSERT INTO locations (parent_id, location_type, location_code, location_name, premises_type, address, gps_coordinates, is_active, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, true, NOW())`,
      [parent_id, location_type, location_code, location_name, premises_type, address, gps_coordinates],
    )

    return NextResponse.json({ id: result.insertId, message: "Location created successfully" }, { status: 201 })
  } catch (error: any) {
    console.error("[v0] Error creating location:", error)
    return NextResponse.json({ error: "Failed to create location", details: error.message }, { status: 500 })
  }
}
