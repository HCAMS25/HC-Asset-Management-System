"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle } from "lucide-react"
import { CURRENCY } from "@/lib/constants"

interface ProspectiveDepreciationScheduleProps {
  assetName: string
  newFairValue: number
  remainingLife: number
  depreciationRate: number
}

export default function ProspectiveDepreciationSchedule({
  assetName,
  newFairValue,
  remainingLife,
  depreciationRate,
}: ProspectiveDepreciationScheduleProps) {
  // Calculate annual depreciation based on straight-line method
  const annualDepreciation = remainingLife > 0 ? newFairValue / remainingLife : 0

  // Generate schedule for next 5 years or remaining life, whichever is less
  const yearsToShow = Math.min(remainingLife, 5)
  const currentYear = new Date().getFullYear()

  const schedule = []
  for (let i = 0; i < yearsToShow; i++) {
    const year = currentYear + i
    const openingBalance = i === 0 ? newFairValue : newFairValue - annualDepreciation * i
    const depreciationExpense = annualDepreciation
    const closingBalance = openingBalance - depreciationExpense

    schedule.push({
      year,
      openingBalance,
      depreciationExpense,
      closingBalance,
    })
  }

  return (
    <Card className="border-2 border-blue-500 dark:border-blue-600">
      <CardHeader className="bg-blue-50 dark:bg-blue-900/20">
        <CardTitle className="flex items-center gap-2">Prospective Depreciation Schedule</CardTitle>
        <CardDescription>
          Updated depreciation charges based on new fair value - calculated prospectively
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6 space-y-4">
        {/* Information Banner */}
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 flex gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-800 dark:text-blue-200">
            <p className="font-semibold mb-1">IPSAS 17 Compliance Notice</p>
            <p>
              Depreciation charges have been recalculated prospectively based on the new Fair Value. The remaining
              useful life of {remainingLife} years has been maintained.
            </p>
          </div>
        </div>

        {/* Schedule Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-border rounded-lg">
            <thead>
              <tr className="bg-muted">
                <th className="text-left px-4 py-3 font-semibold text-foreground border-b border-border">
                  Period (Year)
                </th>
                <th className="text-right px-4 py-3 font-semibold text-foreground border-b border-border">
                  Opening Balance
                </th>
                <th className="text-right px-4 py-3 font-semibold text-foreground border-b border-border">
                  Depreciation Expense
                </th>
                <th className="text-right px-4 py-3 font-semibold text-foreground border-b border-border">
                  Closing Balance
                </th>
              </tr>
            </thead>
            <tbody>
              {schedule.map((row, index) => (
                <tr key={row.year} className={index % 2 === 0 ? "bg-background" : "bg-muted/30"}>
                  <td className="px-4 py-3 font-medium text-foreground border-b border-border">{row.year}</td>
                  <td className="px-4 py-3 text-right text-foreground border-b border-border">
                    {CURRENCY.SYMBOL}
                    {row.openingBalance.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </td>
                  <td className="px-4 py-3 text-right text-red-600 dark:text-red-400 border-b border-border">
                    ({CURRENCY.SYMBOL}
                    {row.depreciationExpense.toLocaleString(undefined, { maximumFractionDigits: 0 })})
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-foreground border-b border-border">
                    {CURRENCY.SYMBOL}
                    {row.closingBalance.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {remainingLife > 5 && (
          <p className="text-xs text-muted-foreground text-center">
            Showing first 5 years of {remainingLife}-year depreciation schedule
          </p>
        )}

        {/* Summary */}
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-1">New Annual Depreciation</p>
            <p className="text-lg font-bold text-foreground">
              {CURRENCY.SYMBOL}
              {annualDepreciation.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-1">Total Depreciation Period</p>
            <p className="text-lg font-bold text-foreground">{remainingLife} Years</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
