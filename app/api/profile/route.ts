import { type NextRequest, NextResponse } from "next/server"
import { verifyAuthToken } from "@/lib/auth-utils"

/**
 * GET /api/profile
 * Get current user's full profile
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

    // Return full profile with additional fields
    const profile = {
      id: decoded.userId,
      name: decoded.name,
      email: decoded.email,
      role: decoded.role,
      department: decoded.department || "Not assigned",
      location: decoded.location || "Not assigned",
      phone: decoded.phone || "",
      bio: decoded.bio || "",
      avatar: decoded.avatar || null,
      createdAt: decoded.createdAt || new Date().toISOString(),
    }

    return NextResponse.json({ success: true, data: profile }, { status: 200 })
  } catch (error: any) {
    console.error("Get profile error:", error)
    return NextResponse.json({ success: false, error: error.message || "Internal server error" }, { status: 500 })
  }
}

/**
 * PATCH /api/profile
 * Update current user's profile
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
    const { name, email, phone, bio, department, location } = body

    // Validate required fields
    if (!name || !email) {
      return NextResponse.json({ success: false, error: "Name and email are required" }, { status: 400 })
    }

    // In a real app, update the database
    // For now, return updated profile
    const updatedProfile = {
      id: decoded.userId,
      name,
      email,
      role: decoded.role,
      department: department || decoded.department,
      location: location || decoded.location,
      phone: phone || "",
      bio: bio || "",
      avatar: decoded.avatar || null,
      updatedAt: new Date().toISOString(),
    }

    return NextResponse.json({ success: true, data: updatedProfile }, { status: 200 })
  } catch (error: any) {
    console.error("Update profile error:", error)
    return NextResponse.json({ success: false, error: error.message || "Internal server error" }, { status: 500 })
  }
}
