"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, TrendingUp, TrendingDown, Minus } from "lucide-react"
import type { InsightsData } from "@/lib/types"
import { loadInsights } from "@/lib/data-loader"
import { useState, useEffect } from "react"

export function InsightsPanel() {
  const [insights, setInsights] = useState<InsightsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadInsights()
      .then(setInsights)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case "high":
        return "text-red-400"
      case "medium":
        return "text-yellow-400"
      case "low":
        return "text-blue-400"
      default:
        return "text-muted-foreground"
    }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend?.toLowerCase()) {
      case "increasing":
        return <TrendingUp className="h-4 w-4" />
      case "decreasing":
        return <TrendingDown className="h-4 w-4" />
      default:
        return <Minus className="h-4 w-4" />
    }
  }

  if (loading) {
    return (
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle>Policy Insights</CardTitle>
          <CardDescription>Loading insights...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center text-muted-foreground">
            Loading...
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!insights || insights.insights.length === 0) {
    return (
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle>Policy Insights</CardTitle>
          <CardDescription>No insights available</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center text-muted-foreground">
            No insights found
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle>Policy Insights</CardTitle>
        <CardDescription>
          {insights.total_insights} insight{insights.total_insights !== 1 ? "s" : ""} generated
          {insights.generated_at && ` • ${new Date(insights.generated_at).toLocaleDateString()}`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {insights.insights.map((insight, index) => (
            <div
              key={index}
              className="p-4 rounded-lg border border-border bg-muted/30"
            >
              <div className="flex items-start gap-3 mb-3">
                <AlertCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-semibold text-sm">{insight.type}</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-muted">
                      {insight.category}
                    </span>
                    <span className={`text-xs font-medium ${getPriorityColor(insight.priority)}`}>
                      {insight.priority} Priority
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{insight.insight}</p>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                    <div>
                      <p className="text-muted-foreground">Affected Districts</p>
                      <p className="font-semibold">{insight.affected_districts}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Affected Population</p>
                      <p className="font-semibold">{insight.affected_population.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Confidence</p>
                      <p className="font-semibold">{insight.confidence_score}/5</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <p className="text-muted-foreground">Trend</p>
                      {getTrendIcon(insight.trend)}
                      <p className="font-semibold">{insight.trend}</p>
                    </div>
                  </div>

                  {insight.data && insight.data.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-border">
                      <p className="text-xs text-muted-foreground mb-2">
                        Top {Math.min(3, insight.data.length)} affected districts:
                      </p>
                      <div className="space-y-1">
                        {insight.data.slice(0, 3).map((district, idx) => (
                          <div key={idx} className="text-xs flex items-center justify-between">
                            <span>
                              {district.district}, {district.state}
                            </span>
                            {district.demo_update_rate !== undefined && (
                              <span className="text-muted-foreground">
                                {((district.demo_update_rate || 0) * 100).toFixed(1)}% update rate
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

