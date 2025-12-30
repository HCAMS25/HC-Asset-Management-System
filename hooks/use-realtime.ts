"use client"

import { useEffect, useCallback, useRef, useState } from "react"
import { io, type Socket } from "socket.io-client"
import { RealtimeEvent, RealtimeChannel } from "@/lib/realtime-types"

interface RealtimeOptions {
  autoConnect?: boolean
  reconnection?: boolean
  reconnectionAttempts?: number
}

/**
 * Hook for managing WebSocket connection
 */
export function useRealtimeConnection(options: RealtimeOptions = {}) {
  const { autoConnect = true, reconnection = true, reconnectionAttempts = 5 } = options

  const socketRef = useRef<Socket | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [connectionError, setConnectionError] = useState<string | null>(null)

  useEffect(() => {
    if (!autoConnect) return

    // Get auth token from localStorage
    const token = localStorage.getItem("fams_token")

    if (!token) {
      setConnectionError("Authentication required")
      return
    }

    // Initialize socket connection
    const socket = io(process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:3001", {
      auth: { token },
      reconnection,
      reconnectionAttempts,
      transports: ["websocket", "polling"],
    })

    socketRef.current = socket

    // Connection event handlers
    socket.on("connect", () => {
      console.log("[v0] WebSocket connected")
      setIsConnected(true)
      setConnectionError(null)
    })

    socket.on("disconnect", () => {
      console.log("[v0] WebSocket disconnected")
      setIsConnected(false)
    })

    socket.on("connect_error", (error) => {
      console.error("[v0] WebSocket connection error:", error.message)
      setConnectionError(error.message)
      setIsConnected(false)
    })

    return () => {
      socket.disconnect()
    }
  }, [autoConnect, reconnection, reconnectionAttempts])

  return { socket: socketRef.current, isConnected, connectionError }
}

/**
 * Hook for subscribing to real-time events
 */
export function useRealtimeEvent<T = any>(event: RealtimeEvent, callback: (data: T) => void, dependencies: any[] = []) {
  const { socket, isConnected } = useRealtimeConnection()

  useEffect(() => {
    if (!socket || !isConnected) return

    const handler = (payload: { timestamp: Date; data: T }) => {
      callback(payload.data)
    }

    socket.on(event, handler)

    return () => {
      socket.off(event, handler)
    }
  }, [socket, isConnected, event, ...dependencies])
}

/**
 * Hook for subscribing to a channel
 */
export function useRealtimeChannel(channel: RealtimeChannel) {
  const { socket, isConnected } = useRealtimeConnection()

  useEffect(() => {
    if (!socket || !isConnected) return

    socket.emit("subscribe", channel)
    console.log(`[v0] Subscribed to channel: ${channel}`)

    return () => {
      socket.emit("unsubscribe", channel)
      console.log(`[v0] Unsubscribed from channel: ${channel}`)
    }
  }, [socket, isConnected, channel])
}

/**
 * Hook for real-time dashboard metrics
 */
export function useRealtimeDashboard() {
  const [metrics, setMetrics] = useState<any>(null)

  useRealtimeChannel(RealtimeChannel.DASHBOARD)

  useRealtimeEvent(RealtimeEvent.DASHBOARD_METRICS_UPDATE, (data) => {
    setMetrics(data)
  })

  return metrics
}

/**
 * Hook for real-time notifications
 */
export function useRealtimeNotifications() {
  const [notifications, setNotifications] = useState<any[]>([])

  useRealtimeChannel(RealtimeChannel.NOTIFICATIONS)

  useRealtimeEvent(RealtimeEvent.NOTIFICATION_NEW, (data) => {
    setNotifications((prev) => [data, ...prev])
  })

  const markAsRead = useCallback((notificationId: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n)))
  }, [])

  return { notifications, markAsRead }
}

/**
 * Hook for real-time verification progress
 */
export function useRealtimeVerification(exerciseId: string) {
  const [progress, setProgress] = useState({
    verified: 0,
    pending: 0,
    exceptions: 0,
    total: 0,
  })
  const [recentScans, setRecentScans] = useState<any[]>([])

  useRealtimeChannel(RealtimeChannel.VERIFICATIONS)

  useRealtimeEvent(RealtimeEvent.VERIFICATION_PROGRESS, (data) => {
    if (data.exerciseId === exerciseId) {
      setProgress(data.progress)
    }
  })

  useRealtimeEvent(RealtimeEvent.VERIFICATION_ASSET_SCANNED, (data) => {
    if (data.exerciseId === exerciseId) {
      setRecentScans((prev) => [data, ...prev.slice(0, 9)])
    }
  })

  return { progress, recentScans }
}

/**
 * Hook for real-time approval queue updates
 */
export function useRealtimeApprovals(type: "disposal" | "transfer" | "revaluation") {
  const [newApprovals, setNewApprovals] = useState<any[]>([])

  const channelMap = {
    disposal: RealtimeChannel.DISPOSALS,
    transfer: RealtimeChannel.TRANSFERS,
    revaluation: RealtimeChannel.REVALUATIONS,
  }

  const eventMap = {
    disposal: RealtimeEvent.DISPOSAL_SUBMITTED,
    transfer: RealtimeEvent.TRANSFER_SUBMITTED,
    revaluation: RealtimeEvent.REVALUATION_SUBMITTED,
  }

  useRealtimeChannel(channelMap[type])

  useRealtimeEvent(eventMap[type], (data) => {
    setNewApprovals((prev) => [data, ...prev])
  })

  return newApprovals
}
