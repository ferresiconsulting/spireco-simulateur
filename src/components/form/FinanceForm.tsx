import type { BatteryMode, FinanceInfo } from '../../types'
import { parseOptionalNumber } from '../../lib/numberInput'

interface Props {
  finance: FinanceInfo
  batteryMode: BatteryMode
  hasExistingPv: boolean
  additionalKitKwc: number
  heatPump: boolean
  hotWaterThermo: boolean
  onChange: (patch: Partial<FinanceInfo>) => void
}

export default function FinanceForm({
  finance,
  batteryMode,
  hasExistingPv,
  additionalKitKwc,
  heatPump,
  hotWaterThermo,
  onChange,
}: Props) {
  return (
    <section className="form-section">
      <h2 className="form-section__title">
        <span className="form-section__number">5</span>Paramètres financiers
      </h2>
      <p className="form-section__hint">Prix total TTC posé (pas un prix au kWc/kWh) — dépend de la grille tarifaire du commercial.</p>
      <div className="field-grid">
        {!hasExistingPv && (
          <div className="field field--full">
            <label>
              Prix du kit PV posé (€ TTC) <span className="required">*</span>
            </label>
            <input
              type="number"
              min={0}
              value={finance.kitInstalledPrice}
              onChange={(e) => onChange({ kitInstalledPrice: parseOptionalNumber(e.target.value) })}
              placeholder="ex. 15900"
            />
          </div>
        )}
        {batteryMode === 'physique' && (
          <div className="field field--full">
            <label>
              Prix de la batterie posée (€ TTC) <span className="required">*</span>
            </label>
            <input
              type="number"
              min={0}
              value={finance.batteryInstalledPrice}
              onChange={(e) => onChange({ batteryInstalledPrice: parseOptionalNumber(e.target.value) })}
              placeholder="ex. 9900"
            />
          </div>
        )}
        {batteryMode === 'virtuelle' && (
          <div className="field field--full">
            <label>Abonnement batterie virtuelle (€ TTC / mois)</label>
            <input
              type="number"
              min={0}
              step={0.5}
              value={finance.batteryVirtualMonthlyFee}
              onChange={(e) => onChange({ batteryVirtualMonthlyFee: Number(e.target.value) })}
              placeholder="ex. 13"
            />
          </div>
        )}
        {hasExistingPv && additionalKitKwc > 0 && (
          <div className="field field--full">
            <label>
              Prix du kit complémentaire posé (€ TTC) — {additionalKitKwc} kWc en plus
              <span className="required">*</span>
            </label>
            <input
              type="number"
              min={0}
              value={finance.additionalKitInstalledPrice}
              onChange={(e) => onChange({ additionalKitInstalledPrice: parseOptionalNumber(e.target.value) })}
              placeholder="ex. 7900"
            />
          </div>
        )}
        {hasExistingPv && additionalKitKwc > 0 && (
          <div className="field">
            <label>Aides kit complémentaire (€)</label>
            <input
              type="number"
              min={0}
              value={finance.additionalKitSubsidies}
              onChange={(e) => onChange({ additionalKitSubsidies: Number(e.target.value) })}
            />
          </div>
        )}
        {!hasExistingPv && (
          <div className="field">
            <label>Aides PV / subventions (€)</label>
            <input
              type="number"
              min={0}
              value={finance.subsidies}
              onChange={(e) => onChange({ subsidies: Number(e.target.value) })}
            />
          </div>
        )}
        {batteryMode !== 'aucune' && (
          <div className="field">
            <label>Aides batterie (€)</label>
            <input
              type="number"
              min={0}
              value={finance.batterySubsidies}
              onChange={(e) => onChange({ batterySubsidies: Number(e.target.value) })}
            />
          </div>
        )}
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
      <div className="checkbox-row">
        <input
          type="checkbox"
          id="financingEnabled"
          checked={finance.financingEnabled}
          onChange={(e) => onChange({ financingEnabled: e.target.checked })}
        />
        <label htmlFor="financingEnabled">Afficher une simulation de financement (indicative)</label>
      </div>
      {finance.financingEnabled && (
        <div className="field-grid">
          <div className="field">
            <label>Durée du financement (années)</label>
            <input
              type="number"
              min={1}
              value={finance.loanDurationYears}
              onChange={(e) => onChange({ loanDurationYears: Number(e.target.value) })}
            />
          </div>
          <div className="field">
            <label>Taux d'intérêt annuel (%)</label>
            <input
              type="number"
              min={0}
              step={0.1}
              value={finance.loanRateAnnualPercent}
              onChange={(e) => onChange({ loanRateAnnualPercent: Number(e.target.value) })}
            />
          </div>
        </div>
      )}

      {(heatPump || hotWaterThermo) && (
        <>
          <p className="form-section__hint" style={{ marginTop: 12 }}>
            Économies estimées PAC / eau chaude thermodynamique — à partir de la facture actuelle du poste
            concerné (chauffage / ECS, distincte de la facture électrique) et d'un taux usuel du marché, à
            ajuster selon le cas du client.
          </p>
          <div className="field-grid">
            {heatPump && (
              <>
                <div className="field">
                  <label>Facture chauffage actuelle (€ TTC/an)</label>
                  <input
                    type="number"
                    min={0}
                    value={finance.heatPumpCurrentAnnualCost}
                    onChange={(e) => onChange({ heatPumpCurrentAnnualCost: parseOptionalNumber(e.target.value) })}
                    placeholder="ex. 1800"
                  />
                </div>
                <div className="field">
                  <label>Économie estimée avec la PAC (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={finance.heatPumpSavingsPercent}
                    onChange={(e) => onChange({ heatPumpSavingsPercent: Number(e.target.value) })}
                  />
                </div>
              </>
            )}
            {hotWaterThermo && (
              <>
                <div className="field">
                  <label>Facture eau chaude actuelle (€ TTC/an)</label>
                  <input
                    type="number"
                    min={0}
                    value={finance.hotWaterCurrentAnnualCost}
                    onChange={(e) => onChange({ hotWaterCurrentAnnualCost: parseOptionalNumber(e.target.value) })}
                    placeholder="ex. 450"
                  />
                </div>
                <div className="field">
                  <label>Économie estimée avec le ballon thermo (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={finance.hotWaterSavingsPercent}
                    onChange={(e) => onChange({ hotWaterSavingsPercent: Number(e.target.value) })}
                  />
                </div>
              </>
            )}
          </div>
        </>
      )}
    </section>
  )
}
