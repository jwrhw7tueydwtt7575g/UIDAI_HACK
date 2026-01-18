"use client"

import { memo, useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts"
import { Loader2 } from "lucide-react"
import type { FilterState, ForecastData } from "@/lib/types"
import { loadForecasts } from "@/lib/data-loader"

interface ForecastChartsProps {
  filters: FilterState
}

export const ForecastCharts = memo(function ForecastCharts({ filters }: ForecastChartsProps) {
  const [forecastData, setForecastData] = useState<{
    biometric: ForecastData[]
    demographic: ForecastData[]
    enrolments: ForecastData[]
  }>({
    biometric: [],
    demographic: [],
    enrolments: [],
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)
        setError(null)
        const data = await loadForecasts(filters)
        setForecastData(data)
      } catch (err: any) {
        console.error("Error loading forecast data:", err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [filters])

  const transformForecastData = (data: ForecastData[]) => {
    const grouped = new Map<string, ForecastData[]>()

    data.forEach((item) => {
      const date = item.date.split("T")[0]
      if (!grouped.has(date)) {
        grouped.set(date, [])
      }
      grouped.get(date)!.push(item)
    })

    return Array.from(grouped.entries())
      .map(([date, items]) => {
        return {
          date: new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
          forecast: items.reduce((sum, i) => sum + (i.forecast || 0), 0) / items.length,
          lower: items.reduce((sum, i) => sum + (i.forecast_lower || 0), 0) / items.length,
          upper: items.reduce((sum, i) => sum + (i.forecast_upper || 0), 0) / items.length,
          actual: items[0].actual,
        }
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 12)
  }

  const enrolmentsData = useMemo(
    () => transformForecastData(forecastData.enrolments),
    [forecastData.enrolments]
  )
  const biometricData = useMemo(
    () => transformForecastData(forecastData.biometric),
    [forecastData.biometric]
  )
  const demographicData = useMemo(
    () => transformForecastData(forecastData.demographic),
    [forecastData.demographic]
  )

  const hasData = (data: typeof enrolmentsData) => data.length > 0

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="bg-card border-border">
              <CardContent className="p-6">
                <div className="h-[250px] flex items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <div className="h-[250px] flex items-center justify-center text-destructive">
            {error}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Enrolments Forecast */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-base">Enrolment Forecast</CardTitle>
            <CardDescription>3-month ahead prediction (95% CI)</CardDescription>
          </CardHeader>
          <CardContent>
            {hasData(enrolmentsData) ? (
            <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={enrolmentsData}>
                <defs>
                  <linearGradient id="colorForecast1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="forecast"
                  stroke="hsl(var(--primary))"
                  fill="url(#colorForecast1)"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="lower"
                  stroke="hsl(var(--primary))"
                  strokeDasharray="5 5"
                  strokeWidth={1}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="upper"
                  stroke="hsl(var(--primary))"
                  strokeDasharray="5 5"
                  strokeWidth={1}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                No forecast data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Biometric Forecast */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-base">Biometric Forecast</CardTitle>
            <CardDescription>3-month ahead prediction</CardDescription>
          </CardHeader>
          <CardContent>
            {hasData(biometricData) ? (
            <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={biometricData}>
                <defs>
                  <linearGradient id="colorForecast2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="forecast"
                  stroke="hsl(var(--chart-2))"
                  fill="url(#colorForecast2)"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="lower"
                  stroke="hsl(var(--chart-2))"
                  strokeDasharray="5 5"
                  strokeWidth={1}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="upper"
                  stroke="hsl(var(--chart-2))"
                  strokeDasharray="5 5"
                  strokeWidth={1}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                No forecast data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Demographic Forecast */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-base">Demographic Forecast</CardTitle>
            <CardDescription>3-month ahead prediction</CardDescription>
          </CardHeader>
          <CardContent>
            {hasData(demographicData) ? (
            <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={demographicData}>
                <defs>
                  <linearGradient id="colorForecast3" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-3))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--chart-3))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="forecast"
                  stroke="hsl(var(--chart-3))"
                  fill="url(#colorForecast3)"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="lower"
                  stroke="hsl(var(--chart-3))"
                  strokeDasharray="5 5"
                  strokeWidth={1}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="upper"
                  stroke="hsl(var(--chart-3))"
                  strokeDasharray="5 5"
                  strokeWidth={1}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                No forecast data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
})
