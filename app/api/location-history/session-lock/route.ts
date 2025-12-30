import { type NextRequest, NextResponse } from "next/server"

// In-memory session storage (in production, use Redis or session store)
const sessionLocks = new Map<string, { locationNodeId: number; fullPath: string; timestamp: number }>()

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get("x-user-id") || "demo-user"
    const context = request.nextUrl.searchParams.get("context") || "asset_create"
    const key = `${userId}:${context}`

    const lock = sessionLocks.get(key)

    if (!lock) {
      return NextResponse.json({ success: true, data: null })
    }

    // Check if lock is still valid (24 hours)
    const isExpired = Date.now() - lock.timestamp > 24 * 60 * 60 * 1000
    if (isExpired) {
      sessionLocks.delete(key)
      return NextResponse.json({ success: true, data: null })
    }

    return NextResponse.json({ success: true, data: lock })
  } catch (error) {
    console.error("[v0] Error fetching session lock:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch session lock" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get("x-user-id") || "demo-user"
    const body = await request.json()
    const { context = "asset_create", locationNodeId, fullPath } = body

    if (!locationNodeId || !fullPath) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 })
    }

    const key = `${userId}:${context}`

    sessionLocks.set(key, {
      locationNodeId,
      fullPath,
      timestamp: Date.now(),
    })

    return NextResponse.json({ success: true, message: "Session locked" })
  } catch (error) {
    console.error("[v0] Error setting session lock:", error)
    return NextResponse.json({ success: false, error: "Failed to set session lock" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const userId = request.headers.get("x-user-id") || "demo-user"
    const context = request.nextUrl.searchParams.get("context") || "asset_create"
    const key = `${userId}:${context}`

    sessionLocks.delete(key)

    return NextResponse.json({ success: true, message: "Session unlocked" })
  } catch (error) {
    console.error("[v0] Error deleting session lock:", error)
    return NextResponse.json({ success: false, error: "Failed to delete session lock" }, { status: 500 })
  }
}
