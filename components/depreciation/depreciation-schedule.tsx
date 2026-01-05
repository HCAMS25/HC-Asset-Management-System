"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

export default function DepreciationSchedule() {
  // Sample depreciation schedule data
  const scheduleData = [
    {
      assetId: "AST-001",
      name: "Server Room Climate Control",
      category: "Building System",
      acquisitionCost: 1250000,
      rate: "10%",
      annualDepreciation: 125000,
      accumulatedDepreciation: 511888,
      netBookValue: 738112,
      status: "Processed",
    },
    {
      assetId: "AST-002",
      name: "Toyota Hilux Van",
      category: "Vehicle",
      acquisitionCost: 8500000,
      rate: "20%",
      annualDepreciation: 1700000,
      accumulatedDepreciation: 6800000,
      netBookValue: 1700000,
      status: "Processed",
    },
    {
      assetId: "AST-003",
      name: "Land Plot - Official Residence",
      category: "Land",
      acquisitionCost: 25000000,
      rate: "0%",
      annualDepreciation: 0,
      accumulatedDepreciation: 0,
      netBookValue: 25000000,
      status: "Processed",
    },
    {
      assetId: "AST-045",
      name: "Desktop Computer",
      category: "IT Equipment",
      acquisitionCost: 450000,
      rate: "33%",
      annualDepreciation: 148500,
      accumulatedDepreciation: 0,
      netBookValue: 450000,
      status: "Exception",
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Depreciation Schedule</CardTitle>
        <CardDescription>Complete depreciation calculation details for all assets</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="border border-border rounded-lg overflow-hidden">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow>
                <TableHead className="font-semibold">Asset ID</TableHead>
                <TableHead className="font-semibold">Name</TableHead>
                <TableHead className="font-semibold">Rate</TableHead>
                <TableHead className="font-semibold text-right">Annual Depreciation</TableHead>
                <TableHead className="font-semibold text-right">Accumulated</TableHead>
                <TableHead className="font-semibold text-right">NBV</TableHead>
                <TableHead className="font-semibold">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {scheduleData.map((row) => (
                <TableRow key={row.assetId} className="border-b last:border-b-0">
                  <TableCell className="font-mono text-primary font-semibold">{row.assetId}</TableCell>
                  <TableCell className="font-medium text-foreground max-w-xs truncate">{row.name}</TableCell>
                  <TableCell className="text-muted-foreground">{row.rate}</TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    ₦{row.annualDepreciation.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right font-semibold text-foreground">
                    ₦{row.accumulatedDepreciation.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right font-semibold text-primary">
                    ₦{row.netBookValue.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={row.status === "Exception" ? "destructive" : "default"}
                      className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                    >
                      {row.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
