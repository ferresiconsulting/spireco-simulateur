import { forwardRef } from 'react'
import type { CSSProperties } from 'react'
import type { CalculationResult, ReportData } from '../../types'
import { formatEuro, formatKwh, formatNumber, formatPercent } from '../../lib/numberInput'
import ReportFooter from './ReportFooter'
import CompassIcon from './CompassIcon'

interface Props {
  data: ReportData
  calculation: CalculationResult
  style?: CSSProperties
}

const BAR_HEIGHT = 110
// Source : ADEME, Base Carbone — facteur d'émission moyen du mix électrique français (~56 gCO2/kWh).
const CO2_FACTOR_KG_PER_KWH = 0.056
// Équivalences pédagogiques, ordres de grandeur usuels (non spécifiques au dossier client) :
// - ADEME, émissions moyennes du parc automobile roulant français (~193 gCO2/km, thermique, toutes générations).
// - Absorption annuelle d'un arbre adulte en croissance : ~25 kg de CO2/an (estimation courante, variable selon l'essence et l'âge).
const CAR_EMISSION_G_PER_KM = 193
const TREE_ABSORPTION_KG_PER_YEAR = 25

const AnalysisPage = forwardRef<HTMLDivElement, Props>(({ data, calculation, style }, ref) => {
  const { client, system, consumption, finance, roof } = data
  const { energy, hasConsumptionData, panelsCount } = calculation
  const annualConsumptionKwh = typeof consumption.annualConsumptionKwh === 'number' ? consumption.annualConsumptionKwh : 0
  const pricePerKwh = typeof consumption.pricePerKwh === 'number' ? consumption.pricePerKwh : 0
  const buybackRate = finance.buybackRateCents / 100

  const currentInvoice = hasConsumptionData ? annualConsumptionKwh * pricePerKwh : 0

  const co2AvoidedKgPerYear = energy ? energy.production * CO2_FACTOR_KG_PER_KWH : 0
  const carKmEquivalent = (co2AvoidedKgPerYear * 1000) / CAR_EMISSION_G_PER_KM
  const treesEquivalent = co2AvoidedKgPerYear / TREE_ABSORPTION_KG_PER_YEAR

  let analysisText = ''
  if (energy) {
    const productionCoversNeeds = energy.production >= annualConsumptionKwh * 0.9
    if (productionCoversNeeds) {
      analysisText = `Avec une production annuelle estimée à ${formatKwh(energy.production)}, quasiment équivalente à vos besoins (${formatKwh(annualConsumptionKwh)}), l'enjeu n'est pas la quantité d'énergie produite mais sa valorisation. Sans stockage, seule une fraction de cette production serait directement autoconsommée (${formatPercent(energy.selfConsoRateNoBattery)} du total produit). Avec une batterie de ${system.batteryKwh} kWh, votre taux d'autoproduction grimpe à ${formatPercent(energy.selfProductionRateWithBattery)}, contre 0 % aujourd'hui.`
    } else {
      const coverageRate = annualConsumptionKwh > 0 ? energy.production / annualConsumptionKwh : 0
      analysisText = `Le kit de ${system.kitKwc} kWc proposé couvre environ ${formatPercent(coverageRate)} de vos besoins annuels (${formatKwh(annualConsumptionKwh)}). Avec la batterie de ${system.batteryKwh} kWh, votre taux d'autoproduction atteint ${formatPercent(energy.selfProductionRateWithBattery)}, contre 0 % aujourd'hui. Le solde, soit ${formatKwh(energy.importedWithBattery)} par an, restera importé du réseau.`
    }
  }

  const scenarios = energy
    ? [
        {
          label: 'Actuel\n(sans installation)',
          self: 0,
          imported: annualConsumptionKwh,
          invoice: currentInvoice,
        },
        {
          label: 'PV seul',
          self: energy.selfConsoDirect,
          imported: energy.importedNoBattery,
          invoice: energy.importedNoBattery * pricePerKwh - energy.exportedNoBattery * buybackRate,
        },
        {
          label: 'PV + batterie',
          self: energy.selfConsoWithBattery,
          imported: energy.importedWithBattery,
          invoice: energy.importedWithBattery * pricePerKwh - energy.exportedWithBattery * buybackRate,
        },
      ]
    : []

  return (
    <div className="report-page analysis-page" ref={ref} style={style}>
      <div className="analysis-header">
        <div>
          <div className="report-page__eyebrow">Analyse & système recommandé</div>
          <div className="analysis-header__name">{`${client.firstName} ${client.lastName}`.trim() || 'Dossier client'}</div>
        </div>
        <div className="analysis-header__meta">{client.postalCode} {client.city}</div>
      </div>

      {!hasConsumptionData || !energy ? (
        <div className="empty-state">
          À compléter : renseignez la consommation annuelle et le prix du kWh du client pour générer l'analyse et le
          dimensionnement.
        </div>
      ) : (
        <>
          <div className="analysis-columns">
            <div className="info-block">
              <div className="info-block__title">Situation actuelle</div>
              <div className="info-row">
                <span>Consommation annuelle</span>
                <span className="info-row__value">{formatKwh(annualConsumptionKwh)}</span>
              </div>
              <div className="info-row">
                <span>Facture annuelle actuelle</span>
                <span className="info-row__value">{formatEuro(currentInvoice)}</span>
              </div>
              <div className="info-row">
                <span>Dépendance au réseau</span>
                <span className="info-row__value">100 %</span>
              </div>
            </div>
            <div className="info-block">
              <div className="info-block__title">Système photovoltaïque recommandé</div>
              <div className="info-row">
                <span>Puissance du kit</span>
                <span className="info-row__value">{system.kitKwc} kWc</span>
              </div>
              <div className="info-row">
                <span>Nombre de panneaux</span>
                <span className="info-row__value">{panelsCount} × 500 Wc</span>
              </div>
              <div className="info-row">
                <span>Production annuelle estimée</span>
                <span className="info-row__value">{formatKwh(energy.production)}</span>
              </div>
              <div className="info-row">
                <span>Batterie</span>
                <span className="info-row__value">{system.batteryKwh} kWh</span>
              </div>
              <div className="info-row">
                <span>Orientation toiture</span>
                <span className="info-row__value info-row__value--icon">
                  <CompassIcon orientation={roof.orientation} />
                  {roof.orientation}
                </span>
              </div>
            </div>
          </div>

          <div className="rate-row">
            <div className="rate-card">
              <div className="rate-card__value">{formatPercent(energy.selfConsoRateNoBattery)}</div>
              <div className="rate-card__label">Taux d'autoconsommation (sans batterie)</div>
            </div>
            <div className="rate-card">
              <div className="rate-card__value">{formatPercent(energy.selfProductionRateWithBattery)}</div>
              <div className="rate-card__label">Taux d'autoproduction (avec batterie)</div>
            </div>
            <div className="rate-card">
              <div className="rate-card__value">{formatKwh(energy.importedWithBattery)}</div>
              <div className="rate-card__label">Reste importé (avec batterie)</div>
            </div>
            <div className="rate-card">
              <div className="rate-card__value">{formatNumber(co2AvoidedKgPerYear, 0)} kg</div>
              <div className="rate-card__label">CO₂ évité par an</div>
            </div>
          </div>

          <div className="callout callout--light" style={{ marginBottom: 16 }}>
            Soit l'équivalent d'environ <strong>{formatNumber(carKmEquivalent, 0)} km parcourus en voiture</strong> ou
            de <strong>{formatNumber(treesEquivalent, 0)} arbres</strong> dont l'absorption annuelle serait
            nécessaire pour capter la même quantité de CO₂ — chaque année, sur toute la durée de vie de
            l'installation.
          </div>

          <p className="analysis-text">{analysisText}</p>

          <ul className="reco-list">
            <li>Kit photovoltaïque {system.kitKwc} kWc ({panelsCount} panneaux de 500 Wc)</li>
            <li>Batterie de stockage {system.batteryKwh} kWh</li>
            {system.heatPump && <li>Pompe à chaleur en complément, pour réduire le poste chauffage</li>}
            {system.hotWaterThermo && <li>Eau chaude thermodynamique, pour réduire le poste eau chaude sanitaire</li>}
          </ul>

          <h3 className="section-title" style={{ fontSize: 14 }}>
            Comparatif des scénarios
          </h3>
          <div className="legend-row">
            <span><span className="legend-dot" style={{ background: 'var(--green)' }} />Autoconsommé</span>
            <span><span className="legend-dot" style={{ background: 'var(--blue-seg)' }} />Importé du réseau</span>
          </div>
          <div className="scenario-chart">
            {scenarios.map((s) => {
              const total = s.self + s.imported || 1
              const selfHeight = (s.self / total) * BAR_HEIGHT
              const importHeight = (s.imported / total) * BAR_HEIGHT
              return (
                <div className="scenario-chart__col" key={s.label}>
                  <div className="scenario-chart__bar" style={{ height: BAR_HEIGHT }}>
                    <div className="scenario-chart__seg--grid" style={{ height: importHeight }} />
                    <div className="scenario-chart__seg--self" style={{ height: selfHeight }} />
                  </div>
                  <div className="scenario-chart__label">
                    {s.label.split('\n').map((line) => (
                      <div key={line}>{line}</div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>

          <table className="report-table">
            <thead>
              <tr>
                <th>Scénario</th>
                <th className="num">Autoconsommé</th>
                <th className="num">Importé</th>
                <th className="num">Facture annuelle</th>
              </tr>
            </thead>
            <tbody>
              {scenarios.map((s) => (
                <tr key={s.label}>
                  <td>{s.label.replace('\n', ' ')}</td>
                  <td className="num">{formatKwh(s.self)}</td>
                  <td className="num">{formatKwh(s.imported)}</td>
                  <td className="num">{formatEuro(Math.max(0, s.invoice))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      <ReportFooter
        pageNumber={3}
        note="Estimations basées sur votre consommation déclarée, un rendement de charge/décharge batterie de ~90 % et le facteur d'émission moyen du mix électrique français (ADEME, ~56 gCO₂/kWh). Équivalences à titre indicatif : ~193 gCO₂/km (ADEME, parc automobile thermique moyen), ~25 kg de CO₂ absorbés par an et par arbre adulte."
      />
    </div>
  )
})

AnalysisPage.displayName = 'AnalysisPage'
export default AnalysisPage
