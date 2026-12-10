"use client"

import React, { useState, useEffect, useRef } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { LocateFixed, Search, X } from "lucide-react"
import { geocode, type LocationItem } from "@/utils/api"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"

export default function WeatherSearch({
  onSelect,
}: {
  onSelect: (loc: LocationItem) => void
}) {
  const shouldReduceMotion = useReducedMotion()
  const [query, setQuery] = useState("")
  const [suggestions, setSuggestions] = useState<LocationItem[]>([])
  const [loading, setLoading] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [hasSearched, setHasSearched] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [geoLoading, setGeoLoading] = useState(false)
  const [geoError, setGeoError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    const trimmed = query.trim()
    if (!trimmed) {
      abortRef.current?.abort()
      return
    }

    const timer = setTimeout(async () => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller
      setLoading(true)
      setSearchError(null)
      try {
        const res = await geocode(trimmed, controller.signal)
        setSuggestions(res)
        setHasSearched(true)
        setActiveIndex(-1)
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setSearchError("Could not search cities. Check your connection and try again.")
          setSuggestions([])
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }, 300)

    return () => {
      clearTimeout(timer)
      abortRef.current?.abort()
    }
  }, [query])

  function handleQueryChange(value: string) {
    setQuery(value)
    if (!value.trim()) {
      abortRef.current?.abort()
      setSuggestions([])
      setLoading(false)
      setSearchError(null)
      setHasSearched(false)
      setActiveIndex(-1)
    }
  }

  function handlePick(loc: LocationItem) {
    onSelect(loc)
    setQuery("")
    setSuggestions([])
    setHasSearched(false)
    setActiveIndex(-1)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!suggestions.length) {
      if (e.key === "Escape") {
        setQuery("")
        setSuggestions([])
      }
      return
    }
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setActiveIndex((prev) => (prev + 1) % suggestions.length)
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1))
    } else if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault()
      handlePick(suggestions[activeIndex])
    } else if (e.key === "Escape") {
      setSuggestions([])
      setHasSearched(false)
      setActiveIndex(-1)
    }
  }

  function handleUseMyLocation() {
    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported by your browser.")
      return
    }
    setGeoLoading(true)
    setGeoError(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoLoading(false)
        onSelect({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          name: "Current location",
        })
      },
      (err) => {
        setGeoLoading(false)
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError("Location permission was denied. Search for a city above instead.")
        } else {
          setGeoError("Unable to determine your current location. Try searching by city.")
        }
      },
      { timeout: 10000 }
    )
  }

  const showDropdown =
    query.trim().length > 0 &&
    (loading || searchError !== null || suggestions.length > 0 || hasSearched)

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="location-search" className="text-sm font-medium">
          Location
        </Label>
        <div className="relative">
          <Search
            className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <Input
            id="location-search"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search city or place..."
            className="pl-9 pr-9"
            role="combobox"
            aria-expanded={showDropdown}
            aria-controls="location-suggestions"
            aria-autocomplete="list"
          />
          {query && (
            <button
              type="button"
              onClick={() => handleQueryChange("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showDropdown && (
          <motion.div
            id="location-suggestions"
            role="listbox"
            aria-label="City suggestions"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0, transition: { duration: 0.08 } }
                : { opacity: 0, y: -2, transition: { duration: 0.1 } }
            }
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="max-h-52 overflow-auto rounded-md border border-border bg-popover text-popover-foreground shadow-sm"
          >
            {loading && (
              <div className="px-3 py-2.5 text-sm text-muted-foreground">
                Searching cities...
              </div>
            )}
            {!loading && searchError && (
              <div className="px-3 py-2.5 text-sm text-destructive" role="alert">
                {searchError}
              </div>
            )}
            {!loading && !searchError && hasSearched && suggestions.length === 0 && (
              <div className="px-3 py-2.5 text-sm text-muted-foreground">
                No matching cities found.
              </div>
            )}
            {!loading &&
              !searchError &&
              suggestions.map((s, idx) => (
                <button
                  key={`${s.latitude}-${s.longitude}`}
                  type="button"
                  role="option"
                  aria-selected={idx === activeIndex}
                  onClick={() => handlePick(s)}
                  className={`w-full px-3 py-2 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:bg-accent ${
                    idx === activeIndex ? "bg-accent text-accent-foreground" : ""
                  }`}
                >
                  <div className="font-medium">
                    {s.name}
                    {s.admin1 ? `, ${s.admin1}` : ""}
                    {s.country ? `, ${s.country}` : ""}
                  </div>
                  <div className="text-xs text-muted-foreground tabular-nums">
                    {s.latitude.toFixed(2)}, {s.longitude.toFixed(2)}
                  </div>
                </button>
              ))}
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        type="button"
        variant="secondary"
        className="w-full justify-center gap-2"
        onClick={handleUseMyLocation}
        disabled={geoLoading}
      >
        <LocateFixed className="h-4 w-4" aria-hidden="true" />
        <span>{geoLoading ? "Locating..." : "Use My Location"}</span>
      </Button>

      {geoError && (
        <p className="text-xs text-destructive" role="alert">
          {geoError}
        </p>
      )}
    </div>
  )
}
