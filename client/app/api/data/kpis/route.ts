import { NextRequest, NextResponse } from "next/server"
import { readFile } from "fs/promises"
import { join } from "path"
import { existsSync } from "fs"
import { sanitizeJSON, parseDate, findServerOutputDir, safeNumber, safeDivide, parseJSONSafe } from "../utils"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const statesParam = searchParams.get("states")

    const serverOutputDir = findServerOutputDir()
    if (!serverOutputDir) {
      return NextResponse.json({ error: "Server/output directory not found" }, { status: 500 })
    }

    const filePath = join(serverOutputDir, "dashboard_aggregations.json")
    if (!existsSync(filePath)) {
      return NextResponse.json({ error: "File not found" }, { status: 404 })
    }

    // Read and parse JSON with NaN handling
    const content = await readFile(filePath, "utf-8")
    const rawData = parseJSONSafe(content)
    // Sanitize the parsed data to handle any remaining NaN values
    const data = sanitizeJSON(rawData)
    const dailyState = data.daily_state || []

    // Parse filter dates
    const filterStart = startDate ? parseDate(startDate) : null
    const filterEnd = endDate ? parseDate(endDate) : null
    const filterStates = statesParam ? statesParam.split(",") : []

    // Filter and aggregate
    let totalEnrolments = 0
    let biometricUpdates = 0
    let demographicUpdates = 0

    for (const item of dailyState) {
      // Date filter
      if (filterStart || filterEnd) {
        const itemDate = parseDate(item.date)
        if (filterStart && itemDate < filterStart) continue
        if (filterEnd && itemDate > filterEnd) continue
      }

      // State filter
      if (filterStates.length > 0 && !filterStates.includes(item.state)) continue

      totalEnrolments += safeNumber(item.enrol_total) || 0
      biometricUpdates += safeNumber(item.bio_total) || 0
      demographicUpdates += safeNumber(item.demo_total) || 0
    }

    const updateToEnrolmentRatio = safeDivide(
      biometricUpdates + demographicUpdates,
      totalEnrolments
    ) || 0

    const result = sanitizeJSON({
      totalEnrolments,
      biometricUpdates,
      demographicUpdates,
      updateToEnrolmentRatio,
    })

    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "public, max-age=300", // Cache for 5 minutes
      },
    })
  } catch (error: any) {
    console.error("Error calculating KPIs:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

