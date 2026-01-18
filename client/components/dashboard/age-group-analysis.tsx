"use client"

import { memo, useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import { Loader2 } from "lucide-react"
import type { FilterState, AgeGroupData } from "@/lib/types"
import { loadAgeGroups } from "@/lib/data-loader"

interface AgeGroupAnalysisProps {
  filters: FilterState
}

export const AgeGroupAnalysis = memo(function AgeGroupAnalysis({ filters }: AgeGroupAnalysisProps) {
  const [ageGroupData, setAgeGroupData] = useState<AgeGroupData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)
        setError(null)
        const data = await loadAgeGroups(filters)
        setAgeGroupData(data)
      } catch (err: any) {
        console.error("Error loading age group data:", err)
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

  const formatNumber = (num: number) => {
    if (num >= 1000000000) return (num / 1000000000).toFixed(1) + "B"
    if (num >= 1000000) return (num / 1000000).toFixed(0) + "M"
    if (num >= 1000) return (num / 1000).toFixed(1) + "K"
    return num.toLocaleString()
  }

  return (
    <Card className="bg-card border-border overflow-hidden">
      <CardHeader>
        <CardTitle>Age-Group Behavior Analysis</CardTitle>
        <CardDescription>Enrolment vs Updates by age group</CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        {ageGroupData.some((d) => d.enrolments > 0 || d.biometric > 0 || d.demographic > 0) ? (
          <div className="w-full overflow-hidden min-w-0">
        <ResponsiveContainer width="100%" height={300}>
              <BarChart data={ageGroupData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="ageGroup" 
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
                  formatter={(value: any) => formatNumber(value)}
            />
            <Legend />
                <Bar dataKey="enrolments" fill="hsl(var(--primary))" name="Enrolments" />
                <Bar dataKey="biometric" fill="hsl(var(--chart-2))" name="Biometric Updates" />
                <Bar dataKey="demographic" fill="hsl(var(--chart-3))" name="Demographic Updates" />
          </BarChart>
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
