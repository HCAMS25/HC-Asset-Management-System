"use client"

import { useState, useEffect } from "react"
import { getUserVariant, trackABTestEvent, type ABTestKey } from "@/config/ab-tests"
import { useAuth } from "@/lib/auth-context"

/**
 * Hook to get user's A/B test variant
 */
export function useABTest(testKey: ABTestKey): "control" | "variant" {
  const { user } = useAuth()
  const [variant, setVariant] = useState<"control" | "variant">("control")

  useEffect(() => {
    if (user?.id) {
      const assignedVariant = getUserVariant(testKey, user.id)
      setVariant(assignedVariant)

      // Track assignment
      trackABTestEvent(testKey, user.id, "assigned", { variant: assignedVariant })
    }
  }, [testKey, user?.id])

  return variant
}

/**
 * Hook to track A/B test events
 */
export function useABTestTracking(testKey: ABTestKey) {
  const { user } = useAuth()

  const track = (event: string, metadata?: any) => {
    if (user?.id) {
      trackABTestEvent(testKey, user.id, event, metadata)
    }
  }

  return { track }
}

/**
 * Admin hook to manage A/B tests
 */
export function useABTestAdmin() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const updateTest = async (testKey: ABTestKey, config: { enabled?: boolean; percentage?: number }) => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/admin/ab-tests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("fams_token")}`,
        },
        body: JSON.stringify({ testKey, ...config }),
      })

      if (!response.ok) {
        throw new Error("Failed to update A/B test")
      }

      return await response.json()
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error"
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { updateTest, loading, error }
}
