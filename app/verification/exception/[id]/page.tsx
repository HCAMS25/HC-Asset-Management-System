"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Sidebar from "@/components/sidebar"
import DashboardHeader from "@/components/dashboard-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, MapPin, User } from "lucide-react"
import Image from "next/image"

export default function ExceptionResolution() {
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [resolutionAction, setResolutionAction] = useState("")
  const [adminRemarks, setAdminRemarks] = useState("")

  // Sample exception data
  const exception = {
    assetId: "AST-003",
    assetName: "Toyota Hilux Van",
    expectedLocation: "Vehicle Bay A",
    custodian: "Mr. John Doe",
    fieldOfficer: "Jane Smith",
    fieldNote: "Room 102 was empty. Custodian says moved to Store.",
    photoUrl: "/empty-room.png",
    reportDate: "2025-01-20",
  }

  const handleCommit = () => {
    if (!resolutionAction || !adminRemarks) {
      alert("Please select a resolution action and provide remarks.")
      return
    }

    console.log("[v0] Exception resolved:", {
      assetId: exception.assetId,
      action: resolutionAction,
      remarks: adminRemarks,
    })

    alert("Exception resolution committed successfully!")
    router.back()
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <main className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <div className="flex-1 overflow-auto">
          <div className="p-6 max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={() => router.back()}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-foreground">Exception Resolution</h1>
                <p className="text-muted-foreground mt-1">Review and resolve asset verification exception</p>
              </div>
            </div>

            {/* Split View */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Panel - Field Report */}
              <Card>
                <CardHeader>
                  <CardTitle>Field Report</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-muted-foreground">Asset Information</Label>
                    <div className="space-y-1">
                      <p className="font-semibold text-foreground">{exception.assetName}</p>
                      <p className="text-sm text-muted-foreground">{exception.assetId}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-muted-foreground flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Expected Location
                    </Label>
                    <p className="text-sm text-foreground">{exception.expectedLocation}</p>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-muted-foreground flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Custodian
                    </Label>
                    <p className="text-sm text-foreground">{exception.custodian}</p>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-muted-foreground">Field Officer's Note</Label>
                    <div className="p-3 bg-muted/30 rounded-lg border border-border">
                      <p className="text-sm text-foreground italic">"{exception.fieldNote}"</p>
                      <p className="text-xs text-muted-foreground mt-2">
                        - {exception.fieldOfficer}, {exception.reportDate}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-muted-foreground">Photo Evidence</Label>
                    <div className="relative w-full h-64 bg-muted rounded-lg overflow-hidden">
                      <Image
                        src={exception.photoUrl || "/placeholder.svg"}
                        alt="Field photo"
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Right Panel - Decision Panel */}
              <Card>
                <CardHeader>
                  <CardTitle>Decision Panel</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label className="text-muted-foreground">Asset</Label>
                    <p className="font-semibold text-foreground text-lg">
                      {exception.assetName} ({exception.assetId})
                    </p>
                  </div>

                  <div className="space-y-3">
                    <Label className="font-semibold text-foreground">Resolution Actions *</Label>
                    <div className="space-y-2">
                      <label className="flex items-start gap-3 p-3 border border-border rounded-lg cursor-pointer hover:bg-muted/30 transition-colors">
                        <input
                          type="radio"
                          name="resolution"
                          value="update-location"
                          checked={resolutionAction === "update-location"}
                          onChange={(e) => setResolutionAction(e.target.value)}
                          className="mt-1"
                        />
                        <div>
                          <p className="font-medium text-foreground">Update Location</p>
                          <p className="text-xs text-muted-foreground">Asset is misplaced, update location records</p>
                        </div>
                      </label>

                      <label className="flex items-start gap-3 p-3 border border-border rounded-lg cursor-pointer hover:bg-muted/30 transition-colors">
                        <input
                          type="radio"
                          name="resolution"
                          value="mark-lost"
                          checked={resolutionAction === "mark-lost"}
                          onChange={(e) => setResolutionAction(e.target.value)}
                          className="mt-1"
                        />
                        <div>
                          <p className="font-medium text-foreground">Mark as Lost/Stolen</p>
                          <p className="text-xs text-muted-foreground">Triggers disposal workflow</p>
                        </div>
                      </label>

                      <label className="flex items-start gap-3 p-3 border border-border rounded-lg cursor-pointer hover:bg-muted/30 transition-colors">
                        <input
                          type="radio"
                          name="resolution"
                          value="re-verify"
                          checked={resolutionAction === "re-verify"}
                          onChange={(e) => setResolutionAction(e.target.value)}
                          className="mt-1"
                        />
                        <div>
                          <p className="font-medium text-foreground">Flag for Re-verification</p>
                          <p className="text-xs text-muted-foreground">Send back to field for another check</p>
                        </div>
                      </label>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="remarks">Admin Remarks *</Label>
                    <Textarea
                      id="remarks"
                      placeholder="Enter detailed remarks about the resolution..."
                      rows={6}
                      value={adminRemarks}
                      onChange={(e) => setAdminRemarks(e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Footer Action */}
            <div className="flex justify-end">
              <Button size="lg" onClick={handleCommit} disabled={!resolutionAction || !adminRemarks}>
                Commit Resolution
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
