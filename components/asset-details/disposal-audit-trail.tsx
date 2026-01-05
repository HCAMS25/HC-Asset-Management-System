"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, Clock } from "lucide-react"

interface AuditEntry {
  id: string
  timestamp: string
  approverName: string
  decision: "approved" | "rejected"
  remarks: string
}

interface DisposalAuditTrailProps {
  entries: AuditEntry[]
  disposalId: string
}

export function DisposalAuditTrail({ entries, disposalId }: DisposalAuditTrailProps) {
  const getDecisionIcon = (decision: string) => {
    switch (decision) {
      case "approved":
        return <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
      case "rejected":
        return <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
      default:
        return <Clock className="w-5 h-5 text-muted-foreground" />
    }
  }

  const getDecisionColor = (decision: string) => {
    switch (decision) {
      case "approved":
        return "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900"
      case "rejected":
        return "bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900"
      default:
        return "bg-muted/50"
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-NG", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (entries.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Disposal Audit Trail</CardTitle>
          <CardDescription>No approval history for this disposal request</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Clock className="w-12 h-12 text-muted-foreground/50 mx-auto mb-2" />
            <p className="text-muted-foreground">Awaiting approver action</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Disposal Audit Trail</CardTitle>
        <CardDescription>Complete history of approvals and decisions</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {entries.map((entry, index) => (
            <div key={entry.id} className={`border rounded-lg p-4 ${getDecisionColor(entry.decision)}`}>
              <div className="flex items-start gap-4">
                {/* Timeline icon */}
                <div className="flex flex-col items-center">
                  <div className="mt-1">{getDecisionIcon(entry.decision)}</div>
                  {index < entries.length - 1 && <div className="w-0.5 h-12 bg-border mt-2" />}
                </div>

                {/* Entry details */}
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-semibold text-foreground">{entry.approverName}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(entry.timestamp)}</p>
                    </div>
                    <Badge
                      className={
                        entry.decision === "approved"
                          ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                          : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                      }
                    >
                      {entry.decision === "approved" ? "Approved" : "Rejected"}
                    </Badge>
                  </div>

                  {entry.remarks && (
                    <div className="mt-3 pt-3 border-t border-border/50">
                      <p className="text-xs font-medium text-muted-foreground mb-1">
                        {entry.decision === "approved" ? "Approval Notes:" : "Rejection Remarks:"}
                      </p>
                      <p className="text-sm text-foreground leading-relaxed">{entry.remarks}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
