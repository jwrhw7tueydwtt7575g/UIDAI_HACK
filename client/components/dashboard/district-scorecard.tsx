"use client"

import { memo, useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, Loader2 } from "lucide-react"
import type { FilterState, DistrictPerformance } from "@/lib/types"
import { loadDistricts } from "@/lib/data-loader"

interface DistrictScorecardProps {
  filters: FilterState
}

export const DistrictScorecard = memo(function DistrictScorecard({ filters }: DistrictScorecardProps) {
  const [districtPerformanceData, setDistrictPerformanceData] = useState<DistrictPerformance[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)
        setError(null)
        const data = await loadDistricts(filters, 20)
        setDistrictPerformanceData(data)
      } catch (err: any) {
        console.error("Error loading district data:", err)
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
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle>District Performance</CardTitle>
        <CardDescription>Top performing districts leaderboard</CardDescription>
      </CardHeader>
      <CardContent>
        {districtPerformanceData.length > 0 ? (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {districtPerformanceData.map((item) => (
            <div key={item.district} className="p-3 bg-muted/30 rounded-lg border border-border/50">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold text-primary">#{item.rank}</span>
                  <div>
                    <p className="font-medium text-sm">{item.district}</p>
                    <p className="text-xs text-muted-foreground">{item.state}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold">{item.compositeScore.toFixed(1)}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" /> Score
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="bg-background/50 p-2 rounded">
                  <p className="text-muted-foreground">Enrolment</p>
                  <p className="font-semibold">{item.enrolmentCoverage}%</p>
                </div>
                <div className="bg-background/50 p-2 rounded">
                  <p className="text-muted-foreground">Update Freq</p>
                  <p className="font-semibold">{item.updateFrequency}%</p>
                </div>
                <div className="bg-background/50 p-2 rounded">
                  <p className="text-muted-foreground">Consistency</p>
                  <p className="font-semibold">{item.consistency}%</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        ) : (
          <div className="h-[300px] flex items-center justify-center text-muted-foreground">
            No district performance data available
          </div>
        )}
      </CardContent>
    </Card>
  )
})
