"use client"

import { useEffect } from "react"

/**
 * WebSocket Manager for Real-Time Updates
 * Handles real-time subscriptions for frontend components
 */

type SubscriptionCallback = (data: any) => void

export class WebSocketManager {
  private static instance: WebSocketManager
  private ws: WebSocket | null = null
  private subscriptions: Map<string, Set<SubscriptionCallback>> = new Map()
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5

  private constructor() {}

  static getInstance(): WebSocketManager {
    if (!WebSocketManager.instance) {
      WebSocketManager.instance = new WebSocketManager()
    }
    return WebSocketManager.instance
  }

  /**
   * Connect to WebSocket server
   */
  connect(url: string): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      return
    }

    this.ws = new WebSocket(url)

    this.ws.onopen = () => {
      console.log("[v0] WebSocket connected")
      this.reconnectAttempts = 0
    }

    this.ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data)
        this.handleMessage(message)
      } catch (error) {
        console.error("[v0] Failed to parse WebSocket message:", error)
      }
    }

    this.ws.onerror = (error) => {
      console.error("[v0] WebSocket error:", error)
    }

    this.ws.onclose = () => {
      console.log("[v0] WebSocket disconnected")
      this.attemptReconnect(url)
    }
  }

  /**
   * Subscribe to real-time updates for a specific channel
   */
  subscribe(channel: string, callback: SubscriptionCallback): () => void {
    if (!this.subscriptions.has(channel)) {
      this.subscriptions.set(channel, new Set())
    }

    this.subscriptions.get(channel)!.add(callback)

    // Send subscription message to server
    this.send({
      type: "subscribe",
      channel,
    })

    // Return unsubscribe function
    return () => {
      this.subscriptions.get(channel)?.delete(callback)
      if (this.subscriptions.get(channel)?.size === 0) {
        this.send({
          type: "unsubscribe",
          channel,
        })
      }
    }
  }

  /**
   * Send message to server
   */
  private send(message: any): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message))
    }
  }

  /**
   * Handle incoming messages
   */
  private handleMessage(message: any): void {
    const { channel, data } = message

    if (this.subscriptions.has(channel)) {
      this.subscriptions.get(channel)!.forEach((callback) => {
        callback(data)
      })
    }
  }

  /**
   * Attempt to reconnect
   */
  private attemptReconnect(url: string): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++
      const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000)

      console.log(`[v0] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`)

      setTimeout(() => {
        this.connect(url)
      }, delay)
    }
  }

  /**
   * Disconnect
   */
  disconnect(): void {
    this.ws?.close()
    this.ws = null
    this.subscriptions.clear()
  }
}

/**
 * React hook for WebSocket subscriptions
 */
export function useRealtimeSubscription(channel: string, callback: SubscriptionCallback) {
  useEffect(() => {
    const ws = WebSocketManager.getInstance()
    ws.connect(process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:3001")

    const unsubscribe = ws.subscribe(channel, callback)

    return () => {
      unsubscribe()
    }
  }, [channel])
}
