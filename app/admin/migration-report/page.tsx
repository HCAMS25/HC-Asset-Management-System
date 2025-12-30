"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import Sidebar from "@/components/sidebar"
import DashboardHeader from "@/components/dashboard-header"
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react"

interface MigrationSummary {
  migration_status: string
  count: number
  percentage: number
}

interface IncompleteAsset {
  id: string
  asset_id: string
  asset_name: string
  category: string
  location_full_path: string
  context_node_id: string | null
  premises_node_id: string | null
  location_node_id: string | null
  migration_status: string
  error_message: string | null
}

export default function MigrationReportPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [summary, setSummary] = useState<MigrationSummary[]>([])
  const [incompleteAssets, setIncompleteAssets] = useState<IncompleteAsset[]>([])
  const [fieldStats, setFieldStats] = useState<any>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchReport()
  }, [])

  const fetchReport = async () => {
    try {
      const response = await fetch("/api/assets/migration-report")
      const data = await response.json()

      if (data.success) {
        setSummary(data.data.summary)
        setIncompleteAssets(data.data.incompleteAssets)
        setFieldStats(data.data.fieldStats)
      }
    } catch (error) {
      console.error("Failed to fetch migration report:", error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "SUCCESS":
        return <CheckCircle2 className="h-5 w-5 text-green-600" />
      case "PARTIAL":
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />
      case "FAILED":
        return <XCircle className="h-5 w-5 text-red-600" />
      default:
        return <Info className="h-5 w-5 text-gray-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "SUCCESS":
        return "bg-green-100 text-green-800"
      case "PARTIAL":
        return "bg-yellow-100 text-yellow-800"
      case "FAILED":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="mt-2 text-sm text-muted-foreground">Loading migration report...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      <div className="flex-1">
        <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        <main className="p-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold">Location Migration Report</h1>
            <p className="text-muted-foreground">
              Status of location hierarchy migration from legacy fields to location nodes
            </p>
          </div>

          <Alert className="mb-6">
            <Info className="h-4 w-4" />
            <AlertTitle>Migration Information</AlertTitle>
            <AlertDescription>
              This report shows the status of migrating existing assets from the legacy location fields (state, LGA,
              facility, room) to the new location node structure. Assets with incomplete mappings require manual
              intervention.
            </AlertDescription>
          </Alert>

          {/* Summary Cards */}
          <div className="mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {summary.map((item) => (
              <Card key={item.migration_status}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{item.migration_status}</CardTitle>
                  {getStatusIcon(item.migration_status)}
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{item.count}</div>
                  <p className="text-xs text-muted-foreground">{item.percentage}% of total</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Field Inference Statistics */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Field Inference Statistics</CardTitle>
              <CardDescription>Success rate for inferring each location node type</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Context Node (Administrative Unit)</span>
                    <span className="text-sm text-muted-foreground">
                      {fieldStats.context_inferred_count || 0} / {fieldStats.total || 0}
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600"
                      style={{
                        width: `${((fieldStats.context_inferred_count || 0) / (fieldStats.total || 1)) * 100}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Premises Node (Building)</span>
                    <span className="text-sm text-muted-foreground">
                      {fieldStats.premises_inferred_count || 0} / {fieldStats.total || 0}
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-600"
                      style={{
                        width: `${((fieldStats.premises_inferred_count || 0) / (fieldStats.total || 1)) * 100}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Location Node (Room/Floor)</span>
                    <span className="text-sm text-muted-foreground">
                      {fieldStats.location_inferred_count || 0} / {fieldStats.total || 0}
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-purple-600"
                      style={{
                        width: `${((fieldStats.location_inferred_count || 0) / (fieldStats.total || 1)) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Incomplete Assets Table */}
          <Card>
            <CardHeader>
              <CardTitle>Assets with Incomplete Location Mapping</CardTitle>
              <CardDescription>
                These assets require manual review and location node assignment (showing first 100)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {incompleteAssets.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="h-12 w-12 text-green-600 mx-auto mb-2" />
                  <p className="text-lg font-medium">All assets successfully migrated!</p>
                  <p className="text-sm text-muted-foreground">No incomplete mappings found.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Asset ID</TableHead>
                      <TableHead>Asset Name</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Legacy Location</TableHead>
                      <TableHead>Context</TableHead>
                      <TableHead>Premises</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {incompleteAssets.map((asset) => (
                      <TableRow key={asset.id}>
                        <TableCell className="font-mono text-sm">{asset.asset_id}</TableCell>
                        <TableCell>{asset.asset_name}</TableCell>
                        <TableCell>{asset.category}</TableCell>
                        <TableCell className="max-w-xs truncate text-sm">{asset.location_full_path}</TableCell>
                        <TableCell>
                          {asset.context_node_id ? (
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-600" />
                          )}
                        </TableCell>
                        <TableCell>
                          {asset.premises_node_id ? (
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-600" />
                          )}
                        </TableCell>
                        <TableCell>
                          {asset.location_node_id ? (
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-600" />
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(asset.migration_status)}>{asset.migration_status}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  )
}
