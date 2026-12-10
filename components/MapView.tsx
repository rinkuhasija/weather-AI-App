"use client"

import React, { useEffect } from "react"
import dynamic from "next/dynamic"
import { useMap } from "react-leaflet"
import type { LocationItem } from "@/utils/api"
import { Card, CardContent } from "@/components/ui/card"

const MapContainer = dynamic(
  () => import("react-leaflet").then((m) => m.MapContainer),
  { ssr: false }
)
const TileLayer = dynamic(() => import("react-leaflet").then((m) => m.TileLayer), {
  ssr: false,
})
const Marker = dynamic(() => import("react-leaflet").then((m) => m.Marker), {
  ssr: false,
})

function MapRecenter({ lat, lon }: { lat: number; lon: number }) {
  const map = useMap()
  useEffect(() => {
    map.setView([lat, lon], map.getZoom(), { animate: true })
  }, [lat, lon, map])
  return null
}

const DynamicMapRecenter = dynamic(() => Promise.resolve(MapRecenter), {
  ssr: false,
})

export default function MapView({ location }: { location: LocationItem | null }) {
  if (!location) {
    return (
      <Card className="backdrop-blur-md">
        <CardContent className="py-6 text-center text-sm text-muted-foreground">
          Select a city to view its location on the map.
        </CardContent>
      </Card>
    )
  }

  return (
    <Card
      className="overflow-hidden backdrop-blur-md py-0"
      role="region"
      aria-label={`Map centered on ${location.name}`}
    >
      <div className="h-[220px] w-full">
        <MapContainer
          center={[location.latitude, location.longitude]}
          zoom={10}
          style={{ height: "220px", width: "100%" }}
          scrollWheelZoom={false}
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={[location.latitude, location.longitude]} />
          <DynamicMapRecenter lat={location.latitude} lon={location.longitude} />
        </MapContainer>
      </div>
      <div className="px-3 py-2 text-xs text-muted-foreground text-center tabular-nums border-t border-border">
        {location.name} ({location.latitude.toFixed(2)}, {location.longitude.toFixed(2)})
      </div>
    </Card>
  )
}
