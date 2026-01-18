"use client"

import { memo, useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { Loader2 } from "lucide-react"
import type { FilterState } from "@/lib/types"
import { loadTimeSeries } from "@/lib/data-loader"

interface SeasonalImpactProps {
  filters: FilterState
}

export const SeasonalImpact = memo(function SeasonalImpact({ filters }: SeasonalImpactProps) {
  const [seasonalData, setSeasonalData] = useState<Array<{ month: string; activity: number }>>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)
        setError(null)
        const timeSeries = await loadTimeSeries(filters)
        // Transform to seasonal format and filter out invalid data
        const seasonal = timeSeries
          .map((item) => ({
            month: item.month,
            activity: (item.enrolments || 0) + (item.biometricUpdates || 0) + (item.demographicUpdates || 0),
          }))
          .filter((item) => item.activity !== null && item.activity !== undefined && !isNaN(item.activity))
        // Sort by month to ensure proper line connection
        const monthOrder = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
        seasonal.sort((a, b) => monthOrder.indexOf(a.month) - monthOrder.indexOf(b.month))
        setSeasonalData(seasonal)
      } catch (err: any) {
        console.error("Error loading seasonal data:", err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [filters])

  if (loading) {
    return (
      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <div className="h-[300px] flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <div className="h-[300px] flex items-center justify-center text-destructive">
            {error}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-card border-border overflow-hidden">
      <CardHeader>
        <CardTitle>Seasonal & Policy Impact</CardTitle>
        <CardDescription>Monthly activity trends</CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        {seasonalData.length > 0 ? (
          <div className="w-full overflow-hidden min-w-0">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart 
                data={seasonalData} 
                margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="month" 
                  stroke="hsl(var(--muted-foreground))"
                  tick={{ fontSize: 12 }}
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))"
                  width={70}
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) => {
                    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`
                    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`
                    return value.toString()
                  }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                  }}
                  formatter={(value: any) => {
                    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`
                    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`
                    return value.toLocaleString()
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="activity"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  dot={{ fill: "#3b82f6", r: 5, strokeWidth: 2, stroke: "#fff" }}
                  activeDot={{ r: 7 }}
                  connectNulls={true}
                  isAnimationActive={true}
                  name="Total Activity"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-[300px] flex items-center justify-center text-muted-foreground">
            No data available for the selected filters
          </div>
        )}
      </CardContent>
    </Card>
  )
})
