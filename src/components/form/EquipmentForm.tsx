import type { BatteryMode, EquipmentInfo, InverterType } from '../../types'
import { parseOptionalNumber } from '../../lib/numberInput'

interface Props {
  equipment: EquipmentInfo
  batteryMode: BatteryMode
  hasExistingPv: boolean
  onChange: (patch: Partial<EquipmentInfo>) => void
}

// Bascule rapide entre les marques d'onduleur/micro-onduleur habituelles :
// un clic pré-remplit marque + type + garantie usuelle, le modèle reste à
// saisir (il dépend du kWc posé ce jour-là). Le champ marque reste du texte
// libre en dessous pour toute autre marque non listée ici.
const INVERTER_PRESETS: { label: string; brand: string; type: InverterType; warrantyYears: number }[] = [
  { label: 'Huawei (central)', brand: 'Huawei', type: 'central', warrantyYears: 10 },
  { label: 'Enphase (micro)', brand: 'Enphase', type: 'micro', warrantyYears: 25 },
  { label: 'APsystems (micro)', brand: 'APsystems', type: 'micro', warrantyYears: 10 },
]

export default function EquipmentForm({ equipment, batteryMode, hasExistingPv, onChange }: Props) {
  return (
    <section className="form-section">
      <h2 className="form-section__title">
        <span className="form-section__number">6</span>Équipements posés
      </h2>
      <p className="form-section__hint">
        {hasExistingPv
          ? "Panneaux et onduleur déjà en place, non repris ici — vérifiez seulement leur compatibilité avec la batterie (onduleur hybride ou module AC selon la marque) avant chiffrage."
          : "Marque/modèle réellement posés sur ce dossier — laissez vide si non déterminé, la page du rapport s'adapte."}
      </p>

      <div className="field-grid">
        {!hasExistingPv && (
          <>
            <div className="field">
              <label>Panneaux — Marque</label>
              <input
                value={equipment.panelBrand}
                onChange={(e) => onChange({ panelBrand: e.target.value })}
                placeholder="ex. DualSun"
              />
            </div>
            <div className="field">
              <label>Panneaux — Modèle</label>
              <input
                value={equipment.panelModel}
                onChange={(e) => onChange({ panelModel: e.target.value })}
                placeholder="ex. Flash 500"
              />
            </div>
            <div className="field">
              <label>Panneaux — Garantie (ans)</label>
              <input
                type="number"
                min={0}
                value={equipment.panelWarrantyYears}
                onChange={(e) => onChange({ panelWarrantyYears: parseOptionalNumber(e.target.value) })}
              />
            </div>

            <div className="field field--full">
              <label>Onduleur — Marque habituelle</label>
              <div className="preset-row">
                {INVERTER_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    className={`preset-pill${equipment.inverterBrand === preset.brand ? ' preset-pill--active' : ''}`}
                    onClick={() =>
                      onChange({
                        inverterBrand: preset.brand,
                        inverterType: preset.type,
                        inverterWarrantyYears: preset.warrantyYears,
                        inverterModel: '',
                      })
                    }
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="field">
              <label>Onduleur — Marque</label>
              <input
                value={equipment.inverterBrand}
                onChange={(e) => onChange({ inverterBrand: e.target.value })}
                placeholder="ex. SolarEdge"
              />
            </div>
            <div className="field">
              <label>
                Onduleur — Modèle
                {equipment.inverterType === 'micro' && <span className="auto-badge">Micro</span>}
              </label>
              <input
                value={equipment.inverterModel}
                onChange={(e) => onChange({ inverterModel: e.target.value })}
                placeholder={equipment.inverterType === 'micro' ? 'ex. IQ8+' : 'ex. SUN2000-6KTL'}
              />
            </div>
            <div className="field">
              <label>Onduleur — Garantie (ans)</label>
              <input
                type="number"
                min={0}
                value={equipment.inverterWarrantyYears}
                onChange={(e) => onChange({ inverterWarrantyYears: parseOptionalNumber(e.target.value) })}
              />
            </div>
            <div className="field field--full">
              <label>Type d'onduleur</label>
              <select
                value={equipment.inverterType}
                onChange={(e) => onChange({ inverterType: e.target.value as InverterType })}
              >
                <option value="central">Onduleur central (1 pour toute l'installation)</option>
                <option value="micro">Micro-onduleurs (1 par panneau)</option>
              </select>
            </div>
          </>
        )}

        {batteryMode === 'physique' && (
          <>
            <div className="field">
              <label>Batterie — Marque</label>
              <input
                value={equipment.batteryBrand}
                onChange={(e) => onChange({ batteryBrand: e.target.value })}
                placeholder="ex. Pylontech"
              />
            </div>
            <div className="field">
              <label>Batterie — Modèle</label>
              <input
                value={equipment.batteryModel}
                onChange={(e) => onChange({ batteryModel: e.target.value })}
                placeholder="ex. Force H2"
              />
            </div>
            <div className="field">
              <label>Batterie — Garantie (ans)</label>
              <input
                type="number"
                min={0}
                value={equipment.batteryWarrantyYears}
                onChange={(e) => onChange({ batteryWarrantyYears: parseOptionalNumber(e.target.value) })}
              />
            </div>
          </>
        )}
      </div>
    </section>
  )
}
