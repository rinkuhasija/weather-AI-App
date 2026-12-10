"use client"

import React from "react"
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts"
import { parseISO, format } from "date-fns"
import type { HourlyPoint } from "@/utils/api"
import { Card, CardContent } from "@/components/ui/card"

export default function WeatherChart({
  hourly,
  loading,
}: {
  hourly: HourlyPoint[]
  loading?: boolean
}) {
  if (loading) {
    return (
      <Card className="backdrop-blur-md">
        <CardContent className="py-5 space-y-3" aria-busy="true">
          <div className="h-5 w-40 rounded bg-muted animate-pulse" />
          <div className="h-[260px] w-full rounded bg-muted animate-pulse" />
        </CardContent>
      </Card>
    )
  }

  const data = (hourly || []).map((h) => ({
    time: format(parseISO(h.time), "HH:mm"),
    temp: Number(h.temp),
    precip: Number(h.precip),
  }))

  if (!data.length) {
    return (
      <Card className="backdrop-blur-md">
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          No hourly chart data available.
        </CardContent>
      </Card>
    )
  }

  const minTemp = Math.min(...data.map((d) => d.temp))
  const maxTemp = Math.max(...data.map((d) => d.temp))

  return (
    <Card
      className="backdrop-blur-md"
      role="region"
      aria-label={`Hourly temperature chart ranging from ${Math.round(minTemp)}°C to ${Math.round(maxTemp)}°C`}
    >
      <CardContent className="py-5">
        <div className="flex items-baseline justify-between mb-3">
          <h2 className="text-base font-semibold">Hourly Temperature</h2>
          <span className="text-xs text-muted-foreground tabular-nums">
            {Math.round(minTemp)}°C – {Math.round(maxTemp)}°C
          </span>
        </div>
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <XAxis
                dataKey="time"
                stroke="var(--muted-foreground)"
                fontSize={12}
                tickLine={false}
              />
              <YAxis
                stroke="var(--muted-foreground)"
                fontSize={12}
                tickLine={false}
                tickFormatter={(val) => `${val}°`}
                width={42}
              />
              <Tooltip
                formatter={(value: number | string) => [`${value}°C`, "Temperature"]}
                contentStyle={{
                  backgroundColor: "var(--popover)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius-md)",
                  color: "var(--popover-foreground)",
                }}
              />
              <Line
                type="monotone"
                dataKey="temp"
                stroke="var(--chart-1)"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
