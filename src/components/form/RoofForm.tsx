import type { Orientation, Region, RoofInfo } from '../../types'
import { parseOptionalNumber } from '../../lib/numberInput'

interface Props {
  roof: RoofInfo
  onChange: (patch: Partial<RoofInfo>) => void
  roofExceeded: boolean
  maxKwc: number | null
}

const REGIONS: { value: Region; label: string }[] = [
  { value: 'PACA', label: 'PACA (~1500 kWh/kWc/an)' },
  { value: 'AURA', label: 'AURA (~1300 kWh/kWc/an)' },
]

const ORIENTATIONS: { value: Orientation; label: string }[] = [
  { value: 'Sud', label: 'Sud' },
  { value: 'Sud-Est/Sud-Ouest', label: 'Sud-Est / Sud-Ouest' },
  { value: 'Est/Ouest', label: 'Est / Ouest' },
  { value: 'Nord', label: 'Nord' },
]

export default function RoofForm({ roof, onChange, roofExceeded, maxKwc }: Props) {
  return (
    <section className="form-section">
      <h2 className="form-section__title">
        <span className="form-section__number">3</span>Toiture
      </h2>
      <div className="field-grid">
        <div className="field field--full">
          <label>Région</label>
          <select value={roof.region} onChange={(e) => onChange({ region: e.target.value as Region })}>
            {REGIONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field field--full">
          <label>Orientation</label>
          <select value={roof.orientation} onChange={(e) => onChange({ orientation: e.target.value as Orientation })}>
            {ORIENTATIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field field--full">
          <label>Surface toiture disponible (m²) — optionnel</label>
          <input
            type="number"
            min={0}
            value={roof.roofSurface}
            onChange={(e) => onChange({ roofSurface: parseOptionalNumber(e.target.value) })}
            placeholder="ex. 45"
          />
          {roofExceeded && maxKwc !== null && (
            <span className="field-note field-note--warn">
              ⚠ Le kit dépasse la surface disponible (≈ {maxKwc} kWc max).
            </span>
          )}
        </div>
      </div>
    </section>
  )
}
