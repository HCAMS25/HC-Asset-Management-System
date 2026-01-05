"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import Sidebar from "@/components/sidebar"
import DashboardHeader from "@/components/dashboard-header"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChevronLeft, CheckCircle, TrendingUp, TrendingDown, AlertCircle } from "lucide-react"
import { formatCurrency, CURRENCY } from "@/lib/constants"

export default function DisposalCompletionPage({ params }: { params: { id: string } }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [disposalDate, setDisposalDate] = useState("")
  const [actualProceeds, setActualProceeds] = useState("")
  const [isSubmitted, setIsSubmitted] = useState(false)

  // Sample disposal data (in real app, fetch based on params.id)
  const disposal = {
    id: "DSP-001",
    assetId: "AST-001",
    assetName: "Server Room Climate Control",
    nbv: 500000,
    disposalType: "Sale",
    proposedProceeds: 250000,
    status: "Approved",
    approvalDate: "2024-02-01",
  }

  // Calculate gain/loss
  const proceeds = actualProceeds ? Number.parseFloat(actualProceeds) : 0
  const gainLoss = proceeds - disposal.nbv
  const isGain = gainLoss > 0
  const percentage = disposal.nbv > 0 ? ((gainLoss / disposal.nbv) * 100).toFixed(2) : "0"

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (disposalDate && actualProceeds) {
      setIsSubmitted(true)
      console.log("[v0] Disposal completion submitted:", {
        disposalId: disposal.id,
        disposalDate,
        actualProceeds: Number.parseFloat(actualProceeds),
        gainLoss,
      })
    }
  }

  if (isSubmitted) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <main className="flex-1 flex flex-col overflow-hidden">
          <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

          <div className="flex-1 overflow-auto flex items-center justify-center">
            <div className="text-center space-y-4 max-w-md">
              <CheckCircle className="w-16 h-16 text-green-600 dark:text-green-400 mx-auto" />
              <h2 className="text-2xl font-bold text-foreground">Disposal Completed</h2>
              <p className="text-muted-foreground">
                The disposal for {disposal.assetName} has been successfully finalized. Asset status has been updated to
                "Disposed".
              </p>
              <div className="mt-6 space-y-2">
                <p className="text-sm text-muted-foreground">
                  Gain/Loss: {isGain ? "+" : ""}
                  {formatCurrency(gainLoss)}
                </p>
              </div>
              <Link href="/disposal">
                <Button className="mt-6">Back to Disposal Management</Button>
              </Link>
            </div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <main className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <div className="flex-1 overflow-auto">
          <div className="p-6 max-w-4xl mx-auto space-y-6">
            {/* Header with Back Button */}
            <div className="flex items-center gap-3 mb-6">
              <Link href={`/disposal/approver-queue/review/${disposal.id}`}>
                <Button variant="ghost" size="sm" className="gap-2">
                  <ChevronLeft className="w-4 h-4" />
                  Back to Review
                </Button>
              </Link>
            </div>

            {/* Page Title */}
            <div className="space-y-2">
              <h1 className="text-3xl font-bold text-foreground">Finalize Disposal</h1>
              <p className="text-muted-foreground">
                Complete the disposal process and record the actual transaction details
              </p>
            </div>

            {/* Asset Summary Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">{disposal.assetName}</CardTitle>
                <CardDescription>Request ID: {disposal.id}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-6">
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-1">Asset ID</p>
                    <p className="font-mono text-sm font-medium">{disposal.assetId}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-1">Disposal Type</p>
                    <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                      {disposal.disposalType}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-1">Status</p>
                    <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                      {disposal.status}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Form Section */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Disposal Transaction Details</CardTitle>
                <CardDescription>Enter the actual disposal date and proceeds received</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Actual Disposal Date */}
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-foreground">Actual Disposal Date *</label>
                      <input
                        type="date"
                        value={disposalDate}
                        onChange={(e) => setDisposalDate(e.target.value)}
                        required
                        className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                      <p className="text-xs text-muted-foreground">Date when the asset was actually disposed</p>
                    </div>

                    {/* Actual Proceeds Amount */}
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-foreground">
                        Actual Proceeds Amount ({CURRENCY.SYMBOL}) *
                      </label>
                      <input
                        type="number"
                        value={actualProceeds}
                        onChange={(e) => setActualProceeds(e.target.value)}
                        placeholder="0.00"
                        required
                        min="0"
                        step="0.01"
                        className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                      <p className="text-xs text-muted-foreground">Total amount received from disposal</p>
                    </div>
                  </div>
                </form>
              </CardContent>
            </Card>

            {/* Gain/Loss Result Card */}
            <Card
              className={`${isGain ? "border-green-200 dark:border-green-900" : gainLoss < 0 ? "border-red-200 dark:border-red-900" : "border-border"} overflow-hidden`}
            >
              <CardHeader
                className={`${isGain ? "bg-green-50 dark:bg-green-950/20" : gainLoss < 0 ? "bg-red-50 dark:bg-red-950/20" : ""}`}
              >
                <CardTitle className="text-lg flex items-center gap-2">
                  {isGain ? (
                    <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
                  ) : gainLoss < 0 ? (
                    <TrendingDown className="w-5 h-5 text-red-600 dark:text-red-400" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                  )}
                  Gain/Loss Calculation Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Net Book Value */}
                  <div className="border-r border-border pr-6">
                    <p className="text-xs font-semibold text-muted-foreground mb-2">Net Book Value</p>
                    <p className="text-2xl font-bold text-foreground">{formatCurrency(disposal.nbv)}</p>
                    <p className="text-xs text-muted-foreground mt-1">Book value at disposal</p>
                  </div>

                  {/* Proceeds */}
                  <div className="border-r border-border pr-6">
                    <p className="text-xs font-semibold text-muted-foreground mb-2">Actual Proceeds</p>
                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{formatCurrency(proceeds)}</p>
                    <p className="text-xs text-muted-foreground mt-1">Amount received</p>
                  </div>

                  {/* Gain/Loss */}
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-2">Gain/Loss</p>
                    <p
                      className={`text-3xl font-bold ${
                        isGain
                          ? "text-green-600 dark:text-green-400"
                          : gainLoss < 0
                            ? "text-red-600 dark:text-red-400"
                            : "text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      {isGain ? "+" : ""}
                      {formatCurrency(gainLoss)}
                    </p>
                    <p
                      className={`text-xs mt-1 ${isGain ? "text-green-600 dark:text-green-400" : gainLoss < 0 ? "text-red-600 dark:text-red-400" : "text-amber-600 dark:text-amber-400"}`}
                    >
                      {percentage}% of NBV
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Asset Status Update Notice */}
            <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900">
              <CardContent className="pt-6 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-foreground mb-1">Asset Status Update</p>
                  <p className="text-sm text-muted-foreground">
                    Upon completion, the asset status will be changed to{" "}
                    <span className="font-semibold text-foreground">"Disposed"</span> and will no longer be available
                    for operational use.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex gap-3 justify-end">
              <Link href={`/disposal/approver-queue/review/${disposal.id}`}>
                <Button variant="outline">Cancel</Button>
              </Link>
              <Button
                onClick={handleSubmit}
                disabled={!disposalDate || !actualProceeds}
                className="gap-2 bg-green-600 hover:bg-green-700 text-white"
              >
                <CheckCircle className="w-4 h-4" />
                Complete Disposal
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
