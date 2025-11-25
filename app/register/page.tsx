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
import { api } from "@/lib/api"

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (formData.password !== formData.confirmPassword) {
      toast({
        title: "Password mismatch",
        description: "Passwords do not match. Please try again.",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    try {
      const response = await api.register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      })

      if (response.success) {
        toast({
          title: "✓ Registration Successful!",
          description: "Your account has been created. Redirecting to login...",
          className: "bg-green-50 border-green-500",
        })
      } else {
        toast({
          title: "Registration failed",
          description: response.error || "Could not create account. Please try again.",
          variant: "destructive",
        })
        setLoading(false)
        return
      }

      setSuccess(true)
      setLoading(false)

      setTimeout(() => {
        router.push("/login")
      }, 2000)
    } catch (error) {
      console.error("[v0] Registration error:", error)
      toast({
        title: "Registration failed",
        description: "Could not create account. Please try again.",
        variant: "destructive",
      })
      setLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 animate-gradient">
      <Floating3DShapes />

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-20 -top-20 h-96 w-96 animate-pulse-glow rounded-full bg-gradient-to-br from-purple-400/30 to-indigo-500/30 blur-3xl" />
        <div
          className="absolute -bottom-20 -right-20 h-96 w-96 animate-pulse-glow rounded-full bg-gradient-to-br from-pink-400/30 to-orange-500/30 blur-3xl"
          style={{ animationDelay: "1s" }}
        />
        <div
          className="absolute left-1/3 top-1/3 h-96 w-96 animate-pulse-glow rounded-full bg-gradient-to-br from-blue-400/20 to-purple-500/20 blur-3xl"
          style={{ animationDelay: "2s" }}
        />
      </div>

      <Card className="glass-effect relative z-10 w-full max-w-md animate-slide-in-up border-white/40 shadow-2xl">
        <CardHeader className="space-y-1 text-center">
          <div className="mb-4 flex justify-center">
            <AnimatedLogo size={80} />
          </div>
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-[#1E3A8A] to-[#3B82F6] bg-clip-text text-transparent">
            Create Account
          </CardTitle>
          <CardDescription className="text-base">Register to access Tunisie Telecom services</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {success && (
              <div className="flex items-center gap-2 rounded-lg bg-green-50 p-4 text-green-700 border border-green-200 animate-slide-in-up">
                <CheckCircle className="h-5 w-5" />
                <p className="text-sm font-medium">Registration successful! Redirecting to login...</p>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-foreground">
                Full Name
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="John Doe"
                value={formData.name}
                onChange={handleChange}
                required
                disabled={loading || success}
                className="border-white/40 bg-white/50 backdrop-blur-sm transition-all duration-300 focus:bg-white/80"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="your.email@example.com"
                value={formData.email}
                onChange={handleChange}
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
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                required
                disabled={loading || success}
                minLength={6}
                className="border-white/40 bg-white/50 backdrop-blur-sm transition-all duration-300 focus:bg-white/80"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-foreground">
                Confirm Password
              </Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                disabled={loading || success}
                minLength={6}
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
              {success ? "Success! Redirecting..." : loading ? "Creating account..." : "Create Account"}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-medium text-[#F59E0B] transition-colors hover:text-[#D97706] hover:underline"
              >
                Sign in here
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
      <Toaster />
    </div>
  )
}
