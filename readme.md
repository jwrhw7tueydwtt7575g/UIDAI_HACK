# UIDAI Aadhaar Data Pipeline - Comprehensive Documentation

## Table of Contents

1. [Project Overview](#project-overview)
2. [Project Architecture](#project-architecture)
3. [Data Pipeline - Detailed Step-by-Step Documentation](#data-pipeline---detailed-step-by-step-documentation)
   - [Stage 1: Data Loading and Initial Exploration](#stage-1-data-loading-and-initial-exploration)
   - [Stage 2: Data Cleaning and Preprocessing](#stage-2-data-cleaning-and-preprocessing)
   - [Stage 3: Data Harmonization and Integration](#stage-3-data-harmonization-and-integration)
   - [Stage 4: Feature Engineering](#stage-4-feature-engineering)
   - [Stage 5: Exploratory and Trend Analysis](#stage-5-exploratory-and-trend-analysis)
   - [Stage 6: Anomaly and Pattern Detection](#stage-6-anomaly-and-pattern-detection)
   - [Stage 7: Dashboard-Ready Aggregations](#stage-7-dashboard-ready-aggregations)
   - [Stage 8: Insight Generation](#stage-8-insight-generation)
   - [Stage 9: Time Series Forecasting with Prophet](#stage-9-time-series-forecasting-with-prophet)
4. [Output Files Documentation](#output-files-documentation)
5. [Key Metrics and Calculations](#key-metrics-and-calculations)
6. [Pipeline Execution Guide](#pipeline-execution-guide)
7. [Technical Specifications](#technical-specifications)

---

## Project Overview

The UIDAI Aadhaar Data Pipeline is a comprehensive data processing system designed to clean, analyze, and transform Aadhaar-related datasets from the Unique Identification Authority of India (UIDAI). The pipeline processes three primary data streams:

- **Biometric Updates**: Records of biometric information updates (fingerprints, iris scans) by age groups
- **Demographic Updates**: Records of demographic information updates (name, address, date of birth) by age groups
- **Enrolments**: Records of new Aadhaar enrolments across different age categories

### Purpose and Objectives

The pipeline serves multiple purposes:

1. **Data Quality Assurance**: Standardizes, cleans, and validates raw Aadhaar data
2. **Data Integration**: Harmonizes three distinct datasets into a unified master dataset
3. **Analytical Processing**: Performs statistical analysis, trend identification, and anomaly detection
4. **Forecasting**: Generates time-series forecasts for proactive planning
5. **Dashboard Preparation**: Creates pre-aggregated datasets optimized for visualization

### Data Sources

All input data is stored as CSV files in the following directory structure:

```
UIDAI-Hack/
├── api_data_aadhar_biometric/
│   ├── api_data_aadhar_biometric_0_500000.csv
│   ├── api_data_aadhar_biometric_500000_1000000.csv
│   ├── api_data_aadhar_biometric_1000000_1500000.csv
│   └── api_data_aadhar_biometric_1500000_1861108.csv
├── api_data_aadhar_demographic/
│   ├── api_data_aadhar_demographic_0_500000.csv
│   ├── api_data_aadhar_demographic_500000_1000000.csv
│   ├── api_data_aadhar_demographic_1000000_1500000.csv
│   ├── api_data_aadhar_demographic_1500000_2000000.csv
│   └── api_data_aadhar_demographic_2000000_2071700.csv
└── api_data_aadhar_enrolment/
    ├── api_data_aadhar_enrolment_0_500000.csv
    ├── api_data_aadhar_enrolment_500000_1000000.csv
    └── api_data_aadhar_enrolment_1000000_1006029.csv
```

**Data Volume**:
- Biometric Updates: ~1.86 million records
- Demographic Updates: ~2.07 million records
- Enrolments: ~1.01 million records

---

## Project Architecture

### System Architecture

The pipeline follows a modular, sequential architecture with clear separation between data loading, processing, analysis, and output generation stages.

```mermaid
graph TB
    subgraph Input["Input Data Sources"]
        BIO[Biometric CSV Files]
        DEMO[Demographic CSV Files]
        ENR[Enrolment CSV Files]
    end
    
    subgraph Stage1["Stage 1: Data Loading"]
        LOAD[Load & Concatenate CSV Files]
        EXPLORE[Initial Data Exploration]
    end
    
    subgraph Stage2["Stage 2: Data Cleaning"]
        CLEAN[Missing Value Handling]
        DATE[Date Normalization]
        DEDUP[Duplicate Removal]
        STANDARD[State/District Standardization]
    end
    
    subgraph Stage3["Stage 3: Data Integration"]
        MERGE[Schema Alignment]
        JOIN[Left Join on Common Keys]
        MASTER[Master Dataset Creation]
    end
    
    subgraph Stage4["Stage 4: Feature Engineering"]
        FEATURES[Calculate Derived Metrics]
        RATIOS[Compute Ratios & Scores]
        TEMP[Temporal Features]
    end
    
    subgraph Stage5["Stage 5: Trend Analysis"]
        STATS[Statistical Analysis]
        TREND[Trend Identification]
        SEASONAL[Seasonal Pattern Detection]
    end
    
    subgraph Stage6["Stage 6: Anomaly Detection"]
        ANOMALY[Rule-Based Detection]
        SCORING[Severity Scoring]
        VALIDATION[Statistical Validation]
    end
    
    subgraph Stage7["Stage 7: Aggregations"]
        AGG[Daily/Weekly/Monthly Aggregations]
        SCORECARD[District Scorecards]
        HEATMAP[Heatmap Data Preparation]
    end
    
    subgraph Stage8["Stage 8: Insights"]
        INSIGHT[Pattern Recognition]
        REC[Recommendation Generation]
        PRIORITY[Priority Scoring]
    end
    
    subgraph Stage9["Stage 9: Forecasting"]
        TS[Time Series Preparation]
        PROPHET[Prophet Model Training]
        FORECAST[90-Day Forecasts]
    end
    
    subgraph Output["Output Files"]
        CSV[CSV Files]
        JSON[JSON Files]
    end
    
    BIO --> LOAD
    DEMO --> LOAD
    ENR --> LOAD
    
    LOAD --> EXPLORE
    EXPLORE --> CLEAN
    CLEAN --> DATE
    DATE --> DEDUP
    DEDUP --> STANDARD
    STANDARD --> MERGE
    MERGE --> JOIN
    JOIN --> MASTER
    MASTER --> FEATURES
    FEATURES --> RATIOS
    RATIOS --> TEMP
    TEMP --> STATS
    STATS --> TREND
    TREND --> SEASONAL
    SEASONAL --> ANOMALY
    ANOMALY --> SCORING
    SCORING --> VALIDATION
    VALIDATION --> AGG
    AGG --> SCORECARD
    SCORECARD --> HEATMAP
    HEATMAP --> INSIGHT
    INSIGHT --> REC
    REC --> PRIORITY
    PRIORITY --> TS
    TS --> PROPHET
    PROPHET --> FORECAST
    FORECAST --> CSV
    FORECAST --> JSON
```

### Pipeline Workflow

```mermaid
flowchart LR
    subgraph DataFlow["Data Flow Through Pipeline"]
        A[Raw CSV Files] -->|Load| B[Cleaned Datasets]
        B -->|Merge| C[Master Dataset]
        C -->|Engineer Features| D[Enhanced Dataset]
        D -->|Analyze| E[Statistical Results]
        D -->|Detect| F[Anomalies]
        D -->|Aggregate| G[Dashboard Data]
        D -->|Forecast| H[Time Series Forecasts]
        E -->|Generate| I[Insights]
        F -->|Generate| I
        G -->|Export| J[Output Files]
        H -->|Export| J
        I -->|Export| J
    end
```

### Technology Stack

- **Programming Language**: Python 3.x
- **Data Processing**: Pandas, NumPy
- **Statistical Analysis**: SciPy, Statsmodels
- **Time Series Forecasting**: Prophet (Facebook)
- **Machine Learning**: Scikit-learn (for preprocessing and metrics)
- **Visualization Libraries**: Matplotlib, Seaborn (used internally for analysis, not for outputs)

---

## Data Pipeline - Detailed Step-by-Step Documentation

### Stage 1: Data Loading and Initial Exploration

#### Purpose
Load raw CSV files from the three data sources, concatenate multi-file datasets, and perform initial data profiling to understand structure, quality, and distribution.

#### Input Data Specifications

**Biometric Updates Dataset**:
- **Files**: 4 CSV files (chunked by 500K records)
- **Total Records**: ~1,861,108 rows
- **Columns**: 
  - `date` (string, format: DD-MM-YYYY)
  - `state` (string)
  - `district` (string)
  - `pincode` (integer, 6 digits)
  - `bio_age_5_17` (integer, count of biometric updates for ages 5-17)
  - `bio_age_17_` (integer, count of biometric updates for ages 17+)

**Demographic Updates Dataset**:
- **Files**: 5 CSV files (chunked by 500K records)
- **Total Records**: ~2,071,700 rows
- **Columns**:
  - `date` (string, format: DD-MM-YYYY)
  - `state` (string)
  - `district` (string)
  - `pincode` (integer, 6 digits)
  - `demo_age_5_17` (integer, count of demographic updates for ages 5-17)
  - `demo_age_17_` (integer, count of demographic updates for ages 17+)

**Enrolment Dataset**:
- **Files**: 3 CSV files (chunked by 500K records)
- **Total Records**: ~1,006,029 rows
- **Columns**:
  - `date` (string, format: DD-MM-YYYY)
  - `state` (string)
  - `district` (string)
  - `pincode` (integer, 6 digits)
  - `age_0_5` (integer, count of enrolments for ages 0-5)
  - `age_5_17` (integer, count of enrolments for ages 5-17)
  - `age_18_greater` (integer, count of enrolments for ages 18+)

#### Processing Logic

1. **File Discovery**: 
   - Use `glob.glob()` to find all CSV files in each source directory
   - Sort files alphabetically to ensure consistent order

2. **Multi-File Loading**:
   ```python
   # Pseudo-code representation
   for each CSV file in source directory:
       load CSV into pandas DataFrame
       append to list of DataFrames
   concatenate all DataFrames using pd.concat(ignore_index=True)
   ```

3. **Data Profiling**:
   - Display record counts per file and total
   - List all column names
   - Show data shape (rows, columns)
   - Display data types for each column
   - Show basic statistics (mean, std, min, max, quartiles)

4. **Initial Data Quality Checks**:
   - Check for missing values in each column
   - Identify data type inconsistencies
   - Verify date format consistency
   - Check for negative values in count columns

#### Output Data Structure

After Stage 1, three separate DataFrames are created:
- `df_biometric`: Combined biometric updates data
- `df_demographic`: Combined demographic updates data
- `df_enrolment`: Combined enrolment data

**Output Metrics**:
- File count per source
- Total record count per dataset
- Column structure validation
- Basic statistical summary

---

### Stage 2: Data Cleaning and Preprocessing

#### Purpose
Clean raw data by handling missing values, normalizing dates, standardizing geographic names, validating data types, and removing duplicates to ensure data quality for downstream processing.

#### Input
The three DataFrames from Stage 1: `df_biometric`, `df_demographic`, `df_enrolment`

#### Processing Steps

##### 2.1 Missing Value Detection and Handling

**Strategy**:
- **Critical Columns** (state, district, pincode): Drop rows with missing values (cannot be imputed)
- **Numeric Count Columns**: Fill with 0 (assumes no activity when missing)

**Implementation**:
```python
# Drop rows missing critical geographic data
df_clean = df_clean.dropna(subset=['state', 'district', 'pincode'])

# Fill numeric columns with 0
numeric_cols = df_clean.select_dtypes(include=[np.number]).columns
for col in numeric_cols:
    df_clean[col] = df_clean[col].fillna(0)
```

##### 2.2 Date Normalization

**Transformation**:
- Convert date strings (DD-MM-YYYY) to pandas datetime objects
- Drop rows with invalid date formats
- Extract temporal features from dates

**Temporal Features Extracted**:
- `year`: 4-digit year
- `month`: Month number (1-12)
- `day`: Day of month (1-31)
- `quarter`: Quarter number (1-4)
- `weekday`: Day of week (0=Monday, 6=Sunday)
- `is_weekend`: Binary flag (1 if Saturday/Sunday, 0 otherwise)

**Implementation**:
```python
df_clean['date'] = pd.to_datetime(df_clean['date'], format='%d-%m-%Y', errors='coerce')
df_clean = df_clean.dropna(subset=['date'])  # Remove invalid dates

# Extract temporal features
df_clean['year'] = df_clean['date'].dt.year
df_clean['month'] = df_clean['date'].dt.month
df_clean['day'] = df_clean['date'].dt.day
df_clean['quarter'] = df_clean['date'].dt.quarter
df_clean['weekday'] = df_clean['date'].dt.dayofweek
df_clean['is_weekend'] = df_clean['weekday'].isin([5, 6]).astype(int)
```

##### 2.3 Duplicate Detection and Removal

**Method**: Remove exact duplicate rows based on all columns

```python
before_dedup = len(df_clean)
df_clean = df_clean.drop_duplicates()
duplicates_removed = before_dedup - len(df_clean)
```

##### 2.4 State/District Name Standardization

**Standardization Rules**:
- Convert to title case (e.g., "UTTAR PRADESH" → "Uttar Pradesh")
- Fix common variations:
  - "Jammu And Kashmir" → "Jammu and Kashmir"
  - "J&K" → "Jammu and Kashmir"
  - "Nct Of Delhi" → "Delhi"
- Remove extra whitespace
- Standardize district names similarly

**Implementation**:
```python
df_clean['state'] = df_clean['state'].str.strip().str.title()

state_mapping = {
    'Jammu And Kashmir': 'Jammu and Kashmir',
    'J&K': 'Jammu and Kashmir',
    'Delhi': 'Delhi',
    'Nct Of Delhi': 'Delhi',
    # ... additional mappings
}
df_clean['state'] = df_clean['state'].replace(state_mapping)
```

##### 2.5 Pincode Validation

**Validation Rules**:
- Must be numeric (6 digits)
- Must be within valid range (100000-999999 for India)
- Convert to integer type

**Implementation**:
```python
df_clean['pincode_numeric'] = pd.to_numeric(df_clean['pincode'], errors='coerce')
valid_pincodes = (df_clean['pincode_numeric'] >= 100000) & (df_clean['pincode_numeric'] <= 999999)
df_clean = df_clean[valid_pincodes]
df_clean['pincode'] = df_clean['pincode_numeric'].astype(int)
```

##### 2.6 Data Type Conversions

- Convert numeric count columns to integer type
- Ensure date columns are datetime
- Verify string columns are object type

#### Output Data Structure

After Stage 2, three cleaned DataFrames are created:
- `df_biometric_clean`: Cleaned biometric data
- `df_demographic_clean`: Cleaned demographic data
- `df_enrolment_clean`: Cleaned enrolment data

**Additional Columns Added** (for all datasets):
- `year`, `month`, `day`, `quarter`, `weekday`, `is_weekend` (temporal features)

**Data Quality Metrics**:
- Rows removed due to missing critical data
- Rows removed due to invalid dates
- Duplicates removed
- Invalid pincodes removed
- Final record count per dataset

#### Output Files
Cleaned datasets are saved to `Server/output/`:
- `cleaned_biometric.csv`
- `cleaned_demographic.csv`
- `cleaned_enrolment.csv`

---

### Stage 3: Data Harmonization and Integration

#### Purpose
Integrate the three cleaned datasets into a unified master dataset by aligning schemas, standardizing column names, and merging on common geographic and temporal keys.

#### Input
Cleaned datasets from Stage 2: `df_biometric_clean`, `df_demographic_clean`, `df_enrolment_clean`

#### Processing Steps

##### 3.1 Schema Alignment

**Biometric Dataset Standardization**:
- Rename `bio_age_17_` to `bio_age_17_plus`
- Calculate `bio_total = bio_age_5_17 + bio_age_17_plus`

**Demographic Dataset Standardization**:
- Rename `demo_age_17_` to `demo_age_17_plus`
- Calculate `demo_total = demo_age_5_17 + demo_age_17_plus`

**Enrolment Dataset Standardization**:
- Keep existing column names (`age_0_5`, `age_5_17`, `age_18_greater`)
- Calculate `enrol_total = age_0_5 + age_5_17 + age_18_greater`

##### 3.2 Common Key Generation

**Merge Key**: `['date', 'state', 'district', 'pincode']`

This composite key uniquely identifies records at the granularity of:
- Specific date
- State
- District
- Pincode

##### 3.3 Overlap Analysis

Before merging, analyze key overlaps:
```python
biometric_keys = set(zip(date, state, district, pincode))
demographic_keys = set(zip(date, state, district, pincode))
enrolment_keys = set(zip(date, state, district, pincode))

# Calculate overlaps
bio_demo_overlap = len(biometric_keys & demographic_keys)
bio_enrol_overlap = len(biometric_keys & enrolment_keys)
demo_enrol_overlap = len(demographic_keys & enrolment_keys)
all_three_overlap = len(biometric_keys & demographic_keys & enrolment_keys)
```

**Typical Overlap Patterns**:
- All three datasets overlap for ~544,785 keys
- Biometric-Demographic overlap: ~1,183,329 keys
- Biometric-Enrolment overlap: ~725,700 keys
- Demographic-Enrolment overlap: ~651,557 keys

##### 3.4 Data Merging Strategy

**Merge Order**:
1. Start with enrolment as base dataset (most comprehensive)
2. Left join biometric data on merge key
3. Left join demographic data on merge key

**Rationale**: 
- Enrolment is the foundational activity (new Aadhaar creation)
- Updates (biometric/demographic) may not exist for all enrolment records
- Left join preserves all enrolment records

**Implementation**:
```python
df_master = df_enrolment_merge.copy()

# Merge biometric data
df_master = df_master.merge(
    df_biometric_merge[merge_key + ['bio_age_5_17', 'bio_age_17_plus', 'bio_total']],
    on=merge_key,
    how='left'
)

# Merge demographic data
df_master = df_master.merge(
    df_demographic_merge[merge_key + ['demo_age_5_17', 'demo_age_17_plus', 'demo_total']],
    on=merge_key,
    how='left'
)
```

##### 3.5 Handling Missing Merge Results

**Strategy**: Fill missing update values with 0 (no update occurred)

```python
update_cols = ['bio_age_5_17', 'bio_age_17_plus', 'bio_total', 
               'demo_age_5_17', 'demo_age_17_plus', 'demo_total']
df_master[update_cols] = df_master[update_cols].fillna(0).astype(int)
```

##### 3.6 Data Completeness Metrics

After merging, categorize records by data type availability:
- **Enrolment only**: No updates recorded
- **Enrolment + Biometric**: Has biometric updates
- **Enrolment + Demographic**: Has demographic updates
- **All three**: Has enrolment and both update types

#### Output Data Structure

**Master Dataset**: `df_master`

**Final Schema** (20 columns):
- **Geographic/Temporal**:
  - `date` (datetime)
  - `state` (string)
  - `district` (string)
  - `pincode` (integer)
  - `year`, `month`, `day`, `quarter`, `weekday`, `is_weekend` (temporal features)

- **Enrolment Data**:
  - `age_0_5` (integer)
  - `age_5_17` (integer)
  - `age_18_greater` (integer)
  - `enrol_total` (integer, calculated)

- **Biometric Update Data**:
  - `bio_age_5_17` (integer)
  - `bio_age_17_plus` (integer)
  - `bio_total` (integer, calculated)

- **Demographic Update Data**:
  - `demo_age_5_17` (integer)
  - `demo_age_17_plus` (integer)
  - `demo_total` (integer, calculated)

**Typical Master Dataset Statistics**:
- Total records: ~986,896 rows
- Unique states: ~49
- Unique districts: ~700+
- Unique pincodes: ~5,000+
- Date range: March 2025 to December 2025 (approximately)

---

### Stage 4: Feature Engineering

#### Purpose
Create derived metrics and composite indicators that enable advanced analysis, performance measurement, and pattern recognition.

#### Input
Master dataset from Stage 3: `df_master`

#### Processing Steps and Calculations

##### 4.1 Update-to-Enrolment Ratio

**Purpose**: Measures the rate at which enrolled individuals update their information

**Formula**:
```
update_to_enrolment_ratio = (bio_total + demo_total) / enrol_total
```
If `enrol_total` is 0, ratio is set to 0.

**Interpretation**:
- Ratio > 1: More updates than new enrolments (high update activity)
- Ratio < 1: More new enrolments than updates
- Ratio = 0: Only enrolments, no updates

##### 4.2 Age Group Aggregations

**Combined Update Totals**:
```python
update_age_5_17 = bio_age_5_17 + demo_age_5_17
update_age_17_plus = bio_age_17_plus + demo_age_17_plus
update_total = bio_total + demo_total
```

**Enrolment Age Group Proportions** (as percentages):
```python
enrol_age_0_5_pct = (age_0_5 / enrol_total) * 100
enrol_age_5_17_pct = (age_5_17 / enrol_total) * 100
enrol_age_18_plus_pct = (age_18_greater / enrol_total) * 100
```

##### 4.3 Biometric-to-Demographic Ratio

**Purpose**: Indicates preference for biometric vs demographic updates

**Formula**:
```
bio_to_demo_ratio = bio_total / demo_total
```
If `demo_total` is 0, ratio is:
- `inf` if `bio_total` > 0
- `0` if `bio_total` = 0

##### 4.4 District Activity Score

**Purpose**: Composite metric (0-1 scale) measuring overall district performance

**Components**:
1. **Enrolment Score** (40% weight):
   ```
   enrol_score = (enrol_total - min(enrol_total)) / (max(enrol_total) - min(enrol_total) + 1)
   ```

2. **Update Score** (40% weight):
   ```
   update_score = (update_total - min(update_total)) / (max(update_total) - min(update_total) + 1)
   ```

3. **Ratio Score** (20% weight):
   ```
   ratio_score = min(update_to_enrolment_ratio / 2.0, 1.0)
   ```
   (Caps ratio at 2.0 for normalization)

**Final Score**:
```
district_activity_score = (enrol_score * 0.4) + (update_score * 0.4) + (ratio_score * 0.2)
```

**Interpretation**:
- Score near 1.0: High-performing district
- Score near 0.0: Low-performing district

##### 4.5 Advanced Temporal Features

**Additional temporal features**:
```python
month_name = date formatted as month name (e.g., "March")
year_month = Period object (e.g., "2025-03")
is_month_start = 1 if first day of month, else 0
is_month_end = 1 if last day of month, else 0
```

##### 4.6 Geographic Hierarchy

**Geographic Key**:
```python
geo_key = state + "_" + district + "_" + pincode (as string)
```
Used for hierarchical aggregations.

#### Output Data Structure

Master dataset now contains **additional columns**:

**Derived Metrics**:
- `update_to_enrolment_ratio` (float)
- `update_age_5_17` (integer)
- `update_age_17_plus` (integer)
- `update_total` (integer)
- `enrol_age_0_5_pct` (float)
- `enrol_age_5_17_pct` (float)
- `enrol_age_18_plus_pct` (float)
- `bio_to_demo_ratio` (float)
- `district_activity_score` (float, 0-1)

**Temporal Features**:
- `month_name` (string)
- `year_month` (Period)
- `is_month_start` (integer, 0 or 1)
- `is_month_end` (integer, 0 or 1)

**Geographic Features**:
- `geo_key` (string)

**Total columns after Stage 4**: ~30 columns

---

### Stage 5: Exploratory and Trend Analysis

#### Purpose
Perform statistical analysis to identify trends, seasonal patterns, correlations, and distributions that inform understanding of Aadhaar operations.

#### Input
Enhanced master dataset from Stage 4: `df_master`

#### Processing Steps

##### 5.1 Daily Trend Aggregation

**Aggregation**:
```python
daily_trends = df_master.groupby('date').agg({
    'enrol_total': 'sum',
    'bio_total': 'sum',
    'demo_total': 'sum',
    'update_total': 'sum',
    'age_0_5': 'sum',
    'age_5_17': 'sum',
    'age_18_greater': 'sum'
}).reset_index()
```

##### 5.2 Statistical Trend Analysis

**Linear Regression Analysis** (using OLS from statsmodels):
- **Dependent Variable**: Daily totals (enrolments, updates)
- **Independent Variable**: Day index (1, 2, 3, ...)

**Metrics Calculated**:
- **Slope**: Daily change rate (positive = increasing trend)
- **R-squared**: Trend strength (0-1, higher = stronger trend)
- **P-value**: Statistical significance (< 0.05 = significant)
- **Confidence Intervals**: 95% CI for slope

**Mann-Kendall Trend Test**:
- Non-parametric test for monotonic trends
- Provides correlation coefficient and p-value

**Volatility Metrics**:
- **Coefficient of Variation**: (std / mean) * 100
- **Standard Deviation**: Measure of variability
- **Growth Rate Statistics**: Mean, median, quartiles of day-over-day percentage changes
- **Trend Acceleration**: Second derivative approximation

##### 5.3 State-wise Analysis

**Aggregation**:
```python
state_agg = df_master.groupby('state').agg({
    'enrol_total': 'sum',
    'bio_total': 'sum',
    'demo_total': 'sum',
    'update_total': 'sum',
    'district': 'nunique',
    'pincode': 'nunique'
}).reset_index()
```

**Statistical Metrics**:
- **Percentile Rankings**: Rank states by metrics (0-100%)
- **Z-scores**: Standardized scores (mean=0, std=1)
- **Performance Quartiles**: Q1, Q2, Q3, Q4 classification
- **Coefficient of Variation**: State-level variability

**Statistical Significance Tests**:
- **T-test**: Compare top 25% vs bottom 25% states
- **Mann-Whitney U Test**: Non-parametric comparison

**Trend Direction Indicators**:
- Compare first half vs second half of time period
- Classify as: "Improving", "Declining", or "Stable"

##### 5.4 Age-Group Distribution Analysis

**Aggregation**:
```python
age_analysis = df_master.groupby('state').agg({
    'age_0_5': 'sum',
    'age_5_17': 'sum',
    'age_18_greater': 'sum',
    'bio_age_5_17': 'sum',
    'bio_age_17_plus': 'sum',
    'demo_age_5_17': 'sum',
    'demo_age_17_plus': 'sum'
}).reset_index()
```

**Proportion Calculations**:
- Calculate percentage of each age group in total enrolments
- **Wilson Score Confidence Intervals**: 95% CI for proportions

**Distribution Statistics**:
- **Skewness**: Measure of asymmetry
- **Kurtosis**: Measure of tail heaviness

**Statistical Tests**:
- **Chi-square Test**: Independence between age groups and update types
- **ANOVA Test**: Difference in age group proportions across states

**Correlation Analysis**:
- **Pearson Correlation**: Linear relationships
- **Spearman Correlation**: Non-parametric relationships

##### 5.5 Seasonal Pattern Analysis

**Monthly Aggregation**:
```python
monthly_patterns = df_master.groupby('month').agg({
    'enrol_total': 'sum',
    'bio_total': 'sum',
    'demo_total': 'sum',
    'update_total': 'sum'
}).reset_index()
```

**Seasonal Metrics**:
- **Seasonal Indices**: Monthly value / overall mean * 100
- **Amplitude**: (max - min) / mean * 100 (strength of seasonality)
- **Peak/Trough Months**: Months with highest/lowest activity
- **Coefficient of Variation**: Seasonal variability
- **F-test for Seasonality**: ANOVA comparing months (tests if monthly differences are statistically significant)

##### 5.6 Geographic Distribution Patterns

**State/District Performance Rankings**:
- Top performers by enrolment volume
- Top performers by update-to-enrolment ratio
- Geographic concentration analysis

#### Output Data Structure

**Aggregated Datasets**:
- `daily_trends`: Daily totals across all metrics
- `state_agg`: State-level aggregations with statistical rankings
- `age_analysis`: Age-group distributions by state
- `monthly_patterns`: Monthly aggregations with seasonal indices
- `trend_analysis`: Dictionary of trend statistics for each metric

**Key Statistics Generated**:
- Trend directions (increasing/decreasing/stable)
- Statistical significance indicators
- Correlation coefficients
- Distribution parameters
- Seasonal strength measures

---

### Stage 6: Anomaly and Pattern Detection

#### Purpose
Identify anomalous patterns, outliers, and unusual behaviors in the data using rule-based algorithms and statistical methods for operational insights and data quality assurance.

#### Input
Enhanced master dataset from Stage 4: `df_master`, aggregated datasets from Stage 5

#### Anomaly Detection Methods

##### 6.1 Sudden Drops Detection

**Method**: Statistical threshold-based detection

**Algorithm**:
1. Aggregate data by pincode and date
2. Calculate rolling averages (7-day, 30-day windows)
3. Identify drops where:
   - Current value < (rolling_mean - 2 * rolling_std)
   - Drop percentage > 50%
   - Statistical significance validated

**Severity Scoring** (1-10):
- Based on drop magnitude and statistical z-score
- Higher scores for larger, more significant drops

**Output Columns**:
- `drop_magnitude`: Absolute drop value
- `drop_percentage`: Percentage decrease
- `z_score`: Statistical significance measure
- `severity_score`: Composite severity (1-10)
- `impact_score`: Estimated impact level

##### 6.2 Zero Activity Gap Detection

**Method**: Temporal gap analysis

**Algorithm**:
1. Group data by pincode, sorted by date
2. Calculate gaps between consecutive activity dates
3. Flag pincodes with gaps > 30 days

**Metrics Calculated**:
- `gap_days`: Maximum gap duration
- `total_gaps`: Number of gaps > threshold
- `mean_gap_days`: Average gap duration
- `activity_rate`: Percentage of days with activity
- `likely_to_continue`: Predictive indicator (High/Medium/Low) based on recent activity

**Severity Scoring**:
- Based on gap duration and total enrolment affected
- Adjusted for district context (unusual gaps score higher)

##### 6.3 Unusual Spike Detection

**Method**: Multi-method statistical detection (consensus approach)

**Methods Used**:
1. **Z-score Method**: `z_score = (value - mean) / std`
   - Threshold: `z_score > 3`
   
2. **Modified Z-score Method** (more robust):
   ```
   modified_zscore = 0.6745 * (value - median) / MAD
   ```
   - Threshold: `modified_zscore > 3.5`
   - MAD (Median Absolute Deviation): `median(|x - median(x)|)`

3. **IQR Method** (Interquartile Range):
   ```
   upper_bound = Q75 + 3 * IQR
   ```
   - Flag values > upper_bound

**Consensus Rule**: Spike detected if at least 2 of 3 methods flag it

**Metrics Calculated**:
- `spike_magnitude`: Absolute increase
- `spike_percentage`: Percentage increase
- `spike_duration`: Consecutive days above threshold
- `correlated_enrolment`: Binary flag if enrolment also spiked
- `statistical_significance`: High/Medium/Low based on method agreement

##### 6.4 Stagnation Detection

**Method**: Low update ratio for high-enrolment districts

**Algorithm**:
1. Aggregate by district (state + district)
2. Calculate district-level update-to-enrolment ratios
3. Identify districts where:
   - `enrol_total > 75th percentile` (high enrolment)
   - `update_to_enrolment_ratio < 0.1` (low update rate)
   - `ratio_zscore < -2` (statistically significant below mean)

**Metrics Calculated**:
- `stagnation_duration`: Long-term/Medium-term/Recent
- `potential_additional_updates`: Estimated impact if resolved
- `urban_indicator`: Urban/Semi-Urban/Rural classification
- `ratio_ci_lower/upper`: 95% confidence interval for ratio

**Severity Scoring**:
- Base score from z-score
- Adjusted upward for high enrolment magnitude
- Caps at 10

#### Anomaly Classification

**Anomaly Types**:
1. "Sudden Drop"
2. "Zero Activity Gap"
3. "Unusual Spike"
4. "Stagnation (Low Update Ratio)"

**Severity Levels**:
- **Critical**: severity_score >= 8
- **High**: severity_score 6-7
- **Medium**: severity_score 4-5
- **Low**: severity_score < 4

**Statistical Significance Flag**: Yes/No based on validation tests

#### Output Data Structure

**Anomalies Dataset**: `df_anomalies`

**Common Columns** (all anomaly types):
- `anomaly_type` (string)
- `anomaly_severity` (string: Critical/High/Medium/Low)
- `severity_score` (integer, 1-10)
- `statistical_significance` (string: Yes/No)
- `impact_score` (integer, 0-3)

**Type-Specific Columns**:
- Sudden Drop: `drop_magnitude`, `drop_percentage`, `z_score`
- Zero Activity Gap: `gap_days`, `total_gaps`, `last_activity_date`, `likely_to_continue`
- Unusual Spike: `spike_magnitude`, `spike_percentage`, `spike_duration`
- Stagnation: `stagnation_duration`, `potential_additional_updates`, `urban_indicator`

#### Output Files
- `anomalies.csv`: All flagged anomalies with detailed metadata
- `anomaly_summary.json`: Summary statistics by type and severity

---

### Stage 7: Dashboard-Ready Aggregations

#### Purpose
Create pre-computed aggregations optimized for dashboard visualization, reducing frontend computation time and ensuring consistent metrics across views.

#### Input
Master dataset from Stage 4: `df_master`

#### Aggregation Types

##### 7.1 Daily Aggregations

**State-Level Daily Summaries**:
```python
daily_state = df_master.groupby(['date', 'state']).agg({
    'enrol_total': 'sum',
    'bio_total': 'sum',
    'demo_total': 'sum',
    'update_total': 'sum',
    'update_to_enrolment_ratio': 'mean',
    'district_activity_score': 'mean'
}).reset_index()
```

**District-Level Daily Summaries**:
```python
daily_district = df_master.groupby(['date', 'state', 'district']).agg({
    'enrol_total': 'sum',
    'update_total': 'sum',
    'update_to_enrolment_ratio': 'mean',
    'district_activity_score': 'mean'
}).reset_index()
```

**Daily State Statistics** (with confidence intervals):
- Mean, std, median, min, max for key metrics
- 95% confidence intervals: `mean ± 1.96 * (std / sqrt(n_days))`
- `n_days`: Number of days with data for each state

**Trend Indicators**:
- Compare first half vs second half of time period
- Classification: "Increasing", "Decreasing", or "Stable"
- Threshold: ±10% change

##### 7.2 Weekly Aggregations

**Weekly State Summaries**:
```python
df_master['year_week'] = df_master['date'].dt.to_period('W')
weekly_state = df_master.groupby(['year_week', 'state']).agg({
    'enrol_total': 'sum',
    'update_total': 'sum',
    'update_to_enrolment_ratio': 'mean'
}).reset_index()
```

**Weekly State Statistics**:
- Mean, std, median with confidence intervals
- Number of weeks per state

##### 7.3 Monthly Aggregations

**Monthly State Summaries**:
```python
monthly_state = df_master.groupby(['year_month', 'state']).agg({
    'enrol_total': 'sum',
    'update_total': 'sum',
    'bio_total': 'sum',
    'demo_total': 'sum',
    'update_to_enrolment_ratio': 'mean'
}).reset_index()
```

**Monthly State Statistics**: Similar structure to weekly statistics

##### 7.4 Age-Group Comparisons

**State-Level Age Distributions**:
```python
age_group_comparison = df_master.groupby('state').agg({
    'age_0_5': 'sum',
    'age_5_17': 'sum',
    'age_18_greater': 'sum',
    'bio_age_5_17': 'sum',
    'bio_age_17_plus': 'sum',
    'demo_age_5_17': 'sum',
    'demo_age_17_plus': 'sum'
}).reset_index()
```

**Proportions and Percentages**:
- Calculate percentage distributions for each age group
- Compare enrolment vs update patterns by age

##### 7.5 District Performance Scorecards

**District Aggregations**:
```python
district_scorecard = df_master.groupby(['state', 'district']).agg({
    'enrol_total': 'sum',
    'update_total': 'sum',
    'bio_total': 'sum',
    'demo_total': 'sum',
    'update_to_enrolment_ratio': 'mean',
    'district_activity_score': 'mean',
    'pincode': 'nunique',
    'date': ['min', 'max', 'nunique']
}).reset_index()
```

**Rankings**:
- Rank districts by enrolment volume
- Rank districts by activity score
- Rank districts by update-to-enrolment ratio

##### 7.6 Heatmap-Ready Matrices

**State × Month Matrix** (for heatmaps):
```python
heatmap_data = df_master.groupby(['state', 'month']).agg({
    'enrol_total': 'sum',
    'update_total': 'sum'
}).reset_index()
```

**State × Age Group Matrix**:
```python
age_heatmap = df_master.groupby(['state']).agg({
    'age_0_5': 'sum',
    'age_5_17': 'sum',
    'age_18_greater': 'sum'
}).reset_index()
```

#### Output Data Structure

**Dashboard Aggregations Dictionary** (saved as JSON):

```json
{
  "daily_state": [...],
  "daily_district": [...],
  "daily_state_stats": [...],
  "weekly_state": [...],
  "weekly_state_stats": [...],
  "monthly_state": [...],
  "monthly_state_stats": [...],
  "age_group_comparison": [...],
  "district_scorecard": [...],
  "heatmap_state_month": [...],
  "heatmap_state_age": [...],
  "summary_statistics": {...}
}
```

#### Output Files
- `dashboard_aggregations.json`: All aggregations in JSON format for frontend consumption

---

### Stage 8: Insight Generation

#### Purpose
Extract actionable insights from patterns identified in previous stages, categorizing insights by type and priority for operational decision-making.

#### Input
Master dataset, aggregations, anomaly results, trend analysis results

#### Insight Categories

##### 8.1 Operational Insights

**Migration Patterns**:
- **Logic**: Compare biometric update frequency between urban and rural districts
- **Method**: T-test comparing urban vs rural biometric frequencies
- **Output**: Statistical validation (t-statistic, p-value, effect size) and top districts

**Update Type Efficiency**:
- **Logic**: Identify states with highest/lowest update-to-enrolment ratios
- **Method**: Ranking and gap analysis
- **Output**: Top 5 and bottom 5 states with efficiency metrics

**Resource Utilization Patterns**:
- **Logic**: Calculate updates per pincode to identify underutilization
- **Method**: Quantile-based identification
- **Output**: High-utilization and low-utilization districts

**Update Type Correlation**:
- **Logic**: Pearson correlation between biometric and demographic updates
- **Method**: Correlation analysis
- **Output**: Correlation coefficients, p-values, interpretation

**Peak Activity Windows**:
- **Logic**: Identify quarters with highest activity
- **Method**: Quarterly aggregation and ranking
- **Output**: Peak quarter with percentage of total activity

##### 8.2 System Improvement Insights

**Optimal Camp Timing**:
- **Logic**: Identify months with peak enrolment for camp scheduling
- **Method**: Monthly aggregation and seasonal strength calculation
- **Output**: Peak months, seasonal strength, F-test results

**Processing Bottlenecks**:
- **Logic**: Identify districts with high volume but low processing capacity
- **Method**: Capacity calculation (updates / pincode / day)
- **Output**: Bottleneck districts with capacity gaps

**Data Quality Indicators**:
- **Logic**: Assess data completeness and geographic coverage
- **Method**: Coverage ratios (active days / total days, pincodes / district)
- **Output**: Quality scores by state

**Automation Opportunities**:
- **Logic**: Identify districts with high update ratios suitable for automation
- **Method**: Threshold-based classification (ratio > 5 = High potential)
- **Output**: High-potential districts with automation impact estimates

**Capacity Planning**:
- **Logic**: Calculate daily capacity needs by state
- **Method**: Daily average calculation and gap analysis
- **Output**: States requiring capacity expansion

##### 8.3 Insight Scoring and Prioritization

**Confidence Score** (0-10):
- Based on statistical significance, sample size, and effect size
- Higher scores for more reliable insights

**Impact Estimate**:
- Quantifies potential impact (number of affected records, efficiency gains)
- Used for prioritization

**Priority Level**:
- **High**: Critical operational issues, large impact
- **Medium**: Moderate impact, optimization opportunities
- **Low**: Informational insights

**Trend Classification**:
- **Stable**: Consistent pattern
- **Seasonal**: Time-dependent pattern
- **Declining**: Negative trend
- **Improving**: Positive trend