// Data transformation and filtering utilities

import type {
  DashboardAggregation,
  Anomaly,
  CleanedEnrolment,
  CleanedBiometric,
  CleanedDemographic,
  ForecastData,
  FilterState,
  KPIs,
  TimeSeriesDataPoint,
  AgeGroupData,
  StateHeatmapData,
  DistrictPerformance,
} from "./types"

/**
 * Parse date string to Date object
 */
export function parseDate(dateStr: string): Date {
  // Handle various date formats
  if (dateStr.includes("T")) {
    return new Date(dateStr)
  }
  // Handle "YYYY-MM-DD" format
  const parts = dateStr.split(" ")[0].split("-")
  if (parts.length === 3) {
    return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]))
  }
  return new Date(dateStr)
}

/**
 * Format date to YYYY-MM-DD
 */
export function formatDate(date: Date): string {
  return date.toISOString().split("T")[0]
}

/**
 * Check if date is within range
 */
function isDateInRange(date: Date, start: Date | null, end: Date | null): boolean {
  if (!start && !end) return true
  if (start && date < start) return false
  if (end && date > end) return false
  return true
}

/**
 * Filter dashboard aggregations
 */
export function filterAggregations(
  data: DashboardAggregation[],
  filters: FilterState
): DashboardAggregation[] {
  return data.filter((item) => {
    // Date filter
    const itemDate = parseDate(item.date)
    if (!isDateInRange(itemDate, filters.dateRange.start, filters.dateRange.end)) {
      return false
    }

    // State filter
    if (filters.states.length > 0 && !filters.states.includes(item.state)) {
      return false
    }

    return true
  })
}

/**
 * Filter anomalies
 */
export function filterAnomalies(data: Anomaly[], filters: FilterState): Anomaly[] {
  return data.filter((item) => {
    // Date filter
    const itemDate = parseDate(item.date)
    if (!isDateInRange(itemDate, filters.dateRange.start, filters.dateRange.end)) {
      return false
    }

    // State filter
    if (filters.states.length > 0 && !filters.states.includes(item.state)) {
      return false
    }

    // District filter
    if (filters.districts.length > 0 && !filters.districts.includes(item.district)) {
      return false
    }

    // Anomaly type filter
    if (filters.anomalyTypes.length > 0 && !filters.anomalyTypes.includes(item.anomaly_type)) {
      return false
    }

    // Anomaly severity filter
    if (
      filters.anomalySeverities.length > 0 &&
      !filters.anomalySeverities.includes(item.anomaly_severity)
    ) {
      return false
    }

    return true
  })
}

/**
 * Filter cleaned data by age group
 */
function matchesAgeGroup(
  item: CleanedEnrolment | CleanedBiometric | CleanedDemographic,
  ageGroups: string[]
): boolean {
  if (ageGroups.length === 0) return true

  return ageGroups.some((group) => {
    if (group === "0-5") {
      return "age_0_5" in item && (item as CleanedEnrolment).age_0_5 > 0
    }
    if (group === "5-17") {
      return (
        ("age_5_17" in item && (item as CleanedEnrolment).age_5_17 > 0) ||
        ("bio_age_5_17" in item && (item as CleanedBiometric).bio_age_5_17 > 0) ||
        ("demo_age_5_17" in item && (item as CleanedDemographic).demo_age_5_17 > 0)
      )
    }
    if (group === "18+") {
      return (
        ("age_18_greater" in item && (item as CleanedEnrolment).age_18_greater > 0) ||
        ("bio_age_17_" in item && (item as CleanedBiometric).bio_age_17_ > 0) ||
        ("demo_age_17_" in item && (item as CleanedDemographic).demo_age_17_ > 0)
      )
    }
    return false
  })
}

/**
 * Filter cleaned enrolment data
 */
export function filterCleanedEnrolment(
  data: CleanedEnrolment[],
  filters: FilterState
): CleanedEnrolment[] {
  return data.filter((item) => {
    const itemDate = parseDate(item.date)
    if (!isDateInRange(itemDate, filters.dateRange.start, filters.dateRange.end)) {
      return false
    }

    if (filters.states.length > 0 && !filters.states.includes(item.state)) {
      return false
    }

    if (filters.districts.length > 0 && !filters.districts.includes(item.district)) {
      return false
    }

    if (!matchesAgeGroup(item, filters.ageGroups)) {
      return false
    }

    return true
  })
}

/**
 * Filter cleaned biometric data
 */
export function filterCleanedBiometric(
  data: CleanedBiometric[],
  filters: FilterState
): CleanedBiometric[] {
  return data.filter((item) => {
    const itemDate = parseDate(item.date)
    if (!isDateInRange(itemDate, filters.dateRange.start, filters.dateRange.end)) {
      return false
    }

    if (filters.states.length > 0 && !filters.states.includes(item.state)) {
      return false
    }

    if (filters.districts.length > 0 && !filters.districts.includes(item.district)) {
      return false
    }

    if (!matchesAgeGroup(item, filters.ageGroups)) {
      return false
    }

    return true
  })
}

