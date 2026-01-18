/**
 * Utility functions for API routes
 */

/**
 * Parse JSON with NaN handling - replaces NaN, Infinity, and -Infinity in the JSON string before parsing
 * This handles cases where JSON files contain invalid NaN values
 */
export function parseJSONSafe(jsonString: string): any {
  // Process character by character to avoid replacing NaN/Infinity inside strings
  let inString = false
  let escapeNext = false
  let result = ''
  
  for (let i = 0; i < jsonString.length; i++) {
    const char = jsonString[i]
    
    if (escapeNext) {
      result += char
      escapeNext = false
      continue
    }
    
    if (char === '\\') {
      result += char
      escapeNext = true
      continue
    }
    
    if (char === '"') {
      inString = !inString
      result += char
      continue
    }
    
    if (!inString) {
      // Check for -Infinity first (longest match)
      if (jsonString.substring(i, i + 9) === '-Infinity') {
        const before = jsonString[i - 1] || ' '
        const after = jsonString[i + 9] || ' '
        // Only replace if it's a valid JSON value (not part of a word)
        if (/[\s:,\[\]{}]/.test(before) && /[\s:,\[\]{}]/.test(after)) {
          result += 'null'
          i += 8 // Skip '-Infinity'
          continue
        }
      }
      // Check for Infinity
      if (jsonString.substring(i, i + 8) === 'Infinity') {
        const before = jsonString[i - 1] || ' '
        const after = jsonString[i + 8] || ' '
        if (/[\s:,\[\]{}]/.test(before) && /[\s:,\[\]{}]/.test(after)) {
          result += 'null'
          i += 7 // Skip 'Infinity'
          continue
        }
      }
      // Check for NaN
      if (jsonString.substring(i, i + 3) === 'NaN') {
        const before = jsonString[i - 1] || ' '
        const after = jsonString[i + 3] || ' '
        if (/[\s:,\[\]{}]/.test(before) && /[\s:,\[\]{}]/.test(after)) {
          result += 'null'
          i += 2 // Skip 'NaN'
          continue
        }
      }
    }
    
    result += char
  }
  
  try {
    return JSON.parse(result)
  } catch (error) {
    console.error("JSON parse error after NaN sanitization:", error)
    throw new Error(`Failed to parse JSON after NaN sanitization: ${error}`)
  }
}

/**
 * Safe number converter - replaces NaN, Infinity, and -Infinity with null
 * This prevents JSON serialization errors
 */
export function safeNumber(v: any): number | null {
  if (typeof v !== "number") {
    // Try to convert to number if it's a string representation
    if (typeof v === "string" && v.trim() !== "") {
      const num = Number(v)
      if (!Number.isNaN(num) && Number.isFinite(num)) {
        return num
      }
    }
    return null
  }
  return Number.isNaN(v) || !Number.isFinite(v) ? null : v
}

/**
 * Safe addition - handles NaN values
 */
export function safeAdd(a: any, b: any): number {
  const numA = safeNumber(a) || 0
  const numB = safeNumber(b) || 0
  return numA + numB
}

/**
 * Safe division - handles division by zero and NaN
 */
export function safeDivide(numerator: any, denominator: any): number | null {
  const num = safeNumber(numerator) || 0
  const den = safeNumber(denominator) || 0
  if (den === 0) return null
  const result = num / den
  return safeNumber(result)
}

/**
 * Recursively replace NaN, Infinity, and -Infinity values with null in an object
 * This is needed because NaN and Infinity are not valid JSON
 */
export function sanitizeJSON(obj: any): any {
  if (obj === null || obj === undefined) {
    return obj
  }

  if (typeof obj === "number") {
    return safeNumber(obj)
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => sanitizeJSON(item))
  }

  if (typeof obj === "object") {
    const sanitized: any = {}
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        const value = obj[key]
        // Handle numbers directly
        if (typeof value === "number") {
          sanitized[key] = safeNumber(value)
        } else {
          sanitized[key] = sanitizeJSON(value)
        }
      }
    }
    return sanitized
  }

  return obj
}

/**
 * Parse date string to Date object
 */
export function parseDate(dateStr: string): Date {
  if (dateStr.includes("T")) {
    return new Date(dateStr)
  }
  const parts = dateStr.split(" ")[0].split("-")
  if (parts.length === 3) {
    return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]))
  }
  return new Date(dateStr)
}

/**
 * Find Server/output directory
 */
export function findServerOutputDir(): string | null {
  const { join } = require("path")
  const { existsSync } = require("fs")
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

