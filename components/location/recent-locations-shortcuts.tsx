"use client"

import { useState, useEffect } from "react"
import { Clock, TrendingUp, MapPin } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface RecentLocation {
  location_node_id: number
  location_name: string
  location_type: string
  full_path: string
  used_at: string
  usage_count: number
}

interface RecentLocationsShortcutsProps {
  context?: string
  onSelect: (locationNodeId: number, fullPath: string) => void
}

export function RecentLocationsShortcuts({ context = "asset_create", onSelect }: RecentLocationsShortcutsProps) {
  const [recentLocations, setRecentLocations] = useState<RecentLocation[]>([])
  const [frequentLocations, setFrequentLocations] = useState<RecentLocation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchLocations()
  }, [context])

  const fetchLocations = async () => {
    try {
      setLoading(true)

      const [recentRes, frequentRes] = await Promise.all([
        fetch(`/api/location-history/recent?context=${context}&limit=5`),
        fetch(`/api/location-history/frequent?context=${context}&limit=5`),
      ])

      const recentData = await recentRes.json()
      const frequentData = await frequentRes.json()

      if (recentData.success) {
        setRecentLocations(recentData.data)
      }
      if (frequentData.success) {
        setFrequentLocations(frequentData.data)
      }
    } catch (error) {
      console.error("[v0] Error fetching location shortcuts:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSelectLocation = (location: RecentLocation) => {
    onSelect(location.location_node_id, location.full_path)
  }

  if (loading) {
    return (
      <Card className="p-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="h-4 w-4 animate-spin" />
          Loading shortcuts...
        </div>
      </Card>
    )
  }

  if (recentLocations.length === 0 && frequentLocations.length === 0) {
    return null
  }

  return (
    <Card className="p-4">
      <Tabs defaultValue="recent" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="recent" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Recent
          </TabsTrigger>
          <TabsTrigger value="frequent" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Frequent
          </TabsTrigger>
        </TabsList>

        <TabsContent value="recent" className="space-y-2 mt-4">
          {recentLocations.length > 0 ? (
            recentLocations.map((location) => (
              <Button
                key={location.location_node_id}
                variant="outline"
                className="w-full justify-start h-auto py-2 px-3 bg-transparent"
                onClick={() => handleSelectLocation(location)}
              >
                <div className="flex items-start gap-2 w-full">
                  <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <div className="flex flex-col items-start text-left">
                    <span className="font-medium text-sm">{location.location_name}</span>
                    <span className="text-xs text-muted-foreground">{location.full_path}</span>
                  </div>
                </div>
              </Button>
            ))
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">No recent locations</p>
          )}
        </TabsContent>

        <TabsContent value="frequent" className="space-y-2 mt-4">
          {frequentLocations.length > 0 ? (
            frequentLocations.map((location) => (
              <Button
                key={location.location_node_id}
                variant="outline"
                className="w-full justify-start h-auto py-2 px-3 bg-transparent"
                onClick={() => handleSelectLocation(location)}
              >
                <div className="flex items-start gap-2 w-full">
                  <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <div className="flex flex-col items-start text-left flex-1">
                    <div className="flex items-center justify-between w-full">
                      <span className="font-medium text-sm">{location.location_name}</span>
                      <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                        {location.usage_count}x
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">{location.full_path}</span>
                  </div>
                </div>
              </Button>
            ))
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">No frequent locations</p>
          )}
        </TabsContent>
      </Tabs>
    </Card>
  )
}