/**
 * Filter cleaned demographic data
 */
export function filterCleanedDemographic(
  data: CleanedDemographic[],
  filters: FilterState
): CleanedDemographic[] {
  return data.filter((item) => {
    const itemDate = parseDate(item.date)
    if (!isDateInRange(itemDate, filters.dateRange.start, filters.dateRange.end)) {
      return false
    }

    if (filters.states.length > 0 && !filters.states.includes(item.state)) {
      return false
    }

    if (filters.districts.length > 0 && !filters.districts.includes(item.district)) {
      return false
    }

    if (!matchesAgeGroup(item, filters.ageGroups)) {
      return false
    }

    return true
  })
}

/**
 * Filter forecast data
 */
export function filterForecasts(data: ForecastData[], filters: FilterState): ForecastData[] {
  return data.filter((item) => {
    const itemDate = parseDate(item.date)
    if (!isDateInRange(itemDate, filters.dateRange.start, filters.dateRange.end)) {
      return false
    }

    if (filters.states.length > 0 && !filters.states.includes(item.state)) {
      return false
    }

    if (filters.metricTypes.length > 0) {
      const metricMap: Record<string, string> = {
        enrolments: "enrol_total",
        biometric: "bio_total",
        demographic: "demo_total",
      }
      const expectedMetric = metricMap[filters.metricTypes[0]]
      if (item.metric !== expectedMetric) {
        return false
      }
    }

    return true
  })
}

/**
 * Calculate KPIs from aggregations
 */
export function calculateKPIs(data: DashboardAggregation[]): KPIs {
  const totalEnrolments = data.reduce((sum, item) => sum + (item.enrol_total || 0), 0)
  const biometricUpdates = data.reduce((sum, item) => sum + (item.bio_total || 0), 0)
  const demographicUpdates = data.reduce((sum, item) => sum + (item.demo_total || 0), 0)
  const updateToEnrolmentRatio =
    totalEnrolments > 0 ? (biometricUpdates + demographicUpdates) / totalEnrolments : 0

  return {
    totalEnrolments,
    biometricUpdates,
    demographicUpdates,
    updateToEnrolmentRatio,
  }
}

/**
 * Aggregate data by month for time series
 */
export function aggregateByMonth(data: DashboardAggregation[]): TimeSeriesDataPoint[] {
  const monthlyMap = new Map<string, { enrolments: number; bio: number; demo: number }>()

  data.forEach((item) => {
    const date = parseDate(item.date)
    const month = date.getMonth() + 1
    const monthKey = `${date.getFullYear()}-${month < 10 ? "0" : ""}${month}`

    if (!monthlyMap.has(monthKey)) {
      monthlyMap.set(monthKey, { enrolments: 0, bio: 0, demo: 0 })
    }

    const monthData = monthlyMap.get(monthKey)!
    monthData.enrolments += item.enrol_total || 0
    monthData.bio += item.bio_total || 0
    monthData.demo += item.demo_total || 0
  })

  return Array.from(monthlyMap.entries())
    .map(([key, values]) => ({
      month: new Date(key + "-01").toLocaleDateString("en-US", { month: "short" }),
      enrolments: values.enrolments,
      biometricUpdates: values.bio,
      demographicUpdates: values.demo,
    }))
    .sort((a, b) => {
      const dateA = new Date(a.month + " 1, 2024")
      const dateB = new Date(b.month + " 1, 2024")
      return dateA.getTime() - dateB.getTime()
    })
}

/**
 * Aggregate by age groups
 */
export function aggregateByAgeGroup(
  enrolment: CleanedEnrolment[],
  biometric: CleanedBiometric[],
  demographic: CleanedDemographic[]
): AgeGroupData[] {
  const ageGroups: AgeGroupData[] = [
    { ageGroup: "0-5", enrolments: 0, biometric: 0, demographic: 0 },
    { ageGroup: "5-17", enrolments: 0, biometric: 0, demographic: 0 },
    { ageGroup: "18+", enrolments: 0, biometric: 0, demographic: 0 },
  ]

  enrolment.forEach((item) => {
    ageGroups[0].enrolments += item.age_0_5 || 0
    ageGroups[1].enrolments += item.age_5_17 || 0
    ageGroups[2].enrolments += item.age_18_greater || 0
  })

  biometric.forEach((item) => {
    ageGroups[1].biometric += item.bio_age_5_17 || 0
    ageGroups[2].biometric += item.bio_age_17_ || 0
  })

  demographic.forEach((item) => {
    ageGroups[1].demographic += item.demo_age_5_17 || 0
    ageGroups[2].demographic += item.demo_age_17_ || 0
  })

  return ageGroups
}

