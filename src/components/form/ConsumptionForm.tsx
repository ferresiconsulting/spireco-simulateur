import { useRef, useState } from 'react'
import type { ConsumptionInfo } from '../../types'
import { parseOptionalNumber } from '../../lib/numberInput'
import { parseConsumptionCsv, type CsvImportResult } from '../../lib/csvImport'

interface Props {
  consumption: ConsumptionInfo
  hasExistingPv: boolean
  onHasExistingPvChange: (value: boolean) => void
  onChange: (patch: Partial<ConsumptionInfo>) => void
}

export default function ConsumptionForm({ consumption, hasExistingPv, onHasExistingPvChange, onChange }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [importResult, setImportResult] = useState<CsvImportResult | null>(null)
  const [importError, setImportError] = useState<string | null>(null)

  async function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setImportError(null)
    setImportResult(null)
    try {
      const text = await file.text()
      const result = parseConsumptionCsv(text)
      setImportResult(result)
      onChange({ dayConsumptionPercent: result.dayConsumptionPercent })
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Import impossible.')
    }
  }

  return (
    <section className="form-section">
      <h2 className="form-section__title">
        <span className="form-section__number">2</span>Consommation actuelle
      </h2>
      <p className="form-section__hint">À relever sur la facture réelle du client.</p>

      <div className="checkbox-row">
        <input
          type="checkbox"
          id="hasExistingPv"
          checked={hasExistingPv}
          onChange={(e) => onHasExistingPvChange(e.target.checked)}
        />
        <label htmlFor="hasExistingPv">Le client possède déjà des panneaux solaires</label>
      </div>

      <div className="field-grid">
        <div className="field field--full">
          <label>
            {hasExistingPv ? 'Consommation achetée au réseau (kWh/an)' : 'Consommation annuelle (kWh)'}{' '}
            <span className="required">*</span>
          </label>
          {hasExistingPv && (
            <p className="form-section__hint" style={{ marginTop: 0, marginBottom: 6 }}>
              Le chiffre exact affiché sur Hello Watt ou l'espace Enedis, rubrique <strong>« Ma consommation »</strong>{' '}
              — c'est ce que le client achète réellement, panneaux déjà déduits. Ne pas confondre avec sa
              consommation totale du logement, plus élevée : le formulaire la reconstitue automatiquement à partir
              de ce chiffre et de la production estimée des panneaux existants (section 4).
            </p>
          )}
          <input
            type="number"
            min={0}
            value={consumption.annualConsumptionKwh}
            onChange={(e) => onChange({ annualConsumptionKwh: parseOptionalNumber(e.target.value) })}
            placeholder={hasExistingPv ? 'ex. 11642' : 'ex. 8500'}
          />
        </div>
        <div className="field field--full">
          <label>
            Prix du kWh EDF actuel (€) <span className="required">*</span>
          </label>
          <input
            type="number"
            min={0}
            step={0.001}
            value={consumption.pricePerKwh}
            onChange={(e) => onChange({ pricePerKwh: parseOptionalNumber(e.target.value) })}
            placeholder="ex. 0,2516"
          />
        </div>
        <div className="field field--full">
          <label>% de consommation en journée</label>
          <input
            type="number"
            min={0}
            max={100}
            value={consumption.dayConsumptionPercent}
            onChange={(e) => onChange({ dayConsumptionPercent: Number(e.target.value) })}
          />
          {hasExistingPv && (
            <p className="form-section__hint" style={{ marginTop: 6 }}>
              Répartition habituelle du foyer AVANT autoconsommation solaire (pas de l'achat réseau relevé
              ci-dessus, qui est déjà réduit le jour par les panneaux) — à défaut d'info précise, une estimation
              usuelle (60 %) reste raisonnable.
            </p>
          )}
        </div>
      </div>

      <div className="csv-import">
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,text/csv"
          style={{ display: 'none' }}
          onChange={handleFileSelected}
        />
        <button type="button" className="btn btn-secondary" onClick={() => fileInputRef.current?.click()}>
          Importer la courbe de consommation (CSV Enedis)
        </button>
        <p className="form-section__hint" style={{ marginTop: 6 }}>
          Le client peut exporter sa courbe depuis son espace « Enedis — Mon Compte Particulier ». Le fichier
          reste sur cet ordinateur, rien n'est envoyé à un serveur — seul le % jour/nuit ci-dessus est recalculé
          à partir des vraies données.
          {hasExistingPv &&
            " Attention : pour un client déjà équipé, cette courbe est l'achat réseau (donc déjà amputée de l'autoconsommation solaire en journée) — le % obtenu penche un peu plus vers la nuit que la vraie répartition du foyer, à corriger à la hausse si besoin."}
        </p>
        {importResult && (
          <p className="csv-import__result">
            ✓ {importResult.pointsCount} points analysés
            {importResult.periodStart && importResult.periodEnd
              ? ` (${importResult.periodStart} → ${importResult.periodEnd})`
              : ''}{' '}
            — {importResult.dayConsumptionPercent}% en journée appliqué ci-dessus.
          </p>
        )}
        {importError && <p className="csv-import__error">{importError}</p>}
      </div>
    </section>
  )
}
