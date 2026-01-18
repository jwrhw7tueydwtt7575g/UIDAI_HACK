"use client"

import { Button } from "@/components/ui/button"
import { LifecycleDashboard } from "@/components/dashboard/lifecycle-dashboard"
import { AgeGroupAnalysis } from "@/components/dashboard/age-group-analysis"
import { RegionalHeatmap } from "@/components/dashboard/regional-heatmap"
import { UpdateNeglectDetection } from "@/components/dashboard/update-neglect"
import { SeasonalImpact } from "@/components/dashboard/seasonal-impact"
import { AnomalyDetection } from "@/components/dashboard/anomaly-detection"
import { DistrictScorecard } from "@/components/dashboard/district-scorecard"
import { ForecastCharts } from "@/components/dashboard/forecast-charts"
import { FilterPanel } from "@/components/dashboard/filter-panel"
import { InsightsPanel } from "@/components/dashboard/insights-panel"
import { Download, Moon, Sun } from "lucide-react"
import { useTheme } from "@/lib/theme-provider"
import { useState, useEffect } from "react"
import type { FilterState } from "@/lib/types"
import { loadFilterOptions } from "@/lib/data-loader"

export default function Dashboard() {
  const { theme, toggleTheme } = useTheme()

  // Filter state
  const [filters, setFilters] = useState<FilterState>({
    dateRange: { start: null, end: null },
    states: [],
    districts: [],
    ageGroups: [],
    anomalyTypes: [],
    anomalySeverities: [],
    metricTypes: [],
  })

  // Filter options state
  const [filterOptions, setFilterOptions] = useState<{
    states: string[]
    districts: string[]
    anomalyTypes: string[]
    anomalySeverities: string[]
  }>({
    states: [],
    districts: [],
    anomalyTypes: [],
    anomalySeverities: [],
  })

  const [loadingOptions, setLoadingOptions] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load filter options on mount
  useEffect(() => {
    async function loadOptions() {
      try {
        setLoadingOptions(true)
        setError(null)

        // Set default date range to last 6 months
        const end = new Date()
        const start = new Date()
        start.setMonth(start.getMonth() - 6)
        setFilters((prev) => ({
          ...prev,
          dateRange: { start, end },
        }))

        // Load filter options
        const options = await loadFilterOptions()
        setFilterOptions(options)
      } catch (err: any) {
        console.error("Error loading filter options:", err)
        setError(err.message || "Failed to load filter options.")
      } finally {
        setLoadingOptions(false)
      }
    }

    loadOptions()
  }, [])

  const handleExport = () => {
    alert("PDF export functionality would be implemented here")
  }

  if (loadingOptions) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="text-center max-w-md">
          <p className="text-destructive mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
              A
            </div>
            <div>
              <h1 className="text-2xl font-bold">UIDAI Analytics</h1>
              <p className="text-sm text-muted-foreground">Aadhaar Lifecycle Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={toggleTheme}>
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4 mr-2" />
              Export PDF
            </Button>
          </div>
        </div>
      </header>

      {/* Filters */}
      <FilterPanel
        filters={filters}
        onFiltersChange={setFilters}
        availableStates={filterOptions.states}
        availableDistricts={filterOptions.districts}
        availableAnomalyTypes={filterOptions.anomalyTypes}
        availableAnomalySeverities={filterOptions.anomalySeverities}
      />

      {/* Main Content */}
      <main className="p-6">
        <div className="space-y-6">
          {/* Lifecycle Dashboard */}
          <LifecycleDashboard filters={filters} />

          {/* Two-column layout */}
          <div className="grid gap-6 lg:grid-cols-2">
            <AgeGroupAnalysis filters={filters} />
            <RegionalHeatmap filters={filters} />
          </div>

          {/* Update Neglect & Anomalies */}
          <div className="grid gap-6 lg:grid-cols-2">
            <UpdateNeglectDetection filters={filters} />
            <AnomalyDetection filters={filters} />
          </div>

          {/* Seasonal & Performance */}
          <div className="grid gap-6 lg:grid-cols-2">
            <SeasonalImpact filters={filters} />
            <DistrictScorecard filters={filters} />
          </div>

          {/* Forecasts */}
          <ForecastCharts filters={filters} />

          {/* Insights */}
          <InsightsPanel />
        </div>
      </main>
    </div>
  )
}
