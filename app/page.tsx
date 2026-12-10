"use client"

import React, { useCallback, useEffect, useState } from "react"
import { AlertCircle, RefreshCw } from "lucide-react"
import WeatherSearch from "@/components/WeatherSearch"
import WeatherSummary from "@/components/WeatherSummary"
import WeatherChart from "@/components/WeatherChart"
import ForecastTabs from "@/components/ForecastTabs"
import MapView from "@/components/MapView"
import Favorites from "@/components/Favorites"
import AnimatedBackground from "@/components/AnimatedBackground"
import WeatherAI from "@/components/WeatherAI"
import {
  fetchDaily,
  fetchHourly,
  type DailyForecast,
  type HourlyPoint,
  type LocationItem,
} from "@/utils/api"
import { pickNearestHour } from "@/utils/formatter"
import { loadFavorites, locationKey, saveFavorites } from "@/utils/storage"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

const DEFAULT_LOCATION: LocationItem = {
  name: "New York",
  admin1: "New York",
  country: "United States",
  latitude: 40.7128,
  longitude: -74.006,
}

export default function Page() {
  const [favorites, setFavorites] = useState<LocationItem[]>([])
  const [lastRemoved, setLastRemoved] = useState<LocationItem | null>(null)
  const [location, setLocation] = useState<LocationItem | null>(null)
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [time] = useState(() => new Date().toTimeString().slice(0, 5))
  const [hourly, setHourly] = useState<HourlyPoint[]>([])
  const [daily, setDaily] = useState<DailyForecast | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retryToken, setRetryToken] = useState(0)

  useEffect(() => {
    const saved = loadFavorites()
    setFavorites(saved)
    setLocation(saved.length > 0 ? saved[0] : DEFAULT_LOCATION)
  }, [])

  useEffect(() => {
    if (!location) return
    const controller = new AbortController()

    ;(async () => {
      setLoading(true)
      setError(null)
      try {
        const [h, d] = await Promise.all([
          fetchHourly(location.latitude, location.longitude, date, controller.signal),
          fetchDaily(location.latitude, location.longitude, controller.signal),
        ])
        setHourly(h)
        setDaily(d)
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError("Unable to load weather data. Please check your connection and try again.")
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    })()

    return () => controller.abort()
  }, [location, date, retryToken])

  const handleSelectLocation = useCallback((loc: LocationItem) => {
    setLocation(loc)
    setDate(new Date().toISOString().slice(0, 10))
  }, [])

  const isFavorite = Boolean(
    location && favorites.some((f) => locationKey(f) === locationKey(location))
  )

  function handleToggleFavorite() {
    if (!location) return
    const key = locationKey(location)
    const exists = favorites.some((f) => locationKey(f) === key)
    const updated = exists
      ? favorites.filter((f) => locationKey(f) !== key)
      : [...favorites, location]
    if (exists) {
      setLastRemoved(location)
    } else {
      setLastRemoved(null)
    }
    setFavorites(updated)
    saveFavorites(updated)
  }

  function handleRemoveFavorite(loc: LocationItem) {
    const key = locationKey(loc)
    const updated = favorites.filter((f) => locationKey(f) !== key)
    setLastRemoved(loc)
    setFavorites(updated)
    saveFavorites(updated)
  }

  function handleUndoRemove() {
    if (!lastRemoved) return
    const key = locationKey(lastRemoved)
    const exists = favorites.some((f) => locationKey(f) === key)
    const updated = exists ? favorites : [...favorites, lastRemoved]
    setFavorites(updated)
    saveFavorites(updated)
    setLastRemoved(null)
  }

  const activeHour = pickNearestHour(hourly, date, time)

  return (
    <div className="relative">
      <AnimatedBackground weather={activeHour?.weathercode} />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 relative z-10">
        {/* Sidebar */}
        <aside className="lg:col-span-1 space-y-4" aria-label="Location controls">
          <Card className="backdrop-blur-md">
            <CardContent className="pt-5 pb-5 space-y-4">
              <WeatherSearch onSelect={handleSelectLocation} />
              <Favorites
                favorites={favorites}
                activeLocation={location}
                lastRemoved={lastRemoved}
                onSelect={handleSelectLocation}
                onRemove={handleRemoveFavorite}
                onUndoRemove={handleUndoRemove}
              />
            </CardContent>
          </Card>
          <MapView location={location} />
        </aside>

        {/* Main content */}
        <section className="lg:col-span-3 space-y-5" aria-label="Weather forecast">
          {error && (
            <Card className="border-destructive/50 backdrop-blur-md" role="alert">
              <CardContent className="py-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm text-destructive">
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setRetryToken((t) => t + 1)}
                  className="gap-1.5"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Retry</span>
                </Button>
              </CardContent>
            </Card>
          )}

          <WeatherSummary
            location={location}
            hourly={hourly}
            date={date}
            time={time}
            loading={loading}
            isFavorite={isFavorite}
            onToggleFavorite={handleToggleFavorite}
          />
          <WeatherAI hourly={hourly} location={location} loading={loading} />
          <WeatherChart hourly={hourly} loading={loading} />
          <ForecastTabs
            daily={daily}
            selectedDate={date}
            onSelectDate={setDate}
            loading={loading}
          />
        </section>
      </div>
    </div>
  )
}
