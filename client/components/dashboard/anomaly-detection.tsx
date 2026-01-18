"use client"

import { useState, useEffect, useMemo, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlertCircle, Loader2 } from "lucide-react"
import { PieChart, Pie, Cell, Legend, ResponsiveContainer, Tooltip, LineChart, Line, XAxis, YAxis, CartesianGrid, BarChart, Bar } from "recharts"
import type { FilterState, Anomaly } from "@/lib/types"
import { loadAnomalies, loadAnomalySummary } from "@/lib/data-loader"

interface AnomalyDetectionProps {
  filters: FilterState
}

export function AnomalyDetection({ filters }: AnomalyDetectionProps) {
  const [page, setPage] = useState(1)
  const itemsPerPage = 10
  const [anomalies, setAnomalies] = useState<Anomaly[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [anomalySummary, setAnomalySummary] = useState<any>(null)
  // Separate state for chart aggregation data (larger dataset)
  const [chartAnomalies, setChartAnomalies] = useState<Anomaly[]>([])
  const [loadingCharts, setLoadingCharts] = useState(false)
  
  // Track previous filters to detect changes
  const prevFiltersRef = useRef<string>("")

  // Reset page to 1 when filters change (but not when page changes)
  useEffect(() => {
    // Serialize filters to detect changes
    const filtersKey = JSON.stringify({
      startDate: filters.dateRange?.start?.toISOString(),
      endDate: filters.dateRange?.end?.toISOString(),
      states: filters.states?.sort().join(","),
      districts: filters.districts?.sort().join(","),
      anomalyTypes: filters.anomalyTypes?.sort().join(","),
      anomalySeverities: filters.anomalySeverities?.sort().join(","),
    })

    // If filters changed (and it's not the initial render), reset page
    if (prevFiltersRef.current && prevFiltersRef.current !== filtersKey) {
      setPage(1)
    }
    prevFiltersRef.current = filtersKey
  }, [filters])

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)
        setError(null)
        const offset = (page - 1) * itemsPerPage
        const result = await loadAnomalies(filters, itemsPerPage, offset)
        setAnomalies(result.data)
        setTotal(result.total)
      } catch (err: any) {
        console.error("Error loading anomalies:", err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [filters, page])

  useEffect(() => {
    loadAnomalySummary()
      .then(setAnomalySummary)
      .catch(() => {
        // Ignore errors
      })
  }, [])

  // Load filtered anomalies for chart aggregation (separate from pagination)
  useEffect(() => {
    async function loadChartData() {
      try {
        setLoadingCharts(true)
        // Clear old data while loading to prevent showing stale charts
        setChartAnomalies([])
        // Load up to 1000 anomalies for accurate chart aggregation
        const result = await loadAnomalies(filters, 1000, 0)
        setChartAnomalies(result.data)
      } catch (err: any) {
        console.error("Error loading chart data:", err)
        // Don't set error state, just use empty array
        setChartAnomalies([])
      } finally {
        setLoadingCharts(false)
      }
    }

    loadChartData()
  }, [
    // Serialize filters to ensure proper change detection
    filters.dateRange?.start?.toISOString(),
    filters.dateRange?.end?.toISOString(),
    filters.states?.join(","),
    filters.districts?.join(","),
    filters.anomalyTypes?.join(","),
    filters.anomalySeverities?.join(","),
  ]) // Only trigger on filter changes, not page changes

  const getSeverityColor = (severity: string) => {
    switch (severity?.toLowerCase()) {
      case "critical":
        return "bg-red-900/20 border-red-700"
      case "high":
        return "bg-orange-900/20 border-orange-700"
      case "medium":
        return "bg-yellow-900/20 border-yellow-700"
      default:
        return "bg-blue-900/20 border-blue-700"
    }
  }

  const getPieChartColor = (severity: string): string => {
    switch (severity?.toLowerCase()) {
      case "critical":
        return "#ef4444" // red-500
      case "high":
        return "#f97316" // orange-500
      case "medium":
        return "#eab308" // yellow-500
      default:
        return "#3b82f6" // blue-500
    }
  }

  const pieChartData = useMemo(() => {
    // Don't show chart if loading (to prevent stale data)
    if (loadingCharts) return []
    
    // Use filtered chart anomalies for accurate aggregation
    const dataSource = chartAnomalies.length > 0 ? chartAnomalies : (anomalies.length > 0 ? anomalies : [])
    
    if (dataSource.length > 0) {
      // Aggregate from filtered anomalies
      const severityCounts: Record<string, number> = {}
      dataSource.forEach((anomaly) => {
        const severity = anomaly.anomaly_severity || "low"
        severityCounts[severity] = (severityCounts[severity] || 0) + 1
      })

      return Object.entries(severityCounts).map(([severity, count]) => ({
        name: severity.charAt(0).toUpperCase() + severity.slice(1),
        value: count,
        color: getPieChartColor(severity),
      }))
    }

    // Don't fallback to static summary - only show filtered data
    return []
  }, [chartAnomalies, anomalies, loadingCharts])

  // Aggregate anomalies by month for trend chart
  const trendData = useMemo(() => {
    // Don't show chart if loading (to prevent stale data)
    if (loadingCharts) return []
    
    // Use filtered chart anomalies for accurate aggregation
    const dataSource = chartAnomalies.length > 0 ? chartAnomalies : (anomalies.length > 0 ? anomalies : [])
    if (dataSource.length === 0) return []

    const monthOrder = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    const monthCounts: Record<string, { count: number; sortKey: number }> = {}

    dataSource.forEach((anomaly) => {
      try {
        const date = new Date(anomaly.date)
        if (isNaN(date.getTime())) return // Skip invalid dates
        
        const month = date.getMonth() // 0-11
        const monthName = monthOrder[month]
        const year = date.getFullYear()
        const key = `${monthName} ${year}`
        const sortKey = year * 100 + month // For proper sorting
        
        if (!monthCounts[key]) {
          monthCounts[key] = { count: 0, sortKey }
        }
        monthCounts[key].count += 1
      } catch {
        // Skip invalid dates
      }
    })

    // Convert to array and sort chronologically
    const trendArray = Object.entries(monthCounts).map(([month, data]) => ({
      month,
      count: data.count,
      sortKey: data.sortKey,
    }))

    // Sort by sortKey (chronological order)
    trendArray.sort((a, b) => a.sortKey - b.sortKey)

    // Remove sortKey from final data
    return trendArray.map(({ month, count }) => ({ month, count }))
  }, [chartAnomalies, anomalies, loadingCharts])

  // Aggregate anomalies by state for bar chart
  const stateData = useMemo(() => {
    // Don't show chart if loading (to prevent stale data)
    if (loadingCharts) return []
    
    // Use filtered chart anomalies for accurate aggregation
    const dataSource = chartAnomalies.length > 0 ? chartAnomalies : (anomalies.length > 0 ? anomalies : [])
    if (dataSource.length === 0) return []

    const stateCounts: Record<string, number> = {}
    dataSource.forEach((anomaly) => {
      const state = anomaly.state || "Unknown"
      stateCounts[state] = (stateCounts[state] || 0) + 1
    })

    // Convert to array, sort by count (descending), and take top 15
    const stateArray = Object.entries(stateCounts)
      .map(([state, count]) => ({ state, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 15)

    return stateArray
  }, [chartAnomalies, anomalies, loadingCharts])

  const totalPages = Math.ceil(total / itemsPerPage)

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr)
      return date.toLocaleDateString()
    } catch {
      return dateStr
    }
  }

  if (loading && anomalies.length === 0) {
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
        <CardTitle>Anomaly Intelligence</CardTitle>
        <CardDescription>
          {total > 0 ? `${total} anomalies detected` : "No anomalies found"}
          {anomalySummary && ` • Total: ${anomalySummary.total_anomalies}`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {anomalies.length > 0 ? (
          <>
            <div className="space-y-2 max-h-96 overflow-y-auto mb-4">
              {anomalies.map((anomaly, index) => (
                <div
                  key={`${anomaly.state}-${anomaly.district}-${anomaly.date}-${index}`}
                  className={`p-3 rounded border ${getSeverityColor(anomaly.anomaly_severity)}`}
                >
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-medium text-sm">{anomaly.anomaly_type}</span>
                        <span className="text-xs opacity-75">{formatDate(anomaly.date)}</span>
                  </div>
                  <p className="text-xs opacity-80">
                        {anomaly.district}, {anomaly.state}
                        {anomaly.pincode && ` • ${anomaly.pincode}`}
                  </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs opacity-75">
                          Severity: {anomaly.anomaly_severity}
                        </span>
                        {anomaly.update_drop_pct && (
                          <span className="text-xs opacity-75">
                            Drop: {anomaly.update_drop_pct.toFixed(1)}%
                          </span>
                        )}
                      </div>
                </div>
              </div>
            </div>
          ))}
        </div>
            {loadingCharts && chartAnomalies.length === 0 ? (
              <div className="mt-6 mb-4">
                <h3 className="text-sm font-medium mb-3 text-muted-foreground">
                  Anomaly Distribution by Severity
                </h3>
                <div className="w-full overflow-hidden min-w-0 h-[300px] flex items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              </div>
            ) : pieChartData.length > 0 ? (
              <div className="mt-6 mb-4">
                <h3 className="text-sm font-medium mb-3 text-muted-foreground">
                  Anomaly Distribution by Severity
                </h3>
                <div className="w-full overflow-hidden min-w-0">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={pieChartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {pieChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                        }}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : null}
            {loadingCharts && chartAnomalies.length === 0 ? (
              <div className="mt-6 mb-4">
                <h3 className="text-sm font-medium mb-3 text-muted-foreground">
                  Anomaly Trends Over Time
                </h3>
                <div className="w-full overflow-hidden min-w-0 h-[300px] flex items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              </div>
            ) : trendData.length > 0 ? (
              <div className="mt-6 mb-4">
                <h3 className="text-sm font-medium mb-3 text-muted-foreground">
                  Anomaly Trends Over Time
                </h3>
                <div className="w-full overflow-hidden min-w-0">
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart 
                      data={trendData} 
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
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                        }}
                        formatter={(value: any) => [`${value} anomalies`, "Count"]}
                      />
                      <Line
                        type="monotone"
                        dataKey="count"
                        stroke="#ef4444"
                        strokeWidth={3}
                        dot={{ fill: "#ef4444", r: 5, strokeWidth: 2, stroke: "#fff" }}
                        activeDot={{ r: 7 }}
                        connectNulls={true}
                        isAnimationActive={true}
                        name="Anomalies"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : null}
            {loadingCharts && chartAnomalies.length === 0 ? (
              <div className="mt-6 mb-4">
                <h3 className="text-sm font-medium mb-3 text-muted-foreground">
                  Top States with Anomalies
                </h3>
                <div className="w-full overflow-hidden min-w-0 h-[300px] flex items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              </div>
            ) : stateData.length > 0 ? (
              <div className="mt-6 mb-4">
                <h3 className="text-sm font-medium mb-3 text-muted-foreground">
                  Top States with Anomalies
                </h3>
                <div className="w-full overflow-hidden min-w-0">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart 
                      data={stateData} 
                      margin={{ top: 5, right: 10, left: 0, bottom: 60 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis 
                        dataKey="state" 
                        stroke="hsl(var(--muted-foreground))"
                        tick={{ fontSize: 11 }}
                        angle={-45}
                        textAnchor="end"
                        height={80}
                      />
                      <YAxis 
                        stroke="hsl(var(--muted-foreground))"
                        width={70}
                        tick={{ fontSize: 12 }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                        }}
                        formatter={(value: any) => [`${value} anomalies`, "Count"]}
                      />
                      <Bar 
                        dataKey="count" 
                        fill="#3b82f6"
                        radius={[4, 4, 0, 0]}
                        name="Anomalies"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : null}
            {totalPages > 1 && (
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1 || loading}
                >
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages || loading}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="h-[300px] flex items-center justify-center text-muted-foreground">
            No anomalies found for the selected filters
          </div>
        )}
      </CardContent>
    </Card>
  )
}
