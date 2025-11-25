"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AnimatedLogo } from "@/components/animated-logo"
import { Floating3DShapes } from "@/components/floating-3d-shapes"
import { Shield, Lock } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function AdminLogin() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Erreur de connexion")
      }

      if (data.data.user.role !== "admin") {
        throw new Error("Accès non autorisé : utilisateur non administrateur")
      }

      localStorage.setItem("admin_token", data.token)
      localStorage.setItem("admin_user", JSON.stringify(data.data.user))

      toast({
        title: "Connexion réussie",
        description: "Bienvenue dans le tableau de bord administrateur",
        className: "bg-green-50 border-green-200"
      })

      setTimeout(() => {
        router.push("/admin/dashboard")
      }, 1000)
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : "Email ou mot de passe incorrect"
      toast({
        title: "Erreur de connexion",
        description: errMsg,
        variant: "destructive"
      })
      setLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-blue-50 via-indigo-50 to-pink-50 p-4 animate-gradient">
      <Floating3DShapes />

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-20 -top-20 h-96 w-96 animate-pulse-glow rounded-full bg-gradient-to-br from-blue-400/30 to-indigo-500/30 blur-3xl" />
        <div
          className="absolute -bottom-20 -right-20 h-96 w-96 animate-pulse-glow rounded-full bg-gradient-to-br from-pink-400/30 to-orange-500/30 blur-3xl"
          style={{ animationDelay: "1s" }}
        />
      </div>

      <div className="relative z-10 w-full max-w-md animate-slide-in-up">
        <div className="glass-effect rounded-3xl border-white/40 p-8 shadow-2xl">
          <div className="mb-8 flex flex-col items-center space-y-4">
            <div className="rounded-full bg-gradient-to-br from-[#1E3A8A] to-[#3B82F6] p-4 shadow-lg">
              <Shield className="h-8 w-8 text-white" />
            </div>
            <AnimatedLogo size={80} />
            <div className="text-center">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-[#1E3A8A] via-[#3B82F6] to-[#8B5CF6] bg-clip-text text-transparent">
                Admin Portal
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">Tableau de bord administrateur</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground">
                Email Administrateur
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@tunisietelecom.tn"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="border-white/40 bg-white/50 backdrop-blur-sm transition-all focus:bg-white/80"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-foreground">
                Mot de passe
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="border-white/40 bg-white/50 backdrop-blur-sm transition-all focus:bg-white/80"
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-[#1E3A8A] to-[#3B82F6] text-white shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl"
              disabled={loading}
            >
              {loading ? (
                "Connexion..."
              ) : (
                <>
                  <Lock className="mr-2 h-4 w-4" />
                  Se connecter
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-xs text-muted-foreground">Veuillez utiliser vos identifiants administrateur</p>
          </div>
        </div>
      </div>
    </div>
  )
}
