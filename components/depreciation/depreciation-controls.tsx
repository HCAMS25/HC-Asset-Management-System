"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Play, AlertCircle } from "lucide-react"

interface DepreciationControlsProps {
  period: string
  setPeriod: (period: string) => void
  onRun: () => void
  isRunning: boolean
}

export default function DepreciationControls({ period, setPeriod, onRun, isRunning }: DepreciationControlsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Depreciation Configuration</CardTitle>
        <CardDescription>Configure and execute depreciation calculation</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Period Selection */}
          <div>
            <label className="text-sm font-medium text-foreground block mb-3">Period</label>
            <div className="flex gap-3 flex-wrap">
              {[
                { value: "monthly", label: "Monthly" },
                { value: "quarterly", label: "Quarterly" },
                { value: "yearly", label: "Yearly" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setPeriod(opt.value)}
                  className={`px-4 py-2 rounded-md border transition-colors ${
                    period === opt.value
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-border bg-background text-foreground hover:bg-muted"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Information Box */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 flex gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-blue-900 dark:text-blue-200">
                {period === "monthly"
                  ? "Monthly depreciation will be calculated based on 1/12 of the annual depreciation rate."
                  : period === "quarterly"
                    ? "Quarterly depreciation will be calculated based on 1/4 of the annual depreciation rate."
                    : "Yearly depreciation will be calculated and applied to all eligible assets."}
              </p>
            </div>
          </div>

          {/* Run Button */}
          <div className="flex items-end gap-3">
            <Button onClick={onRun} disabled={isRunning} size="lg" className="gap-2">
              <Play className="w-4 h-4" />
              {isRunning ? "Running Depreciation..." : "Run Depreciation"}
            </Button>

            {isRunning && (
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
                <span className="text-sm text-muted-foreground">Processing...</span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
