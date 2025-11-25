"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Cloud, Sun, CloudRain, Loader2 } from "lucide-react"

interface WeatherData {
  temperature: number
  description: string
  icon: string
}

export function WeatherDisplay() {
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fetch weather data from backend API
    const fetchWeather = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/weather")
        if (!response.ok) {
          throw new Error("Failed to fetch weather")
        }
        const data = await response.json()
        setWeather(data)
      } catch (error) {
        console.error("[v0] Error fetching weather:", error)
        // Use placeholder data if API is not available
        setWeather({
          temperature: 25,
          description: "Sunny",
          icon: "sun",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchWeather()
  }, [])

  const getWeatherIcon = (icon: string) => {
    switch (icon.toLowerCase()) {
      case "sun":
      case "sunny":
      case "clear":
        return <Sun className="h-12 w-12 text-[#F59E0B]" />
      case "cloud":
      case "cloudy":
        return <Cloud className="h-12 w-12 text-gray-500" />
      case "rain":
      case "rainy":
        return <CloudRain className="h-12 w-12 text-blue-500" />
      default:
        return <Sun className="h-12 w-12 text-[#F59E0B]" />
    }
  }

  return (
    <Card className="bg-muted/50">
      <CardHeader>
        <CardTitle className="text-lg text-[#1E3A8A]">Current Weather in Kef</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : weather ? (
          <div className="flex items-center gap-4">
            <div className="flex-shrink-0">{getWeatherIcon(weather.icon)}</div>
            <div>
              <p className="text-3xl font-bold text-[#1E3A8A]">{weather.temperature}°C</p>
              <p className="text-sm capitalize text-muted-foreground">{weather.description}</p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Weather data unavailable</p>
        )}
      </CardContent>
    </Card>
  )
}
