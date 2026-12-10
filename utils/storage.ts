// /utils/storage.ts
import type { LocationItem } from "./api"

/**
 * Stable coordinate key for deduplicating and comparing locations.
 */
export function locationKey(loc: Pick<LocationItem, "latitude" | "longitude">): string {
  return `${loc.latitude.toFixed(3)},${loc.longitude.toFixed(3)}`
}

/**
 * Load favorite locations from localStorage
 */
export function loadFavorites(): LocationItem[] {
  try {
    const data = localStorage.getItem("favorites")
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error("Error loading favorites:", error)
    return []
  }
}

/**
 * Save favorite locations to localStorage
 */
export function saveFavorites(list: LocationItem[]) {
  try {
    localStorage.setItem("favorites", JSON.stringify(list))
  } catch (error) {
    console.error("Error saving favorites:", error)
  }
}
