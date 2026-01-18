import { NextRequest, NextResponse } from "next/server"
import { readFile } from "fs/promises"
import { join } from "path"
import { existsSync } from "fs"
import { sanitizeJSON, parseDate, findServerOutputDir, safeNumber, parseJSONSafe } from "../utils"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const statesParam = searchParams.get("states")
    const metricType = searchParams.get("metricType") || "all"

    const serverOutputDir = findServerOutputDir()
    if (!serverOutputDir) {
      return NextResponse.json({ error: "Server/output directory not found" }, { status: 500 })
    }

    const filterStart = startDate ? parseDate(startDate) : null
    const filterEnd = endDate ? parseDate(endDate) : null
    const filterStates = statesParam ? statesParam.split(",") : []

    const result: any = {
      biometric: [],
      demographic: [],
      enrolments: [],
    }

    // Load biometric forecasts
    if (metricType === "all" || metricType === "biometric") {
      const biometricPath = join(serverOutputDir, "forecasts_biometric.json")
      if (existsSync(biometricPath)) {
        const content = await readFile(biometricPath, "utf-8")
        const rawData = parseJSONSafe(content)
        // Sanitize the parsed data to handle any remaining NaN values
        const data = sanitizeJSON(rawData)
        result.biometric = data.filter((item: any) => {
          if (filterStart || filterEnd) {
            const itemDate = parseDate(item.date)
            if (filterStart && itemDate < filterStart) return false
            if (filterEnd && itemDate > filterEnd) return false
          }
          if (filterStates.length > 0 && !filterStates.includes(item.state)) return false
          return true
        })
      }
    }

    // Load demographic forecasts
    if (metricType === "all" || metricType === "demographic") {
      const demographicPath = join(serverOutputDir, "forecasts_demographic.json")
      if (existsSync(demographicPath)) {
        const content = await readFile(demographicPath, "utf-8")
        const rawData = parseJSONSafe(content)
        // Sanitize the parsed data to handle any remaining NaN values
        const data = sanitizeJSON(rawData)
        result.demographic = data.filter((item: any) => {
          if (filterStart || filterEnd) {
            const itemDate = parseDate(item.date)
            if (filterStart && itemDate < filterStart) return false
            if (filterEnd && itemDate > filterEnd) return false
          }
          if (filterStates.length > 0 && !filterStates.includes(item.state)) return false
          return true
        })
      }
    }

    // Load enrolment forecasts
    if (metricType === "all" || metricType === "enrolments") {
      const enrolmentsPath = join(serverOutputDir, "forecasts_enrolments.json")
      if (existsSync(enrolmentsPath)) {
        const content = await readFile(enrolmentsPath, "utf-8")
        const rawData = parseJSONSafe(content)
        // Sanitize the parsed data to handle any remaining NaN values
        const data = sanitizeJSON(rawData)
        result.enrolments = data.filter((item: any) => {
          if (filterStart || filterEnd) {
            const itemDate = parseDate(item.date)
            if (filterStart && itemDate < filterStart) return false
            if (filterEnd && itemDate > filterEnd) return false
          }
          if (filterStates.length > 0 && !filterStates.includes(item.state)) return false
          return true
        })
      }
    }

    const sanitized = sanitizeJSON(result)
    return NextResponse.json(sanitized, {
      headers: {
        "Cache-Control": "public, max-age=300",
      },
    })
  } catch (error: any) {
    console.error("Error getting forecast data:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

