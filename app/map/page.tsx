"use client"

import { useState, useEffect } from "react"
import dynamic from "next/dynamic"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { Toaster } from "@/components/ui/toaster"
import AgencyDetailsModal from "@/components/agency-details-modal"
import ReclamationForm from "@/components/reclamation-form"
import { Button } from "@/components/ui/button"
import { MapPin, Phone, Mail, Clock, LogOut, User, Info, Building2 } from "lucide-react"
import { getUser, logout, isAuthenticated } from "@/lib/auth"
import { AnimatedLogo } from "@/components/animated-logo"

const AgenciesMap = dynamic(() => import("@/components/agencies-map"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
      <div className="text-center space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1E3A8A] mx-auto"></div>
        <p className="text-[#1E3A8A] font-medium">Chargement de la carte...</p>
      </div>
    </div>
  ),
})

export interface Agency {
  nom: string
  région: string
  type: string
  adresse: string
  paiement_facture: string
  paiement_tpe: string
  vente_mobile: string
  vente_fixe: string
  vente_clé: string
  sim_swap: string
  rétablissement_fixe: string
  horaires: string
  tel_fixe: string
  fax: string
  email: string
  etat: string
  code_csc: string
  code_uls: string
  code_ugs: string
  latitude: number
  longitude: number
}

