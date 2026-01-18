import { NextRequest, NextResponse } from "next/server"
import { readFile } from "fs/promises"
import { join } from "path"
import { existsSync } from "fs"
import { sanitizeJSON, parseDate, findServerOutputDir } from "../utils"

function parseCSVLine(line: string): string[] {
  const values: string[] = []
  let current = ""
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (char === '"') {
      inQuotes = !inQuotes
    } else if (char === "," && !inQuotes) {
      values.push(current)
      current = ""
    } else {
      current += char
    }
  }
  values.push(current)
  return values
}


export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const statesParam = searchParams.get("states")
    const districtsParam = searchParams.get("districts")
    const typesParam = searchParams.get("types")
    const severitiesParam = searchParams.get("severities")
    const limit = parseInt(searchParams.get("limit") || "100")
    const offset = parseInt(searchParams.get("offset") || "0")

    const serverOutputDir = findServerOutputDir()
    if (!serverOutputDir) {
      return NextResponse.json({ error: "Server/output directory not found" }, { status: 500 })
    }

    const filePath = join(serverOutputDir, "anomalies.csv")
    if (!existsSync(filePath)) {
      return NextResponse.json({ error: "File not found" }, { status: 404 })
    }

    const content = await readFile(filePath, "utf-8")
    const lines = content.trim().split("\n")
    if (lines.length === 0) {
      return NextResponse.json({ data: [], total: 0, limit, offset })
    }

    const headers = parseCSVLine(lines[0])
    const stateIdx = headers.indexOf("state")
    const districtIdx = headers.indexOf("district")
    const dateIdx = headers.indexOf("date")
    const typeIdx = headers.indexOf("anomaly_type")
    const severityIdx = headers.indexOf("anomaly_severity")

    const filterStart = startDate ? parseDate(startDate) : null
    const filterEnd = endDate ? parseDate(endDate) : null
    const filterStates = statesParam ? statesParam.split(",") : []
    const filterDistricts = districtsParam ? districtsParam.split(",") : []
    const filterTypes = typesParam ? typesParam.split(",") : []
    const filterSeverities = severitiesParam ? severitiesParam.split(",") : []

    // Filter data
    const filtered = []
    for (let i = 1; i < lines.length; i++) {
      const values = parseCSVLine(lines[i])
      if (values.length !== headers.length) continue

      const row: any = {}
      headers.forEach((header, index) => {
        const value = values[index]?.trim() || ""
        if (value && !isNaN(Number(value)) && value !== "") {
          row[header] = Number(value)
        } else if (value === "") {
          row[header] = null
        } else {
          row[header] = value
        }
      })

      // Apply filters
      if (filterStart || filterEnd) {
        const itemDate = parseDate(row.date || "")
        if (filterStart && itemDate < filterStart) continue
        if (filterEnd && itemDate > filterEnd) continue
      }

      if (filterStates.length > 0 && !filterStates.includes(row.state)) continue
      if (filterDistricts.length > 0 && !filterDistricts.includes(row.district)) continue
      if (filterTypes.length > 0 && !filterTypes.includes(row.anomaly_type)) continue
      if (filterSeverities.length > 0 && !filterSeverities.includes(row.anomaly_severity)) continue

      filtered.push(row)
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
    console.error("Error getting anomalies:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

