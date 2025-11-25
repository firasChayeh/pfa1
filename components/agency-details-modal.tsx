"use client"

import { X, MapPin, Phone, Mail, Clock, CheckCircle } from "lucide-react"
import { useState } from "react"
import ReclamationForm from "./reclamation-form"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { Agency } from "@/app/map/page"

interface AgencyDetailsModalProps {
  agency: Agency
  onClose: () => void
}

export default function AgencyDetailsModal({ agency, onClose }: AgencyDetailsModalProps) {
  const [showReclamationForm, setShowReclamationForm] = useState(false)

  const getServiceBadge = (value: string, label: string) => {
    if (value === "Oui") {
      return (
        <Badge key={label} variant="secondary" className="bg-green-100 text-green-800 border-green-200">
          <CheckCircle className="w-3 h-3 mr-1" />
          {label}
        </Badge>
      )
    }
    return null
  }

  if (showReclamationForm) {
    return (
      <ReclamationForm
        agency={agency}
        onClose={() => setShowReclamationForm(false)}
      />
    )
  }

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl animate-in fade-in zoom-in duration-300">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-[#1E3A8A] to-[#2563EB] text-white p-6 rounded-t-2xl">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 p-2 hover:bg-white/20 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <h2 className="text-2xl font-bold mb-1">{agency.nom}</h2>
          <p className="text-blue-100 text-sm">{agency.région}</p>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Contact Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-[#1E3A8A] flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Informations de Contact
            </h3>

            <div className="grid gap-3 pl-7">
              <div>
                <p className="text-sm font-medium text-gray-700">Adresse</p>
                <p className="text-sm text-gray-600">{agency.adresse}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <p className="text-sm font-medium text-gray-700 flex items-center gap-1">
                    <Phone className="w-4 h-4" />
                    Téléphone
                  </p>
                  <p className="text-sm text-gray-600">{agency.tel_fixe}</p>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-700">Fax</p>
                  <p className="text-sm text-gray-600">{agency.fax}</p>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-700 flex items-center gap-1">
                  <Mail className="w-4 h-4" />
                  Email
                </p>
                <p className="text-sm text-blue-600">{agency.email}</p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-700 flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  Horaires
                </p>
                <p className="text-sm text-gray-600">{agency.horaires}</p>
              </div>
            </div>
          </div>

          {/* Services Available */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-[#1E3A8A]">Services Disponibles</h3>
            <div className="flex flex-wrap gap-2">
              {getServiceBadge(agency.paiement_facture, "Paiement Facture")}
              {getServiceBadge(agency.paiement_tpe, "Paiement TPE")}
              {getServiceBadge(agency.vente_mobile, "Vente Mobile")}
              {getServiceBadge(agency.vente_fixe, "Vente Fixe")}
              {getServiceBadge(agency.vente_clé, "Vente Clé Internet")}
              {getServiceBadge(agency.sim_swap, "SIM Swap")}
              {getServiceBadge(agency.rétablissement_fixe, "Rétablissement Fixe")}
            </div>
          </div>

          {/* Agency Codes */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-2">
            <h3 className="text-sm font-semibold text-gray-700">Codes Agence</h3>
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div>
                <p className="text-gray-500">CSC</p>
                <p className="font-mono font-medium">{agency.code_csc}</p>
              </div>
              <div>
                <p className="text-gray-500">ULS</p>
                <p className="font-mono font-medium">{agency.code_uls}</p>
              </div>
              <div>
                <p className="text-gray-500">UGS</p>
                <p className="font-mono font-medium">{agency.code_ugs}</p>
              </div>
            </div>
          </div>

          {/* Status */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">État:</span>
            <Badge
              variant={agency.etat === "Actif" ? "default" : "secondary"}
              className={agency.etat === "Actif" ? "bg-green-500" : ""}
            >
              {agency.etat}
            </Badge>
          </div>

          {/* Action Button */}
          <Button
            onClick={() => setShowReclamationForm(true)}
            className="w-full bg-gradient-to-r from-[#F59E0B] to-[#F97316] hover:from-[#F97316] hover:to-[#F59E0B] text-white font-semibold py-6 text-lg shadow-lg hover:shadow-xl transition-all"
          >
            Faire une Réclamation
          </Button>
        </div>
      </div>
    </div>
  )
}
