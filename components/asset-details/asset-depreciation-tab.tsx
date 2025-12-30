"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface AssetDepreciationTabProps {
  asset: any
}

export default function AssetDepreciationTab({ asset }: AssetDepreciationTabProps) {
  // Sample depreciation data
  const depreciationData = [
    {
      year: 2020,
      openingCost: 1250000,
      rate: "10%",
      annualDepreciation: 125000,
      accumulatedDepreciation: 125000,
      netBookValue: 1125000,
    },
    {
      year: 2021,
      openingCost: 1125000,
      rate: "10%",
      annualDepreciation: 112500,
      accumulatedDepreciation: 237500,
      netBookValue: 1012500,
    },
    {
      year: 2022,
      openingCost: 1012500,
      rate: "10%",
      annualDepreciation: 101250,
      accumulatedDepreciation: 338750,
      netBookValue: 911250,
    },
    {
      year: 2023,
      openingCost: 911250,
      rate: "10%",
      annualDepreciation: 91125,
      accumulatedDepreciation: 429875,
      netBookValue: 820125,
    },
    {
      year: 2024,
      openingCost: 820125,
      rate: "10%",
      annualDepreciation: 82013,
      accumulatedDepreciation: 511888,
      netBookValue: 738112,
    },
  ]

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Depreciation Schedule</CardTitle>
          <CardDescription>IPSAS-compliant depreciation tracking</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border border-border rounded-lg overflow-hidden">
            <Table>
              <TableHeader className="bg-muted">
                <TableRow>
                  <TableHead className="font-semibold">Year</TableHead>
                  <TableHead className="font-semibold">Opening Cost</TableHead>
                  <TableHead className="font-semibold">Rate</TableHead>
                  <TableHead className="font-semibold">Annual Depreciation</TableHead>
                  <TableHead className="font-semibold">Accumulated Depreciation</TableHead>
                  <TableHead className="font-semibold">Net Book Value</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {depreciationData.map((row) => (
                  <TableRow key={row.year} className="border-b last:border-b-0">
                    <TableCell className="font-medium text-foreground">{row.year}</TableCell>
                    <TableCell className="text-muted-foreground">₦{row.openingCost.toLocaleString()}</TableCell>
                    <TableCell className="text-muted-foreground">{row.rate}</TableCell>
                    <TableCell className="text-muted-foreground">₦{row.annualDepreciation.toLocaleString()}</TableCell>
                    <TableCell className="text-foreground font-semibold">
                      ₦{row.accumulatedDepreciation.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-foreground font-semibold text-primary">
                      ₦{row.netBookValue.toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
