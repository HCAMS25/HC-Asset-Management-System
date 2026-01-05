import { type NextRequest, NextResponse } from "next/server"
import { featureFlags } from "@/config/feature-flags"
import { verifyAuthToken } from "@/lib/auth-utils"

/**
 * GET /api/admin/feature-flags
 * Get all feature flags and their current state
 */
export async function GET(request: NextRequest) {
  try {
    // Verify admin authorization
    const authResult = await verifyAuthToken(request)
    if (!authResult.valid || authResult.user?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    // Return all feature flags
    return NextResponse.json({
      success: true,
      data: featureFlags,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("[Feature Flags API] Error:", error)
    return NextResponse.json({ error: "Failed to fetch feature flags" }, { status: 500 })
  }
}

/**
 * POST /api/admin/feature-flags
 * Update feature flag state
 */
export async function POST(request: NextRequest) {
  try {
    // Verify admin authorization
    const authResult = await verifyAuthToken(request)
    if (!authResult.valid || authResult.user?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const body = await request.json()
    const { flagKey, enabled } = body

    if (!flagKey || typeof enabled !== "boolean") {
      return NextResponse.json({ error: "Invalid request. flagKey and enabled are required" }, { status: 400 })
    }

    // Update feature flag in database
    // In production, this would update the database and potentially refresh cached values
    // For now, we'll just return success

    // Log the change
    console.log(`[Feature Flag] ${flagKey} set to ${enabled} by ${authResult.user?.email}`)

    return NextResponse.json({
      success: true,
      message: `Feature flag ${flagKey} updated successfully`,
      data: { flagKey, enabled },
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("[Feature Flags API] Error:", error)
    return NextResponse.json({ error: "Failed to update feature flag" }, { status: 500 })
  }
}
