"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import MobileScanInterface from "@/components/verification/mobile-scan-interface"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default function MobileScanPage() {
  const searchParams = useSearchParams()
  const exerciseId = searchParams.get("exercise") || "VE-001"
  const [scansCompleted, setScansCompleted] = useState(0)

  const handleScanComplete = (result: any) => {
    setScansCompleted((prev) => prev + 1)
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-md mx-auto space-y-4">
        {/* Header */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Verification Exercise</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Exercise ID:</span>
              <Badge variant="outline">{exerciseId}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Scans Completed:</span>
              <Badge>{scansCompleted}</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Scan Interface */}
        <MobileScanInterface exerciseId={exerciseId} onScanComplete={handleScanComplete} />
      </div>
    </div>
  )
}
