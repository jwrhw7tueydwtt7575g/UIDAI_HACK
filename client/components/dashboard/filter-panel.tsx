"use client"

import { useState, useEffect, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MultiSelect } from "@/components/ui/multi-select"
import { X, Filter } from "lucide-react"
import type { FilterState } from "@/lib/types"
import { formatDate } from "@/lib/data-transform"

interface FilterPanelProps {
  filters: FilterState
  onFiltersChange: (filters: FilterState) => void
  availableStates: string[]
  availableDistricts: string[]
  availableAnomalyTypes: string[]
  availableAnomalySeverities: string[]
}

export function FilterPanel({
  filters,
  onFiltersChange,
  availableStates,
  availableDistricts,
  availableAnomalyTypes,
  availableAnomalySeverities,
}: FilterPanelProps) {
  const [dateRangePreset, setDateRangePreset] = useState<string>("6m")

  const updateFilter = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    onFiltersChange({ ...filters, [key]: value })
  }

  const handleDateRangePreset = (preset: string) => {
    setDateRangePreset(preset)
    const end = new Date()
    const start = new Date()
    
    switch (preset) {
      case "1m":
        start.setMonth(start.getMonth() - 1)
        break
      case "3m":
        start.setMonth(start.getMonth() - 3)
        break
      case "6m":
        start.setMonth(start.getMonth() - 6)
        break
      case "1y":
        start.setFullYear(start.getFullYear() - 1)
        break
      case "all":
        updateFilter("dateRange", { start: null, end: null })
        return
    }
    
    updateFilter("dateRange", { start, end })
  }

  const clearAllFilters = () => {
    onFiltersChange({
      dateRange: { start: null, end: null },
      states: [],
      districts: [],
      ageGroups: [],
      anomalyTypes: [],
      anomalySeverities: [],
      metricTypes: [],
    })
    setDateRangePreset("6m")
  }

  const activeFilterCount = useMemo(() => {
    let count = 0
    if (filters.dateRange.start || filters.dateRange.end) count++
    if (filters.states.length > 0) count++
    if (filters.districts.length > 0) count++
    if (filters.ageGroups.length > 0) count++
    if (filters.anomalyTypes.length > 0) count++
    if (filters.anomalySeverities.length > 0) count++
    if (filters.metricTypes.length > 0) count++
    return count
  }, [filters])

  return (
    <div className="border-b border-border bg-card/50">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Filters</span>
            {activeFilterCount > 0 && (
              <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full">
                {activeFilterCount} active
              </span>
            )}
          </div>
          {activeFilterCount > 0 && (
            <Button variant="ghost" size="sm" onClick={clearAllFilters}>
              <X className="h-4 w-4 mr-1" />
              Clear All
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Date Range */}
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground">Date Range</label>
            <Select value={dateRangePreset} onValueChange={handleDateRangePreset}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1m">Last 1 Month</SelectItem>
                <SelectItem value="3m">Last 3 Months</SelectItem>
                <SelectItem value="6m">Last 6 Months</SelectItem>
                <SelectItem value="1y">Last 1 Year</SelectItem>
                <SelectItem value="all">All Time</SelectItem>
              </SelectContent>
            </Select>
            {filters.dateRange.start && filters.dateRange.end && (
              <p className="text-xs text-muted-foreground">
                {formatDate(filters.dateRange.start)} to {formatDate(filters.dateRange.end)}
              </p>
            )}
          </div>

          {/* States */}
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground">States</label>
            <MultiSelect
              options={availableStates}
              selected={filters.states}
              onSelectionChange={(selected) => updateFilter("states", selected)}
              placeholder="All States"
            />
          </div>

          {/* Districts */}
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground">Districts</label>
            <MultiSelect
              options={availableDistricts}
              selected={filters.districts}
              onSelectionChange={(selected) => updateFilter("districts", selected)}
              placeholder="All Districts"
            />
          </div>

          {/* Age Groups */}
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground">Age Groups</label>
            <MultiSelect
              options={["0-5", "5-17", "18+"]}
              selected={filters.ageGroups}
              onSelectionChange={(selected) => updateFilter("ageGroups", selected)}
              placeholder="All Ages"
            />
          </div>

          {/* Anomaly Types */}
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground">Anomaly Types</label>
            <MultiSelect
              options={availableAnomalyTypes}
              selected={filters.anomalyTypes}
              onSelectionChange={(selected) => updateFilter("anomalyTypes", selected)}
              placeholder="All Types"
            />
          </div>

          {/* Anomaly Severities */}
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground">Anomaly Severity</label>
            <MultiSelect
              options={availableAnomalySeverities}
              selected={filters.anomalySeverities}
              onSelectionChange={(selected) => updateFilter("anomalySeverities", selected)}
              placeholder="All Severities"
            />
          </div>

          {/* Metric Types */}
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground">Metric Types</label>
            <MultiSelect
              options={["enrolments", "biometric", "demographic"]}
              selected={filters.metricTypes}
              onSelectionChange={(selected) => updateFilter("metricTypes", selected)}
              placeholder="All Metrics"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

