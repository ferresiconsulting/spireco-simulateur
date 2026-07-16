import type { SystemInfo } from '../../types'
import { BATTERY_SIZES, KIT_SIZES } from '../../calculations/sizing'

interface Props {
  system: SystemInfo
  onKitChange: (value: number) => void
  onBatteryChange: (value: number) => void
  onSystemChange: (patch: Partial<Pick<SystemInfo, 'heatPump' | 'hotWaterThermo'>>) => void
}

export default function SystemForm({ system, onKitChange, onBatteryChange, onSystemChange }: Props) {
  return (
    <section className="form-section">
      <h2 className="form-section__title">
        <span className="form-section__number">4</span>Système recommandé
      </h2>
      <div className="field-grid">
        <div className="field field--full">
          <label>
            Kit PV (kWc)
            {system.kitAuto && <span className="auto-badge">Auto</span>}
          </label>
          <select value={system.kitKwc} onChange={(e) => onKitChange(Number(e.target.value))}>
            {KIT_SIZES.map((size) => (
              <option key={size} value={size}>
                {size} kWc
              </option>
            ))}
          </select>
        </div>
        <div className="field field--full">
          <label>
            Batterie (kWh)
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
