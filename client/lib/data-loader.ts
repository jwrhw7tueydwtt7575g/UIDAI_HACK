// Data loading utilities using API endpoints for memory-efficient loading

import type {
  DashboardAggregation,
  Anomaly,
  AnomalySummary,
  InsightsData,
  ForecastData,
  ForecastSummary,
  KPIs,
  TimeSeriesDataPoint,
  AgeGroupData,
  StateHeatmapData,
  DistrictPerformance,
  FilterState,
} from "./types"

// Cache for filter options (rarely change)
const filterOptionsCache: {
  states?: string[]
  districts?: string[]
  anomalyTypes?: string[]
  anomalySeverities?: string[]
  timestamp?: number
} = {}

const CACHE_TTL = 3600000 // 1 hour

/**
 * Build query string from filter state
 */
function buildQueryString(filters: Partial<FilterState>): string {
  const params = new URLSearchParams()

  if (filters.dateRange?.start) {
    params.append("startDate", filters.dateRange.start.toISOString().split("T")[0])
  }
  if (filters.dateRange?.end) {
    params.append("endDate", filters.dateRange.end.toISOString().split("T")[0])
  }
  if (filters.states && filters.states.length > 0) {
    params.append("states", filters.states.join(","))
  }
  if (filters.districts && filters.districts.length > 0) {
    params.append("districts", filters.districts.join(","))
  }
  if (filters.anomalyTypes && filters.anomalyTypes.length > 0) {
    params.append("types", filters.anomalyTypes.join(","))
  }
  if (filters.anomalySeverities && filters.anomalySeverities.length > 0) {
    params.append("severities", filters.anomalySeverities.join(","))
  }
  if (filters.ageGroups && filters.ageGroups.length > 0) {
    params.append("ageGroups", filters.ageGroups.join(","))
  }
  if (filters.metricTypes && filters.metricTypes.length > 0) {
    params.append("metricType", filters.metricTypes[0])
  }

  return params.toString()
}

/**
 * Fetch from API endpoint
 */
async function fetchAPI<T>(endpoint: string, queryString?: string): Promise<T> {
  const url = queryString ? `${endpoint}?${queryString}` : endpoint
  const response = await fetch(url)

  if (!response.ok) {
    let errorDetails = response.statusText
    try {
      const errorData = await response.json()
      errorDetails = errorData.details || errorData.error || response.statusText
    } catch {
      // If response is not JSON, use status text
    }
    throw new Error(`API request failed: ${errorDetails} (${response.status})`)
  }

  return response.json()
}

/**
 * Load filter options (states, districts, etc.)
 */
export async function loadFilterOptions(): Promise<{
  states: string[]
  districts: string[]
  anomalyTypes: string[]
  anomalySeverities: string[]
}> {
  const now = Date.now()
  if (
    filterOptionsCache.states &&
    filterOptionsCache.timestamp &&
    now - filterOptionsCache.timestamp < CACHE_TTL
  ) {
    return {
      states: filterOptionsCache.states,
      districts: filterOptionsCache.districts || [],
      anomalyTypes: filterOptionsCache.anomalyTypes || [],
      anomalySeverities: filterOptionsCache.anomalySeverities || [],
    }
  }

  const data = await fetchAPI<{
    states: string[]
    districts: string[]
    anomalyTypes: string[]
    anomalySeverities: string[]
  }>("/api/data/filter-options")

  filterOptionsCache.states = data.states
  filterOptionsCache.districts = data.districts
  filterOptionsCache.anomalyTypes = data.anomalyTypes
  filterOptionsCache.anomalySeverities = data.anomalySeverities
  filterOptionsCache.timestamp = now

  return data
}

/**
 * Load KPIs (pre-aggregated)
 */
export async function loadKPIs(filters: Partial<FilterState>): Promise<KPIs> {
  const queryString = buildQueryString(filters)
  return fetchAPI<KPIs>("/api/data/kpis", queryString)
}

/**
 * Load time series data (monthly aggregations)
 */
export async function loadTimeSeries(
  filters: Partial<FilterState>
): Promise<TimeSeriesDataPoint[]> {
  const queryString = buildQueryString(filters)
  return fetchAPI<TimeSeriesDataPoint[]>("/api/data/timeseries", queryString)
}

/**
 * Load filtered aggregations (paginated)
 */
export async function loadAggregations(
  filters: Partial<FilterState>,
  limit = 1000,
  offset = 0
): Promise<{ data: DashboardAggregation[]; total: number; limit: number; offset: number }> {
  const queryString = buildQueryString({ ...filters, limit, offset } as any)
  return fetchAPI<{ data: DashboardAggregation[]; total: number; limit: number; offset: number }>(
    "/api/data/aggregations",
    queryString
  )
}

/**
 * Load filtered anomalies (paginated)
 */
export async function loadAnomalies(
  filters: Partial<FilterState>,
  limit = 100,
  offset = 0
): Promise<{ data: Anomaly[]; total: number; limit: number; offset: number }> {
  const queryString = buildQueryString({ ...filters, limit, offset } as any)
  return fetchAPI<{ data: Anomaly[]; total: number; limit: number; offset: number }>(
    "/api/data/anomalies",
    queryString
  )
}

/**
 * Load state heatmap data
 */
export async function loadHeatmap(filters: Partial<FilterState>): Promise<StateHeatmapData[]> {
  const queryString = buildQueryString(filters)
  return fetchAPI<StateHeatmapData[]>("/api/data/heatmap", queryString)
}

/**
 * Load district performance data
 */
export async function loadDistricts(
  filters: Partial<FilterState>,
  limit = 20
): Promise<DistrictPerformance[]> {
  const queryString = buildQueryString({ ...filters, limit } as any)
  return fetchAPI<DistrictPerformance[]>("/api/data/districts", queryString)
}

/**
 * Load age group aggregations
 */
export async function loadAgeGroups(filters: Partial<FilterState>): Promise<AgeGroupData[]> {
  const queryString = buildQueryString(filters)
  return fetchAPI<AgeGroupData[]>("/api/data/age-groups", queryString)
}

/**
 * Load forecast data
 */
export async function loadForecasts(filters: Partial<FilterState>): Promise<{
  biometric: ForecastData[]
  demographic: ForecastData[]
  enrolments: ForecastData[]
}> {
  const queryString = buildQueryString(filters)
  return fetchAPI<{
    biometric: ForecastData[]
    demographic: ForecastData[]
    enrolments: ForecastData[]
  }>("/api/data/forecasts", queryString)
}

// Legacy functions for small files that don't need filtering
/**
 * Load anomaly summary (small file)
 */
export async function loadAnomalySummary(): Promise<AnomalySummary> {
  const response = await fetch("/api/data/anomaly_summary.json")
  if (!response.ok) {
    throw new Error(`Failed to load anomaly_summary.json: ${response.statusText}`)
  }
  return response.json()
}

/**
 * Load insights (small file)
 */
export async function loadInsights(): Promise<InsightsData> {
  const response = await fetch("/api/data/insights.json")
  if (!response.ok) {
    throw new Error(`Failed to load insights.json: ${response.statusText}`)
  }
  return response.json()
}

/**
 * Clear filter options cache
 */
export function clearFilterOptionsCache(): void {
  filterOptionsCache.states = undefined
  filterOptionsCache.districts = undefined
  filterOptionsCache.anomalyTypes = undefined
  filterOptionsCache.anomalySeverities = undefined
  filterOptionsCache.timestamp = undefined
}
