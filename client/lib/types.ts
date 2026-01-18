// TypeScript interfaces for all data structures

export interface DashboardAggregation {
  date: string
  state: string
  enrol_total: number
  bio_total: number
  demo_total: number
  update_total: number
  update_to_enrolment_ratio: number
  district_activity_score: number
  trend_indicator: string
}

export interface Anomaly {
  state: string
  district: string
  date: string
  update_total: number
  prev_week_update: number
  update_drop_pct: number
  drop_ci_lower: number
  drop_ci_upper: number
  severity_score: number
  z_score_value: number
  trend_context: string
  estimated_recovery_days: number
  anomaly_type: string
  anomaly_severity: string
  statistical_significance: string
  pincode?: string
  gap_days?: number
  total_gaps?: number
  mean_gap_days?: number
  last_activity_date?: string
  total_enrol?: number
  total_updates?: number
  activity_rate?: number
  impact_score?: number
  gap_unusual_for_district?: string
  likely_to_continue?: string
  update_mean?: number
  update_zscore?: number
  modified_zscore?: number
  is_iqr_outlier?: string
  spike_magnitude?: number
  spike_percentage?: number
  spike_duration?: number
  spike_ci_lower?: number
  spike_ci_upper?: number
  correlated_enrolment?: number
  correlated_bio?: number
  correlated_demo?: number
  enrol_total?: number
  update_to_enrolment_ratio?: number
  ratio_zscore?: number
  ratio_ci_lower?: number
  ratio_ci_upper?: number
  stagnation_duration?: number
  pincode_count?: number
  pincode_density?: number
  urban_indicator?: string
  potential_additional_updates?: number
  month?: number
  quarter?: number
}

export interface AnomalySummary {
  total_anomalies: number
  by_type: Record<string, number>
  by_severity: Record<string, number>
  statistical_summary: {
    mean_severity: number
    median_severity: number
    std_severity: number
    min_severity: number
    max_severity: number
  }
}

export interface Insight {
  type: string
  category: string
  insight: string
  confidence_score: number
  impact_estimate: number
  statistical_significance: string
  p_value: number
  z_score: number
  affected_districts: number
  affected_population: number
  trend: string
  priority: string
  data: Array<{
    state: string
    district: string
    age_5_17?: number
    demo_age_5_17?: number
    demo_update_rate?: number
    [key: string]: any
  }>
}

export interface InsightsData {
  generated_at: string
  total_insights: number
  insights: Insight[]
}

export interface ForecastData {
  date: string
  forecast: number
  forecast_lower: number
  forecast_upper: number
  state: string
  metric: string
  actual: number | null
  is_forecast: boolean
}

export interface ForecastSummary {
  state: string
  forecast_mean: number
  forecast_sum: number
  forecast_min: number
  forecast_max: number
  forecast_lower: number
  forecast_upper: number
  actual: number
  mape: number
  rmse: number
  mae: number
  r_squared: number
  quality_score: number
  metric: string
  forecast_period_days: number
}

export interface CleanedEnrolment {
  date: string
  state: string
  district: string
  pincode: string
  age_0_5: number
  age_5_17: number
  age_18_greater: number
  year: number
  month: number
  day: number
  quarter: number
  weekday: number
  is_weekend: number
}

export interface CleanedBiometric {
  date: string
  state: string
  district: string
  pincode: string
  bio_age_5_17: number
  bio_age_17_: number
  year: number
  month: number
  day: number
  quarter: number
  weekday: number
  is_weekend: number
}

export interface CleanedDemographic {
  date: string
  state: string
  district: string
  pincode: string
  demo_age_5_17: number
  demo_age_17_: number
  year: number
  month: number
  day: number
  quarter: number
  weekday: number
  is_weekend: number
}

export interface FilterState {
  dateRange: { start: Date | null; end: Date | null }
  states: string[]
  districts: string[]
  ageGroups: string[]
  anomalyTypes: string[]
  anomalySeverities: string[]
  metricTypes: string[]
}

export interface KPIs {
  totalEnrolments: number
  biometricUpdates: number
  demographicUpdates: number
  updateToEnrolmentRatio: number
}

export interface TimeSeriesDataPoint {
  month: string
  enrolments: number
  biometricUpdates: number
  demographicUpdates: number
}

export interface AgeGroupData {
  ageGroup: string
  enrolments: number
  biometric: number
  demographic: number
}

export interface StateHeatmapData {
  state: string
  enrolmentDensity: number
  updateCompliance: number
}

export interface DistrictPerformance {
  rank: number
  district: string
  state: string
  enrolmentCoverage: number
  updateFrequency: number
  consistency: number
  compositeScore: number
}

