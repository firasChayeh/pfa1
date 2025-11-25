"use client"

import type React from "react"

import { useState } from "react"
import { X, Send, LogIn } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import type { Agency } from "@/app/map/page"
import emailjs from "@emailjs/browser"
import { saveReclamation } from "@/lib/reclamations-storage"
import { isAuthenticated, getUser } from "@/lib/auth"
import { useRouter } from "next/navigation"

interface ReclamationFormProps {
  agency: Agency
  onClose: () => void
}

export default function ReclamationForm({ agency, onClose }: ReclamationFormProps) {
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const router = useRouter()
  const user = getUser()

  const authenticated = isAuthenticated()

  const [formData, setFormData] = useState({
    nom: "",
    prenom: user?.name || "",
    telephone: "",
    email: user?.email || "",
    category: "",
    subject: "",
    description: "",
  })

  if (!authenticated) {
    return (
      <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl animate-in fade-in zoom-in duration-300 p-8">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-gradient-to-br from-[#1E3A8A] to-[#3B82F6] rounded-full flex items-center justify-center mx-auto">
              <LogIn className="w-8 h-8 text-white" />
            </div>

            <h2 className="text-2xl font-bold text-[#1E3A8A]">Connexion Requise</h2>

            <p className="text-gray-600">
              Vous devez être connecté pour soumettre une réclamation. Veuillez vous connecter ou créer un compte.
            </p>

            <div className="flex flex-col gap-3 pt-4">
              <Button
                onClick={() => router.push("/login")}
                className="w-full bg-gradient-to-r from-[#1E3A8A] to-[#3B82F6] hover:from-[#3B82F6] hover:to-[#1E3A8A] text-white"
              >
                Se Connecter
              </Button>

              <Button
                onClick={() => router.push("/register")}
                variant="outline"
                className="w-full border-[#1E3A8A] text-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-white"
              >
                Créer un Compte
              </Button>

              <Button onClick={onClose} variant="ghost" className="w-full">
                Annuler
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Try backend API first
      try {
        const response = await fetch("http://localhost:5000/api/reclamations", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${localStorage.getItem("auth_token")}`,
          },
          body: JSON.stringify({
            nom: formData.nom,
            prenom: formData.prenom,
            telephone: formData.telephone,
            email: formData.email,
            type_reclamation: formData.category,
            description: formData.description,
            agency_id: (agency as any).id || 1, // Use agency ID if available
          }),
        })

        if (response.ok) {
          const data = await response.json()
          console.log("[v0] Backend reclamation saved:", data)

          toast({
            title: "Réclamation enregistrée avec succès",
            description: `Votre réclamation pour ${agency.nom} a été enregistrée. Vous serez contacté sous 48h.`,
            className: "bg-green-50 border-green-200",
          })

          setLoading(false)

          setFormData({
            nom: "",
            prenom: user?.name || "",
            telephone: "",
            email: user?.email || "",
            category: "",
            subject: "",
            description: "",
          })

          setTimeout(() => {
            onClose()
          }, 1000)

          return
        }
      } catch (apiError) {
        console.log("[v0] Backend unavailable, using localStorage fallback")
      }

      // Fallback to localStorage
      // Prepare a separate object to match expected saveReclamation types
      const reclamationForStorage = {
        nom: formData.nom,
        prenom: formData.prenom,
        telephone: formData.telephone,
        email: formData.email,
        type_reclamation: formData.category as any,
        description: formData.description,
        agency_nom: agency.nom,
        agency_adresse: agency.adresse,
      } as any;
      const savedReclamation = saveReclamation(reclamationForStorage);

      console.log("[v0] Reclamation saved to localStorage:", savedReclamation)

      try {
        emailjs.init("67ZyX8XWFW1w5vsUl")

        const templateParams = {
          to_name: "Tunisie Telecom Support",
          from_name: `${formData.prenom} ${formData.nom}`,
          from_email: formData.email,
          from_phone: formData.telephone,
          agency_name: agency.nom,
          agency_address: agency.adresse,
          reclamation_type: formData.category,
          message: formData.description,
          reply_to: formData.email,
        }

        await emailjs.send("service_tunisie_telecom", "template_reclamation", templateParams, "67ZyX8XWFW1w5vsUl")

        console.log("[v0] Email sent successfully via EmailJS")
      } catch (emailError) {
        console.warn("[v0] EmailJS not configured or failed:", emailError)
        console.log("[v0] Reclamation saved locally without email notification")
      }

      toast({
        title: "Réclamation enregistrée avec succès (Mode démo)",
        description: `Votre réclamation pour ${agency.nom} a été enregistrée. Vous serez contacté sous 48h.`,
        className: "bg-green-50 border-green-200",
      })

      setLoading(false)

      setFormData({
        nom: "",
        prenom: user?.name || "",
        telephone: "",
        email: user?.email || "",
        category: "",
        subject: "",
        description: "",
      })

      setTimeout(() => {
        onClose()
      }, 1000)
    } catch (error) {
      console.error("[v0] Reclamation submission error:", error)

      toast({
        title: "Erreur d'enregistrement",
        description: "Une erreur s'est produite lors de l'enregistrement de votre réclamation. Veuillez réessayer.",
        variant: "destructive",
      })

      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl animate-in fade-in zoom-in duration-300">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-[#F59E0B] to-[#F97316] text-white p-6 rounded-t-2xl">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 p-2 hover:bg-white/20 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <h2 className="text-2xl font-bold mb-1">Formulaire de Réclamation</h2>
          <p className="text-orange-100 text-sm">{agency.nom}</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-[#1E3A8A]">Informations Personnelles</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nom">Nom *</Label>
                <Input
                  id="nom"
                  name="nom"
                  required
                  value={formData.nom}
                  onChange={handleChange}
                  placeholder="Votre nom"
                  className="border-gray-300 focus:border-[#1E3A8A] focus:ring-[#1E3A8A]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="prenom">Prénom *</Label>
                <Input
                  id="prenom"
                  name="prenom"
                  required
                  value={formData.prenom}
                  onChange={handleChange}
                  placeholder="Votre prénom"
                  className="border-gray-300 focus:border-[#1E3A8A] focus:ring-[#1E3A8A]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="telephone">Téléphone *</Label>
                <Input
                  id="telephone"
                  name="telephone"
                  type="tel"
                  required
                  value={formData.telephone}
                  onChange={handleChange}
                  placeholder="+216 XX XXX XXX"
                  className="border-gray-300 focus:border-[#1E3A8A] focus:ring-[#1E3A8A]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="votre.email@example.com"
                  className="border-gray-300 focus:border-[#1E3A8A] focus:ring-[#1E3A8A]"
                />
              </div>
            </div>
          </div>

          {/* Reclamation Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-[#1E3A8A]">Détails de la Réclamation</h3>

            <div className="space-y-2">
              <Label htmlFor="category">Type de Réclamation *</Label>
              <select
                id="category"
                name="category"
                required
                value={formData.category}
                onChange={handleChange}
                className="flex h-10 w-full rounded-md border border-gray-300 bg-background px-3 py-2 text-sm focus:border-[#1E3A8A] focus:ring-[#1E3A8A] focus:outline-none focus:ring-2"
              >
                <option value="">Sélectionnez un type</option>
                <option value="Internet">Problème Internet</option>
                <option value="Fixed Line">Problème Ligne Fixe</option>
                <option value="Mobile">Problème Mobile</option>
                <option value="Billing">Problème Facturation</option>
                <option value="Other">Qualité de Service</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                name="description"
                required
                value={formData.description}
                onChange={handleChange}
                placeholder="Décrivez votre réclamation en détail..."
                rows={6}
                className="border-gray-300 focus:border-[#1E3A8A] focus:ring-[#1E3A8A] resize-none"
              />
            </div>
          </div>

          {/* Agency Info */}
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <p className="text-sm text-gray-700">
              <span className="font-semibold">Agence concernée:</span> {agency.nom}
            </p>
            <p className="text-sm text-gray-600">{agency.adresse}</p>
          </div>

          {/* Submit Button */}
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 bg-transparent"
              disabled={loading}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-gradient-to-r from-[#F59E0B] to-[#F97316] hover:from-[#F97316] hover:to-[#F59E0B] text-white font-semibold"
              disabled={loading}
            >
              {loading ? (
                "Envoi en cours..."
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Envoyer la Réclamation
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