export default function MapPage() {
  const [agencies, setAgencies] = useState<Agency[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedAgency, setSelectedAgency] = useState<Agency | null>(null)
  const [showReclamation, setShowReclamation] = useState(false)
  const [showAbout, setShowAbout] = useState(false)
  const { toast } = useToast()
  const router = useRouter()
  const user = getUser()
  const authenticated = isAuthenticated()

  useEffect(() => {
    const loadAgencies = async () => {
      try {
        // Try to fetch from backend API
        const response = await fetch("http://localhost:5000/api/agencies")
        
        if (response.ok) {
          const data = await response.json()
          console.log("[v0] Backend agencies loaded:", data)
          
          if (data.success && data.data) {
            // Transform backend data to frontend format
            const transformedAgencies = data.data.map((agency: any) => ({
              nom: agency.nom,
              région: agency.region,
              type: agency.type,
              adresse: agency.adresse,
              paiement_facture: agency.paiement_facture,
              paiement_tpe: agency.paiement_tpe,
              vente_mobile: agency.vente_mobile,
              vente_fixe: agency.vente_fixe,
              vente_clé: agency.vente_cle,
              sim_swap: agency.sim_swap,
              rétablissement_fixe: agency.retablissement_fixe,
              horaires: agency.horaires,
              tel_fixe: agency.tel_fixe,
              fax: agency.fax,
              email: agency.email,
              etat: agency.etat,
              code_csc: agency.code_csc,
              code_uls: agency.code_uls,
              code_ugs: agency.code_ugs,
              latitude: agency.latitude,
              longitude: agency.longitude,
            }))
            
            setAgencies(transformedAgencies)
            setLoading(false)
            return
          }
        }
      } catch (apiError) {
        console.log("[v0] Backend unavailable, using fallback data")
      }

      // Fallback to hardcoded data
      const realAgencies: Agency[] = [
        {
          nom: "EspaceTT Kef",
          région: "Le Kef",
          type: " ",
          adresse: "Avenue Mongi Slim 7100 Le Kef",
          paiement_facture: "Oui",
          paiement_tpe: "Oui",
          vente_mobile: "Oui",
          vente_fixe: "Oui",
          vente_clé: "Oui",
          sim_swap: "Oui",
          rétablissement_fixe: "Oui",
          horaires: "Du Lundi au Vendredi de 08h:15 à 16h:30, Samedi de 08h:15 à 12h:15",
          tel_fixe: "78223236",
          fax: "78226666",
          email: "actel.kef@tunisietelecom.tn",
          etat: "Actif",
          code_csc: "CSC115",
          code_uls: "ULS557",
          code_ugs: "UGS625",
          latitude: 36.1822,
          longitude: 8.7097,
        },
        {
          nom: "EspaceTT Barnoussa",
          région: "Le Kef",
          type: " ",
          adresse: "Avenue de la Liberté 7121 Barnoussa Le Kef",
          paiement_facture: "Oui",
          paiement_tpe: "Non",
          vente_mobile: "Oui",
          vente_fixe: "Oui",
          vente_clé: "Oui",
          sim_swap: "Oui",
          rétablissement_fixe: "Oui",
          horaires: "Du Lundi au Vendredi de 08h:15 à 16h:30, Samedi de 08h:15 à 12h:15",
          tel_fixe: "78224900",
          fax: "78227130",
          email: "espacett.barnoussa@tunisietelecom.tn",
          etat: "Actif",
          code_csc: "CSC115",
          code_uls: "ULS557",
          code_ugs: "UGS625",
          latitude: 36.163,
          longitude: 8.698,
        },
        {
          nom: "EspaceTT Tejrouine",
          région: "Le Kef",
          type: " ",
          adresse: "Avenue Habib Bourguiba 7150 Tejerouine",
          paiement_facture: "Oui",
          paiement_tpe: "Non",
          vente_mobile: "Oui",
          vente_fixe: "Oui",
          vente_clé: "Oui",
          sim_swap: "Oui",
          rétablissement_fixe: "Oui",
          horaires: "Du Lundi au Vendredi de 08h:15 à 16h:30, Samedi de 08h:15 à 12h:15",
          tel_fixe: "78277777",
          fax: "78279461",
          email: "actel.tejerouine@tunisietelecom.tn",
          etat: "Actif",
          code_csc: "CSC115",
          code_uls: "ULS557",
          code_ugs: "UGS625",
          latitude: 35.893,
          longitude: 8.553,
        },
        {
          nom: "EspaceTT Sers",
          région: "Le Kef",
          type: " ",
          adresse: "Rue El Orbos Sers 7180",
          paiement_facture: "Oui",
          paiement_tpe: "Non",
          vente_mobile: "Oui",
          vente_fixe: "Oui",
          vente_clé: "Oui",
          sim_swap: "Oui",
          rétablissement_fixe: "Oui",
          horaires: "Du Lundi au Vendredi de 08h:15 à 16h:30, Samedi de 08h:15 à 12h:15",
          tel_fixe: "78262177",
          fax: "78262117",
          email: "espaceTT.sers@tunisietelecom.tn",
          etat: "Actif",
          code_csc: "CSC115",
          code_uls: "ULS557",
          code_ugs: "UGS625",
          latitude: 36.058,
          longitude: 9.023,
        },
        {
          nom: "EspaceTT Nebeur",
          région: "Le Kef",
          type: "Espace TT",
          adresse: "Avenue Habib Bourguiba Nebeur 7110",
          paiement_facture: "Oui",
          paiement_tpe: "Non",
          vente_mobile: "Oui",
          vente_fixe: "Oui",
          vente_clé: "Oui",
          sim_swap: "Oui",
          rétablissement_fixe: "Oui",
          horaires: "Du Lundi au Vendredi de 08h:15 à 16h:30, Samedi de 08h:15 à 12h:15",
          tel_fixe: "78246281",
          fax: "78246951",
          email: "espaceTT.Nebeur@tunisietelecom.tn",
          etat: "Actif",
          code_csc: "CSC115",
          code_uls: "ULS557",
          code_ugs: "UGS625",
          latitude: 36.298,
          longitude: 8.772,
        },
        {
          nom: "EspaceTT Ras Ain",
          région: "Le Kef",
          type: "Espace TT",
          adresse: "Ras Ain kef",
          paiement_facture: "Oui",
          paiement_tpe: "Oui",
          vente_mobile: "Oui",
          vente_fixe: "Oui",
          vente_clé: "Oui",
          sim_swap: "Oui",
          rétablissement_fixe: "Oui",
          horaires: "Du Lundi au Vendredi de 08h:15 à 16h:30, Samedi de 08h:15 à 12h:15",
          tel_fixe: "78204413",
          fax: "78204410",
          email: "EspaceTT.RasElAin@tunisietelecom.tn",
          etat: "N/A",
          code_csc: "CSC115",
          code_uls: "ULS557",
          code_ugs: "UGS625",
          latitude: 36.207,
          longitude: 8.714,
        },
      ]

      setAgencies(realAgencies)
      setLoading(false)
    }

    loadAgencies()
  }, [])

  const handleAgencyClick = (agency: Agency) => {
    setSelectedAgency(agency)
  }

  const handleCloseModal = () => {
    setSelectedAgency(null)
    setShowReclamation(false)
  }

  const handleOpenReclamation = () => {
    setShowReclamation(true)
  }

  const handleLogout = () => {
    logout()
    toast({
      title: "Déconnexion réussie",
      description: "À bientôt!",
    })
    router.push("/login")
  }

  return (
    <div className="flex h-screen flex-col bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <header className="glass-effect border-b border-white/40 shadow-lg">
        <div className="px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <AnimatedLogo size={50} />
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-[#1E3A8A] to-[#3B82F6] bg-clip-text text-transparent">
                Tunisie Telecom
              </h1>
              <p className="text-sm text-gray-600">Agences Commerciales - Gouvernorat du Kef</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAbout(true)}
              className="border-[#1E3A8A]/20 hover:bg-[#1E3A8A]/10"
            >
              <Info className="w-4 h-4 mr-2" />À Propos
            </Button>

            {authenticated && user && (
              <>
                <div className="hidden md:flex items-center gap-2 px-3 py-2 bg-white/50 rounded-lg border border-white/40">
                  <User className="w-4 h-4 text-[#1E3A8A]" />
                  <span className="text-sm font-medium text-[#1E3A8A]">{user.name}</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  className="border-red-200 text-red-600 hover:bg-red-50 bg-transparent"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Déconnexion
                </Button>
              </>
            )}

            {!authenticated && (
              <Button
                size="sm"
                onClick={() => router.push("/login")}
                className="bg-gradient-to-r from-[#1E3A8A] to-[#3B82F6] text-white"
              >
                <User className="w-4 h-4 mr-2" />
                Se Connecter
              </Button>
            )}
          </div>
        </div>

        <div className="px-6 py-3 bg-gradient-to-r from-[#1E3A8A]/5 to-[#3B82F6]/5 border-t border-white/40">
          <div className="flex items-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#1E3A8A]" />
              <span className="font-medium text-[#1E3A8A]">{agencies.length} Agences</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#F59E0B]" />
              <span className="text-gray-600">Région du Kef</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-green-600" />
              <span className="text-gray-600">Ouvert aujourd'hui</span>
            </div>
          </div>
        </div>
      </header>

      {/* Map */}
      <main className="flex-1 relative">
        {loading ? (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
            <div className="text-center space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1E3A8A] mx-auto"></div>
              <p className="text-[#1E3A8A] font-medium">Chargement des agences...</p>
            </div>
          </div>
        ) : (
          <AgenciesMap agencies={agencies} onAgencyClick={handleAgencyClick} />
        )}
      </main>

      {showAbout && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl animate-in fade-in zoom-in duration-300">
            <div className="bg-gradient-to-r from-[#1E3A8A] to-[#3B82F6] text-white p-6 rounded-t-2xl">
              <button
                onClick={() => setShowAbout(false)}
                className="absolute right-4 top-4 p-2 hover:bg-white/20 rounded-full transition-colors"
              >
                <Info className="w-5 h-5" />
              </button>
              <h2 className="text-2xl font-bold mb-1">À Propos de Tunisie Telecom</h2>
              <p className="text-blue-100 text-sm">Votre partenaire en télécommunications</p>
            </div>

            <div className="p-6 space-y-6">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-[#1E3A8A]">Notre Mission</h3>
                <p className="text-gray-600 leading-relaxed">
                  Tunisie Telecom est le premier opérateur de télécommunications en Tunisie, offrant une gamme complète
                  de services de téléphonie fixe, mobile, internet et solutions d'entreprise. Nous nous engageons à
                  fournir des services de qualité supérieure à tous nos clients à travers le pays.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <Phone className="w-8 h-8 text-[#1E3A8A] mb-2" />
                  <h4 className="font-semibold text-[#1E3A8A] mb-1">Service Client</h4>
                  <p className="text-sm text-gray-600">Disponible 24/7 pour vous assister</p>
                  <p className="text-sm font-medium text-[#1E3A8A] mt-2">1298</p>
                </div>

                <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                  <Mail className="w-8 h-8 text-[#F59E0B] mb-2" />
                  <h4 className="font-semibold text-[#F59E0B] mb-1">Contact Email</h4>
                  <p className="text-sm text-gray-600">Envoyez-nous vos questions</p>
                  <p className="text-sm font-medium text-[#F59E0B] mt-2">contact@tunisietelecom.tn</p>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-[#1E3A8A]">Nos Services</h3>
                <ul className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#F59E0B] rounded-full"></div>
                    Téléphonie Fixe
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#F59E0B] rounded-full"></div>
                    Téléphonie Mobile
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#F59E0B] rounded-full"></div>
                    Internet ADSL/Fibre
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#F59E0B] rounded-full"></div>
                    Solutions Entreprise
                  </li>
                </ul>
              </div>

              <Button
                onClick={() => setShowAbout(false)}
                className="w-full bg-gradient-to-r from-[#1E3A8A] to-[#3B82F6] text-white"
              >
                Fermer
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Agency Details Modal */}
      {selectedAgency && !showReclamation && (
        <AgencyDetailsModal
          agency={selectedAgency}
          onClose={handleCloseModal}
          onOpenReclamation={handleOpenReclamation}
        />
      )}

      {/* Reclamation Form */}
      {selectedAgency && showReclamation && <ReclamationForm agency={selectedAgency} onClose={handleCloseModal} />}

      <Toaster />
    </div>
  )
}
