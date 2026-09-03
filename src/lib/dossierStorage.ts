// Historique de dossiers clients, sauvegardés dans le navigateur
// (localStorage) — aucune donnée n'est envoyée à un serveur, cohérent avec
// le fonctionnement 100% côté client de l'outil. Utile pour retrouver un
// dossier après avoir fermé l'onglet, sans mettre en place de backend.

import type { ReportData } from '../types'

const STORAGE_KEY = 'spireco-simulateur:dossiers'
const MAX_DOSSIERS = 200

export interface SavedDossier {
  id: string
  savedAt: string
  label: string
  data: ReportData
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

function readAll(): SavedDossier[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeAll(dossiers: SavedDossier[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dossiers.slice(0, MAX_DOSSIERS)))
  } catch {
    // Quota localStorage dépassé ou navigateur en navigation privée stricte :
    // on échoue silencieusement, la sauvegarde n'est qu'un confort.
  }
}

export function listDossiers(): SavedDossier[] {
  return readAll().sort((a, b) => b.savedAt.localeCompare(a.savedAt))
}

export function saveDossier(data: ReportData, existingId?: string): SavedDossier {
  const dossiers = readAll()
  const label = `${data.client.firstName} ${data.client.lastName}`.trim() || 'Dossier sans nom'
  const id = existingId ?? generateId()
  const entry: SavedDossier = { id, savedAt: new Date().toISOString(), label, data }
  const idx = dossiers.findIndex((d) => d.id === id)
  if (idx >= 0) dossiers[idx] = entry
  else dossiers.unshift(entry)
  writeAll(dossiers)
  return entry
}

export function deleteDossier(id: string): void {
  writeAll(readAll().filter((d) => d.id !== id))
}
