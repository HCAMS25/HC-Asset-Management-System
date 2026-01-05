import { type NextRequest, NextResponse } from "next/server"
import { verifyAuthToken } from "@/lib/auth-utils"

/**
 * GET /api/settings
 * Get user settings
 */
export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ success: false, error: "No token provided" }, { status: 401 })
    }

    const decoded = verifyAuthToken(token)

    if (!decoded) {
      return NextResponse.json({ success: false, error: "Invalid or expired token" }, { status: 401 })
    }

    // Return user settings
    const settings = {
      notifications: {
        email: true,
        push: false,
        assetUpdates: true,
        approvalRequests: true,
        systemAlerts: false,
      },
      appearance: {
        theme: "light",
        sidebarCollapsed: false,
        density: "comfortable",
      },
      preferences: {
        language: "en",
        timezone: "UTC",
        dateFormat: "MM/DD/YYYY",
        currency: "USD",
      },
    }

    return NextResponse.json({ success: true, data: settings }, { status: 200 })
  } catch (error: any) {
    console.error("Get settings error:", error)
    return NextResponse.json({ success: false, error: error.message || "Internal server error" }, { status: 500 })
  }
}

/**
 * PATCH /api/settings
 * Update user settings
 */
export async function PATCH(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ success: false, error: "No token provided" }, { status: 401 })
    }

    const decoded = verifyAuthToken(token)

    if (!decoded) {
      return NextResponse.json({ success: false, error: "Invalid or expired token" }, { status: 401 })
    }

    const body = await request.json()

    // In a real app, update settings in database
    // For now, just return the updated settings
    return NextResponse.json({ success: true, data: body, message: "Settings updated successfully" }, { status: 200 })
  } catch (error: any) {
    console.error("Update settings error:", error)
    return NextResponse.json({ success: false, error: error.message || "Internal server error" }, { status: 500 })
  }
}
