"use client"

import { useState } from "react"
import Sidebar from "@/components/sidebar"
import DashboardHeader from "@/components/dashboard-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import {
  FileText,
  Download,
  TrendingUp,
  AlertTriangle,
  FileBarChart,
  ClipboardList,
  Package,
  ArrowRightLeft,
  Users,
  MapPin,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { ASSET_CATEGORIES } from "@/lib/constants"

export default function ReportsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [selectedReport, setSelectedReport] = useState<string>("")
  const router = useRouter()

  // IPSAS PPE Parameters
  const [financialYear, setFinancialYear] = useState<string>("")
  const [scopeType, setScopeType] = useState<string>("whole")
  const [selectedMDA, setSelectedMDA] = useState<string>("")
  const [groupingType, setGroupingType] = useState<string>("category")

  // Asset Register Parameters
  const [registerCategory, setRegisterCategory] = useState<string>("")
  const [registerStatus, setRegisterStatus] = useState<string>("")
  const [registerLocation, setRegisterLocation] = useState<string>("")
  const [registerFormat, setRegisterFormat] = useState<string>("pdf")

  // Depreciation Schedule Parameters
  const [depreciationYear, setDepreciationYear] = useState<string>("")
  const [depreciationCategory, setDepreciationCategory] = useState<string>("")
  const [depreciationMethod, setDepreciationMethod] = useState<string>("")

  // Disposal Parameters
  const [disposalStartDate, setDisposalStartDate] = useState<string>("")
  const [disposalEndDate, setDisposalEndDate] = useState<string>("")
  const [disposalType, setDisposalType] = useState<string>("")
  const [disposalStatus, setDisposalStatus] = useState<string>("")

  // Transfer Parameters
  const [transferStartDate, setTransferStartDate] = useState<string>("")
  const [transferEndDate, setTransferEndDate] = useState<string>("")
  const [transferType, setTransferType] = useState<string>("")
  const [transferFromLocation, setTransferFromLocation] = useState<string>("")

  // Revaluation Parameters
  const [revaluationYear, setRevaluationYear] = useState<string>("")
  const [revaluationMethod, setRevaluationMethod] = useState<string>("")
  const [showSurplusDeficit, setShowSurplusDeficit] = useState<boolean>(true)

  // Custodian Report Parameters
  const [custodianDepartment, setCustodianDepartment] = useState<string>("")
  const [custodianName, setCustodianName] = useState<string>("")
  const [includeHistory, setIncludeHistory] = useState<boolean>(false)

  // Location Report Parameters
  const [locationState, setLocationState] = useState<string>("")
  const [locationLGA, setLocationLGA] = useState<string>("")
  const [locationFacility, setLocationFacility] = useState<string>("")

  // Audit Trail Parameters
  const [auditStartDate, setAuditStartDate] = useState<string>("")
  const [auditEndDate, setAuditEndDate] = useState<string>("")
  const [auditActionType, setAuditActionType] = useState<string>("")
  const [auditUser, setAuditUser] = useState<string>("")

  const reports = [
    {
      id: "ipsas-ppe",
      code: "UC-RP-01",
      title: "IPSAS PPE Schedule",
      description: "Property, Plant, and Equipment reconciliation schedule",
      icon: FileText,
      primary: true,
    },
    {
      id: "asset-register",
      code: "UC-RP-02",
      title: "Asset Register Report",
      description: "Comprehensive list of all assets with details",
      icon: Package,
    },
    {
      id: "depreciation-schedule",
      code: "UC-RP-03",
      title: "Depreciation Schedule",
      description: "Detailed depreciation calculations by period",
      icon: TrendingUp,
    },
    {
      id: "disposal-register",
      code: "UC-RP-04",
      title: "Disposal Register",
      description: "Record of all asset disposals with gain/loss analysis",
      icon: FileBarChart,
    },
    {
      id: "transfer-register",
      code: "UC-RP-05",
      title: "Transfer Register",
      description: "Asset transfers and location movements",
      icon: ArrowRightLeft,
    },
    {
      id: "revaluation-register",
      code: "UC-RP-06",
      title: "Revaluation Register",
      description: "Asset revaluations and fair value adjustments",
      icon: TrendingUp,
    },
    {
      id: "custodian-report",
      code: "UC-RP-07",
      title: "Custodian Report",
      description: "Assets assigned to specific custodians",
      icon: Users,
    },
    {
      id: "location-report",
      code: "UC-RP-08",
      title: "Location Report",
      description: "Assets grouped by location hierarchy",
      icon: MapPin,
    },
    {
      id: "verification-exception",
      code: "UC-RP-09",
      title: "Verification Exception Report",
      description: "Assets with verification issues",
      icon: AlertTriangle,
    },
    {
      id: "audit-trail",
      code: "UC-RP-10",
      title: "Audit Trail Report",
      description: "Complete audit history of asset transactions",
      icon: ClipboardList,
    },
  ]

  const mdaList = [
    "Ministry of Works",
    "Ministry of Finance",
    "Ministry of Health",
    "Ministry of Education",
    "Ministry of Agriculture",
  ]

  const statusList = ["Active", "In-Use", "Under Maintenance", "Missing", "Disposed"]

  const locations = ["Abuja", "Lagos", "Kano", "Port Harcourt", "Enugu"]

  const canGenerate = () => {
    switch (selectedReport) {
      case "ipsas-ppe":
        return financialYear && (scopeType === "whole" || (scopeType === "selected" && selectedMDA))
      case "asset-register":
        return true // Optional filters
      case "depreciation-schedule":
        return depreciationYear
      case "disposal-register":
        return disposalStartDate && disposalEndDate
      case "transfer-register":
        return transferStartDate && transferEndDate
      case "revaluation-register":
        return revaluationYear
      case "custodian-report":
        return true // Optional filters
      case "location-report":
        return true // Optional filters
      case "verification-exception":
        return true
      case "audit-trail":
        return auditStartDate && auditEndDate
      default:
        return false
    }
  }

  const handleGenerateReport = () => {
    if (!canGenerate()) return

    // Route to appropriate report page based on selected report
    switch (selectedReport) {
      case "ipsas-ppe":
        router.push(
          `/reports/ipsas-ppe-schedule?year=${financialYear}&scope=${scopeType}&mda=${selectedMDA || "all"}&grouping=${groupingType}`,
        )
        break
      case "verification-exception":
        router.push(`/reports/verification-exception`)
        break
      default:
        alert(`Report generation for ${selectedReport} will be implemented soon.`)
    }
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <main className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <div className="flex-1 overflow-auto">
          <div className="p-6 max-w-7xl mx-auto space-y-6">
            {/* Page Header */}
            <div className="space-y-2">
              <h1 className="text-3xl font-bold text-foreground">Financial Reporting Center</h1>
              <p className="text-muted-foreground">Generate IPSAS-compliant reports and operational analytics</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Report List - Left Panel */}
              <div className="lg:col-span-1">
                <Card>
                  <CardHeader>
                    <CardTitle>Available Reports</CardTitle>
                    <CardDescription>Select a report to configure</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {reports.map((report) => {
                      const Icon = report.icon
                      return (
                        <button
                          key={report.id}
                          onClick={() => setSelectedReport(report.id)}
                          className={`w-full text-left p-4 rounded-lg border transition-all ${
                            selectedReport === report.id
                              ? "border-primary bg-primary/5"
                              : "border-border hover:border-primary/50 hover:bg-accent/5"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className={`p-2 rounded-lg ${selectedReport === report.id ? "bg-primary/10" : "bg-accent/10"}`}
                            >
                              <Icon
                                className={`w-5 h-5 ${selectedReport === report.id ? "text-primary" : "text-accent"}`}
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="font-semibold text-foreground text-sm">{report.title}</p>
                                {report.primary && (
                                  <span className="px-2 py-0.5 bg-primary/20 text-primary text-xs rounded-full">
                                    Primary
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground mt-1">{report.code}</p>
                              <p className="text-xs text-muted-foreground mt-1">{report.description}</p>
                            </div>
                          </div>
                        </button>
                      )
                    })}
                  </CardContent>
                </Card>
              </div>

              {/* Parameter Input Panel - Right Panel */}
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Report Parameters</CardTitle>
                    <CardDescription>
                      {selectedReport
                        ? "Configure the report parameters below"
                        : "Select a report from the list to configure parameters"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {!selectedReport && (
                      <div className="flex flex-col items-center justify-center py-12 text-center">
                        <FileText className="w-16 h-16 text-muted-foreground/50 mb-4" />
                        <p className="text-muted-foreground">Select a report to begin</p>
                      </div>
                    )}

                    {/* IPSAS PPE Schedule Parameters */}
                    {selectedReport === "ipsas-ppe" && (
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <Label htmlFor="financial-year">Financial Period *</Label>
                          <Select value={financialYear} onValueChange={setFinancialYear}>
                            <SelectTrigger id="financial-year">
                              <SelectValue placeholder="Select financial year" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="2025">2025</SelectItem>
                              <SelectItem value="2024">2024</SelectItem>
                              <SelectItem value="2023">2023</SelectItem>
                              <SelectItem value="2022">2022</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-3">
                          <Label>Scope Selection *</Label>
                          <RadioGroup value={scopeType} onValueChange={setScopeType}>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="whole" id="whole" />
                              <Label htmlFor="whole" className="font-normal cursor-pointer">
                                Whole Government
                              </Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="selected" id="selected" />
                              <Label htmlFor="selected" className="font-normal cursor-pointer">
                                Selected MDA
                              </Label>
                            </div>
                          </RadioGroup>
                        </div>

                        {scopeType === "selected" && (
                          <div className="space-y-2">
                            <Label htmlFor="mda">Ministry/Agency *</Label>
                            <Select value={selectedMDA} onValueChange={setSelectedMDA}>
                              <SelectTrigger id="mda">
                                <SelectValue placeholder="Search and select MDA" />
                              </SelectTrigger>
                              <SelectContent>
                                {mdaList.map((mda) => (
                                  <SelectItem key={mda} value={mda}>
                                    {mda}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        )}

                        <div className="space-y-2">
                          <Label htmlFor="grouping">IPSAS Class Grouping</Label>
                          <Select value={groupingType} onValueChange={setGroupingType}>
                            <SelectTrigger id="grouping">
                              <SelectValue placeholder="Select grouping method" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="category">Group by Category</SelectItem>
                              <SelectItem value="mda">Group by MDA</SelectItem>
                            </SelectContent>
                          </Select>
                          <p className="text-xs text-muted-foreground">
                            How to organize the PPE schedule (e.g., Land, Buildings, Vehicles)
                          </p>
                        </div>

                        <div className="pt-4 border-t border-border">
                          <Button
                            onClick={handleGenerateReport}
                            disabled={!canGenerate()}
                            size="lg"
                            className="w-full md:w-auto"
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Generate Report
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Asset Register Report Parameters */}
                    {selectedReport === "asset-register" && (
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <Label htmlFor="register-category">Category Filter</Label>
                          <Select value={registerCategory} onValueChange={setRegisterCategory}>
                            <SelectTrigger id="register-category">
                              <SelectValue placeholder="All Categories" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Categories</SelectItem>
                              {ASSET_CATEGORIES.map((cat) => (
                                <SelectItem key={cat} value={cat}>
                                  {cat}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="register-status">Status Filter</Label>
                          <Select value={registerStatus} onValueChange={setRegisterStatus}>
                            <SelectTrigger id="register-status">
                              <SelectValue placeholder="All Statuses" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Statuses</SelectItem>
                              {statusList.map((status) => (
                                <SelectItem key={status} value={status}>
                                  {status}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="register-location">Location Filter</Label>
                          <Select value={registerLocation} onValueChange={setRegisterLocation}>
                            <SelectTrigger id="register-location">
                              <SelectValue placeholder="All Locations" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Locations</SelectItem>
                              {locations.map((loc) => (
                                <SelectItem key={loc} value={loc}>
                                  {loc}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="register-format">Export Format</Label>
                          <Select value={registerFormat} onValueChange={setRegisterFormat}>
                            <SelectTrigger id="register-format">
                              <SelectValue placeholder="Select format" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pdf">PDF Document</SelectItem>
                              <SelectItem value="excel">Excel Spreadsheet</SelectItem>
                              <SelectItem value="csv">CSV File</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="pt-4 border-t border-border">
                          <Button onClick={handleGenerateReport} size="lg" className="w-full md:w-auto">
                            <Download className="w-4 h-4 mr-2" />
                            Generate Report
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Depreciation Schedule Parameters */}
                    {selectedReport === "depreciation-schedule" && (
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <Label htmlFor="depreciation-year">Financial Year *</Label>
                          <Select value={depreciationYear} onValueChange={setDepreciationYear}>
                            <SelectTrigger id="depreciation-year">
                              <SelectValue placeholder="Select year" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="2025">2025</SelectItem>
                              <SelectItem value="2024">2024</SelectItem>
                              <SelectItem value="2023">2023</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="depreciation-category">Category</Label>
                          <Select value={depreciationCategory} onValueChange={setDepreciationCategory}>
                            <SelectTrigger id="depreciation-category">
                              <SelectValue placeholder="All Categories" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Categories</SelectItem>
                              {ASSET_CATEGORIES.map((cat) => (
                                <SelectItem key={cat} value={cat}>
                                  {cat}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="depreciation-method">Method</Label>
                          <Select value={depreciationMethod} onValueChange={setDepreciationMethod}>
                            <SelectTrigger id="depreciation-method">
                              <SelectValue placeholder="All Methods" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Methods</SelectItem>
                              <SelectItem value="straight-line">Straight-Line</SelectItem>
                              <SelectItem value="reducing-balance">Reducing Balance</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="pt-4 border-t border-border">
                          <Button
                            onClick={handleGenerateReport}
                            disabled={!canGenerate()}
                            size="lg"
                            className="w-full md:w-auto"
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Generate Report
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Disposal Register Parameters */}
                    {selectedReport === "disposal-register" && (
                      <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="disposal-start">Start Date *</Label>
                            <Input
                              id="disposal-start"
                              type="date"
                              value={disposalStartDate}
                              onChange={(e) => setDisposalStartDate(e.target.value)}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="disposal-end">End Date *</Label>
                            <Input
                              id="disposal-end"
                              type="date"
                              value={disposalEndDate}
                              onChange={(e) => setDisposalEndDate(e.target.value)}
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="disposal-type">Disposal Type</Label>
                          <Select value={disposalType} onValueChange={setDisposalType}>
                            <SelectTrigger id="disposal-type">
                              <SelectValue placeholder="All Types" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Types</SelectItem>
                              <SelectItem value="sale">Sale</SelectItem>
                              <SelectItem value="donation">Donation</SelectItem>
                              <SelectItem value="scrap">Scrap/Write-Off</SelectItem>
                              <SelectItem value="theft">Loss/Theft</SelectItem>
                              <SelectItem value="damage">Damage Beyond Repair</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="disposal-status">Status</Label>
                          <Select value={disposalStatus} onValueChange={setDisposalStatus}>
                            <SelectTrigger id="disposal-status">
                              <SelectValue placeholder="All Statuses" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Statuses</SelectItem>
                              <SelectItem value="pending">Pending Approval</SelectItem>
                              <SelectItem value="approved">Approved</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                              <SelectItem value="rejected">Rejected</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="pt-4 border-t border-border">
                          <Button
                            onClick={handleGenerateReport}
                            disabled={!canGenerate()}
                            size="lg"
                            className="w-full md:w-auto"
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Generate Report
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Transfer Register Parameters */}
                    {selectedReport === "transfer-register" && (
                      <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="transfer-start">Start Date *</Label>
                            <Input
                              id="transfer-start"
                              type="date"
                              value={transferStartDate}
                              onChange={(e) => setTransferStartDate(e.target.value)}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="transfer-end">End Date *</Label>
                            <Input
                              id="transfer-end"
                              type="date"
                              value={transferEndDate}
                              onChange={(e) => setTransferEndDate(e.target.value)}
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="transfer-type">Transfer Type</Label>
                          <Select value={transferType} onValueChange={setTransferType}>
                            <SelectTrigger id="transfer-type">
                              <SelectValue placeholder="All Types" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Types</SelectItem>
                              <SelectItem value="location">Location Transfer</SelectItem>
                              <SelectItem value="custodian">Custodian Reassignment</SelectItem>
                              <SelectItem value="inter-mda">Inter-MDA Transfer</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="transfer-from">From Location</Label>
                          <Select value={transferFromLocation} onValueChange={setTransferFromLocation}>
                            <SelectTrigger id="transfer-from">
                              <SelectValue placeholder="All Locations" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Locations</SelectItem>
                              {locations.map((loc) => (
                                <SelectItem key={loc} value={loc}>
                                  {loc}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="pt-4 border-t border-border">
                          <Button
                            onClick={handleGenerateReport}
                            disabled={!canGenerate()}
                            size="lg"
                            className="w-full md:w-auto"
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Generate Report
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Revaluation Register Parameters */}
                    {selectedReport === "revaluation-register" && (
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <Label htmlFor="revaluation-year">Financial Year *</Label>
                          <Select value={revaluationYear} onValueChange={setRevaluationYear}>
                            <SelectTrigger id="revaluation-year">
                              <SelectValue placeholder="Select year" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="2025">2025</SelectItem>
                              <SelectItem value="2024">2024</SelectItem>
                              <SelectItem value="2023">2023</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="revaluation-method">Valuation Method</Label>
                          <Select value={revaluationMethod} onValueChange={setRevaluationMethod}>
                            <SelectTrigger id="revaluation-method">
                              <SelectValue placeholder="All Methods" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Methods</SelectItem>
                              <SelectItem value="market">Market Approach</SelectItem>
                              <SelectItem value="income">Income Approach</SelectItem>
                              <SelectItem value="cost">Cost Approach</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="show-surplus"
                            checked={showSurplusDeficit}
                            onCheckedChange={(checked) => setShowSurplusDeficit(checked as boolean)}
                          />
                          <Label htmlFor="show-surplus" className="font-normal cursor-pointer">
                            Show Surplus/Deficit Analysis
                          </Label>
                        </div>

                        <div className="pt-4 border-t border-border">
                          <Button
                            onClick={handleGenerateReport}
                            disabled={!canGenerate()}
                            size="lg"
                            className="w-full md:w-auto"
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Generate Report
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Custodian Report Parameters */}
                    {selectedReport === "custodian-report" && (
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <Label htmlFor="custodian-dept">Department</Label>
                          <Select value={custodianDepartment} onValueChange={setCustodianDepartment}>
                            <SelectTrigger id="custodian-dept">
                              <SelectValue placeholder="All Departments" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Departments</SelectItem>
                              <SelectItem value="admin">Administration</SelectItem>
                              <SelectItem value="finance">Finance</SelectItem>
                              <SelectItem value="it">IT Department</SelectItem>
                              <SelectItem value="operations">Operations</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="custodian-name">Custodian Name</Label>
                          <Input
                            id="custodian-name"
                            type="text"
                            placeholder="Search custodian by name"
                            value={custodianName}
                            onChange={(e) => setCustodianName(e.target.value)}
                          />
                        </div>

                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="include-history"
                            checked={includeHistory}
                            onCheckedChange={(checked) => setIncludeHistory(checked as boolean)}
                          />
                          <Label htmlFor="include-history" className="font-normal cursor-pointer">
                            Include Custody History
                          </Label>
                        </div>

                        <div className="pt-4 border-t border-border">
                          <Button onClick={handleGenerateReport} size="lg" className="w-full md:w-auto">
                            <Download className="w-4 h-4 mr-2" />
                            Generate Report
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Location Report Parameters */}
                    {selectedReport === "location-report" && (
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <Label htmlFor="location-state">State</Label>
                          <Select value={locationState} onValueChange={setLocationState}>
                            <SelectTrigger id="location-state">
                              <SelectValue placeholder="All States" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All States</SelectItem>
                              <SelectItem value="abuja">FCT Abuja</SelectItem>
                              <SelectItem value="lagos">Lagos</SelectItem>
                              <SelectItem value="kano">Kano</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="location-lga">LGA</Label>
                          <Select value={locationLGA} onValueChange={setLocationLGA}>
                            <SelectTrigger id="location-lga">
                              <SelectValue placeholder="All LGAs" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All LGAs</SelectItem>
                              <SelectItem value="municipal">Municipal</SelectItem>
                              <SelectItem value="gwagwalada">Gwagwalada</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="location-facility">Facility</Label>
                          <Select value={locationFacility} onValueChange={setLocationFacility}>
                            <SelectTrigger id="location-facility">
                              <SelectValue placeholder="All Facilities" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Facilities</SelectItem>
                              <SelectItem value="hq">Headquarters</SelectItem>
                              <SelectItem value="warehouse">Warehouse</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="pt-4 border-t border-border">
                          <Button onClick={handleGenerateReport} size="lg" className="w-full md:w-auto">
                            <Download className="w-4 h-4 mr-2" />
                            Generate Report
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Verification Exception Report Parameters */}
                    {selectedReport === "verification-exception" && (
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <Label htmlFor="date-range">Date Range</Label>
                          <Select defaultValue="last-quarter">
                            <SelectTrigger id="date-range">
                              <SelectValue placeholder="Select date range" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="last-quarter">Last Quarter</SelectItem>
                              <SelectItem value="last-year">Last Year</SelectItem>
                              <SelectItem value="custom">Custom Range</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="scope-mda">Scope (MDA)</Label>
                          <Select defaultValue="all">
                            <SelectTrigger id="scope-mda">
                              <SelectValue placeholder="Select MDA" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All MDAs</SelectItem>
                              {mdaList.map((mda) => (
                                <SelectItem key={mda} value={mda}>
                                  {mda}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="pt-4 border-t border-border">
                          <Button onClick={handleGenerateReport} size="lg" className="w-full md:w-auto">
                            <Download className="w-4 h-4 mr-2" />
                            Generate Report
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Audit Trail Report Parameters */}
                    {selectedReport === "audit-trail" && (
                      <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="audit-start">Start Date *</Label>
                            <Input
                              id="audit-start"
                              type="date"
                              value={auditStartDate}
                              onChange={(e) => setAuditStartDate(e.target.value)}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="audit-end">End Date *</Label>
                            <Input
                              id="audit-end"
                              type="date"
                              value={auditEndDate}
                              onChange={(e) => setAuditEndDate(e.target.value)}
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="audit-action">Action Type</Label>
                          <Select value={auditActionType} onValueChange={setAuditActionType}>
                            <SelectTrigger id="audit-action">
                              <SelectValue placeholder="All Actions" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Actions</SelectItem>
                              <SelectItem value="create">Asset Creation</SelectItem>
                              <SelectItem value="update">Asset Update</SelectItem>
                              <SelectItem value="transfer">Transfer</SelectItem>
                              <SelectItem value="disposal">Disposal</SelectItem>
                              <SelectItem value="revaluation">Revaluation</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="audit-user">User</Label>
                          <Input
                            id="audit-user"
                            type="text"
                            placeholder="Filter by user name or ID"
                            value={auditUser}
                            onChange={(e) => setAuditUser(e.target.value)}
                          />
                        </div>

                        <div className="pt-4 border-t border-border">
                          <Button
                            onClick={handleGenerateReport}
                            disabled={!canGenerate()}
                            size="lg"
                            className="w-full md:w-auto"
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Generate Report
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Other Reports - Placeholder */}
                    {selectedReport &&
                      selectedReport !== "ipsas-ppe" &&
                      selectedReport !== "verification-exception" &&
                      selectedReport !== "asset-register" &&
                      selectedReport !== "depreciation-schedule" &&
                      selectedReport !== "disposal-register" &&
                      selectedReport !== "transfer-register" &&
                      selectedReport !== "revaluation-register" &&
                      selectedReport !== "custodian-report" &&
                      selectedReport !== "location-report" &&
                      selectedReport !== "audit-trail" && (
                        <div className="flex flex-col items-center justify-center py-12 text-center">
                          <FileText className="w-16 h-16 text-muted-foreground/50 mb-4" />
                          <p className="text-muted-foreground">This report configuration is under development</p>
                        </div>
                      )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
