"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { getAuthToken, getUser } from "@/lib/auth"
import type { Agency } from "@/app/map/page"
import { MapPin, Phone, Briefcase } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface AgencyServiceRequestFormProps {
  agency: Agency
  onSuccess?: () => void
}

export function AgencyServiceRequestForm({ agency, onSuccess }: AgencyServiceRequestFormProps) {
  const user = getUser()
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: "",
    serviceType: "",
    description: "",
  })
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.email || !formData.serviceType) {
      toast({
        title: "Missing information",
        description: "Please fill all required fields.",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    try {
      const token = getAuthToken()
      const response = await fetch("http://localhost:5000/api/requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          agencyId: agency.id,
          agencyName: agency.name,
          ...formData,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to submit request")
      }

      toast({
        title: "Request submitted successfully",
        description: `Your service request for ${agency.name} has been received. We will contact you soon.`,
      })

      // Reset form
      setFormData({
        name: user?.name || "",
        email: user?.email || "",
        phone: "",
        serviceType: "",
        description: "",
      })

      if (onSuccess) {
        onSuccess()
      }
    } catch (error) {
      console.error("[v0] Error submitting request:", error)
      toast({
        title: "Submission failed",
        description: "Failed to submit your request. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      {/* Agency Information Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl text-[#1E3A8A]">Agency Information</CardTitle>
          <CardDescription>You are requesting service from this agency</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-3">
            <MapPin className="mt-1 h-5 w-5 flex-shrink-0 text-[#1E3A8A]" />
            <div>
              <p className="font-semibold text-[#1E3A8A]">{agency.name}</p>
              <p className="text-sm text-muted-foreground">{agency.address}</p>
            </div>
          </div>

          {agency.phone && (
            <div className="flex items-start gap-3">
              <Phone className="mt-1 h-5 w-5 flex-shrink-0 text-[#1E3A8A]" />
              <div>
                <p className="text-sm font-medium text-foreground">Phone</p>
                <p className="text-sm text-muted-foreground">{agency.phone}</p>
              </div>
            </div>
          )}

          {agency.services && agency.services.length > 0 && (
            <div className="flex items-start gap-3">
              <Briefcase className="mt-1 h-5 w-5 flex-shrink-0 text-[#1E3A8A]" />
              <div className="flex-1">
                <p className="mb-2 text-sm font-medium text-foreground">Available Services</p>
                <div className="flex flex-wrap gap-2">
                  {agency.services.map((service, index) => (
                    <Badge key={index} variant="secondary" className="bg-[#1E3A8A]/10 text-[#1E3A8A]">
                      {service}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Service Request Form */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl text-[#1E3A8A]">Service Request Form</CardTitle>
          <CardDescription>Fill out the form below to submit your service request</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">
                  Full Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Your full name"
                  value={formData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  required
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">
                  Email <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your.email@example.com"
                  value={formData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+216 XX XXX XXX"
                value={formData.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="service-type">
                Service Type <span className="text-destructive">*</span>
              </Label>
              <Select value={formData.serviceType} onValueChange={(value) => handleChange("serviceType", value)}>
                <SelectTrigger id="service-type" disabled={loading}>
                  <SelectValue placeholder="Select a service type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="internet">Internet Service</SelectItem>
                  <SelectItem value="mobile">Mobile Service</SelectItem>
                  <SelectItem value="fixed-line">Fixed Line</SelectItem>
                  <SelectItem value="technical-support">Technical Support</SelectItem>
                  <SelectItem value="billing">Billing Inquiry</SelectItem>
                  <SelectItem value="new-subscription">New Subscription</SelectItem>
                  <SelectItem value="repair">Repair Request</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">
                Description <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="description"
                placeholder="Please describe your service request in detail..."
                rows={5}
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-[#F59E0B] text-[#1E3A8A] hover:bg-[#F59E0B]/90"
              disabled={loading}
            >
              {loading ? "Submitting..." : "Submit Service Request"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
