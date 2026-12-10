"use client"

import React from "react"
import { format, isToday, parseISO } from "date-fns"
import { motion, useReducedMotion } from "framer-motion"
import type { DailyForecast } from "@/utils/api"
import { Card, CardContent } from "@/components/ui/card"

export default function ForecastTabs({
  daily,
  selectedDate,
  onSelectDate,
  loading,
}: {
  daily: DailyForecast | null
  selectedDate: string
  onSelectDate: (date: string) => void
  loading?: boolean
}) {
  const shouldReduceMotion = useReducedMotion()

  if (loading && !daily) {
    return (
      <Card className="backdrop-blur-md">
        <CardContent className="py-5 space-y-3" aria-busy="true">
          <div className="h-5 w-32 rounded bg-muted animate-pulse" />
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
            {Array.from({ length: 7 }).map((_, idx) => (
              <div key={idx} className="h-20 rounded-lg bg-muted animate-pulse" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!daily) return null

  return (
    <Card className="backdrop-blur-md">
      <CardContent className="py-5">
        <h2 className="text-base font-semibold mb-3">7-Day Forecast</h2>
        <div
          className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2"
          role="group"
          aria-label="Select a forecast day"
        >
          {daily.time.map((t, idx) => {
            const parsed = parseISO(t)
            const dayLabel = isToday(parsed) ? "Today" : format(parsed, "eee, MMM d")
            const isSelected = t === selectedDate

            return (
              <button
                key={t}
                type="button"
                onClick={() => onSelectDate(t)}
                aria-pressed={isSelected}
                className="group relative p-3 rounded-lg text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {isSelected ? (
                  <motion.span
                    layoutId={shouldReduceMotion ? undefined : "forecast-day-active"}
                    transition={
                      shouldReduceMotion
                        ? { duration: 0.12 }
                        : { duration: 0.24, ease: [0.16, 1, 0.3, 1] }
                    }
                    className="absolute inset-0 rounded-lg bg-accent border border-primary/50"
                    aria-hidden="true"
                  />
                ) : (
                  <span
                    className="absolute inset-0 rounded-lg bg-secondary/40 border border-transparent group-hover:bg-accent/60 transition-colors duration-150"
                    aria-hidden="true"
                  />
                )}
                <div className="relative z-10 transition-transform duration-150 ease-out group-hover:-translate-y-0.5 motion-reduce:group-hover:translate-y-0">
                  <div className="text-xs font-medium text-muted-foreground">
                    {dayLabel}
                  </div>
                  <div className="font-bold text-base mt-1 tabular-nums">
                    {Math.round(daily.temperature_2m_max[idx])}° /{" "}
                    {Math.round(daily.temperature_2m_min[idx])}°
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 tabular-nums">
                    {daily.precipitation_sum[idx]} mm
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
