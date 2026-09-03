import type { BatteryMode, SystemInfo } from '../../types'
import { BATTERY_SIZES, KIT_SIZES } from '../../calculations/sizing'

interface Props {
  system: SystemInfo
  onKitChange: (value: number) => void
  onBatteryChange: (value: number) => void
  onBatteryModeChange: (mode: BatteryMode) => void
  onAdditionalKitChange: (value: number) => void
  onSystemChange: (patch: Partial<Pick<SystemInfo, 'heatPump' | 'hotWaterThermo'>>) => void
}

const BATTERY_MODE_OPTIONS: { value: BatteryMode; label: string }[] = [
  { value: 'aucune', label: 'Sans stockage' },
  { value: 'physique', label: 'Batterie physique' },
  { value: 'virtuelle', label: 'Batterie virtuelle' },
]

export default function SystemForm({
  system,
  onKitChange,
  onBatteryChange,
  onBatteryModeChange,
  onAdditionalKitChange,
  onSystemChange,
}: Props) {
  return (
    <section className="form-section">
      <h2 className="form-section__title">
        <span className="form-section__number">4</span>Système recommandé
      </h2>
      {system.hasExistingPv && (
        <p className="form-section__hint" style={{ marginBottom: 6 }}>
          Client déjà équipé (coché en section 2) : le kit existant n'est pas facturé dans cette offre, seule la
          batterie est chiffrée, et les économies affichées ne reflètent que ce qu'elle apporte en plus de
          l'installation déjà en place.
        </p>
      )}
      <div className="field-grid">
        <div className="field field--full">
          <label>
            {system.hasExistingPv ? 'Puissance déjà installée (kWc)' : 'Kit PV (kWc)'}
            {system.kitAuto && <span className="auto-badge">Auto</span>}
          </label>
          {system.hasExistingPv ? (
            <input
              type="number"
              min={0}
              step={0.1}
              value={system.kitKwc}
              onChange={(e) => onKitChange(Number(e.target.value))}
              placeholder="ex. 6.6"
            />
          ) : (
            <select value={system.kitKwc} onChange={(e) => onKitChange(Number(e.target.value))}>
              {KIT_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size} kWc
                </option>
              ))}
            </select>
          )}
        </div>
        {system.hasExistingPv && (
          <div className="field field--full">
            <label>
              Puissance à ajouter (kWc)
              {system.additionalKitAuto && <span className="auto-badge">Auto</span>}
            </label>
            <input
              type="number"
              min={0}
              step={0.5}
              value={system.additionalKitKwc}
              onChange={(e) => onAdditionalKitChange(Number(e.target.value))}
            />
            <p className="form-section__hint" style={{ marginTop: 6 }}>
              {system.additionalKitKwc > 0
                ? "Suggestion pour que le kit couvre l'essentiel de la consommation (production ≈ conso annuelle) — dégage du surplus à stocker. Mettre à 0 pour ne proposer que la batterie."
                : "Le kit existant couvre déjà bien la consommation — pas de complément suggéré. Renseignez une valeur si vous voulez quand même comparer avec un ajout de panneaux."}
            </p>
          </div>
        )}
        <div className="field field--full">
          <label>Stockage</label>
          <div className="preset-row">
            {BATTERY_MODE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`preset-pill${system.batteryMode === opt.value ? ' preset-pill--active' : ''}`}
                onClick={() => onBatteryModeChange(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="form-section__hint" style={{ marginTop: 6 }}>
            {system.batteryMode === 'aucune' &&
              'Autoconsommation directe + revente du surplus au tarif EDF OA — le plus économique au démarrage, la revente rapporte peu depuis 2026.'}
            {system.batteryMode === 'physique' &&
              "Stocke le surplus produit pour le restituer le soir — investissement plus élevé, indépendance énergétique maximale."}
            {system.batteryMode === 'virtuelle' &&
              "Le surplus est crédité chez le fournisseur et réutilisé plus tard, sans matériel supplémentaire — abonnement mensuel, accessible aux petits budgets."}
          </p>
        </div>
        {system.batteryMode === 'physique' && (
          <div className="field field--full">
            <label>
              Capacité batterie (kWh)
              {system.batteryAuto && <span className="auto-badge">Auto</span>}
            </label>
            <select value={system.batteryKwh} onChange={(e) => onBatteryChange(Number(e.target.value))}>
              {BATTERY_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size} kWh
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
      <div className="checkbox-row">
        <input
          type="checkbox"
          id="heatPump"
          checked={system.heatPump}
          onChange={(e) => onSystemChange({ heatPump: e.target.checked })}
        />
        <label htmlFor="heatPump">Pompe à chaleur</label>
      </div>
      <div className="checkbox-row">
        <input
          type="checkbox"
          id="hotWaterThermo"
          checked={system.hotWaterThermo}
          onChange={(e) => onSystemChange({ hotWaterThermo: e.target.checked })}
        />
        <label htmlFor="hotWaterThermo">Eau chaude thermodynamique</label>
      </div>
    </section>
  )
}
