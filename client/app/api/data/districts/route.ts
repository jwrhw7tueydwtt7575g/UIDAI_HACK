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
    const limit = parseInt(searchParams.get("limit") || "20")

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
    const filterStates = statesParam ? statesParam.split(",") : []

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

    for (const item of dailyState) {
      if (filterStart || filterEnd) {
        const itemDate = parseDate(item.date)
        if (filterStart && itemDate < filterStart) continue
        if (filterEnd && itemDate > filterEnd) continue
      }

      if (filterStates.length > 0 && !filterStates.includes(item.state)) continue

      const key = `${item.state}:${item.state}` // Using state as district key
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
      districtData.totalEnrol += safeNumber(item.enrol_total) || 0
      districtData.totalUpdates += safeNumber(item.update_total) || 0
      districtData.updateCount++
      const ratio = safeNumber(item.update_to_enrolment_ratio) || 0
      districtData.consistency.push(ratio)
    }

    const performances = Array.from(districtMap.entries()).map(([key, data]) => {
      const enrolmentCoverage = Math.min(100, (data.totalEnrol / 1000000) * 10)
      const updateFrequency = data.updateCount > 0 ? (data.updateCount / 365) * 100 : 0
      const consistency =
        data.consistency.length > 0
          ? (data.consistency.reduce((sum, val) => sum + (safeNumber(val) || 0), 0) / data.consistency.length) * 100
          : 0
      const compositeScore = (enrolmentCoverage + updateFrequency + consistency) / 3

      return {
        rank: 0,
        district: data.state,
        state: data.state,
        enrolmentCoverage: Math.round(enrolmentCoverage),
        updateFrequency: Math.round(updateFrequency),
        consistency: Math.round(consistency),
        compositeScore: Math.round(compositeScore * 10) / 10,
      }
    })

    performances.sort((a, b) => b.compositeScore - a.compositeScore)
    performances.forEach((p, index) => {
      p.rank = index + 1
    })

    const sanitized = sanitizeJSON(performances.slice(0, limit))
    return NextResponse.json(sanitized, {
      headers: {
        "Cache-Control": "public, max-age=300",
      },
    })
  } catch (error: any) {
    console.error("Error getting district data:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

