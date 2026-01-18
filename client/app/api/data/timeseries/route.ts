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

    // Aggregate by month
    const monthlyMap = new Map<
      string,
      { enrolments: number; bio: number; demo: number }
    >()

    for (const item of dailyState) {
      if (filterStart || filterEnd) {
        const itemDate = parseDate(item.date)
        if (filterStart && itemDate < filterStart) continue
        if (filterEnd && itemDate > filterEnd) continue
      }

      if (filterStates.length > 0 && !filterStates.includes(item.state)) continue

      const date = parseDate(item.date)
      const month = date.getMonth() + 1
      const monthKey = `${date.getFullYear()}-${month < 10 ? "0" : ""}${month}`

      if (!monthlyMap.has(monthKey)) {
        monthlyMap.set(monthKey, { enrolments: 0, bio: 0, demo: 0 })
      }

      const monthData = monthlyMap.get(monthKey)!
      monthData.enrolments += safeNumber(item.enrol_total) || 0
      monthData.bio += safeNumber(item.bio_total) || 0
      monthData.demo += safeNumber(item.demo_total) || 0
    }

    const result = Array.from(monthlyMap.entries())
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

    const sanitized = sanitizeJSON(result)
    return NextResponse.json(sanitized, {
      headers: {
        "Cache-Control": "public, max-age=300",
      },
    })
  } catch (error: any) {
    console.error("Error getting time series:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

