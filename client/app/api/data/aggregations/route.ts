import { NextRequest, NextResponse } from "next/server"
import { readFile } from "fs/promises"
import { join } from "path"
import { existsSync } from "fs"
import { sanitizeJSON, parseDate, findServerOutputDir, parseJSONSafe } from "../utils"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const statesParam = searchParams.get("states")
    const limit = parseInt(searchParams.get("limit") || "1000")
    const offset = parseInt(searchParams.get("offset") || "0")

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

    // Filter data
    const filtered = []
    for (const item of dailyState) {
      if (filterStart || filterEnd) {
        const itemDate = parseDate(item.date)
        if (filterStart && itemDate < filterStart) continue
        if (filterEnd && itemDate > filterEnd) continue
      }

      if (filterStates.length > 0 && !filterStates.includes(item.state)) continue

      filtered.push(item)
    }

    // Paginate
    const paginated = filtered.slice(offset, offset + limit)

    const result = sanitizeJSON({
      data: paginated,
      total: filtered.length,
      limit,
      offset,
    })
    return NextResponse.json(result)
  } catch (error: any) {
    console.error("Error getting aggregations:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

