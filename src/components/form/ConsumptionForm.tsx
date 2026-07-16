import type { ConsumptionInfo } from '../../types'
import { parseOptionalNumber } from '../../lib/numberInput'

interface Props {
  consumption: ConsumptionInfo
  onChange: (patch: Partial<ConsumptionInfo>) => void
}

export default function ConsumptionForm({ consumption, onChange }: Props) {
  return (
    <section className="form-section">
      <h2 className="form-section__title">
        <span className="form-section__number">2</span>Consommation actuelle
      </h2>
      <p className="form-section__hint">À relever sur la facture réelle du client.</p>
      <div className="field-grid">
        <div className="field field--full">
          <label>
            Consommation annuelle (kWh) <span className="required">*</span>
          </label>
          <input
            type="number"
            min={0}
            value={consumption.annualConsumptionKwh}
            onChange={(e) => onChange({ annualConsumptionKwh: parseOptionalNumber(e.target.value) })}
            placeholder="ex. 8500"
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
        </div>
      </div>
    </section>
  )
}
