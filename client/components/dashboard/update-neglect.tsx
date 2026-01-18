"use client"

import { memo, useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, AlertTriangle, Loader2 } from "lucide-react"
import type { FilterState, DistrictPerformance } from "@/lib/types"
import { loadDistricts } from "@/lib/data-loader"

interface UpdateNeglectDetectionProps {
  filters: FilterState
}

export const UpdateNeglectDetection = memo(function UpdateNeglectDetection({
  filters,
}: UpdateNeglectDetectionProps) {
  const [updateNeglectData, setUpdateNeglectData] = useState<
    Array<{
      district: string
      state: string
      lastUpdate: number
      status: "critical" | "warning" | "normal"
      ageGroup: string
    }>
  >([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)
        setError(null)
        // Use districts endpoint and transform to update neglect format
        const districts = await loadDistricts(filters, 10)
        const now = new Date()
        const neglectData = districts.map((item) => {
          // Simplified: calculate last update based on filters
          const lastUpdate = 30 // Placeholder - would need actual date calculation
          let status: "critical" | "warning" | "normal" = "normal"
          if (lastUpdate > 30) {
            status = "critical"
          } else if (lastUpdate > 15) {
            status = "warning"
          }
          return {
            district: item.district,
            state: item.state,
            lastUpdate,
            status,
            ageGroup: "18+",
          }
        })
        setUpdateNeglectData(neglectData)
      } catch (err: any) {
        console.error("Error loading update neglect data:", err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [filters])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "critical":
        return "bg-red-900/20 text-red-400 border-red-700"
      case "warning":
        return "bg-yellow-900/20 text-yellow-400 border-yellow-700"
      default:
        return "bg-green-900/20 text-green-400 border-green-700"
    }
  }

  const getStatusIcon = (status: string) => {
    if (status === "critical") return <AlertCircle className="h-4 w-4" />
    if (status === "warning") return <AlertTriangle className="h-4 w-4" />
    return null
  }

  if (loading) {
    return (
      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <div className="h-[300px] flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <div className="h-[300px] flex items-center justify-center text-destructive">
            {error}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle>Update Neglect Detection</CardTitle>
        <CardDescription>Districts with outdated data</CardDescription>
      </CardHeader>
      <CardContent>
        {updateNeglectData.length > 0 ? (
        <div className="space-y-3">
          {updateNeglectData.map((item) => (
              <div
                key={`${item.district}-${item.state}`}
                className={`p-3 rounded border ${getStatusColor(item.status)}`}
              >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(item.status)}
                    <span className="font-medium text-sm">{item.district}</span>
                  </div>
                  <p className="text-xs mt-1 opacity-80">
                    Age group: {item.ageGroup} | Last update: {item.lastUpdate} days ago
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
        ) : (
          <div className="h-[300px] flex items-center justify-center text-muted-foreground">
            No update neglect detected
          </div>
        )}
      </CardContent>
    </Card>
  )
})
