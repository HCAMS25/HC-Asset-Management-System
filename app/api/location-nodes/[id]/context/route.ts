import { type NextRequest, NextResponse } from "next/server"
import { resolveLocationContext } from "@/lib/services/location-context-service"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const nodeId = Number.parseInt(params.id)

    if (isNaN(nodeId)) {
      return NextResponse.json({ error: "Invalid location node ID" }, { status: 400 })
    }

    // Get tenant ID from session/auth (simplified here)
    // In production, extract from authenticated session
    const tenantId = 1 // TODO: Get from auth context

    const context = await resolveLocationContext(tenantId, nodeId)

    return NextResponse.json({
      success: true,
      data: context,
    })
  } catch (error) {
    console.error("[v0] Error resolving location context:", error)
    return NextResponse.json({ error: "Failed to resolve location context", details: error.message }, { status: 500 })
  }
}
