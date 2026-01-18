// Mock data for Aadhaar analytics dashboard
export const dashboardAggregations = {
  kpis: {
    totalEnrolments: 892450000,
    biometricUpdates: 456230000,
    demographicUpdates: 289105000,
    updateToEnrolmentRatio: 0.815,
  },
  timeSeriesData: [
    { month: "Jan", enrolments: 45000000, biometricUpdates: 22000000, demographicUpdates: 15000000 },
    { month: "Feb", enrolments: 48000000, biometricUpdates: 24000000, demographicUpdates: 16500000 },
    { month: "Mar", enrolments: 52000000, biometricUpdates: 26000000, demographicUpdates: 18000000 },
    { month: "Apr", enrolments: 50000000, biometricUpdates: 25000000, demographicUpdates: 17500000 },
    { month: "May", enrolments: 51000000, biometricUpdates: 25500000, demographicUpdates: 17800000 },
    { month: "Jun", enrolments: 53000000, biometricUpdates: 27000000, demographicUpdates: 18500000 },
  ],
  ageGroupData: [
    { ageGroup: "0-5", enrolments: 120000000, biometric: 45000000, demographic: 52000000 },
    { ageGroup: "5-17", enrolments: 250000000, biometric: 125000000, demographic: 95000000 },
    { ageGroup: "18+", enrolments: 522450000, biometric: 286230000, demographic: 142105000 },
  ],
  seasonalData: [
    { month: "Jan", activity: 65, policyImpact: "baseline" },
    { month: "Feb", activity: 72, policyImpact: "none" },
    { month: "Mar", activity: 78, policyImpact: "high" },
    { month: "Apr", activity: 71, policyImpact: "medium" },
    { month: "May", activity: 69, policyImpact: "none" },
    { month: "Jun", activity: 82, policyImpact: "high" },
  ],
}

export const stateHeatmapData = [
  { state: "Karnataka", enrolmentDensity: 92, updateCompliance: 78 },
  { state: "Maharashtra", enrolmentDensity: 88, updateCompliance: 85 },
  { state: "Uttar Pradesh", enrolmentDensity: 76, updateCompliance: 65 },
  { state: "Tamil Nadu", enrolmentDensity: 94, updateCompliance: 88 },
  { state: "Gujarat", enrolmentDensity: 85, updateCompliance: 82 },
  { state: "Rajasthan", enrolmentDensity: 72, updateCompliance: 58 },
  { state: "Punjab", enrolmentDensity: 89, updateCompliance: 91 },
  { state: "West Bengal", enrolmentDensity: 81, updateCompliance: 72 },
]

export const anomaliesData = [
  {
    id: 1,
    pincode: "560034",
    district: "Bangalore",
    severity: "high",
    type: "Sudden Drop",
    change: "-45%",
    date: "2024-06-15",
    days: 2,
  },
  {
    id: 2,
    pincode: "411001",
    district: "Pune",
    severity: "high",
    type: "Zero Activity",
    change: "0",
    date: "2024-06-14",
    days: 3,
  },
  {
    id: 3,
    pincode: "400001",
    district: "Mumbai",
    severity: "medium",
    type: "Unusual Spike",
    change: "+120%",
    date: "2024-06-13",
    days: 4,
  },
  {
    id: 4,
    pincode: "700001",
    district: "Kolkata",
    severity: "medium",
    type: "Gradual Decline",
    change: "-25%",
    date: "2024-06-12",
    days: 5,
  },
  {
    id: 5,
    pincode: "600001",
    district: "Chennai",
    severity: "low",
    type: "Below Average",
    change: "-15%",
    date: "2024-06-11",
    days: 6,
  },
]

export const districtPerformanceData = [
  {
    rank: 1,
    district: "Pune",
    state: "Maharashtra",
    enrolmentCoverage: 96,
    updateFrequency: 92,
    consistency: 89,
    compositeScore: 92.3,
  },
  {
    rank: 2,
    district: "Bangalore",
    state: "Karnataka",
    enrolmentCoverage: 94,
    updateFrequency: 89,
    consistency: 91,
    compositeScore: 91.3,
  },
  {
    rank: 3,
    district: "Chennai",
    state: "Tamil Nadu",
    enrolmentCoverage: 93,
    updateFrequency: 91,
    consistency: 88,
    compositeScore: 90.7,
  },
  {
    rank: 4,
    district: "Ahmedabad",
    state: "Gujarat",
    enrolmentCoverage: 91,
    updateFrequency: 87,
    consistency: 85,
    compositeScore: 87.7,
  },
  {
    rank: 5,
    district: "Delhi",
    state: "Delhi",
    enrolmentCoverage: 89,
    updateFrequency: 84,
    consistency: 82,
    compositeScore: 85,
  },
  {
    rank: 6,
    district: "Lucknow",
    state: "Uttar Pradesh",
    enrolmentCoverage: 76,
    updateFrequency: 68,
    consistency: 71,
    compositeScore: 71.7,
  },
]

export const forecastData = {
  enrolments: [
    { month: "Jul", actual: null, forecast: 55000000, lower: 53000000, upper: 57000000 },
    { month: "Aug", actual: null, forecast: 54500000, lower: 52000000, upper: 57000000 },
    { month: "Sep", actual: null, forecast: 56200000, lower: 53500000, upper: 59000000 },
  ],
  biometric: [
    { month: "Jul", actual: null, forecast: 28500000, lower: 27000000, upper: 30000000 },
    { month: "Aug", actual: null, forecast: 28200000, lower: 26500000, upper: 30000000 },
    { month: "Sep", actual: null, forecast: 29100000, lower: 27200000, upper: 31000000 },
  ],
  demographic: [
    { month: "Jul", actual: null, forecast: 19800000, lower: 18500000, upper: 21000000 },
    { month: "Aug", actual: null, forecast: 19500000, lower: 18000000, upper: 21000000 },
    { month: "Sep", actual: null, forecast: 20200000, lower: 18800000, upper: 21700000 },
  ],
}

export const updateNeglectData = [
  { district: "Uttar Pradesh", lastUpdate: 45, status: "critical", ageGroup: "5-17" },
  { district: "Bihar", lastUpdate: 38, status: "critical", ageGroup: "0-5" },
  { district: "Rajasthan", lastUpdate: 32, status: "warning", ageGroup: "18+" },
  { district: "Madhya Pradesh", lastUpdate: 28, status: "warning", ageGroup: "5-17" },
  { district: "Odisha", lastUpdate: 15, status: "normal", ageGroup: "18+" },
]
