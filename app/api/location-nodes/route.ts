import { type NextRequest, NextResponse } from "next/server"
import { getMockLocationNodes } from "@/lib/mock-data"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const level = searchParams.get("level")
    const contextId = searchParams.get("contextId")
    const parentId = searchParams.get("parentId")

    console.log("[v0] Location nodes API called with:", { level, contextId, parentId })

    let nodes = getMockLocationNodes().filter((n) => n.is_active)
    console.log("[v0] Total active nodes:", nodes.length)

    if (level) {
      if (level === "context") {
        nodes = nodes.filter((n) => n.node_type === "ADMIN_UNIT" && n.parent_id === null)
      } else if (level === "premises") {
        nodes = nodes.filter((n) => n.node_type === "PREMISES")
      } else if (level === "building") {
        nodes = nodes.filter((n) => n.node_type === "BUILDING")
      } else if (level === "floor") {
        nodes = nodes.filter((n) => n.node_type === "FLOOR")
      } else if (level === "room") {
        nodes = nodes.filter((n) => n.node_type === "ROOM")
      }
      console.log("[v0] After level filter:", nodes.length)
    }

    if (contextId) {
      const numericContextId = Number.parseInt(contextId)
      nodes = nodes.filter((n) => n.context_branch_id === numericContextId)
      console.log("[v0] After contextId filter:", nodes.length, "for context:", numericContextId)
    }

    if (parentId) {
      const numericParentId = Number.parseInt(parentId)
      nodes = nodes.filter((n) => n.parent_id === numericParentId)
      console.log("[v0] After parentId filter:", nodes.length)
    }

    nodes.sort((a, b) => a.full_path.localeCompare(b.full_path))

    console.log("[v0] Returning nodes:", nodes.length)
    return NextResponse.json(nodes)
  } catch (error: any) {
    console.error("[v0] Error fetching location nodes:", error)
    return NextResponse.json({ error: "Failed to fetch location nodes", details: error.message }, { status: 500 })
  }
}
