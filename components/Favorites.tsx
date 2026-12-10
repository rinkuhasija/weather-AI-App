"use client"

import React from "react"
import { Star, Undo2, X } from "lucide-react"
import type { LocationItem } from "@/utils/api"
import { locationKey } from "@/utils/storage"
import { Button } from "@/components/ui/button"

interface FavoritesProps {
  favorites: LocationItem[]
  activeLocation: LocationItem | null
  lastRemoved: LocationItem | null
  onSelect: (loc: LocationItem) => void
  onRemove: (loc: LocationItem) => void
  onUndoRemove: () => void
}

export default function Favorites({
  favorites,
  activeLocation,
  lastRemoved,
  onSelect,
  onRemove,
  onUndoRemove,
}: FavoritesProps) {
  const activeKey = activeLocation ? locationKey(activeLocation) : null

  return (
    <div className="pt-4 border-t border-border space-y-2.5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
          <Star className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Favorites</span>
        </h2>
        {lastRemoved && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onUndoRemove}
            className="h-7 px-2 text-xs gap-1"
          >
            <Undo2 className="h-3 w-3" aria-hidden="true" />
            <span>Undo</span>
          </Button>
        )}
      </div>

      {!favorites.length ? (
        <p className="text-sm text-muted-foreground">
          No saved cities yet. Use the{" "}
          <span className="font-medium text-foreground">Save</span> button on any forecast
          to pin it here.
        </p>
      ) : (
        <div className="space-y-1.5" role="list" aria-label="Favorite cities">
          {favorites.map((fav) => {
            const key = locationKey(fav)
            const isActive = key === activeKey
            return (
              <div
                key={key}
                role="listitem"
                className={`flex items-center gap-1 rounded-md border transition-colors ${
                  isActive
                    ? "bg-accent/80 border-primary/40"
                    : "bg-background/40 border-transparent hover:bg-accent/50"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelect(fav)}
                  aria-current={isActive ? "true" : undefined}
                  className="flex-1 text-left px-3 py-2 text-sm font-medium truncate rounded-l-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {fav.name}
                  {fav.country ? (
                    <span className="text-muted-foreground font-normal">
                      {`, ${fav.country}`}
                    </span>
                  ) : null}
                </button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onRemove(fav)}
                  aria-label={`Remove ${fav.name} from favorites`}
                  className="mr-1 text-muted-foreground hover:text-destructive shrink-0"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
