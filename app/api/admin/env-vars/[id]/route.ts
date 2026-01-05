import { type NextRequest, NextResponse } from "next/server"

// Mock storage for environment variables (in production, use database)
const envVarsStore = new Map<string, any>()

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    const body = await request.json()

    const existingVar = envVarsStore.get(id)
    if (!existingVar) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "NOT_FOUND",
            message: "Environment variable not found",
          },
        },
        { status: 404 },
      )
    }

    // Update environment variable
    const updatedVar = {
      ...existingVar,
      ...body,
      updatedAt: new Date().toISOString(),
    }

    envVarsStore.set(id, updatedVar)

    return NextResponse.json({
      success: true,
      data: updatedVar,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "UPDATE_ERROR",
          message: "Failed to update environment variable",
        },
      },
      { status: 500 },
    )
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    const existingVar = envVarsStore.get(id)
    if (!existingVar) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "NOT_FOUND",
            message: "Environment variable not found",
          },
        },
        { status: 404 },
      )
    }

    envVarsStore.delete(id)

    return NextResponse.json({
      success: true,
      data: { id },
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "DELETE_ERROR",
          message: "Failed to delete environment variable",
        },
      },
      { status: 500 },
    )
  }
}
