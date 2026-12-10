"use client"

import React from "react"
import { Shirt, Sparkles, Sun, Umbrella } from "lucide-react"
import type { HourlyPoint, LocationItem } from "@/utils/api"
import { Card, CardContent } from "@/components/ui/card"

export default function WeatherAI({
  hourly,
  location,
  loading,
}: {
  hourly: HourlyPoint[]
  location: LocationItem | null
  loading?: boolean
}) {
  if (loading) {
    return (
      <Card className="backdrop-blur-md">
        <CardContent className="py-5 space-y-2" aria-busy="true">
          <div className="h-5 w-44 rounded bg-muted animate-pulse" />
          <div className="h-4 w-full rounded bg-muted animate-pulse" />
          <div className="h-4 w-3/4 rounded bg-muted animate-pulse" />
        </CardContent>
      </Card>
    )
  }

  if (!hourly || !hourly.length) return null

  const daytimeHours = hourly.filter((h) => {
    const hour = Number(h.time.slice(11, 13))
    return hour >= 6 && hour <= 21
  })
  const sample = daytimeHours.length ? daytimeHours : hourly

  const avgTemp =
    sample.reduce((sum, h) => sum + Number(h.temp || 0), 0) / sample.length
  const totalPrecip = hourly.reduce(
    (sum, h) => sum + Number(h.precip || 0),
    0
  )

  const cityName = location?.name || "this location"
  const mood =
    avgTemp > 30
      ? "hot and sunny"
      : avgTemp > 20
        ? "pleasant"
        : avgTemp > 10
          ? "cool"
          : "chilly"

  const outfit =
    avgTemp > 30
      ? "Light cotton clothes and sunglasses recommended."
      : avgTemp > 20
        ? "Comfortable for casual wear or outdoor plans."
        : avgTemp > 10
          ? "Pack a light jacket or sweater."
          : "Bundle up with warm layers."

  const hasRain = totalPrecip > 5
  const rainAdvice = hasRain
    ? "Good chance of rain — keep an umbrella handy."
    : "Rain chances are low for the day."

  return (
    <Card className="backdrop-blur-md">
      <CardContent className="py-5 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>AI Weather Insight</span>
          </h2>
          <span className="text-xs text-muted-foreground">
            Based on daytime forecast
          </span>
        </div>

        <p className="text-sm text-foreground leading-relaxed">
          In <span className="font-semibold">{cityName}</span>, daytime conditions
          feel <span className="font-medium">{mood}</span> with an average
          temperature of{" "}
          <span className="font-semibold tabular-nums">{avgTemp.toFixed(1)}°C</span>{" "}
          and{" "}
          <span className="tabular-nums">{totalPrecip.toFixed(1)} mm</span>{" "}
          expected precipitation.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <div className="flex items-start gap-2.5 rounded-md bg-secondary/60 px-3 py-2.5 text-sm">
            <Shirt className="h-4 w-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
            <span>{outfit}</span>
          </div>
          <div className="flex items-start gap-2.5 rounded-md bg-secondary/60 px-3 py-2.5 text-sm">
            {hasRain ? (
              <Umbrella
                className="h-4 w-4 text-primary mt-0.5 shrink-0"
                aria-hidden="true"
              />
            ) : (
              <Sun
                className="h-4 w-4 text-primary mt-0.5 shrink-0"
                aria-hidden="true"
              />
            )}
            <span>{rainAdvice}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
