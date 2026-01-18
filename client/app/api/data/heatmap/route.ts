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

    const serverOutputDir = findServerOutputDir()
    if (!serverOutputDir) {
      return NextResponse.json({ error: "Server/output directory not found" }, { status: 500 })
    }

    const filePath = join(serverOutputDir, "dashboard_aggregations.json")
    if (!existsSync(filePath)) {
      return NextResponse.json({ error: "File not found" }, { status: 404 })
    }

    const content = await readFile(filePath, "utf-8")
    const rawData = parseJSONSafe(content)
    // Sanitize the parsed data to handle any remaining NaN values
    const data = sanitizeJSON(rawData)
    const dailyState = data.daily_state || []

    const filterStart = startDate ? parseDate(startDate) : null
    const filterEnd = endDate ? parseDate(endDate) : null

    const stateMap = new Map<
      string,
      { totalEnrol: number; totalUpdates: number; maxEnrol: number; maxUpdate: number }
    >()

    for (const item of dailyState) {
      if (filterStart || filterEnd) {
        const itemDate = parseDate(item.date)
        if (filterStart && itemDate < filterStart) continue
        if (filterEnd && itemDate > filterEnd) continue
      }

      if (!stateMap.has(item.state)) {
        stateMap.set(item.state, { totalEnrol: 0, totalUpdates: 0, maxEnrol: 0, maxUpdate: 0 })
      }

      const stateData = stateMap.get(item.state)!
      const enrolTotal = safeNumber(item.enrol_total) || 0
      const updateTotal = safeNumber(item.update_total) || 0
      stateData.totalEnrol += enrolTotal
      stateData.totalUpdates += updateTotal
      stateData.maxEnrol = Math.max(stateData.maxEnrol, enrolTotal)
      stateData.maxUpdate = Math.max(stateData.maxUpdate, updateTotal)
    }

    const allMaxEnrol = Math.max(...Array.from(stateMap.values()).map((d) => d.maxEnrol))
    const allMaxUpdate = Math.max(...Array.from(stateMap.values()).map((d) => d.maxUpdate))

    const result = Array.from(stateMap.entries()).map(([state, data]) => {
      const enrolmentDensity = allMaxEnrol > 0 ? (data.maxEnrol / allMaxEnrol) * 100 : 0
      const updateCompliance =
        data.totalEnrol > 0 ? (data.totalUpdates / data.totalEnrol) * 100 : 0

      return {
        state,
        enrolmentDensity: Math.round(enrolmentDensity),
        updateCompliance: Math.min(100, Math.round(updateCompliance)),
      }
    })

    const sanitized = sanitizeJSON(result)
    return NextResponse.json(sanitized, {
      headers: {
        "Cache-Control": "public, max-age=300",
      },
    })
  } catch (error: any) {
    console.error("Error getting heatmap data:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

