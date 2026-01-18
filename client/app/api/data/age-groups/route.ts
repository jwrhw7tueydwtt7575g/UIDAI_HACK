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
    const ageGroupsParam = searchParams.get("ageGroups")

    const serverOutputDir = findServerOutputDir()
    if (!serverOutputDir) {
      return NextResponse.json({ error: "Server/output directory not found" }, { status: 500 })
    }

    const filterStart = startDate ? parseDate(startDate) : null
    const filterEnd = endDate ? parseDate(endDate) : null
    const filterStates = statesParam ? statesParam.split(",") : []
    const filterDistricts = districtsParam ? districtsParam.split(",") : []
    const filterAgeGroups = ageGroupsParam ? ageGroupsParam.split(",") : []

    const ageGroups = [
      { ageGroup: "0-5", enrolments: 0, biometric: 0, demographic: 0 },
      { ageGroup: "5-17", enrolments: 0, biometric: 0, demographic: 0 },
      { ageGroup: "18+", enrolments: 0, biometric: 0, demographic: 0 },
    ]

    // Process enrolment data
    const enrolmentPath = join(serverOutputDir, "cleaned_enrolment.csv")
    if (existsSync(enrolmentPath)) {
      const content = await readFile(enrolmentPath, "utf-8")
      const lines = content.trim().split("\n")
      if (lines.length > 1) {
        const headers = parseCSVLine(lines[0])
        const dateIdx = headers.indexOf("date")
        const stateIdx = headers.indexOf("state")
        const districtIdx = headers.indexOf("district")
        const age0_5Idx = headers.indexOf("age_0_5")
        const age5_17Idx = headers.indexOf("age_5_17")
        const age18Idx = headers.indexOf("age_18_greater")

        for (let i = 1; i < lines.length; i++) {
          const values = parseCSVLine(lines[i])
          if (values.length !== headers.length) continue

          const row: any = {}
          headers.forEach((header, index) => {
            const value = values[index]?.trim() || ""
            row[header] = value && !isNaN(Number(value)) ? Number(value) : value
          })

          if (filterStart || filterEnd) {
            const itemDate = parseDate(row.date || "")
            if (filterStart && itemDate < filterStart) continue
            if (filterEnd && itemDate > filterEnd) continue
          }

          if (filterStates.length > 0 && !filterStates.includes(row.state)) continue
          if (filterDistricts.length > 0 && !filterDistricts.includes(row.district)) continue

          if (age0_5Idx >= 0) ageGroups[0].enrolments += row.age_0_5 || 0
          if (age5_17Idx >= 0) ageGroups[1].enrolments += row.age_5_17 || 0
          if (age18Idx >= 0) ageGroups[2].enrolments += row.age_18_greater || 0
        }
      }
    }

    // Process biometric data
    const biometricPath = join(serverOutputDir, "cleaned_biometric.csv")
    if (existsSync(biometricPath)) {
      const content = await readFile(biometricPath, "utf-8")
      const lines = content.trim().split("\n")
      if (lines.length > 1) {
        const headers = parseCSVLine(lines[0])
        const dateIdx = headers.indexOf("date")
        const stateIdx = headers.indexOf("state")
        const districtIdx = headers.indexOf("district")
        const bio5_17Idx = headers.indexOf("bio_age_5_17")
        const bio17Idx = headers.indexOf("bio_age_17_")

        for (let i = 1; i < lines.length; i++) {
          const values = parseCSVLine(lines[i])
          if (values.length !== headers.length) continue

          const row: any = {}
          headers.forEach((header, index) => {
            const value = values[index]?.trim() || ""
            row[header] = value && !isNaN(Number(value)) ? Number(value) : value
          })

          if (filterStart || filterEnd) {
            const itemDate = parseDate(row.date || "")
            if (filterStart && itemDate < filterStart) continue
            if (filterEnd && itemDate > filterEnd) continue
          }

          if (filterStates.length > 0 && !filterStates.includes(row.state)) continue
          if (filterDistricts.length > 0 && !filterDistricts.includes(row.district)) continue

          if (bio5_17Idx >= 0) ageGroups[1].biometric += row.bio_age_5_17 || 0
          if (bio17Idx >= 0) ageGroups[2].biometric += row.bio_age_17_ || 0
        }
      }
    }

    // Process demographic data
    const demographicPath = join(serverOutputDir, "cleaned_demographic.csv")
    if (existsSync(demographicPath)) {
      const content = await readFile(demographicPath, "utf-8")
      const lines = content.trim().split("\n")
      if (lines.length > 1) {
        const headers = parseCSVLine(lines[0])
        const dateIdx = headers.indexOf("date")
        const stateIdx = headers.indexOf("state")
        const districtIdx = headers.indexOf("district")
        const demo5_17Idx = headers.indexOf("demo_age_5_17")
        const demo17Idx = headers.indexOf("demo_age_17_")

        for (let i = 1; i < lines.length; i++) {
          const values = parseCSVLine(lines[i])
          if (values.length !== headers.length) continue

          const row: any = {}
          headers.forEach((header, index) => {
            const value = values[index]?.trim() || ""
            row[header] = value && !isNaN(Number(value)) ? Number(value) : value
          })

          if (filterStart || filterEnd) {
            const itemDate = parseDate(row.date || "")
            if (filterStart && itemDate < filterStart) continue
            if (filterEnd && itemDate > filterEnd) continue
          }

          if (filterStates.length > 0 && !filterStates.includes(row.state)) continue
          if (filterDistricts.length > 0 && !filterDistricts.includes(row.district)) continue

          if (demo5_17Idx >= 0) ageGroups[1].demographic += row.demo_age_5_17 || 0
          if (demo17Idx >= 0) ageGroups[2].demographic += row.demo_age_17_ || 0
        }
      }
    }

    // Filter by age groups if specified
    const filtered = filterAgeGroups.length > 0
      ? ageGroups.filter((ag) => filterAgeGroups.includes(ag.ageGroup))
      : ageGroups

    const sanitized = sanitizeJSON(filtered)
    return NextResponse.json(sanitized, {
      headers: {
        "Cache-Control": "public, max-age=300",
      },
    })
  } catch (error: any) {
    console.error("Error getting age group data:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

