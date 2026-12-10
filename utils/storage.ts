// /utils/storage.ts
import type { LocationItem } from "./api"

const FAVORITES_KEY = "favorites"
const EMPTY_FAVORITES: LocationItem[] = []
const listeners = new Set<() => void>()
let cachedRaw: string | null = null
let cachedParsed: LocationItem[] = EMPTY_FAVORITES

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
    const data = localStorage.getItem(FAVORITES_KEY)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error("Error loading favorites:", error)
    return []
  }
}

/**
 * Save favorite locations to localStorage and notify subscribers.
 */
export function saveFavorites(list: LocationItem[]) {
  try {
    const serialized = JSON.stringify(list)
    localStorage.setItem(FAVORITES_KEY, serialized)
    cachedRaw = serialized
    cachedParsed = list
  } catch (error) {
    console.error("Error saving favorites:", error)
  }
  listeners.forEach((listener) => listener())
}

export function subscribeFavorites(callback: () => void): () => void {
  listeners.add(callback)
  const onStorage = (e: StorageEvent) => {
    if (e.key === FAVORITES_KEY) callback()
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(callback)
    window.removeEventListener("storage", onStorage)
  }
}

export function getFavoritesSnapshot(): LocationItem[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY)
    if (raw === cachedRaw) return cachedParsed
    cachedRaw = raw
    cachedParsed = raw ? JSON.parse(raw) : EMPTY_FAVORITES
    return cachedParsed
  } catch {
    return EMPTY_FAVORITES
  }
}

export function getServerFavoritesSnapshot(): LocationItem[] {
  return EMPTY_FAVORITES
}
