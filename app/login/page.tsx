"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { Toaster } from "@/components/ui/toaster"
import { Floating3DShapes } from "@/components/floating-3d-shapes"
import { CheckCircle } from "lucide-react"
import { AnimatedLogo } from "@/components/animated-logo"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log("[v0] Login form submitted")
    setLoading(true)

    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          password: password,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        console.log("[v0] Backend login successful:", data)

        if (data.success && data.data) {
          localStorage.setItem("auth_token", data.data.token)
          localStorage.setItem("user", JSON.stringify(data.data.user))
          localStorage.setItem("is_admin", data.data.user.role === "admin" ? "true" : "false")

          toast({
            title: "✓ Login Successful!",
            description: `Welcome ${data.data.user.name}! Redirecting...`,
            className: "bg-green-50 border-green-500",
          })

          setSuccess(true)
          setLoading(false)

          setTimeout(() => {
            if (data.data.user.role === "admin") {
              router.push("/admin/dashboard")
            } else {
              router.push("/map")
            }
          }, 1500)

          return
        } else {
          toast({
            title: "Login failed",
            description: "Invalid email or password.",
            variant: "destructive",
          })
          setLoading(false)
          return
        }
      } else {
        const errorData = await response.json()
        toast({
          title: "Login failed",
          description: errorData.message || "Invalid email or password.",
          variant: "destructive",
        })
        setLoading(false)
        return
      }
    } catch (apiError) {
      console.error("[v0] Backend login error:", apiError)
      toast({
        title: "Login failed",
        description: "Unable to reach server. Please try again later.",
        variant: "destructive",
      })
      setLoading(false)
      return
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
        <div
          className="absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 animate-pulse-glow rounded-full bg-gradient-to-br from-purple-400/20 to-blue-500/20 blur-3xl"
          style={{ animationDelay: "2s" }}
        />
      </div>

      <Card className="glass-effect relative z-10 w-full max-w-md animate-slide-in-up border-white/40 shadow-2xl">
        <CardHeader className="space-y-1 text-center">
          <div className="mb-4 flex justify-center">
            <AnimatedLogo size={80} />
          </div>
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-[#1E3A8A] to-[#3B82F6] bg-clip-text text-transparent">
            Tunisie Telecom
          </CardTitle>
          <CardDescription className="text-base">Sign in to access agency services</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {success && (
              <div className="flex items-center gap-2 rounded-lg bg-green-50 p-4 text-green-700 border border-green-200 animate-slide-in-up">
                <CheckCircle className="h-5 w-5" />
                <p className="text-sm font-medium">Login successful! Redirecting...</p>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="your.email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading || success}
                className="border-white/40 bg-white/50 backdrop-blur-sm transition-all duration-300 focus:bg-white/80"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-foreground">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading || success}
                className="border-white/40 bg-white/50 backdrop-blur-sm transition-all duration-300 focus:bg-white/80"
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-[#1E3A8A] to-[#3B82F6] text-white shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl"
              disabled={loading || success}
            >
              {success ? "Success! Redirecting..." : loading ? "Signing in..." : "Sign In"}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Don't have an account?{" "}
              <Link
                href="/register"
                className="font-medium text-[#F59E0B] transition-colors hover:text-[#D97706] hover:underline"
              >
                Register here
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
      <Toaster />
    </div>
  )
}
