import { type NextRequest, NextResponse } from "next/server"
import { generateToken } from "@/lib/auth-utils"

/**
 * POST /api/auth/login
 * Authenticate user and return session token
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    console.log("[v0] Login attempt for:", email)

    if (!email || !password) {
      return NextResponse.json(
        {
          success: false,
          error: "Email and password are required",
        },
        { status: 400 },
      )
    }

    const demoUsers = [
      {
        id: "user-001",
        email: "admin@fams.gov",
        password: "Admin@123",
        firstName: "System",
        lastName: "Administrator",
        role: "Super Admin",
        mda: "ICT Department",
        permissions: ["all"],
      },
      {
        id: "user-002",
        email: "officer@fams.gov",
        password: "Officer@123",
        firstName: "John",
        lastName: "Doe",
        role: "Asset Officer",
        mda: "Finance Ministry",
        permissions: ["assets.create", "assets.update", "assets.view"],
      },
      {
        id: "user-003",
        email: "finance@fams.gov",
        password: "Finance@123",
        firstName: "Jane",
        lastName: "Smith",
        role: "Finance Officer",
        mda: "Finance Ministry",
        permissions: ["depreciation.run", "reports.view", "disposals.approve"],
      },
      {
        id: "user-004",
        email: "depthead@fams.gov",
        password: "DeptHead@123",
        firstName: "Michael",
        lastName: "Johnson",
        role: "Department Head",
        mda: "Works Ministry",
        permissions: ["transfers.approve", "assets.view"],
      },
      {
        id: "user-005",
        email: "verification@fams.gov",
        password: "Verify@123",
        firstName: "Sarah",
        lastName: "Williams",
        role: "Verification Officer",
        mda: "Audit Department",
        permissions: ["verification.create", "verification.execute", "assets.view"],
      },
    ]

    const user = demoUsers.find((u) => u.email === email && u.password === password)

    if (!user) {
      console.log("[v0] Login failed - invalid credentials")
      return NextResponse.json(
        {
          success: false,
          error: "Invalid email or password",
        },
        { status: 401 },
      )
    }

    console.log("[v0] Login successful for:", user.email)

    // Generate session token
    const sessionToken = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    })

    const sessionData = {
      userId: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      mda: user.mda,
      permissions: user.permissions,
      sessionToken,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
    }

    return NextResponse.json(
      {
        success: true,
        data: sessionData,
        message: "Login successful",
      },
      { status: 200 },
    )
  } catch (error: any) {
    console.error("[v0] Login error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Internal server error",
      },
      { status: 500 },
    )
  }
}
