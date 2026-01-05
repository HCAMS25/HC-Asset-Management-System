"use client"

import { useState, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import Sidebar from "@/components/sidebar"
import DashboardHeader from "@/components/dashboard-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { FileDown, Printer, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { CURRENCY } from "@/lib/constants"

function IPSASPPEScheduleContent() {
  const searchParams = useSearchParams()
  const year = searchParams.get("year")
  const scope = searchParams.get("scope")
  const mda = searchParams.get("mda")
  const grouping = searchParams.get("grouping")

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [drilldownOpen, setDrilldownOpen] = useState(false)
  const [drilldownData, setDrilldownData] = useState<any>(null)

  // Sample PPE Schedule Data
  const ppeCategories = [
    {
      category: "Land",
      openingCost: 2500000000,
      openingDepreciation: 0,
      additions: 500000000,
      disposals: 0,
      disposalsDepreciation: 0,
      transfers: 0,
      revaluations: 200000000,
      impairments: 0,
      depreciation: 0,
      closingCost: 3200000000,
      closingDepreciation: 0,
      nbv: 3200000000,
    },
    {
      category: "Buildings",
      openingCost: 8000000000,
      openingDepreciation: 1200000000,
      additions: 1200000000,
      disposals: 300000000,
      disposalsDepreciation: 80000000,
      transfers: 0,
      revaluations: 0,
      impairments: 50000000,
      depreciation: 180000000,
      closingCost: 8900000000,
      closingDepreciation: 1300000000,
      nbv: 7600000000,
    },
    {
      category: "Motor Vehicles",
      openingCost: 1500000000,
      openingDepreciation: 900000000,
      additions: 250000000,
      disposals: 100000000,
      disposalsDepreciation: 80000000,
      transfers: 50000000,
      revaluations: 0,
      impairments: 0,
      depreciation: 85000000,
      closingCost: 1700000000,
      closingDepreciation: 905000000,
      nbv: 795000000,
    },
    {
      category: "IT Equipment",
      openingCost: 600000000,
      openingDepreciation: 400000000,
      additions: 150000000,
      disposals: 50000000,
      disposalsDepreciation: 45000000,
      transfers: 0,
      revaluations: 0,
      impairments: 0,
      depreciation: 75000000,
      closingCost: 700000000,
      closingDepreciation: 430000000,
      nbv: 270000000,
    },
    {
      category: "Furniture & Fixtures",
      openingCost: 400000000,
      openingDepreciation: 250000000,
      additions: 80000000,
      disposals: 20000000,
      disposalsDepreciation: 18000000,
      transfers: 0,
      revaluations: 0,
      impairments: 0,
      depreciation: 35000000,
      closingCost: 460000000,
      closingDepreciation: 267000000,
      nbv: 193000000,
    },
  ]

  const handleDrilldown = (category: string, field: string, value: number) => {
    // Simulate drill-down data
    const assets = [
      {
        id: "AST-001",
        name: `Sample ${category} Asset 1`,
        acquisitionDate: "2024-03-15",
        cost: value * 0.4,
      },
      {
        id: "AST-002",
        name: `Sample ${category} Asset 2`,
        acquisitionDate: "2024-06-20",
        cost: value * 0.35,
      },
      {
        id: "AST-003",
        name: `Sample ${category} Asset 3`,
        acquisitionDate: "2024-09-10",
        cost: value * 0.25,
      },
    ]

    setDrilldownData({
      category,
      field,
      value,
      assets,
    })
    setDrilldownOpen(true)
  }

  const formatAmount = (amount: number) => {
    return `${CURRENCY.SYMBOL}${(amount / 1000000).toFixed(1)}M`
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <main className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <div className="flex-1 overflow-auto">
          <div className="p-6 max-w-[1600px] mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Link href="/reports">
                    <Button variant="ghost" size="sm">
                      <ArrowLeft className="w-4 h-4 mr-2" />
                      Back to Reports
                    </Button>
                  </Link>
                </div>
                <h1 className="text-3xl font-bold text-foreground">IPSAS PPE Schedule</h1>
                <p className="text-muted-foreground">
                  {scope === "whole" ? "Whole Government" : mda} - Financial Year {year}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline">
                  <Printer className="w-4 h-4 mr-2" />
                  Print
                </Button>
                <Button variant="outline">
                  <FileDown className="w-4 h-4 mr-2" />
                  Export to PDF
                </Button>
                <Button>
                  <FileDown className="w-4 h-4 mr-2" />
                  Export to Excel
                </Button>
              </div>
            </div>

            {/* Report Metadata */}
            <Card>
              <CardContent className="pt-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Report Period</p>
                    <p className="font-semibold text-foreground">FY {year}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Scope</p>
                    <p className="font-semibold text-foreground">{scope === "whole" ? "Whole Government" : mda}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Grouping</p>
                    <p className="font-semibold text-foreground">
                      {grouping === "category" ? "By Category" : "By MDA"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Generated</p>
                    <p className="font-semibold text-foreground">{new Date().toLocaleDateString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* PPE Schedule Table */}
            <Card>
              <CardHeader>
                <CardTitle>Property, Plant, and Equipment Reconciliation</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead className="font-bold">Asset Class</TableHead>
                        <TableHead className="text-right font-bold">Opening Cost</TableHead>
                        <TableHead className="text-right font-bold">Opening Dep.</TableHead>
                        <TableHead className="text-right font-bold">Additions</TableHead>
                        <TableHead className="text-right font-bold">Disposals</TableHead>
                        <TableHead className="text-right font-bold">Transfers</TableHead>
                        <TableHead className="text-right font-bold">Revaluations</TableHead>
                        <TableHead className="text-right font-bold">Impairments</TableHead>
                        <TableHead className="text-right font-bold">Depreciation</TableHead>
                        <TableHead className="text-right font-bold">Closing Cost</TableHead>
                        <TableHead className="text-right font-bold">Closing Dep.</TableHead>
                        <TableHead className="text-right font-bold">Net Book Value</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {ppeCategories.map((cat, idx) => (
                        <TableRow key={idx} className="hover:bg-muted/30">
                          <TableCell className="font-semibold">{cat.category}</TableCell>
                          <TableCell className="text-right font-mono">{formatAmount(cat.openingCost)}</TableCell>
                          <TableCell className="text-right font-mono text-red-600">
                            ({formatAmount(cat.openingDepreciation)})
                          </TableCell>
                          <TableCell
                            className="text-right font-mono text-primary cursor-pointer hover:underline"
                            onClick={() => handleDrilldown(cat.category, "Additions", cat.additions)}
                          >
                            {formatAmount(cat.additions)}
                          </TableCell>
                          <TableCell className="text-right font-mono text-red-600">
                            ({formatAmount(cat.disposals)})
                          </TableCell>
                          <TableCell className="text-right font-mono">{formatAmount(cat.transfers)}</TableCell>
                          <TableCell className="text-right font-mono text-green-600">
                            {formatAmount(cat.revaluations)}
                          </TableCell>
                          <TableCell className="text-right font-mono text-red-600">
                            ({formatAmount(cat.impairments)})
                          </TableCell>
                          <TableCell className="text-right font-mono text-red-600">
                            ({formatAmount(cat.depreciation)})
                          </TableCell>
                          <TableCell className="text-right font-mono font-semibold">
                            {formatAmount(cat.closingCost)}
                          </TableCell>
                          <TableCell className="text-right font-mono text-red-600 font-semibold">
                            ({formatAmount(cat.closingDepreciation)})
                          </TableCell>
                          <TableCell className="text-right font-mono font-bold text-primary">
                            {formatAmount(cat.nbv)}
                          </TableCell>
                        </TableRow>
                      ))}

                      {/* Totals Row */}
                      <TableRow className="bg-muted/70 font-bold">
                        <TableCell>TOTAL</TableCell>
                        <TableCell className="text-right font-mono">
                          {formatAmount(ppeCategories.reduce((sum, cat) => sum + cat.openingCost, 0))}
                        </TableCell>
                        <TableCell className="text-right font-mono text-red-600">
                          ({formatAmount(ppeCategories.reduce((sum, cat) => sum + cat.openingDepreciation, 0))})
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {formatAmount(ppeCategories.reduce((sum, cat) => sum + cat.additions, 0))}
                        </TableCell>
                        <TableCell className="text-right font-mono text-red-600">
                          ({formatAmount(ppeCategories.reduce((sum, cat) => sum + cat.disposals, 0))})
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {formatAmount(ppeCategories.reduce((sum, cat) => sum + cat.transfers, 0))}
                        </TableCell>
                        <TableCell className="text-right font-mono text-green-600">
                          {formatAmount(ppeCategories.reduce((sum, cat) => sum + cat.revaluations, 0))}
                        </TableCell>
                        <TableCell className="text-right font-mono text-red-600">
                          ({formatAmount(ppeCategories.reduce((sum, cat) => sum + cat.impairments, 0))})
                        </TableCell>
                        <TableCell className="text-right font-mono text-red-600">
                          ({formatAmount(ppeCategories.reduce((sum, cat) => sum + cat.depreciation, 0))})
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {formatAmount(ppeCategories.reduce((sum, cat) => sum + cat.closingCost, 0))}
                        </TableCell>
                        <TableCell className="text-right font-mono text-red-600">
                          ({formatAmount(ppeCategories.reduce((sum, cat) => sum + cat.closingDepreciation, 0))})
                        </TableCell>
                        <TableCell className="text-right font-mono text-primary">
                          {formatAmount(ppeCategories.reduce((sum, cat) => sum + cat.nbv, 0))}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>

                <div className="mt-4 p-4 bg-muted/30 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    <strong>Note:</strong> Click on any figure to view the detailed asset list that contributed to that
                    total. All amounts are in Nigerian Naira (₦).
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Drill-down Modal */}
      <Dialog open={drilldownOpen} onOpenChange={setDrilldownOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>
              {drilldownData?.field} - {drilldownData?.category}
            </DialogTitle>
            <DialogDescription>
              Detailed breakdown of assets contributing to {formatAmount(drilldownData?.value || 0)}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Asset ID</TableHead>
                  <TableHead>Asset Name</TableHead>
                  <TableHead>Acquisition Date</TableHead>
                  <TableHead className="text-right">Cost</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {drilldownData?.assets.map((asset: any, idx: number) => (
                  <TableRow key={idx}>
                    <TableCell className="font-mono">{asset.id}</TableCell>
                    <TableCell>{asset.name}</TableCell>
                    <TableCell>{asset.acquisitionDate}</TableCell>
                    <TableCell className="text-right font-mono">{formatAmount(asset.cost)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button variant="outline" onClick={() => setDrilldownOpen(false)}>
                Close
              </Button>
              <Button variant="outline">
                <FileDown className="w-4 h-4 mr-2" />
                Export List
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default function IPSASPPESchedulePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <IPSASPPEScheduleContent />
    </Suspense>
  )
}
