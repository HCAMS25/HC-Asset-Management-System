"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, FileText, Calendar, User, DollarSign } from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import { useEffect, useState } from "react"

interface AssetRevaluationTabProps {
  asset: any
}

interface Revaluation {
  id: string
  assetId: string
  assetName: string
  currentNBV: number
  proposedValue: number
  revaluationDate?: string
  valuerName: string
  valuerLicense?: string
  dateSubmitted: string
  approvalDate?: string
  status: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export default function AssetRevaluationTab({ asset }: AssetRevaluationTabProps) {
  const [revaluations, setRevaluations] = useState<Revaluation[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchRevaluations = async () => {
      if (!asset) return

      try {
        // Try fetching with both asset.id and asset.assetId
        const response = await fetch(`/api/revaluations?assetId=${asset.assetId}`)
        const data = await response.json()

        if (data.success) {
          setRevaluations(data.data)
        }
      } catch (error) {
        console.error("[v0] Failed to fetch revaluations:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchRevaluations()
  }, [asset])

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Asset Revaluations</CardTitle>
          <CardDescription>Loading revaluation history...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (revaluations.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Asset Revaluations</CardTitle>
          <CardDescription>Professional revaluation history and records</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <TrendingUp className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Revaluations Found</h3>
            <p className="text-muted-foreground mb-4">This asset has not been revalued yet.</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
        return "bg-green-100 text-green-800 dark:bg-green-900"
      case "approved":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900"
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900"
      case "rejected":
        return "bg-red-100 text-red-800 dark:bg-red-900"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900"
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Asset Revaluations</CardTitle>
              <CardDescription>Complete revaluation history with professional valuations</CardDescription>
            </div>
            <Badge variant="outline" className="text-sm">
              {revaluations.length} {revaluations.length === 1 ? "Revaluation" : "Revaluations"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {revaluations.map((revaluation, index) => {
              const valueChange = revaluation.proposedValue - revaluation.currentNBV
              const percentageChange = ((valueChange / revaluation.currentNBV) * 100).toFixed(2)
              const isIncrease = valueChange > 0

              return (
                <div key={revaluation.id} className="border rounded-lg p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4 gap-4 flex-wrap">
                    <div className="flex items-center gap-3">
                      <div className="bg-purple-100 text-purple-800 dark:bg-purple-900 p-3 rounded-full">
                        <TrendingUp className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold">Revaluation #{revaluation.id}</h3>
                        <p className="text-sm text-muted-foreground">
                          Submitted on {new Date(revaluation.dateSubmitted).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <Badge className={getStatusColor(revaluation.status)}>{revaluation.status}</Badge>
                  </div>

                  {/* Valuation Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <DollarSign className="w-5 h-5 text-muted-foreground mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm text-muted-foreground">Current NBV</p>
                          <p className="text-lg font-semibold">{formatCurrency(revaluation.currentNBV)}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <TrendingUp className="w-5 h-5 text-muted-foreground mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm text-muted-foreground">Proposed Value</p>
                          <p className="text-lg font-semibold">{formatCurrency(revaluation.proposedValue)}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <FileText className="w-5 h-5 text-muted-foreground mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm text-muted-foreground">Value Change</p>
                          <p className={`text-lg font-semibold ${isIncrease ? "text-green-600" : "text-red-600"}`}>
                            {isIncrease ? "+" : ""}
                            {formatCurrency(valueChange)} ({isIncrease ? "+" : ""}
                            {percentageChange}%)
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <User className="w-5 h-5 text-muted-foreground mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm text-muted-foreground">Professional Valuer</p>
                          <p className="font-medium">{revaluation.valuerName}</p>
                          {revaluation.valuerLicense && (
                            <p className="text-xs text-muted-foreground">License: {revaluation.valuerLicense}</p>
                          )}
                        </div>
                      </div>
                      {revaluation.revaluationDate && (
                        <div className="flex items-start gap-3">
                          <Calendar className="w-5 h-5 text-muted-foreground mt-0.5" />
                          <div className="flex-1">
                            <p className="text-sm text-muted-foreground">Revaluation Date</p>
                            <p className="font-medium">{new Date(revaluation.revaluationDate).toLocaleDateString()}</p>
                          </div>
                        </div>
                      )}
                      {revaluation.approvalDate && (
                        <div className="flex items-start gap-3">
                          <Calendar className="w-5 h-5 text-muted-foreground mt-0.5" />
                          <div className="flex-1">
                            <p className="text-sm text-muted-foreground">Approval Date</p>
                            <p className="font-medium">{new Date(revaluation.approvalDate).toLocaleDateString()}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Notes */}
                  {revaluation.notes && (
                    <div className="mt-4 p-4 bg-muted rounded-lg">
                      <p className="text-sm font-medium mb-1">Notes</p>
                      <p className="text-sm text-muted-foreground">{revaluation.notes}</p>
                    </div>
                  )}

                  {index < revaluations.length - 1 && <div className="mt-6 border-t" />}
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
