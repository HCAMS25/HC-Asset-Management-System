import "server-only"
import type { Server as HTTPServer } from "http"
import { Server as SocketIOServer, type Socket } from "socket.io"
import { verifyAuthToken } from "./auth-utils"
import { RealtimeEvent, RealtimeChannel } from "./realtime-types"

export { RealtimeEvent, RealtimeChannel }

interface AuthenticatedSocket extends Socket {
  userId?: string
  userRole?: string
}

export class RealtimeServer {
  private io: SocketIOServer
  private userConnections: Map<string, Set<string>> = new Map() // userId -> socketIds

  constructor(httpServer: HTTPServer) {
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
        credentials: true,
      },
      transports: ["websocket", "polling"],
    })

    this.setupMiddleware()
    this.setupConnectionHandlers()
  }

  private setupMiddleware() {
    this.io.use(async (socket: AuthenticatedSocket, next) => {
      try {
        const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(" ")[1]

        if (!token) {
          return next(new Error("Authentication required"))
        }

        const user = await verifyAuthToken(token)
        socket.userId = user.id
        socket.userRole = user.role

        next()
      } catch (error) {
        next(new Error("Invalid authentication token"))
      }
    })
  }

  private setupConnectionHandlers() {
    this.io.on("connection", (socket: AuthenticatedSocket) => {
      console.log(`[v0] Client connected: ${socket.id} (User: ${socket.userId})`)

      if (socket.userId) {
        if (!this.userConnections.has(socket.userId)) {
          this.userConnections.set(socket.userId, new Set())
        }
        this.userConnections.get(socket.userId)!.add(socket.id)

        this.broadcast(RealtimeChannel.GLOBAL, RealtimeEvent.USER_ONLINE, {
          userId: socket.userId,
          timestamp: new Date(),
        })
      }

      socket.on("subscribe", (channel: string) => {
        socket.join(channel)
        console.log(`[v0] User ${socket.userId} subscribed to ${channel}`)
      })

      socket.on("unsubscribe", (channel: string) => {
        socket.leave(channel)
        console.log(`[v0] User ${socket.userId} unsubscribed from ${channel}`)
      })

      socket.on("disconnect", () => {
        console.log(`[v0] Client disconnected: ${socket.id}`)

        if (socket.userId) {
          const userSockets = this.userConnections.get(socket.userId)
          userSockets?.delete(socket.id)

          if (userSockets?.size === 0) {
            this.userConnections.delete(socket.userId)
            this.broadcast(RealtimeChannel.GLOBAL, RealtimeEvent.USER_OFFLINE, {
              userId: socket.userId,
              timestamp: new Date(),
            })
          }
        }
      })
    })
  }

  broadcast(channel: string, event: RealtimeEvent, data: any) {
    this.io.to(channel).emit(event, {
      timestamp: new Date(),
      data,
    })
  }

  sendToUser(userId: string, event: RealtimeEvent, data: any) {
    const socketIds = this.userConnections.get(userId)
    if (socketIds) {
      socketIds.forEach((socketId) => {
        this.io.to(socketId).emit(event, {
          timestamp: new Date(),
          data,
        })
      })
    }
  }

  getOnlineUsersCount(): number {
    return this.userConnections.size
  }

  isUserOnline(userId: string): boolean {
    return this.userConnections.has(userId)
  }
}
