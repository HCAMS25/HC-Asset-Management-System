import { type NextRequest, NextResponse } from "next/server"
import { getMockLocationNodes } from "@/lib/mock-data"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const nodeId = Number.parseInt(params.id)
    const nodes = getMockLocationNodes()
    const node = nodes.find((n) => n.id === nodeId)

    if (!node) {
      return NextResponse.json({ error: "Location node not found" }, { status: 404 })
    }

    return NextResponse.json(node)
  } catch (error: any) {
    console.error("[v0] Error fetching location node:", error)
    return NextResponse.json({ error: "Failed to fetch location node", details: error.message }, { status: 500 })
  }
}
