import type { EquipmentInfo } from '../../types'
import { parseOptionalNumber } from '../../lib/numberInput'

interface Props {
  equipment: EquipmentInfo
  batteryKwh: number
  onChange: (patch: Partial<EquipmentInfo>) => void
}

export default function EquipmentForm({ equipment, batteryKwh, onChange }: Props) {
  return (
    <section className="form-section">
      <h2 className="form-section__title">
        <span className="form-section__number">6</span>Équipements posés
      </h2>
      <p className="form-section__hint">
        Marque/modèle réellement posés sur ce dossier — laissez vide si non déterminé, la page du rapport s'adapte.
      </p>

      <div className="field-grid">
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

        <div className="field">
          <label>Onduleur — Marque</label>
          <input
            value={equipment.inverterBrand}
            onChange={(e) => onChange({ inverterBrand: e.target.value })}
            placeholder="ex. SolarEdge"
          />
        </div>
        <div className="field">
          <label>Onduleur — Modèle</label>
          <input
            value={equipment.inverterModel}
            onChange={(e) => onChange({ inverterModel: e.target.value })}
            placeholder="ex. SUN2000-6KTL"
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

        {batteryKwh > 0 && (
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
