"use client"

import { useRealtimeConnection } from "@/hooks/use-realtime"
import { Wifi, WifiOff } from "lucide-react"
import { Badge } from "@/components/ui/badge"

export function RealtimeIndicator() {
  const { isConnected, connectionError } = useRealtimeConnection()

  return (
    <Badge variant={isConnected ? "default" : "destructive"} className="gap-1.5">
      {isConnected ? (
        <>
          <Wifi className="w-3 h-3" />
          Live
        </>
      ) : (
        <>
          <WifiOff className="w-3 h-3" />
          Offline
        </>
      )}
    </Badge>
  )
}
