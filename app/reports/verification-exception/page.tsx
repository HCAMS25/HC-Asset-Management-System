"use client"

import { useState } from "react"
import Sidebar from "@/components/sidebar"
import DashboardHeader from "@/components/dashboard-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { FileDown, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function VerificationExceptionReport() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Sample exception data
  const exceptions = [
    {
      assetId: "AST-1045",
      assetName: "Dell Laptop - Inspiron 15",
      status: "Missing",
      expectedLocation: "Ministry of Finance > Accounts Dept > Room 203",
      lastVerified: "2024-08-15",
      fieldOfficer: "John Adebayo",
      notes: "Asset not found during routine verification",
    },
    {
      assetId: "AST-2103",
      assetName: "Toyota Hilux - NGV-234-AB",
      status: "Misplaced",
      expectedLocation: "Ministry of Works > Motor Pool",
      lastVerified: "2024-09-22",
      fieldOfficer: "Sarah Okonkwo",
      notes: "Found at different location (Ministry of Health)",
    },
    {
      assetId: "AST-3298",
      assetName: "HP Printer - LaserJet Pro",
      status: "Condition Damaged",
      expectedLocation: "Ministry of Education > IT Department",
      lastVerified: "2024-10-05",
      fieldOfficer: "Michael Eze",
      notes: "Severe water damage, non-functional",
    },
    {
      assetId: "AST-4521",
      assetName: "Office Desk - Executive",
      status: "Missing",
      expectedLocation: "Ministry of Agriculture > Director's Office",
      lastVerified: "2024-07-30",
      fieldOfficer: "Grace Okoro",
      notes: "No record of transfer, custodian unavailable",
    },
    {
      assetId: "AST-5678",
      assetName: "Generator - 25KVA",
      status: "Condition Damaged",
      expectedLocation: "Ministry of Health > General Hospital Annex",
      lastVerified: "2024-11-12",
      fieldOfficer: "David Nwankwo",
      notes: "Engine failure, requires major repairs",
    },
    {
      assetId: "AST-6789",
      assetName: "Air Conditioner - 2.5HP",
      status: "Misplaced",
      expectedLocation: "Ministry of Finance > Conference Room B",
      lastVerified: "2024-09-18",
      fieldOfficer: "John Adebayo",
      notes: "Moved to storage without proper authorization",
    },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Missing":
        return "destructive"
      case "Misplaced":
        return "default"
      case "Condition Damaged":
        return "secondary"
      default:
        return "outline"
    }
  }

  const handleExportCSV = () => {
    // CSV export logic
    console.log("Exporting to CSV...")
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
                <h1 className="text-3xl font-bold text-foreground">Verification Exception Report</h1>
                <p className="text-muted-foreground">Non-compliant assets requiring attention</p>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleExportCSV}>
                  <FileDown className="w-4 h-4 mr-2" />
                  Export to CSV
                </Button>
              </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Total Exceptions</p>
                    <p className="text-3xl font-bold text-foreground">{exceptions.length}</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Missing Assets</p>
                    <p className="text-3xl font-bold text-destructive">
                      {exceptions.filter((e) => e.status === "Missing").length}
                    </p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Damaged Assets</p>
                    <p className="text-3xl font-bold text-amber-600">
                      {exceptions.filter((e) => e.status === "Condition Damaged").length}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Exception Table */}
            <Card>
              <CardHeader>
                <CardTitle>Exception Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Asset ID</TableHead>
                        <TableHead>Asset Name</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Expected Location</TableHead>
                        <TableHead>Last Verified</TableHead>
                        <TableHead>Field Officer</TableHead>
                        <TableHead>Notes</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {exceptions.map((exc, idx) => (
                        <TableRow key={idx}>
                          <TableCell className="font-mono">{exc.assetId}</TableCell>
                          <TableCell className="font-medium">{exc.assetName}</TableCell>
                          <TableCell>
                            <Badge variant={getStatusColor(exc.status)}>{exc.status}</Badge>
                          </TableCell>
                          <TableCell className="max-w-xs">
                            <p className="text-sm text-muted-foreground truncate">{exc.expectedLocation}</p>
                          </TableCell>
                          <TableCell>{exc.lastVerified}</TableCell>
                          <TableCell>{exc.fieldOfficer}</TableCell>
                          <TableCell className="max-w-md">
                            <p className="text-sm text-muted-foreground">{exc.notes}</p>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
