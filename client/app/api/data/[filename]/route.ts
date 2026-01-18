import { NextRequest, NextResponse } from "next/server"
import { readFile } from "fs/promises"
import { join, resolve } from "path"
import { existsSync } from "fs"

// Helper to find the Server/output directory
function findServerOutputDir(): string | null {
  const cwd = process.cwd()
  
  // Try different path resolutions
  const attempts = [
    // From client directory (most common when running next dev from client/)
    join(cwd, "..", "Server", "output"),
    // From root directory
    join(cwd, "Server", "output"),
    // Using resolve for absolute paths
    resolve(cwd, "..", "Server", "output"),
    resolve(cwd, "Server", "output"),
  ]

  for (const attempt of attempts) {
    if (existsSync(attempt)) {
      return attempt
    }
  }

  return null
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ filename: string }> | { filename: string } }
) {
  try {
    // Handle both sync and async params (Next.js 15+)
    const resolvedParams = await Promise.resolve(params)
    const filename = resolvedParams.filename

    // Security: only allow specific file extensions
    if (!filename.match(/\.(json|csv)$/)) {
      return NextResponse.json({ error: "Invalid file type" }, { status: 400 })
    }

    // Security: prevent directory traversal
    if (filename.includes("..") || filename.includes("/") || filename.includes("\\")) {
      return NextResponse.json({ error: "Invalid filename" }, { status: 400 })
    }

    // Find the Server/output directory
    const serverOutputDir = findServerOutputDir()
    
    if (!serverOutputDir) {
      console.error("Server/output directory not found. Current working directory:", process.cwd())
      return NextResponse.json(
        { 
          error: "Server/output directory not found",
          details: "Could not locate Server/output directory relative to current working directory",
          currentDir: process.cwd(),
        },
        { status: 500 }
      )
    }

    const filePath = join(serverOutputDir, filename)

    // Check if file exists
    if (!existsSync(filePath)) {
      console.error("File not found:", {
        filename,
        filePath,
        serverOutputDir,
        currentDir: process.cwd(),
      })
      return NextResponse.json(
        { 
          error: "File not found", 
          details: `Could not find ${filename} in Server/output directory`,
          filePath,
        },
        { status: 404 }
      )
    }

    const fileContent = await readFile(filePath, "utf-8")

    // Set appropriate content type
    const contentType = filename.endsWith(".json") ? "application/json" : "text/csv"
    
    return new NextResponse(fileContent, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=3600", // Cache for 1 hour
      },
    })
  } catch (error: any) {
    console.error("Error reading file:", error)
    return NextResponse.json(
      { error: "File not found or error reading file", details: error.message },
      { status: 404 }
    )
  }
}

