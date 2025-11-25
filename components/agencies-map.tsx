"use client"

import { useEffect, useRef } from "react"
import type { Agency } from "@/app/map/page"

interface AgenciesMapProps {
  agencies: Agency[]
  onAgencyClick: (agency: Agency) => void
}

export default function AgenciesMap({ agencies, onAgencyClick }: AgenciesMapProps) {
  const mapRef = useRef<any>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!mapContainerRef.current) return

    const loadLeaflet = () => {
      return new Promise<void>((resolve, reject) => {
        if ((window as any).L) {
          resolve()
          return
        }

        const link = document.createElement("link")
        link.rel = "stylesheet"
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        document.head.appendChild(link)

        const script = document.createElement("script")
        script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
        script.onload = () => resolve()
        script.onerror = () => reject(new Error("Failed to load Leaflet"))
        document.head.appendChild(script)
      })
    }

    const initMap = async () => {
      try {
        console.log("[v0] Starting map initialization...")
        await loadLeaflet()
        const L = (window as any).L

        if (!L) {
          console.error("[v0] Leaflet failed to load")
          return
        }

        console.log("[v0] Leaflet loaded successfully")

        // If a map instance already exists, remove it before creating a new one
        if (mapRef.current) {
          console.log("[v0] Removing existing map instance before re-initialization")
          mapRef.current.remove()
          mapRef.current = null
        }

        const map = L.map(mapContainerRef.current!, {
          center: [36.1822, 8.7097],
          zoom: 10,
          zoomControl: true,
          attributionControl: true,
        })
        mapRef.current = map

        console.log("[v0] Map instance created")

        const tileLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19,
          minZoom: 8,
        })

        tileLayer.on("tileerror", (error: any) => {
          console.error("[v0] Tile loading error:", error)
        })

        tileLayer.on("load", () => {
          console.log("[v0] Tiles loaded successfully")
        })

        tileLayer.addTo(map)

        console.log("[v0] Tile layer added to map")

        const customIcon = L.icon({
          iconUrl: "/images/tunisie-telecom-logo.png",
          iconSize: [40, 40],
          iconAnchor: [20, 40],
          popupAnchor: [0, -40],
        })

        agencies.forEach((agency, index) => {
          console.log(`[v0] Adding marker ${index + 1}:`, agency.nom, agency.latitude, agency.longitude)

          const marker = L.marker([agency.latitude, agency.longitude], { icon: customIcon }).addTo(map)

          marker.on("click", () => {
            console.log("[v0] Marker clicked:", agency.nom)
            onAgencyClick(agency)
          })

          marker.bindTooltip(agency.nom, {
            permanent: false,
            direction: "top",
            className: "custom-tooltip",
          })
        })

        console.log("[v0] All markers added successfully")

        setTimeout(() => {
          map.invalidateSize()
          console.log("[v0] Map size invalidated and refreshed")
        }, 100)
      } catch (error) {
        console.error("[v0] Error initializing map:", error)
      }
    }

    initMap()

    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
  }, [agencies, onAgencyClick])

  return <div ref={mapContainerRef} className="h-full w-full rounded-lg relative z-0" style={{ minHeight: "400px" }} />
}
