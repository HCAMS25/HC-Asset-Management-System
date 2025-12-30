"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

export default function AssetDistributionChart() {
  const data = [
    { location: "Head Office", assets: 456, verified: 420 },
    { location: "Regional Office A", assets: 389, verified: 345 },
    { location: "Regional Office B", assets: 312, verified: 280 },
    { location: "Field Station 1", assets: 234, verified: 189 },
    { location: "Field Station 2", assets: 156, verified: 111 },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Asset Distribution by Location</CardTitle>
        <CardDescription>Total vs Verified assets across locations</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis dataKey="location" tick={{ fontSize: 12 }} stroke="var(--color-muted-foreground)" />
            <YAxis stroke="var(--color-muted-foreground)" />
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--color-background)",
                border: "1px solid var(--color-border)",
                borderRadius: "0.5rem",
              }}
            />
            <Legend />
            <Bar dataKey="assets" fill="#5856ab" name="Total Assets" radius={[8, 8, 0, 0]} />
            <Bar dataKey="verified" fill="#6b7cd4" name="Verified" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
