"use client"

import React from "react"
import { format, parseISO } from "date-fns"
import { motion, useReducedMotion } from "framer-motion"
import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  Droplets,
  Snowflake,
  Star,
  Sun,
  Wind,
} from "lucide-react"
import type { HourlyPoint, LocationItem } from "@/utils/api"
import {
  calculateFeelsLike,
  describeWeatherCode,
  pickNearestHour,
  type WeatherCategory,
} from "@/utils/formatter"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

function ConditionIcon({ category }: { category: WeatherCategory }) {
  const props = { className: "h-5 w-5 text-primary shrink-0", "aria-hidden": true as const }
  switch (category) {
    case "clear":
      return <Sun {...props} />
    case "fog":
      return <CloudFog {...props} />
    case "rain":
      return <CloudRain {...props} />
    case "snow":
      return <Snowflake {...props} />
    case "storm":
      return <CloudLightning {...props} />
    default:
      return <Cloud {...props} />
  }
}

interface WeatherSummaryProps {
  location: LocationItem | null
  hourly: HourlyPoint[]
  date: string
  time: string
  loading: boolean
  isFavorite: boolean
  onToggleFavorite: () => void
}

export default function WeatherSummary({
  location,
  hourly,
  date,
  time,
  loading,
  isFavorite,
  onToggleFavorite,
}: WeatherSummaryProps) {
  const shouldReduceMotion = useReducedMotion()
  const selected = pickNearestHour(hourly, date, time)

  if (loading) {
    return (
      <Card className="backdrop-blur-md">
        <CardContent className="py-6 space-y-3" aria-busy="true">
          <div className="h-5 w-40 rounded bg-muted animate-pulse" />
          <div className="h-9 w-28 rounded bg-muted animate-pulse" />
          <div className="h-4 w-56 rounded bg-muted animate-pulse" />
        </CardContent>
      </Card>
    )
  }

  if (!selected || !location) {
    return (
      <Card className="backdrop-blur-md">
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          No forecast data available for this selection.
        </CardContent>
      </Card>
    )
  }

  const feelsLike = calculateFeelsLike(
    selected.temp,
    selected.humidity,
    selected.wind
  )
  const condition = describeWeatherCode(selected.weathercode)
  const locationSubtitle = [location.admin1, location.country]
    .filter(Boolean)
    .join(", ")

  return (
    <Card className="backdrop-blur-md">
      <CardContent className="py-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">{location.name}</h2>
            {locationSubtitle && (
              <p className="text-sm text-muted-foreground">{locationSubtitle}</p>
            )}
          </div>
          <Button
            type="button"
            variant={isFavorite ? "secondary" : "outline"}
            size="sm"
            onClick={onToggleFavorite}
            aria-pressed={isFavorite}
            className="gap-1.5"
          >
            <motion.span
              key={isFavorite ? "saved" : "unsaved"}
              initial={shouldReduceMotion ? false : { scale: isFavorite ? 0.8 : 1 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="inline-flex"
            >
              <Star
                className={`h-4 w-4 ${isFavorite ? "fill-current text-primary" : ""}`}
                aria-hidden="true"
              />
            </motion.span>
            <span>{isFavorite ? "Saved" : "Save"}</span>
          </Button>
        </div>

        <motion.div
          key={`${location.latitude}-${location.longitude}-${date}`}
          initial={shouldReduceMotion ? { opacity: 0.85 } : { opacity: 0.75, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <ConditionIcon category={condition.category} />
              <span>{condition.label}</span>
              <span className="text-muted-foreground font-normal">
                · {format(parseISO(selected.time), "eee, MMM d • HH:mm")}
              </span>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-bold tracking-tight tabular-nums">
                {Math.round(selected.temp)}°C
              </span>
              {feelsLike !== null && (
                <span className="text-sm text-muted-foreground tabular-nums">
                  Feels like{" "}
                  <span className="font-semibold text-foreground">{feelsLike}°C</span>
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 sm:gap-6 pt-2 sm:pt-0 border-t sm:border-t-0 border-border">
            <div>
              <div className="text-xs text-muted-foreground flex items-center gap-1">
                <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Precip</span>
              </div>
              <div className="text-lg font-semibold tabular-nums mt-0.5">
                {selected.precip} mm
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground flex items-center gap-1">
                <Wind className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Wind</span>
              </div>
              <div className="text-lg font-semibold tabular-nums mt-0.5">
                {selected.wind !== null ? `${Math.round(selected.wind)} km/h` : "--"}
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Humidity</div>
              <div className="text-lg font-semibold tabular-nums mt-0.5">
                {selected.humidity !== null ? `${selected.humidity}%` : "--"}
              </div>
            </div>
          </div>
        </motion.div>
      </CardContent>
    </Card>
  )
}
