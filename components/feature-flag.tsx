import type React from "react"
import type { ReactNode } from "react"
import { useFeatureFlag } from "@/hooks/use-feature-flags"
import type { FeatureFlagKey } from "@/config/feature-flags"

interface FeatureFlagProps {
  flag: FeatureFlagKey
  children: ReactNode
  fallback?: ReactNode
}

/**
 * Conditional rendering component based on feature flag
 *
 * Usage:
 * <FeatureFlag flag="enableWebSockets">
 *   <WebSocketComponent />
 * </FeatureFlag>
 */
export function FeatureFlag({ flag, children, fallback = null }: FeatureFlagProps) {
  const isEnabled = useFeatureFlag(flag)

  return <>{isEnabled ? children : fallback}</>
}

/**
 * HOC for feature flag protection
 */
export function withFeatureFlag<P extends object>(
  Component: React.ComponentType<P>,
  flag: FeatureFlagKey,
  Fallback?: React.ComponentType<P>,
) {
  return function FeatureFlagWrapper(props: P) {
    const isEnabled = useFeatureFlag(flag)

    if (!isEnabled) {
      return Fallback ? <Fallback {...props} /> : null
    }

    return <Component {...props} />
  }
}
