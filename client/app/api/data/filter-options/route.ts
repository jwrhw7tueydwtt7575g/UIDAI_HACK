import { NextRequest, NextResponse } from "next/server"
import { readFile } from "fs/promises"
import { join } from "path"
import { existsSync } from "fs"

// Helper to find the Server/output directory
function findServerOutputDir(): string | null {
  const cwd = process.cwd()
  const attempts = [
    join(cwd, "..", "Server", "output"),
    join(cwd, "Server", "output"),
  ]
  for (const attempt of attempts) {
    if (existsSync(attempt)) return attempt
  }
  return null
}

export async function GET(request: NextRequest) {
  try {
    const serverOutputDir = findServerOutputDir()
    if (!serverOutputDir) {
      return NextResponse.json({ error: "Server/output directory not found" }, { status: 500 })
    }

    // Read only the first few lines to extract unique values
    // For large files, we'll use a streaming approach or cache this
    const anomaliesPath = join(serverOutputDir, "anomalies.csv")
    const aggregationsPath = join(serverOutputDir, "dashboard_aggregations.json")

    const states = new Set<string>()
    const districts = new Set<string>()
    const anomalyTypes = new Set<string>()
    const anomalySeverities = new Set<string>()

    // Read anomalies CSV header and sample rows
    if (existsSync(anomaliesPath)) {
      const anomaliesContent = await readFile(anomaliesPath, "utf-8")
      const lines = anomaliesContent.split("\n").slice(0, 10000) // Sample first 10k rows
      const headers = lines[0]?.split(",") || []
      const stateIdx = headers.indexOf("state")
      const districtIdx = headers.indexOf("district")
      const typeIdx = headers.indexOf("anomaly_type")
      const severityIdx = headers.indexOf("anomaly_severity")

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(",")
        if (stateIdx >= 0 && values[stateIdx]) states.add(values[stateIdx].trim())
        if (districtIdx >= 0 && values[districtIdx]) districts.add(values[districtIdx].trim())
        if (typeIdx >= 0 && values[typeIdx]) anomalyTypes.add(values[typeIdx].trim())
        if (severityIdx >= 0 && values[severityIdx]) anomalySeverities.add(values[severityIdx].trim())
      }
    }

    // Read aggregations JSON (sample first chunk)
    if (existsSync(aggregationsPath)) {
      try {
        const content = await readFile(aggregationsPath, "utf-8")
        // Parse just the beginning to get states
        const start = content.indexOf('"daily_state"')
        if (start >= 0) {
          const sample = content.substring(start, Math.min(start + 50000, content.length))
          const stateMatches = sample.match(/"state"\s*:\s*"([^"]+)"/g)
          if (stateMatches) {
            stateMatches.forEach((match) => {
              const state = match.match(/"state"\s*:\s*"([^"]+)"/)?.[1]
              if (state) states.add(state)
            })
          }
        }
      } catch (e) {
        console.error("Error reading aggregations for filter options:", e)
      }
    }

    return NextResponse.json({
      states: Array.from(states).sort(),
      districts: Array.from(districts).sort(),
      anomalyTypes: Array.from(anomalyTypes).sort(),
      anomalySeverities: Array.from(anomalySeverities).sort(),
    })
  } catch (error: any) {
    console.error("Error getting filter options:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

