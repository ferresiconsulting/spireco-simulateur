import type { FinanceInfo } from '../../types'
import { parseOptionalNumber } from '../../lib/numberInput'

interface Props {
  finance: FinanceInfo
  onChange: (patch: Partial<FinanceInfo>) => void
}

export default function FinanceForm({ finance, onChange }: Props) {
  return (
    <section className="form-section">
      <h2 className="form-section__title">
        <span className="form-section__number">5</span>Paramètres financiers
      </h2>
      <p className="form-section__hint">Dépend de la grille tarifaire du commercial — à renseigner.</p>
      <div className="field-grid">
        <div className="field field--full">
          <label>
            Prix du kit PV (€/kWc) <span className="required">*</span>
          </label>
          <input
            type="number"
            min={0}
            value={finance.pricePerKwc}
            onChange={(e) => onChange({ pricePerKwc: parseOptionalNumber(e.target.value) })}
            placeholder="ex. 1900"
          />
        </div>
        <div className="field field--full">
          <label>
            Prix de la batterie (€/kWh) <span className="required">*</span>
          </label>
          <input
            type="number"
            min={0}
            value={finance.pricePerKwhBattery}
            onChange={(e) => onChange({ pricePerKwhBattery: parseOptionalNumber(e.target.value) })}
            placeholder="ex. 700"
          />
        </div>
        <div className="field">
          <label>Aides / subventions (€)</label>
          <input
            type="number"
            min={0}
            value={finance.subsidies}
            onChange={(e) => onChange({ subsidies: Number(e.target.value) })}
          />
        </div>
        <div className="field">
          <label>Tarif de rachat surplus (c€/kWh)</label>
          <input
            type="number"
            min={0}
            step={0.1}
            value={finance.buybackRateCents}
            onChange={(e) => onChange({ buybackRateCents: Number(e.target.value) })}
          />
        </div>
        <div className="field">
          <label>Hausse annuelle électricité (%/an)</label>
          <input
            type="number"
            step={0.1}
            value={finance.electricityPriceIncrease}
            onChange={(e) => onChange({ electricityPriceIncrease: Number(e.target.value) })}
          />
        </div>
        <div className="field">
          <label>Dégradation panneaux (%/an)</label>
          <input
            type="number"
            step={0.1}
            value={finance.panelDegradation}
            onChange={(e) => onChange({ panelDegradation: Number(e.target.value) })}
          />
        </div>
      </div>
    </section>
  )
}
