"use client"

import { memo, useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"
import type { FilterState, StateHeatmapData } from "@/lib/types"
import { loadHeatmap } from "@/lib/data-loader"

interface RegionalHeatmapProps {
  filters: FilterState
}

export const RegionalHeatmap = memo(function RegionalHeatmap({ filters }: RegionalHeatmapProps) {
  const [stateHeatmapData, setStateHeatmapData] = useState<StateHeatmapData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)
        setError(null)
        const data = await loadHeatmap(filters)
        setStateHeatmapData(data)
      } catch (err: any) {
        console.error("Error loading heatmap data:", err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [filters])

  const getColor = (value: number) => {
    if (value >= 85) return "bg-green-600"
    if (value >= 70) return "bg-yellow-600"
    if (value >= 55) return "bg-orange-600"
    return "bg-red-600"
  }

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
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle>Regional Equity & Coverage</CardTitle>
        <CardDescription>State-wise enrolment and update compliance</CardDescription>
      </CardHeader>
      <CardContent>
        {stateHeatmapData.length > 0 ? (
          <div className="space-y-3 max-h-96 overflow-y-auto">
          {stateHeatmapData.map((state) => (
            <div key={state.state} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{state.state}</span>
                <span className="text-xs text-muted-foreground">
                  Enrolment: {state.enrolmentDensity}% | Compliance: {state.updateCompliance}%
                </span>
              </div>
              <div className="flex gap-2 h-8">
                <div
                  className={`flex-1 rounded ${getColor(state.enrolmentDensity)} flex items-center justify-center text-xs font-semibold text-white`}
                >
                  {state.enrolmentDensity}%
                </div>
                <div
                  className={`flex-1 rounded ${getColor(state.updateCompliance)} flex items-center justify-center text-xs font-semibold text-white`}
                >
                  {state.updateCompliance}%
                </div>
              </div>
            </div>
          ))}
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
