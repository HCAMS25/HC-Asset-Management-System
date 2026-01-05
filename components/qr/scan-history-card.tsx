"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Smartphone, MapPin, Clock, User, Eye } from "lucide-react"
import { format } from "date-fns"

interface ScanRecord {
  id: string
  scannedAt: string
  scannedBy: string
  deviceType?: string
  location?: string
  actionContext: string
  scanResult: string
}

interface ScanHistoryCardProps {
  assetId: string
}

export default function ScanHistoryCard({ assetId }: ScanHistoryCardProps) {
  const [scans, setScans] = useState<ScanRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showAll, setShowAll] = useState(false)

  useEffect(() => {
    fetchScanHistory()
  }, [assetId])

  const fetchScanHistory = async () => {
    try {
      const response = await fetch(`/api/assets/${assetId}/scan-history`)
      if (response.ok) {
        const data = await response.json()
        setScans(data.scans || [])
      }
    } catch (error) {
      console.error("[v0] Error fetching scan history:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const displayedScans = showAll ? scans : scans.slice(0, 5)

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Scan History</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Loading scan history...</p>
        </CardContent>
      </Card>
    )
  }

  if (scans.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Scan History</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No scan records found for this asset.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Scan History</span>
          <Badge variant="secondary">{scans.length} total scans</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {displayedScans.map((scan) => (
          <div key={scan.id} className="flex gap-3 pb-3 border-b border-border last:border-0 last:pb-0">
            <div className="mt-1">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <Smartphone className="w-4 h-4 text-primary" />
              </div>
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-foreground">{scan.actionContext}</p>
                <Badge variant={scan.scanResult === "success" ? "default" : "destructive"} className="text-xs">
                  {scan.scanResult}
                </Badge>
              </div>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <User className="w-3 h-3" />
                  {scan.scannedBy}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {format(new Date(scan.scannedAt), "PPp")}
                </span>
              </div>
              {scan.deviceType && <p className="text-xs text-muted-foreground">Device: {scan.deviceType}</p>}
              {scan.location && (
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {scan.location}
                </p>
              )}
            </div>
          </div>
        ))}

        {scans.length > 5 && (
          <Button variant="ghost" size="sm" onClick={() => setShowAll(!showAll)} className="w-full gap-2">
            <Eye className="w-4 h-4" />
            {showAll ? "Show Less" : `Show All ${scans.length} Scans`}
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
