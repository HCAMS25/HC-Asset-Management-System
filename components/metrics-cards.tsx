"use client"

import { Card, CardContent } from "@/components/ui/card"
import { TrendingUp, Banknote, Calendar, AlertCircle } from "lucide-react"
import { CURRENCY } from "@/lib/constants"

export default function MetricsCards() {
  const metrics = [
    {
      title: "Total Assets",
      value: "2,547",
      icon: TrendingUp,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Net Book Value (NBV)",
      value: `${CURRENCY.SYMBOL}5.2M`,
      icon: Banknote,
      color: "text-accent",
      bgColor: "bg-accent/10",
    },
    {
      title: "Total Accumulated Depreciation",
      value: `${CURRENCY.SYMBOL}2.8M`,
      icon: Calendar,
      color: "text-secondary-foreground",
      bgColor: "bg-secondary/10",
    },
    {
      title: "Assets Under Maintenance",
      value: "143",
      icon: AlertCircle,
      color: "text-destructive",
      bgColor: "bg-destructive/10",
    },
    {
      title: "Pending Disposals",
      value: "28",
      icon: TrendingUp,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
      {metrics.map((metric, index) => {
        const Icon = metric.icon
        return (
          <Card key={index} className="cursor-pointer hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="space-y-2 flex-1">
                  <p className="text-sm font-medium text-muted-foreground">{metric.title}</p>
                  <p className="text-2xl font-bold text-foreground">{metric.value}</p>
                </div>
                <div className={`${metric.bgColor} p-3 rounded-lg`}>
                  <Icon className={`w-6 h-6 ${metric.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
