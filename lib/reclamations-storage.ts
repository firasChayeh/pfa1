export interface Reclamation {
  id: string
  nom: string
  prenom: string
  telephone: string
  email: string
  type_reclamation: string
  description: string
  agency_nom: string
  agency_adresse: string
  date: string
  status: "pending" | "in_progress" | "resolved"
}

export const saveReclamation = (reclamation: Omit<Reclamation, "id" | "date" | "status">) => {
  const reclamations = getReclamations()
  const newReclamation: Reclamation = {
    ...reclamation,
    id: Date.now().toString(),
    date: new Date().toISOString(),
    status: "pending",
  }
  reclamations.push(newReclamation)
  localStorage.setItem("reclamations", JSON.stringify(reclamations))
  return newReclamation
}

export const getReclamations = (): Reclamation[] => {
  if (typeof window === "undefined") return []
  const stored = localStorage.getItem("reclamations")
  return stored ? JSON.parse(stored) : []
}

export const updateReclamationStatus = (id: string, status: Reclamation["status"]) => {
  const reclamations = getReclamations()
  const updated = reclamations.map((r) => (r.id === id ? { ...r, status } : r))
  localStorage.setItem("reclamations", JSON.stringify(updated))
}

export const deleteReclamation = (id: string) => {
  const reclamations = getReclamations()
  const filtered = reclamations.filter((r) => r.id !== id)
  localStorage.setItem("reclamations", JSON.stringify(filtered))
}
