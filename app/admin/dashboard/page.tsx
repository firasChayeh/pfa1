"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { AnimatedLogo } from "@/components/animated-logo"
import { LogOut, FileText, Clock, CheckCircle, AlertCircle, Mail, Phone, MapPin, Calendar, Trash2, Users, Edit, UserPlus, X } from "lucide-react"
import {
  getReclamations,
  updateReclamationStatus,
  deleteReclamation,
  type Reclamation,
} from "@/lib/reclamations-storage"
import { useToast } from "@/hooks/use-toast"

interface User {
  id: string
  name: string
  email: string
  role: string
  is_active: boolean
  reclamations_count: number
  createdAt: string
}

export default function AdminDashboard() {
  const [reclamations, setReclamations] = useState<Reclamation[]>([])
  const [selectedReclamation, setSelectedReclamation] = useState<Reclamation | null>(null)
  const [filter, setFilter] = useState<"all" | "pending" | "in_progress" | "resolved">("all")
  const [users, setUsers] = useState<User[]>([])
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [activeTab, setActiveTab] = useState<"reclamations" | "users">("reclamations")
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [editForm, setEditForm] = useState({ name: "", email: "", role: "" })
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [createForm, setCreateForm] = useState({ name: "", email: "", role: "user", password: "" })
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    // Check admin authentication
    const authToken = localStorage.getItem("auth_token")
    const isAdmin = localStorage.getItem("is_admin") === "true"

    if (!authToken || !isAdmin) {
      router.push("/admin/login")
      return
    }

    // Load data based on active tab
    if (activeTab === "reclamations") {
      loadReclamations()
    } else {
      loadUsers()
    }
  }, [router, activeTab])

  const loadReclamations = async () => {
    try {
      // Try to fetch from backend API
      const response = await fetch("http://localhost:5000/api/admin/reclamations", {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("auth_token")}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        console.log("[v0] Backend reclamations loaded:", data)

        if (data.success && data.data) {
          setReclamations(data.data)
          return
        }
      }
    } catch (apiError) {
      console.log("[v0] Backend unavailable, using localStorage fallback")
    }

    // Fallback to localStorage
    const data = getReclamations()
    setReclamations(data)
  }

  const loadUsers = async () => {
    try {
      // Try to fetch from backend API
      const response = await fetch("http://localhost:5000/api/admin/users", {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("auth_token")}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        console.log("[v0] Backend users loaded:", data)

        if (data.success && data.data) {
          setUsers(data.data)
          return
        }
      }
    } catch (apiError) {
      console.log("[v0] Backend unavailable, using localStorage fallback")
    }

    // Fallback: create sample users for demo
    const sampleUsers: User[] = [
      {
        id: "1",
        name: "Ahmed Ben Ali",
        email: "ahmed@example.com",
        role: "user",
        is_active: true,
        reclamations_count: 2,
        createdAt: new Date().toISOString()
      },
      {
        id: "2",
        name: "Fatma Trabelsi",
        email: "fatma@example.com",
        role: "user",
        is_active: true,
        reclamations_count: 1,
        createdAt: new Date().toISOString()
      }
    ]
    setUsers(sampleUsers)
  }

  const handleLogout = () => {
    localStorage.removeItem("auth_token")
    localStorage.removeItem("user")
    localStorage.removeItem("is_admin")
    router.push("/login")
  }

  const handleStatusChange = async (id: string, status: Reclamation["status"]) => {
    try {
      // Try backend API first
      const response = await fetch(`http://localhost:5000/api/admin/reclamations/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("auth_token")}`,
        },
        body: JSON.stringify({ status }),
      })

      if (response.ok) {
        const data = await response.json()
        console.log("[v0] Backend status updated:", data)
        
        if (data.success) {
          loadReclamations()
          toast({
            title: "Statut mis à jour",
            description: "Le statut de la réclamation a été modifié",
            className: "bg-green-50 border-green-200",
          })
          return
        }
      }
    } catch (apiError) {
      console.log("[v0] Backend unavailable, using localStorage fallback")
    }

    // Fallback to localStorage
    updateReclamationStatus(id, status)
    loadReclamations()
    toast({
      title: "Statut mis à jour (Mode démo)",
      description: "Le statut de la réclamation a été modifié",
      className: "bg-green-50 border-green-200",
    })
  }

  const handleDelete = async (id: string) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cette réclamation ?")) {
      try {
        // Try backend API first
        const response = await fetch(`http://localhost:5000/api/admin/reclamations/${id}`, {
          method: "DELETE",
          headers: {
            "Authorization": `Bearer ${localStorage.getItem("auth_token")}`,
          },
        })

        if (response.ok) {
          const data = await response.json()
          console.log("[v0] Backend reclamation deleted:", data)

          if (data.success) {
            loadReclamations()
            setSelectedReclamation(null)
            toast({
              title: "Réclamation supprimée",
              description: "La réclamation a été supprimée avec succès",
            })
            return
          }
        }
      } catch (apiError) {
        console.log("[v0] Backend unavailable, using localStorage fallback")
      }

      // Fallback to localStorage
      deleteReclamation(id)
      loadReclamations()
      setSelectedReclamation(null)
      toast({
        title: "Réclamation supprimée (Mode démo)",
        description: "La réclamation a été supprimée avec succès",
      })
    }
  }

  const handleDeleteUser = async (id: string) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")) {
      try {
        // Try backend API first
        const response = await fetch(`http://localhost:5000/api/admin/users/${id}`, {
          method: "DELETE",
          headers: {
            "Authorization": `Bearer ${localStorage.getItem("auth_token")}`,
          },
        })

        if (response.ok) {
          const data = await response.json()
          console.log("[v0] Backend user deleted:", data)

          if (data.success) {
            loadUsers()
            setSelectedUser(null)
            toast({
              title: "Utilisateur supprimé",
              description: "L'utilisateur a été supprimé avec succès",
            })
            return
          }
        }
      } catch (apiError) {
        console.log("[v0] Backend unavailable, using localStorage fallback")
      }

      // Fallback: remove from local state
      setUsers(users.filter(user => user.id !== id))
      setSelectedUser(null)
      toast({
        title: "Utilisateur supprimé (Mode démo)",
        description: "L'utilisateur a été supprimé avec succès",
      })
    }
  }

  const handleToggleUserStatus = async (id: string, currentStatus: boolean) => {
    try {
      // Try backend API first
      const response = await fetch(`http://localhost:5000/api/admin/users/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("auth_token")}`,
        },
        body: JSON.stringify({ is_active: !currentStatus }),
      })

      if (response.ok) {
        const data = await response.json()
        console.log("[v0] Backend user updated:", data)

        if (data.success) {
          loadUsers()
          toast({
            title: "Statut mis à jour",
            description: `L'utilisateur a été ${!currentStatus ? 'activé' : 'désactivé'}`,
          })
          return
        }
      }
    } catch (apiError) {
      console.log("[v0] Backend unavailable, using localStorage fallback")
    }

    // Fallback: update local state
    setUsers(users.map(user =>
      user.id === id ? { ...user, is_active: !currentStatus } : user
    ))
    toast({
      title: "Statut mis à jour (Mode démo)",
      description: `L'utilisateur a été ${!currentStatus ? 'activé' : 'désactivé'}`,
    })
  }

  const handleEditUser = (user: User) => {
    setEditingUser(user)
    setEditForm({
      name: user.name,
      email: user.email,
      role: user.role
    })
    setShowEditModal(true)
  }

  const handleSaveUserEdit = async () => {
    if (!editingUser) return

    try {
      // Try backend API first
      const response = await fetch(`http://localhost:5000/api/admin/users/${editingUser.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("auth_token")}`,
        },
        body: JSON.stringify(editForm),
      })

      if (response.ok) {
        const data = await response.json()
        console.log("[v0] Backend user updated:", data)

        if (data.success) {
          loadUsers()
          setShowEditModal(false)
          setEditingUser(null)
          toast({
            title: "Utilisateur modifié",
            description: "Les informations ont été mises à jour avec succès",
          })
          return
        }
      }
    } catch (apiError) {
      console.log("[v0] Backend unavailable, using localStorage fallback")
    }

    // Fallback: update local state
    setUsers(users.map(user =>
      user.id === editingUser.id ? { ...user, ...editForm } : user
    ))
    setShowEditModal(false)
    setEditingUser(null)
    toast({
      title: "Utilisateur modifié (Mode démo)",
      description: "Les informations ont été mises à jour avec succès",
    })
  }

  const handleCreateUser = async () => {
    if (!createForm.name || !createForm.email || !createForm.password) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs obligatoires",
        variant: "destructive",
      })
      return
    }

    try {
      // Try backend API first
      const response = await fetch("http://localhost:5000/api/admin/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("auth_token")}`,
        },
        body: JSON.stringify(createForm),
      })

      if (response.ok) {
        const data = await response.json()
        console.log("[v0] Backend user created:", data)

        if (data.success) {
          loadUsers()
          setShowCreateModal(false)
          setCreateForm({ name: "", email: "", role: "user", password: "" })
          toast({
            title: "Utilisateur créé",
            description: "Le nouvel utilisateur a été ajouté avec succès",
          })
          return
        }
      }
    } catch (apiError) {
      console.log("[v0] Backend unavailable, using localStorage fallback")
    }

    // Fallback: create user locally
    const newUser: User = {
      id: Date.now().toString(),
      name: createForm.name,
      email: createForm.email,
      role: createForm.role,
      is_active: true,
      reclamations_count: 0,
      createdAt: new Date().toISOString()
    }

    setUsers([...users, newUser])
    setShowCreateModal(false)
    setCreateForm({ name: "", email: "", role: "user", password: "" })
    toast({
      title: "Utilisateur créé (Mode démo)",
      description: "Le nouvel utilisateur a été ajouté avec succès",
    })
  }

  const filteredReclamations = reclamations.filter((r) => (filter === "all" ? true : r.status === filter))

  const stats = {
    total: reclamations.length,
    pending: reclamations.filter((r) => r.status === "pending").length,
    in_progress: reclamations.filter((r) => r.status === "in_progress").length,
    resolved: reclamations.filter((r) => r.status === "resolved").length,
  }

  const getStatusColor = (status: Reclamation["status"]) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-300"
      case "in_progress":
        return "bg-blue-100 text-blue-800 border-blue-300"
      case "resolved":
        return "bg-green-100 text-green-800 border-green-300"
    }
  }

  const getStatusLabel = (status: Reclamation["status"]) => {
    switch (status) {
      case "pending":
        return "En attente"
      case "in_progress":
        return "En cours"
      case "resolved":
        return "Résolue"
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-pink-50">
      {/* Header */}
      <header className="glass-effect border-b border-white/40 shadow-lg">
        <div className="container mx-auto flex items-center justify-between p-4">
          <div className="flex items-center gap-4">
            <AnimatedLogo size={50} />
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-[#1E3A8A] to-[#3B82F6] bg-clip-text text-transparent">
                Admin Dashboard
              </h1>
              <p className="text-sm text-muted-foreground">
                {activeTab === "reclamations" ? "Gestion des réclamations" : "Gestion des utilisateurs"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Button
              onClick={() => setActiveTab("reclamations")}
              variant={activeTab === "reclamations" ? "default" : "outline"}
              className={activeTab === "reclamations" ? "bg-[#1E3A8A]" : ""}
            >
              <FileText className="mr-2 h-4 w-4" />
              Réclamations
            </Button>
            <Button
              onClick={() => setActiveTab("users")}
              variant={activeTab === "users" ? "default" : "outline"}
              className={activeTab === "users" ? "bg-[#1E3A8A]" : ""}
            >
              <Users className="mr-2 h-4 w-4" />
              Utilisateurs
            </Button>
            {activeTab === "users" && (
              <Button
                onClick={() => setShowCreateModal(true)}
                className="bg-green-600 hover:bg-green-700"
              >
                <UserPlus className="mr-2 h-4 w-4" />
                Nouveau
              </Button>
            )}
            <Button
              onClick={handleLogout}
              variant="outline"
              className="border-[#1E3A8A]/30 bg-white/50 backdrop-blur-sm hover:bg-white/80"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Déconnexion
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto p-6">
        {activeTab === "reclamations" ? (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card className="glass-effect border-white/40 p-6 hover:scale-105 transition-transform">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total</p>
                    <p className="text-3xl font-bold text-[#1E3A8A]">{stats.total}</p>
                  </div>
                  <FileText className="h-10 w-10 text-[#1E3A8A] opacity-50" />
                </div>
              </Card>

              <Card className="glass-effect border-white/40 p-6 hover:scale-105 transition-transform">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">En attente</p>
                    <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
                  </div>
                  <Clock className="h-10 w-10 text-yellow-600 opacity-50" />
                </div>
              </Card>

              <Card className="glass-effect border-white/40 p-6 hover:scale-105 transition-transform">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">En cours</p>
                    <p className="text-3xl font-bold text-blue-600">{stats.in_progress}</p>
                  </div>
                  <AlertCircle className="h-10 w-10 text-blue-600 opacity-50" />
                </div>
              </Card>

              <Card className="glass-effect border-white/40 p-6 hover:scale-105 transition-transform">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Résolues</p>
                    <p className="text-3xl font-bold text-green-600">{stats.resolved}</p>
                  </div>
                  <CheckCircle className="h-10 w-10 text-green-600 opacity-50" />
                </div>
              </Card>
            </div>

            {/* Filter Buttons */}
            <div className="flex gap-2 mb-6 flex-wrap">
              <Button
                onClick={() => setFilter("all")}
                variant={filter === "all" ? "default" : "outline"}
                className={filter === "all" ? "bg-[#1E3A8A]" : ""}
              >
                Toutes ({stats.total})
              </Button>
              <Button
                onClick={() => setFilter("pending")}
                variant={filter === "pending" ? "default" : "outline"}
                className={filter === "pending" ? "bg-yellow-600" : ""}
              >
                En attente ({stats.pending})
              </Button>
              <Button
                onClick={() => setFilter("in_progress")}
                variant={filter === "in_progress" ? "default" : "outline"}
                className={filter === "in_progress" ? "bg-blue-600" : ""}
              >
                En cours ({stats.in_progress})
              </Button>
              <Button
                onClick={() => setFilter("resolved")}
                variant={filter === "resolved" ? "default" : "outline"}
                className={filter === "resolved" ? "bg-green-600" : ""}
              >
                Résolues ({stats.resolved})
              </Button>
            </div>

            {/* Reclamations Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* List */}
              <div className="space-y-4">
                {filteredReclamations.length === 0 ? (
                  <Card className="glass-effect border-white/40 p-8 text-center">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                    <p className="text-muted-foreground">Aucune réclamation trouvée</p>
                  </Card>
                ) : (
                  filteredReclamations.map((reclamation) => (
                    <Card
                      key={reclamation.id}
                      className={`glass-effect border-white/40 p-4 cursor-pointer transition-all hover:scale-102 hover:shadow-lg ${
                        selectedReclamation?.id === reclamation.id ? "ring-2 ring-[#1E3A8A]" : ""
                      }`}
                      onClick={() => setSelectedReclamation(reclamation)}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-[#1E3A8A]">
                            {reclamation.prenom} {reclamation.nom}
                          </h3>
                          <p className="text-sm text-muted-foreground">{reclamation.agency_nom}</p>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(reclamation.status)}`}
                        >
                          {getStatusLabel(reclamation.status)}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        <span className="font-medium">Type:</span> {reclamation.type_reclamation}
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(reclamation.date).toLocaleDateString("fr-FR", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </Card>
                  ))
                )}
              </div>

              {/* Detail View */}
              <div className="sticky top-6">
                {selectedReclamation ? (
                  <Card className="glass-effect border-white/40 p-6">
                    <div className="flex items-start justify-between mb-6">
                      <h2 className="text-2xl font-bold text-[#1E3A8A]">Détails de la réclamation</h2>
                      <Button
                        onClick={() => handleDelete(selectedReclamation.id)}
                        variant="outline"
                        size="sm"
                        className="text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="space-y-4">
                      {/* Customer Info */}
                      <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                        <h3 className="font-semibold text-[#1E3A8A] mb-3">Informations Client</h3>
                        <div className="space-y-2 text-sm">
                          <p>
                            <span className="font-medium">Nom complet:</span> {selectedReclamation.prenom}{" "}
                            {selectedReclamation.nom}
                          </p>
                          <p className="flex items-center gap-2">
                            <Mail className="h-4 w-4 text-[#1E3A8A]" />
                            {selectedReclamation.email}
                          </p>
                          <p className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-[#1E3A8A]" />
                            {selectedReclamation.telephone}
                          </p>
                        </div>
                      </div>

                      {/* Agency Info */}
                      <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                        <h3 className="font-semibold text-[#F59E0B] mb-3">Agence Concernée</h3>
                        <div className="space-y-2 text-sm">
                          <p className="font-medium">{selectedReclamation.agency_nom}</p>
                          <p className="flex items-center gap-2 text-muted-foreground">
                            <MapPin className="h-4 w-4" />
                            {selectedReclamation.agency_adresse}
                          </p>
                        </div>
                      </div>

                      {/* Reclamation Details */}
                      <div>
                        <h3 className="font-semibold text-[#1E3A8A] mb-2">Type de réclamation</h3>
                        <p className="text-sm bg-white rounded-lg p-3 border">{selectedReclamation.type_reclamation}</p>
                      </div>

                      <div>
                        <h3 className="font-semibold text-[#1E3A8A] mb-2">Description</h3>
                        <p className="text-sm bg-white rounded-lg p-3 border whitespace-pre-wrap">
                          {selectedReclamation.description}
                        </p>
                      </div>

                      {/* Date */}
                      <div>
                        <h3 className="font-semibold text-[#1E3A8A] mb-2">Date de soumission</h3>
                        <p className="text-sm bg-white rounded-lg p-3 border flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-[#1E3A8A]" />
                          {new Date(selectedReclamation.date).toLocaleDateString("fr-FR", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>

                      {/* Status Actions */}
                      <div>
                        <h3 className="font-semibold text-[#1E3A8A] mb-3">Changer le statut</h3>
                        <div className="flex gap-2 flex-wrap">
                          <Button
                            onClick={() => handleStatusChange(selectedReclamation.id, "pending")}
                            variant="outline"
                            size="sm"
                            className={`${selectedReclamation.status === "pending" ? "bg-yellow-100 border-yellow-300" : ""}`}
                          >
                            <Clock className="h-4 w-4 mr-1" />
                            En attente
                          </Button>
                          <Button
                            onClick={() => handleStatusChange(selectedReclamation.id, "in_progress")}
                            variant="outline"
                            size="sm"
                            className={`${selectedReclamation.status === "in_progress" ? "bg-blue-100 border-blue-300" : ""}`}
                          >
                            <AlertCircle className="h-4 w-4 mr-1" />
                            En cours
                          </Button>
                          <Button
                            onClick={() => handleStatusChange(selectedReclamation.id, "resolved")}
                            variant="outline"
                            size="sm"
                            className={`${selectedReclamation.status === "resolved" ? "bg-green-100 border-green-300" : ""}`}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Résolue
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                ) : (
                  <Card className="glass-effect border-white/40 p-12 text-center">
                    <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                    <p className="text-muted-foreground">Sélectionnez une réclamation pour voir les détails</p>
                  </Card>
                )}
              </div>
            </div>
          </>
        ) : (
          /* Users Tab */
          <>
            {/* Users Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card className="glass-effect border-white/40 p-6 hover:scale-105 transition-transform">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Utilisateurs</p>
                    <p className="text-3xl font-bold text-[#1E3A8A]">{users.length}</p>
                  </div>
                  <Users className="h-10 w-10 text-[#1E3A8A] opacity-50" />
                </div>
              </Card>

              <Card className="glass-effect border-white/40 p-6 hover:scale-105 transition-transform">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Utilisateurs Actifs</p>
                    <p className="text-3xl font-bold text-green-600">{users.filter(u => u.is_active).length}</p>
                  </div>
                  <CheckCircle className="h-10 w-10 text-green-600 opacity-50" />
                </div>
              </Card>

              <Card className="glass-effect border-white/40 p-6 hover:scale-105 transition-transform">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Utilisateurs Inactifs</p>
                    <p className="text-3xl font-bold text-red-600">{users.filter(u => !u.is_active).length}</p>
                  </div>
                  <AlertCircle className="h-10 w-10 text-red-600 opacity-50" />
                </div>
              </Card>
            </div>

            {/* Users Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* List */}
              <div className="space-y-4">
                {users.length === 0 ? (
                  <Card className="glass-effect border-white/40 p-8 text-center">
                    <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                    <p className="text-muted-foreground">Aucun utilisateur trouvé</p>
                  </Card>
                ) : (
                  users.map((user) => (
                    <Card
                      key={user.id}
                      className={`glass-effect border-white/40 p-4 cursor-pointer transition-all hover:scale-102 hover:shadow-lg ${
                        selectedUser?.id === user.id ? "ring-2 ring-[#1E3A8A]" : ""
                      }`}
                      onClick={() => setSelectedUser(user)}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-[#1E3A8A]">{user.name}</h3>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium border ${
                              user.is_active
                                ? "bg-green-100 text-green-800 border-green-300"
                                : "bg-red-100 text-red-800 border-red-300"
                            }`}
                          >
                            {user.is_active ? "Actif" : "Inactif"}
                          </span>
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium border border-blue-300">
                            {user.role}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        <span className="font-medium">Réclamations:</span> {user.reclamations_count}
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Inscrit le {new Date(user.createdAt).toLocaleDateString("fr-FR")}
                      </p>
                    </Card>
                  ))
                )}
              </div>

              {/* Detail View */}
              <div className="sticky top-6">
                {selectedUser ? (
                  <Card className="glass-effect border-white/40 p-6">
                    <div className="flex items-start justify-between mb-6">
                      <h2 className="text-2xl font-bold text-[#1E3A8A]">Détails de l'utilisateur</h2>
                      <Button
                        onClick={() => handleDeleteUser(selectedUser.id)}
                        variant="outline"
                        size="sm"
                        className="text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="space-y-4">
                      {/* User Info */}
                      <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                        <h3 className="font-semibold text-[#1E3A8A] mb-3">Informations Utilisateur</h3>
                        <div className="space-y-2 text-sm">
                          <p>
                            <span className="font-medium">Nom:</span> {selectedUser.name}
                          </p>
                          <p className="flex items-center gap-2">
                            <Mail className="h-4 w-4 text-[#1E3A8A]" />
                            {selectedUser.email}
                          </p>
                          <p>
                            <span className="font-medium">Rôle:</span> {selectedUser.role}
                          </p>
                          <p>
                            <span className="font-medium">Statut:</span>{" "}
                            <span className={selectedUser.is_active ? "text-green-600" : "text-red-600"}>
                              {selectedUser.is_active ? "Actif" : "Inactif"}
                            </span>
                          </p>
                        </div>
                      </div>

                      {/* Stats */}
                      <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                        <h3 className="font-semibold text-[#F59E0B] mb-3">Statistiques</h3>
                        <div className="space-y-2 text-sm">
                          <p>
                            <span className="font-medium">Réclamations soumises:</span> {selectedUser.reclamations_count}
                          </p>
                          <p>
                            <span className="font-medium">Date d'inscription:</span>{" "}
                            {new Date(selectedUser.createdAt).toLocaleDateString("fr-FR", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                      </div>

                      {/* Actions */}
                      <div>
                        <h3 className="font-semibold text-[#1E3A8A] mb-3">Actions</h3>
                        <div className="flex gap-2 flex-wrap">
                          <Button
                            onClick={() => handleToggleUserStatus(selectedUser.id, selectedUser.is_active)}
                            variant="outline"
                            size="sm"
                            className={selectedUser.is_active ? "text-red-600 hover:bg-red-50" : "text-green-600 hover:bg-green-50"}
                          >
                            {selectedUser.is_active ? (
                              <>
                                <AlertCircle className="h-4 w-4 mr-1" />
                                Désactiver
                              </>
                            ) : (
                              <>
                                <CheckCircle className="h-4 w-4 mr-1" />
                                Activer
                              </>
                            )}
                          </Button>
                          <Button
                            onClick={() => handleEditUser(selectedUser)}
                            variant="outline"
                            size="sm"
                            className="text-blue-600 hover:bg-blue-50"
                          >
                            <Edit className="h-4 w-4 mr-1" />
                            Modifier
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                ) : (
                  <Card className="glass-effect border-white/40 p-12 text-center">
                    <Users className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                    <p className="text-muted-foreground">Sélectionnez un utilisateur pour voir les détails</p>
                  </Card>
                )}
              </div>
            </div>
          </>
        )}

        {/* Edit User Modal */}
        {showEditModal && editingUser && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-md glass-effect border-white/40">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-[#1E3A8A]">Modifier l'utilisateur</h2>
                  <Button
                    onClick={() => {
                      setShowEditModal(false)
                      setEditingUser(null)
                    }}
                    variant="ghost"
                    size="sm"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[#1E3A8A] mb-2">Nom complet</label>
                    <input
                      type="text"
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1E3A8A] focus:border-transparent"
                      placeholder="Entrez le nom complet"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#1E3A8A] mb-2">Email</label>
                    <input
                      type="email"
                      value={editForm.email}
                      onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1E3A8A] focus:border-transparent"
                      placeholder="Entrez l'email"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#1E3A8A] mb-2">Rôle</label>
                    <select
                      value={editForm.role}
                      onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1E3A8A] focus:border-transparent"
                    >
                      <option value="user">Utilisateur</option>
                      <option value="admin">Administrateur</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <Button
                    onClick={() => {
                      setShowEditModal(false)
                      setEditingUser(null)
                    }}
                    variant="outline"
                    className="flex-1"
                  >
                    Annuler
                  </Button>
                  <Button
                    onClick={handleSaveUserEdit}
                    className="flex-1 bg-[#1E3A8A] hover:bg-[#1E3A8A]/90"
                  >
                    Sauvegarder
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Create User Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-md glass-effect border-white/40">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-[#1E3A8A]">Créer un nouvel utilisateur</h2>
                  <Button
                    onClick={() => {
                      setShowCreateModal(false)
                      setCreateForm({ name: "", email: "", role: "user", password: "" })
                    }}
                    variant="ghost"
                    size="sm"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[#1E3A8A] mb-2">Nom complet *</label>
                    <input
                      type="text"
                      value={createForm.name}
                      onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1E3A8A] focus:border-transparent"
                      placeholder="Entrez le nom complet"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#1E3A8A] mb-2">Email *</label>
                    <input
                      type="email"
                      value={createForm.email}
                      onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1E3A8A] focus:border-transparent"
                      placeholder="Entrez l'email"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#1E3A8A] mb-2">Mot de passe *</label>
                    <input
                      type="password"
                      value={createForm.password}
                      onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1E3A8A] focus:border-transparent"
                      placeholder="Entrez le mot de passe"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#1E3A8A] mb-2">Rôle</label>
                    <select
                      value={createForm.role}
                      onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#1E3A8A] focus:border-transparent"
                    >
                      <option value="user">Utilisateur</option>
                      <option value="admin">Administrateur</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <Button
                    onClick={() => {
                      setShowCreateModal(false)
                      setCreateForm({ name: "", email: "", role: "user", password: "" })
                    }}
                    variant="outline"
                    className="flex-1"
                  >
                    Annuler
                  </Button>
                  <Button
                    onClick={handleCreateUser}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    Créer
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