/**
 * Calculate state heatmap data
 */
export function calculateStateHeatmap(data: DashboardAggregation[]): StateHeatmapData[] {
  const stateMap = new Map<
    string,
    { totalEnrol: number; totalUpdates: number; maxEnrol: number; maxUpdate: number }
  >()

  // First pass: calculate totals and find max values
  data.forEach((item) => {
    if (!stateMap.has(item.state)) {
      stateMap.set(item.state, { totalEnrol: 0, totalUpdates: 0, maxEnrol: 0, maxUpdate: 0 })
    }
    const stateData = stateMap.get(item.state)!
    stateData.totalEnrol += item.enrol_total || 0
    stateData.totalUpdates += item.update_total || 0
    stateData.maxEnrol = Math.max(stateData.maxEnrol, item.enrol_total || 0)
    stateData.maxUpdate = Math.max(stateData.maxUpdate, item.update_total || 0)
  })

  // Calculate percentages (normalized to 0-100 scale)
  const allMaxEnrol = Math.max(...Array.from(stateMap.values()).map((d) => d.maxEnrol))
  const allMaxUpdate = Math.max(...Array.from(stateMap.values()).map((d) => d.maxUpdate))

  return Array.from(stateMap.entries()).map(([state, data]) => {
    const enrolmentDensity = allMaxEnrol > 0 ? (data.maxEnrol / allMaxEnrol) * 100 : 0
    const updateCompliance =
      data.totalEnrol > 0 ? (data.totalUpdates / data.totalEnrol) * 100 : 0

    return {
      state,
      enrolmentDensity: Math.round(enrolmentDensity),
      updateCompliance: Math.min(100, Math.round(updateCompliance)),
    }
  })
}

/**
 * Calculate district performance
 */
export function calculateDistrictPerformance(
  data: DashboardAggregation[],
  enrolment: CleanedEnrolment[]
): DistrictPerformance[] {
  const districtMap = new Map<
    string,
    {
      state: string
      totalEnrol: number
      totalUpdates: number
      updateCount: number
      consistency: number[]
    }
  >()

  // Aggregate by district
  data.forEach((item) => {
    const key = `${item.state}:${item.state}` // Using state as district key for now
    if (!districtMap.has(key)) {
      districtMap.set(key, {
        state: item.state,
        totalEnrol: 0,
        totalUpdates: 0,
        updateCount: 0,
        consistency: [],
      })
    }
    const districtData = districtMap.get(key)!
    districtData.totalEnrol += item.enrol_total || 0
    districtData.totalUpdates += item.update_total || 0
    districtData.updateCount++
    districtData.consistency.push(item.update_to_enrolment_ratio || 0)
  })

  // Calculate metrics and rank
  const performances: DistrictPerformance[] = Array.from(districtMap.entries()).map(
    ([key, data]) => {
      const enrolmentCoverage = Math.min(100, (data.totalEnrol / 1000000) * 10) // Normalized
      const updateFrequency = data.updateCount > 0 ? (data.updateCount / 365) * 100 : 0
      const consistency =
        data.consistency.length > 0
          ? (data.consistency.reduce((a, b) => a + b, 0) / data.consistency.length) * 100
          : 0
      const compositeScore = (enrolmentCoverage + updateFrequency + consistency) / 3

      return {
        rank: 0, // Will be set after sorting
        district: data.state,
        state: data.state,
        enrolmentCoverage: Math.round(enrolmentCoverage),
        updateFrequency: Math.round(updateFrequency),
        consistency: Math.round(consistency),
        compositeScore: Math.round(compositeScore * 10) / 10,
      }
    }
  )

  // Sort and assign ranks
  performances.sort((a, b) => b.compositeScore - a.compositeScore)
  performances.forEach((p, index) => {
    p.rank = index + 1
  })

  return performances.slice(0, 20) // Top 20
}

/**
 * Extract unique states from data
 */
export function extractStates(data: DashboardAggregation[]): string[] {
  const states = new Set<string>()
  data.forEach((item) => states.add(item.state))
  return Array.from(states).sort()
}

/**
 * Extract unique districts from data
 */
export function extractDistricts(
  data: (CleanedEnrolment | CleanedBiometric | CleanedDemographic)[]
): string[] {
  const districts = new Set<string>()
  data.forEach((item) => districts.add(item.district))
  return Array.from(districts).sort()
}

/**
 * Extract unique anomaly types
 */
export function extractAnomalyTypes(data: Anomaly[]): string[] {
  const types = new Set<string>()
  data.forEach((item) => types.add(item.anomaly_type))
  return Array.from(types).sort()
}

/**
 * Extract unique anomaly severities
 */
export function extractAnomalySeverities(data: Anomaly[]): string[] {
  const severities = new Set<string>()
  data.forEach((item) => severities.add(item.anomaly_severity))
  return Array.from(severities).sort()
}

