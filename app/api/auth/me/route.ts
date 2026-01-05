import { type NextRequest, NextResponse } from "next/server"
import { verifyAuthToken } from "@/lib/auth-utils"

/**
 * GET /api/auth/me
 * Get current user information from session token
 */
export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          error: "No token provided",
        },
        { status: 401 },
      )
    }

    // Verify token
    const decoded = verifyAuthToken(token)

    if (!decoded) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid or expired token",
        },
        { status: 401 },
      )
    }

    // For now, return user data from token
    return NextResponse.json(
      {
        success: true,
        data: decoded,
      },
      { status: 200 },
    )
  } catch (error: any) {
    console.error("[v0] Get current user error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Internal server error",
      },
      { status: 500 },
    )
  }
}
