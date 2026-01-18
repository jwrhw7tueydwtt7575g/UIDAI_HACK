"use client"

import { memo, useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import { Users, TrendingUp, Loader2 } from "lucide-react"
import type { FilterState, KPIs, TimeSeriesDataPoint } from "@/lib/types"
import { loadKPIs, loadTimeSeries } from "@/lib/data-loader"

interface LifecycleDashboardProps {
  filters: FilterState
}

export const LifecycleDashboard = memo(function LifecycleDashboard({ filters }: LifecycleDashboardProps) {
  const [kpis, setKPIs] = useState<KPIs | null>(null)
  const [timeSeriesData, setTimeSeriesData] = useState<TimeSeriesDataPoint[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)
        setError(null)
        const [kpisData, timeSeries] = await Promise.all([
          loadKPIs(filters),
          loadTimeSeries(filters),
        ])
        // Filter and clean data, then sort by month to ensure proper line connection
        const monthOrder = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
        const cleanedTimeSeries = timeSeries
          .map((item) => ({
            month: item.month,
            enrolments: item.enrolments || 0,
            biometricUpdates: item.biometricUpdates || 0,
            demographicUpdates: item.demographicUpdates || 0,
          }))
          .filter((item) => 
            (item.enrolments !== null && item.enrolments !== undefined) ||
            (item.biometricUpdates !== null && item.biometricUpdates !== undefined) ||
            (item.demographicUpdates !== null && item.demographicUpdates !== undefined)
          )
        const sortedTimeSeries = [...cleanedTimeSeries].sort((a, b) => monthOrder.indexOf(a.month) - monthOrder.indexOf(b.month))
        setKPIs(kpisData)
        setTimeSeriesData(sortedTimeSeries)
      } catch (err: any) {
        console.error("Error loading lifecycle data:", err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [filters])

  const formatNumber = (num: number) => {
    if (num >= 1000000000) return (num / 1000000000).toFixed(1) + "B"
    if (num >= 1000000) return (num / 1000000).toFixed(0) + "M"
    if (num >= 1000) return (num / 1000).toFixed(1) + "K"
    return num.toLocaleString()
  }

  const calculateChange = (current: number, previous: number) => {
    if (previous === 0) return 0
    return ((current - previous) / previous) * 100
  }

  const enrolmentsChange =
    timeSeriesData.length >= 2
      ? calculateChange(
          timeSeriesData[timeSeriesData.length - 1].enrolments,
          timeSeriesData[0].enrolments
        )
      : 0

  const biometricChange =
    timeSeriesData.length >= 2
      ? calculateChange(
          timeSeriesData[timeSeriesData.length - 1].biometricUpdates,
          timeSeriesData[0].biometricUpdates
        )
      : 0

  const demographicChange =
    timeSeriesData.length >= 2
      ? calculateChange(
          timeSeriesData[timeSeriesData.length - 1].demographicUpdates,
          timeSeriesData[0].demographicUpdates
        )
      : 0

  if (loading) {
    return (
      <div>
        <div className="grid gap-4 mb-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="bg-card border-border">
              <CardContent className="p-6">
                <div className="flex items-center justify-center h-20">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="h-[300px] flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error || !kpis) {
    return (
      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <div className="h-[300px] flex items-center justify-center text-destructive">
            {error || "Failed to load data"}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div>
      {/* KPI Cards */}
      <div className="grid gap-4 mb-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Users className="h-4 w-4" />
              Total Enrolments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(kpis.totalEnrolments)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {enrolmentsChange >= 0 ? "+" : ""}
              {enrolmentsChange.toFixed(1)}% from first month
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Biometric Updates
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(kpis.biometricUpdates)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {biometricChange >= 0 ? "+" : ""}
              {biometricChange.toFixed(1)}% from first month
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Demographic Updates
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(kpis.demographicUpdates)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {demographicChange >= 0 ? "+" : ""}
              {demographicChange.toFixed(1)}% from first month
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Update Ratio</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(kpis.updateToEnrolmentRatio * 100).toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground mt-1">Updates per Enrolment</p>
          </CardContent>
        </Card>
      </div>

      {/* Time Series Chart */}
      <Card className="bg-card border-border overflow-hidden">
        <CardHeader>
          <CardTitle>Enrolment vs Updates Trend</CardTitle>
          <CardDescription>
            {timeSeriesData.length > 0
              ? `${timeSeriesData.length} months of data`
              : "No data available"}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          {timeSeriesData.length > 0 ? (
            <div className="w-full overflow-hidden min-w-0">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart 
                  data={timeSeriesData} 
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
                    formatter={(value: any) => formatNumber(value)}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="enrolments"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    dot={{ fill: "#3b82f6", r: 5, strokeWidth: 2, stroke: "#fff" }}
                    activeDot={{ r: 7 }}
                    connectNulls={true}
                    isAnimationActive={true}
                    name="Enrolments"
                  />
                  <Line
                    type="monotone"
                    dataKey="biometricUpdates"
                    stroke="#f59e0b"
                    strokeWidth={3}
                    dot={{ fill: "#f59e0b", r: 5, strokeWidth: 2, stroke: "#fff" }}
                    activeDot={{ r: 7 }}
                    connectNulls={true}
                    isAnimationActive={true}
                    name="Biometric Updates"
                  />
                  <Line
                    type="monotone"
                    dataKey="demographicUpdates"
                    stroke="#10b981"
                    strokeWidth={3}
                    dot={{ fill: "#10b981", r: 5, strokeWidth: 2, stroke: "#fff" }}
                    activeDot={{ r: 7 }}
                    connectNulls={true}
                    isAnimationActive={true}
                    name="Demographic Updates"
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
    </div>
  )
})
