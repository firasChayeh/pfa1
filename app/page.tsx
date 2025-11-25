"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { AnimatedLogo } from "@/components/animated-logo"
import { Floating3DShapes } from "@/components/floating-3d-shapes"
import { ArrowRight, MapPin, Phone, Clock } from "lucide-react"

export default function Home() {
  const router = useRouter()

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-blue-50 via-indigo-50 to-pink-50 p-4 animate-gradient">
      <Floating3DShapes />

      {/* Background effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-20 -top-20 h-96 w-96 animate-pulse-glow rounded-full bg-gradient-to-br from-blue-400/30 to-indigo-500/30 blur-3xl" />
        <div
          className="absolute -bottom-20 -right-20 h-96 w-96 animate-pulse-glow rounded-full bg-gradient-to-br from-pink-400/30 to-orange-500/30 blur-3xl"
          style={{ animationDelay: "1s" }}
        />
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center space-y-8 text-center animate-slide-in-up">
        <div className="mb-4">
          <AnimatedLogo size={120} />
        </div>

        <div className="space-y-4">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-[#1E3A8A] via-[#3B82F6] to-[#8B5CF6] bg-clip-text text-transparent md:text-6xl text-balance">
            Tunisie Telecom
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl text-balance">
            Find and connect with Tunisie Telecom agencies across Kef Governorate
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 mt-8">
          <div className="glass-effect rounded-xl p-6 border-white/40 shadow-lg hover:scale-105 transition-transform duration-300">
            <MapPin className="h-8 w-8 text-[#1E3A8A] mx-auto mb-3" />
            <h3 className="font-semibold text-foreground mb-2">Interactive Map</h3>
            <p className="text-sm text-muted-foreground">Locate agencies on an interactive map</p>
          </div>
          <div className="glass-effect rounded-xl p-6 border-white/40 shadow-lg hover:scale-105 transition-transform duration-300">
            <Phone className="h-8 w-8 text-[#1E3A8A] mx-auto mb-3" />
            <h3 className="font-semibold text-foreground mb-2">Contact Info</h3>
            <p className="text-sm text-muted-foreground">Get phone numbers and addresses</p>
          </div>
          <div className="glass-effect rounded-xl p-6 border-white/40 shadow-lg hover:scale-105 transition-transform duration-300">
            <Clock className="h-8 w-8 text-[#1E3A8A] mx-auto mb-3" />
            <h3 className="font-semibold text-foreground mb-2">Service Hours</h3>
            <p className="text-sm text-muted-foreground">Check opening hours and services</p>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 mt-8">
          <Button
            onClick={() => router.push("/map")}
            size="lg"
            className="bg-gradient-to-r from-[#1E3A8A] to-[#3B82F6] text-white shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl"
          >
            View Map
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
          <Button
            onClick={() => router.push("/login")}
            size="lg"
            variant="outline"
            className="border-[#1E3A8A]/30 bg-white/50 backdrop-blur-sm hover:bg-white/80 transition-all duration-300"
          >
            Sign In
          </Button>
        </div>
      </div>
    </div>
  )
}
