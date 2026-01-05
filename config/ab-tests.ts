/**
 * A/B Testing Configuration
 * Define experiments and their parameters
 */

export interface ABTest {
  name: string
  enabled: boolean
  percentage: number // 0-100, percentage of users in variant group
  description: string
  startDate: string
  endDate?: string
}

export const abTests = {
  newDashboard: {
    name: "New Dashboard Layout",
    enabled: process.env.AB_TEST_NEW_DASHBOARD_ENABLED === "true",
    percentage: Number.parseInt(process.env.AB_TEST_NEW_DASHBOARD_PERCENTAGE || "50"),
    description: "Test new dashboard layout with improved metrics visualization",
    startDate: "2025-01-01",
    endDate: "2025-03-01",
  },
  enhancedSearch: {
    name: "Enhanced Search Algorithm",
    enabled: false,
    percentage: 30,
    description: "Test new search algorithm with better relevance",
    startDate: "2025-02-01",
  },
  simplifiedAssetCreation: {
    name: "Simplified Asset Creation",
    enabled: false,
    percentage: 40,
    description: "Test streamlined asset creation flow",
    startDate: "2025-01-15",
  },
  advancedFilters: {
    name: "Advanced Filtering UI",
    enabled: false,
    percentage: 25,
    description: "Test new advanced filtering interface",
    startDate: "2025-02-15",
  },
} as const

export type ABTestKey = keyof typeof abTests

/**
 * Get user's assigned variant for a test
 * Uses consistent hashing based on user ID for stable assignment
 */
export function getUserVariant(testKey: ABTestKey, userId: string): "control" | "variant" {
  const test = abTests[testKey]

  if (!test.enabled) return "control"

  // Simple hash function for consistent assignment
  const hash = userId.split("").reduce((acc, char) => {
    return ((acc << 5) - acc + char.charCodeAt(0)) | 0
  }, 0)

  const percentage = Math.abs(hash) % 100

  return percentage < test.percentage ? "variant" : "control"
}

/**
 * Track A/B test event
 */
export function trackABTestEvent(testKey: ABTestKey, userId: string, event: string, metadata?: any) {
  const variant = getUserVariant(testKey, userId)

  // Send to analytics service
  console.log(`[A/B Test] ${testKey}:${variant} - ${event}`, metadata)

  // In production, this would send to analytics platform
  // analytics.track('ab_test_event', {
  //   test: testKey,
  //   variant,
  //   event,
  //   userId,
  //   ...metadata
  // })
}
