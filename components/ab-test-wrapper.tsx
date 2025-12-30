import type { ReactNode } from "react"
import { useABTest } from "@/hooks/use-ab-test"
import type { ABTestKey } from "@/config/ab-tests"

interface ABTestWrapperProps {
  testKey: ABTestKey
  control: ReactNode
  variant: ReactNode
}

/**
 * A/B test wrapper for rendering different variants
 *
 * Usage:
 * <ABTestWrapper
 *   testKey="newDashboard"
 *   control={<OldDashboard />}
 *   variant={<NewDashboard />}
 * />
 */
export function ABTestWrapper({ testKey, control, variant }: ABTestWrapperProps) {
  const assignedVariant = useABTest(testKey)

  return <>{assignedVariant === "variant" ? variant : control}</>
}
