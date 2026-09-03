import { forwardRef } from 'react'
import type { CSSProperties } from 'react'
import type { CalculationResult, ReportData } from '../../types'
import { PANEL_WATTAGE_WC } from '../../calculations/sizing'
import ReportFooter from './ReportFooter'

interface Props {
  data: ReportData
  calculation: CalculationResult
  style?: CSSProperties
}

interface EquipmentRow {
  key: string
  label: string
  brand: string
  model: string
  detail: string
  warrantyYears: number | ''
}

const EquipmentPage = forwardRef<HTMLDivElement, Props>(({ data, calculation, style }, ref) => {
  const { equipment, system } = data
  const { panelsCount } = calculation

  const rows: EquipmentRow[] = system.hasExistingPv
    ? []
    : [
        {
          key: 'panels',
          label: 'Panneaux photovoltaïques',
          brand: equipment.panelBrand,
          model: equipment.panelModel,
          detail: `${panelsCount} × ${PANEL_WATTAGE_WC} Wc (${system.kitKwc} kWc)`,
          warrantyYears: equipment.panelWarrantyYears,
        },
        {
          key: 'inverter',
          label: equipment.inverterType === 'micro' ? 'Micro-onduleurs' : 'Onduleur central',
          brand: equipment.inverterBrand,
          model: equipment.inverterModel,
          detail:
            equipment.inverterType === 'micro'
              ? `${panelsCount} micro-onduleurs (1 par panneau) — conversion DC/AC au plus près de chaque panneau`
              : `Onduleur central, dimensionné pour ${system.kitKwc} kWc — conversion du courant continu (DC) en courant alternatif (AC)`,
          warrantyYears: equipment.inverterWarrantyYears,
        },
      ]

  if (system.batteryMode === 'physique') {
    rows.push({
      key: 'battery',
      label: 'Batterie de stockage',
      brand: equipment.batteryBrand,
      model: equipment.batteryModel,
      detail: `Capacité ${system.batteryKwh} kWh`,
      warrantyYears: equipment.batteryWarrantyYears,
    })
  }

  return (
    <div className="report-page equipment-page" ref={ref} style={style}>
      <div className="report-page__eyebrow">Équipements posés</div>
      <h2 className="section-title" style={{ marginTop: 8, marginBottom: 4 }}>
        Le matériel de votre installation
      </h2>
      <p className="section-subtitle">
        {system.hasExistingPv
          ? 'Panneaux et onduleur déjà en place ne sont pas repris ici — seule la batterie ajoutée fait l\'objet de cette offre.'
          : 'Nous choisissons des équipements du marché pour leurs performances et leurs garanties.'}
      </p>

      <div className="equipment-list">
        {rows.map((row) => (
          <div className="equipment-card" key={row.key}>
            <div className="equipment-card__main">
              <div className="equipment-card__label">{row.label}</div>
              <div className="equipment-card__brand">
                {row.brand || row.model ? (
                  <>
                    {row.brand && <strong>{row.brand}</strong>}
                    {row.brand && row.model ? ' — ' : ''}
                    {row.model}
                  </>
                ) : (
                  <span className="equipment-card__tbd">Marque/modèle à confirmer avec le commercial</span>
                )}
              </div>
              <div className="equipment-card__detail">{row.detail}</div>
            </div>
            <div className="equipment-card__warranty">
              <div className="equipment-card__warranty-value">
                {row.warrantyYears !== '' ? `${row.warrantyYears} ans` : '—'}
              </div>
              <div className="equipment-card__warranty-label">Garantie</div>
            </div>
          </div>
        ))}
      </div>

      {system.batteryMode === 'virtuelle' && (
        <div className="callout callout--light" style={{ marginTop: 4 }}>
          <strong>Batterie virtuelle :</strong> aucun matériel supplémentaire posé — le surplus produit est crédité
          chez le fournisseur d'énergie via un abonnement mensuel, puis réutilisé plus tard.
        </div>
      )}

      {system.hasExistingPv && system.batteryMode === 'physique' && (
        <div className="callout callout--light" style={{ marginTop: 4 }}>
          <strong>Compatibilité à vérifier :</strong> selon l'onduleur déjà en place, l'ajout d'une batterie physique
          peut nécessiter un onduleur hybride ou un module de couplage AC — à confirmer avant chiffrage définitif.
        </div>
      )}

      <div className="callout callout--light" style={{ marginTop: 4 }}>
        <strong>Recyclage :</strong> les panneaux solaires en fin de vie sont récupérés et recyclés gratuitement par
        SOREN, l'éco-organisme agréé de la filière photovoltaïque française.
      </div>

      <ReportFooter
        pageNumber={6}
        note="Garanties fabricant à titre indicatif, à confirmer sur la fiche technique du matériel réellement posé avant signature."
      />
    </div>
  )
})

EquipmentPage.displayName = 'EquipmentPage'
export default EquipmentPage
