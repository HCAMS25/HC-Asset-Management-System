import { type NextRequest, NextResponse } from "next/server"
import { verifyAuthToken, generateToken } from "@/lib/auth-utils"

/**
 * POST /api/auth/refresh
 * Refresh authentication token
 */
export async function POST(request: NextRequest) {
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

    // Verify existing token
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

    // Generate new token
    const newToken = generateToken({
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
    })

    return NextResponse.json(
      {
        success: true,
        data: {
          sessionToken: newToken,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        },
      },
      { status: 200 },
    )
  } catch (error: any) {
    console.error("[v0] Token refresh error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Internal server error",
      },
      { status: 500 },
    )
  }
}
