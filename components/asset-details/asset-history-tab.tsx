"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, TrendingUp, ArrowRightLeft, Trash2 } from "lucide-react"

interface AssetHistoryTabProps {
  asset: any
}

interface HistoryEvent {
  id: string
  type: string
  icon: any
  color: string
  title: string
  description: string
  date: string
  user: string
  approver?: string
}

export default function AssetHistoryTab({ asset }: AssetHistoryTabProps) {
  const [auditTrail, setAuditTrail] = useState<HistoryEvent[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchHistory = async () => {
      if (!asset) return

      try {
        // Fetch all related data in parallel
        const [revaluationsRes, transfersRes, disposalsRes] = await Promise.all([
          fetch(`/api/revaluations?assetId=${asset.assetId}`),
          fetch(`/api/transfers?assetId=${asset.assetId}`),
          fetch(`/api/disposals?assetId=${asset.assetId}`),
        ])

        const [revaluationsData, transfersData, disposalsData] = await Promise.all([
          revaluationsRes.json(),
          transfersRes.json(),
          disposalsRes.json(),
        ])

        const events: HistoryEvent[] = []

        // Add revaluations
        if (revaluationsData.success) {
          revaluationsData.data.forEach((rev: any) => {
            events.push({
              id: `rev-${rev.id}`,
              type: "Revaluation",
              icon: TrendingUp,
              color: "bg-purple-100 text-purple-800 dark:bg-purple-900",
              title: "Asset revalued",
              description: `Fair value revaluation: ₦${rev.currentNBV.toLocaleString()} → ₦${rev.proposedValue.toLocaleString()} by ${rev.valuerName}`,
              date: rev.revaluationDate || rev.dateSubmitted,
              user: "Finance Team",
              approver: rev.status === "Completed" ? "Finance Director" : undefined,
            })
          })
        }

        // Add transfers
        if (transfersData.success) {
          transfersData.data.forEach((transfer: any) => {
            events.push({
              id: `transfer-${transfer.id}`,
              type: "Asset Transfer",
              icon: ArrowRightLeft,
              color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900",
              title: "Asset transferred",
              description: `${transfer.transferType} transfer from ${transfer.fromLocation} to ${transfer.toLocation}`,
              date: transfer.completionDate || transfer.requestDate,
              user: transfer.initiator,
              approver: transfer.approver,
            })
          })
        }

        // Add disposals
        if (disposalsData.success) {
          disposalsData.data.forEach((disposal: any) => {
            events.push({
              id: `disposal-${disposal.id}`,
              type: "Disposal",
              icon: Trash2,
              color: "bg-red-100 text-red-800 dark:bg-red-900",
              title: `${disposal.disposalType} disposal`,
              description: disposal.reason || `Asset disposed via ${disposal.disposalType}`,
              date: disposal.disposalDate || disposal.requestDate,
              user: disposal.initiator,
              approver: disposal.approver,
            })
          })
        }

        // Sort by date (newest first)
        events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

        // Add initial creation event
        events.push({
          id: "creation",
          type: "Asset Creation",
          icon: MapPin,
          color: "bg-blue-100 text-blue-800 dark:bg-blue-900",
          title: "Asset registered",
          description: `Initial asset registration at ${asset.location}`,
          date: asset.acquisitionDate || asset.createdAt,
          user: "Asset Manager",
        })

        setAuditTrail(events)
      } catch (error) {
        console.error("[v0] Failed to fetch asset history:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchHistory()
  }, [asset])

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Audit Trail & Movement History</CardTitle>
          <CardDescription>Loading history...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Audit Trail & Movement History</CardTitle>
          <CardDescription>Complete history of asset changes, movements, and transfers</CardDescription>
        </CardHeader>
        <CardContent>
          {auditTrail.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No history events found for this asset.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {auditTrail.map((entry, index) => {
                const Icon = entry.icon
                return (
                  <div key={entry.id} className="flex gap-4">
                    {/* Timeline line and icon */}
                    <div className="flex flex-col items-center">
                      <div className={`${entry.color} p-3 rounded-full mb-3`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      {index !== auditTrail.length - 1 && <div className="w-0.5 h-12 bg-border" />}
                    </div>

                    {/* Entry content */}
                    <div className="flex-1 pb-6">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div>
                          <Badge variant="outline" className={entry.color}>
                            {entry.type}
                          </Badge>
                          <h3 className="text-lg font-semibold text-foreground mt-2">{entry.title}</h3>
                        </div>
                        <p className="text-sm text-muted-foreground whitespace-nowrap">
                          {new Date(entry.date).toLocaleDateString()}
                        </p>
                      </div>
                      <p className="text-muted-foreground mt-2">{entry.description}</p>
                      <div className="flex gap-4 text-xs text-muted-foreground mt-2 flex-wrap">
                        <p>Initiated by: {entry.user}</p>
                        {entry.approver && <p>Approved by: {entry.approver}</p>}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
