import { forwardRef } from 'react'
import type { CSSProperties } from 'react'
import type { CalculationResult, ReportData } from '../../types'
import { formatKwh } from '../../lib/numberInput'
import { computeMonthlyProduction } from '../../calculations/monthlyProfile'
import ReportFooter from './ReportFooter'

interface Props {
  data: ReportData
  calculation?: CalculationResult
  style?: CSSProperties
}

const BILL_BREAKDOWN = [
  { label: 'Chauffage', pct: 68, color: 'var(--navy)' },
  { label: 'Eau chaude sanitaire', pct: 15, color: 'var(--orange)' },
  { label: 'Électroménager', pct: 12, color: 'var(--green)' },
  { label: 'Autre', pct: 5, color: 'var(--card-2)' },
]

const MONTHLY_BAR_MAX_HEIGHT = 64

const ContextPage = forwardRef<HTMLDivElement, Props>(({ data, calculation, style }, ref) => {
  let cumulative = 0
  const gradientStops = BILL_BREAKDOWN.map((seg) => {
    const from = cumulative
    cumulative += seg.pct
    return `${seg.color} ${from}% ${cumulative}%`
  }).join(', ')

  const annualProduction = calculation?.energy?.production ?? null
  const monthlyProfile = computeMonthlyProduction(data.roof.region, annualProduction ?? 0)
  const peakPct = Math.max(...monthlyProfile.map((m) => m.pct))

  return (
    <div className="report-page context-page" ref={ref} style={style}>
      <div className="report-page__eyebrow">Le contexte 2026</div>
      <h2 className="section-title" style={{ marginTop: 8, marginBottom: 24 }}>
        Comprendre où va votre argent — et ce qui change cette année
      </h2>

      <div className="context-block">
        <h3 className="section-title" style={{ fontSize: 15 }}>
          Le constat
        </h3>
        <p className="section-subtitle">Répartition moyenne d'une facture d'énergie résidentielle en France.</p>
        <div className="donut-row">
          <div className="donut" style={{ background: `conic-gradient(${gradientStops})` }}>
            <div className="donut__hole">
              <span className="donut__hole-value">83 %</span>
              <span className="donut__hole-label">Chauffage + eau chaude</span>
            </div>
          </div>
          <ul className="donut-legend">
            {BILL_BREAKDOWN.map((seg) => (
              <li key={seg.label}>
                <span className="donut-legend__dot" style={{ background: seg.color }} />
                <span>{seg.label}</span>
                <span className="donut-legend__pct">{seg.pct} %</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="callout callout--light">
          Chauffage et eau chaude représentent à eux seuls <strong>jusqu'à 85 % de la facture</strong>. C'est donc là
          qu'un changement d'équipement — production d'électricité solaire en tête — a le plus d'impact réel sur votre
          budget énergie.
        </div>
      </div>

      <div className="context-block">
        <h3 className="section-title" style={{ fontSize: 15 }}>
          Ce qui change en 2026
        </h3>
        <p className="section-subtitle">Trois évolutions réglementaires à connaître avant de se décider.</p>
        <div className="context-block__stats">
          <div className="stat-card">
            <div className="stat-card__value">1,1 c€/kWh</div>
            <div className="stat-card__label">Tarif de rachat du surplus</div>
          </div>
          <div className="stat-card">
            <div className="stat-card__value">Supprimée</div>
            <div className="stat-card__label">Prime à l'autoconsommation</div>
          </div>
          <div className="stat-card">
            <div className="stat-card__value">Simplifié</div>
            <div className="stat-card__label">Parcours administratif</div>
          </div>
        </div>
        <div className="callout callout--dark">
          Ce n'est pas une mauvaise nouvelle : c'est un <strong>signal clair</strong>. Avec un tarif de rachat plus
          faible, la valeur ne vient plus de la revente mais de <strong>l'autoconsommation</strong>. Basculer vers un
          système solaire + batterie taillé pour consommer sa propre production, maintenant, est la stratégie la plus
          rentable.
        </div>
      </div>

      <div className="context-block">
        <h3 className="section-title" style={{ fontSize: 15 }}>
          Profil de production solaire — région {data.roof.region}
        </h3>
        <p className="section-subtitle">
          Répartition mensuelle d'une production photovoltaïque en région {data.roof.region}
          {annualProduction !== null ? ` — ${formatKwh(annualProduction)} estimés sur l'année` : ''}.
        </p>
        <div className="monthly-chart">
          {monthlyProfile.map((m, i) => (
            <div className="monthly-chart__col" key={i}>
              <div
                className="monthly-chart__bar"
                style={{
                  height: (m.pct / peakPct) * MONTHLY_BAR_MAX_HEIGHT,
                  background: m.pct === peakPct ? 'var(--orange)' : 'var(--green)',
                }}
              />
              <div className="monthly-chart__label">{m.label}</div>
            </div>
          ))}
        </div>
        <p className="context-block__note">
          Courbe régionale (PVGIS, moyenne 2005-2020, toiture Sud à 30°) — hors ombrage spécifique à votre toiture,
          à ajuster selon l'étude de site.
        </p>
      </div>

      <ReportFooter pageNumber={2} />
    </div>
  )
})

ContextPage.displayName = 'ContextPage'
export default ContextPage
