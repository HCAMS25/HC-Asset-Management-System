"use client"

import { useState, useEffect } from "react"
import { featureFlags, type FeatureFlagKey } from "@/config/feature-flags"

/**
 * Hook to check if a feature flag is enabled
 * Supports real-time updates via localStorage or API polling
 */
export function useFeatureFlag(flagKey: FeatureFlagKey): boolean {
  const [isEnabled, setIsEnabled] = useState(() => {
    // Check localStorage first for dynamic overrides
    const override = localStorage.getItem(`ff_${flagKey}`)
    if (override !== null) {
      return override === "true"
    }
    return featureFlags[flagKey]
  })

  useEffect(() => {
    // Listen for storage changes (for cross-tab updates)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === `ff_${flagKey}` && e.newValue !== null) {
        setIsEnabled(e.newValue === "true")
      }
    }

    window.addEventListener("storage", handleStorageChange)
    return () => window.removeEventListener("storage", handleStorageChange)
  }, [flagKey])

  return isEnabled
}

/**
 * Hook to check multiple feature flags at once
 */
export function useFeatureFlags(flagKeys: FeatureFlagKey[]): Record<FeatureFlagKey, boolean> {
  const [flags, setFlags] = useState(() => {
    const result: Record<string, boolean> = {}
    flagKeys.forEach((key) => {
      const override = localStorage.getItem(`ff_${key}`)
      result[key] = override !== null ? override === "true" : featureFlags[key]
    })
    return result as Record<FeatureFlagKey, boolean>
  })

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key && e.key.startsWith("ff_") && e.newValue !== null) {
        const flagKey = e.key.replace("ff_", "") as FeatureFlagKey
        if (flagKeys.includes(flagKey)) {
          setFlags((prev) => ({
            ...prev,
            [flagKey]: e.newValue === "true",
          }))
        }
      }
    }

    window.addEventListener("storage", handleStorageChange)
    return () => window.removeEventListener("storage", handleStorageChange)
  }, [flagKeys])

  return flags
}

/**
 * Admin hook to update feature flags
 * Only works for authenticated admin users
 */
export function useFeatureFlagAdmin() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const updateFlag = async (flagKey: FeatureFlagKey, enabled: boolean) => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/admin/feature-flags", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("fams_token")}`,
        },
        body: JSON.stringify({ flagKey, enabled }),
      })

      if (!response.ok) {
        throw new Error("Failed to update feature flag")
      }

      // Update localStorage for immediate UI update
      localStorage.setItem(`ff_${flagKey}`, enabled.toString())

      // Trigger storage event for cross-component updates
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: `ff_${flagKey}`,
          newValue: enabled.toString(),
        }),
      )

      return await response.json()
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error"
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { updateFlag, loading, error }
}
