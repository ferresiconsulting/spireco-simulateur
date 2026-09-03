import { useEffect, useRef, useState } from 'react'
import type { ReportData } from '../../types'
import { deleteDossier, listDossiers, saveDossier, type SavedDossier } from '../../lib/dossierStorage'

interface Props {
  data: ReportData
  currentId: string | null
  onSaved: (id: string) => void
  onLoad: (data: ReportData, id: string) => void
}

export default function DossierManager({ data, currentId, onSaved, onLoad }: Props) {
  const [dossiers, setDossiers] = useState<SavedDossier[]>([])
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) setDossiers(listDossiers())
  }, [open])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function handleSave() {
    const entry = saveDossier(data, currentId ?? undefined)
    onSaved(entry.id)
    setDossiers(listDossiers())
  }

  function handleLoad(d: SavedDossier) {
    onLoad(d.data, d.id)
    setOpen(false)
  }

  function handleDelete(id: string, e: React.MouseEvent) {
    e.stopPropagation()
    if (window.confirm('Supprimer ce dossier enregistré ?')) {
      deleteDossier(id)
      setDossiers(listDossiers())
    }
  }

  return (
    <div className="dossier-manager" ref={wrapRef}>
      <button type="button" className="btn btn-secondary" onClick={handleSave}>
        {currentId ? 'Mettre à jour ce dossier' : 'Enregistrer ce dossier'}
      </button>
      <div className="dossier-manager__dropdown-wrap">
        <button type="button" className="btn btn-secondary" onClick={() => setOpen((v) => !v)}>
          Mes dossiers{dossiers.length > 0 ? ` (${dossiers.length})` : ''}
        </button>
        {open && (
          <div className="dossier-manager__dropdown">
            {dossiers.length === 0 && <div className="dossier-manager__empty">Aucun dossier enregistré.</div>}
            {dossiers.map((d) => (
              <div key={d.id} className="dossier-manager__item" onClick={() => handleLoad(d)}>
                <div>
                  <div className="dossier-manager__item-label">{d.label}</div>
                  <div className="dossier-manager__item-date">
                    {new Date(d.savedAt).toLocaleDateString('fr-FR')}{' '}
                    {new Date(d.savedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                <button type="button" className="dossier-manager__delete" onClick={(e) => handleDelete(d.id, e)}>
                  Suppr.
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
