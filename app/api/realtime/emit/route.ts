import { type NextRequest, NextResponse } from "next/server"

/**
 * API endpoint for emitting real-time events from server-side code
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { channel, event, data, userId } = body

    // Get realtime server instance (you'll need to export this from your server setup)
    const realtimeServer = (global as any).realtimeServer

    if (!realtimeServer) {
      return NextResponse.json({ error: "Real-time server not initialized" }, { status: 500 })
    }

    // Emit event
    if (userId) {
      realtimeServer.sendToUser(userId, event, data)
    } else if (channel) {
      realtimeServer.broadcast(channel, event, data)
    } else {
      return NextResponse.json({ error: "Either channel or userId must be provided" }, { status: 400 })
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("[v0] Real-time emit error:", error)
    return NextResponse.json({ error: error.message || "Failed to emit event" }, { status: 500 })
  }
}
