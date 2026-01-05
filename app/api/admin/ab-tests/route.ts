import { type NextRequest, NextResponse } from "next/server"
import { abTests } from "@/config/ab-tests"
import { verifyAuthToken } from "@/lib/auth-utils"

/**
 * GET /api/admin/ab-tests
 * Get all A/B tests and their configuration
 */
export async function GET(request: NextRequest) {
  try {
    // Verify admin authorization
    const authResult = await verifyAuthToken(request)
    if (!authResult.valid || authResult.user?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    // Return all A/B tests
    return NextResponse.json({
      success: true,
      data: abTests,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("[A/B Tests API] Error:", error)
    return NextResponse.json({ error: "Failed to fetch A/B tests" }, { status: 500 })
  }
}

/**
 * POST /api/admin/ab-tests
 * Update A/B test configuration
 */
export async function POST(request: NextRequest) {
  try {
    // Verify admin authorization
    const authResult = await verifyAuthToken(request)
    if (!authResult.valid || authResult.user?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const body = await request.json()
    const { testKey, enabled, percentage } = body

    if (!testKey) {
      return NextResponse.json({ error: "Invalid request. testKey is required" }, { status: 400 })
    }

    // Update A/B test in database
    // In production, this would update the database
    console.log(`[A/B Test] ${testKey} updated by ${authResult.user?.email}`, {
      enabled,
      percentage,
    })

    return NextResponse.json({
      success: true,
      message: `A/B test ${testKey} updated successfully`,
      data: { testKey, enabled, percentage },
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("[A/B Tests API] Error:", error)
    return NextResponse.json({ error: "Failed to update A/B test" }, { status: 500 })
  }
}
