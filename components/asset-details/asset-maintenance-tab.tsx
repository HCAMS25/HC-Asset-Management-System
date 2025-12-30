"use client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus } from "lucide-react"

interface AssetMaintenanceTabProps {
  asset: any
}

export default function AssetMaintenanceTab({ asset }: AssetMaintenanceTabProps) {
  // Sample maintenance logs
  const maintenanceLogs = [
    {
      id: 1,
      date: "2024-01-20",
      type: "Preventive Maintenance",
      description: "Air filter replacement and system inspection",
      cost: 15000,
      status: "Completed",
      technician: "Mr. Joseph Adebayo",
    },
    {
      id: 2,
      date: "2024-01-05",
      type: "Repairs",
      description: "Thermostat recalibration and pressure test",
      cost: 25000,
      status: "Completed",
      technician: "Ms. Folake Okafor",
    },
    {
      id: 3,
      date: "2023-12-15",
      type: "Inspection",
      description: "Annual compliance inspection",
      cost: 0,
      status: "Completed",
      technician: "Mr. Chukwu Eze",
    },
  ]

  return (
    <div className="space-y-4">
      {/* Add Maintenance Note */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Add Maintenance Note</CardTitle>
          <CardDescription>Record maintenance, repairs, or inspections</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground">Maintenance Type</label>
              <select className="mt-2 w-full px-3 py-2 border border-border rounded-md bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                <option>Select type...</option>
                <option>Preventive Maintenance</option>
                <option>Repairs</option>
                <option>Inspection</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Description</label>
              <textarea
                placeholder="Enter maintenance details..."
                className="mt-2 w-full px-3 py-2 border border-border rounded-md bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary min-h-24 resize-none"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Cost (₦)</label>
              <input
                type="number"
                placeholder="0.00"
                className="mt-2 w-full px-3 py-2 border border-border rounded-md bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <Button className="w-full gap-2">
              <Plus className="w-4 h-4" />
              Add Note
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Maintenance Log */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Maintenance Log</CardTitle>
          <CardDescription>Historical maintenance records</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {maintenanceLogs.map((log) => (
              <div key={log.id} className="border border-border rounded-lg p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-foreground">{log.type}</h3>
                      <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                        {log.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{log.description}</p>
                  </div>
                  <p className="text-sm text-muted-foreground whitespace-nowrap">{log.date}</p>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <p className="text-muted-foreground">Technician: {log.technician}</p>
                  <p className="font-semibold text-foreground">Cost: ₦{log.cost.toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
