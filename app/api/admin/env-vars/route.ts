import { type NextRequest, NextResponse } from "next/server"

// Mock storage for environment variables (in production, use database)
const envVarsStore = new Map<string, any>()

export async function GET(request: NextRequest) {
  try {
    // Get all environment variables
    const envVars = Array.from(envVarsStore.values())

    return NextResponse.json({
      success: true,
      data: envVars,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "FETCH_ERROR",
          message: "Failed to fetch environment variables",
        },
      },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { key, value, type, category, description, required } = body

    // Validate required fields
    if (!key || !value || !type || !category) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Missing required fields: key, value, type, category",
          },
        },
        { status: 400 },
      )
    }

    // Create new environment variable
    const newEnvVar = {
      id: Date.now().toString(),
      key,
      value,
      type, // 'public' | 'server' | 'secret'
      category, // 'api' | 'database' | 'auth' | 'integrations' | 'features'
      description: description || "",
      required: required || false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    envVarsStore.set(newEnvVar.id, newEnvVar)

    return NextResponse.json({
      success: true,
      data: newEnvVar,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "CREATE_ERROR",
          message: "Failed to create environment variable",
        },
      },
      { status: 500 },
    )
  }
}
