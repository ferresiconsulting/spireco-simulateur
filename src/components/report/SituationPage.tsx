import { forwardRef } from 'react'
import type { CSSProperties } from 'react'
import type { CalculationResult, ReportData } from '../../types'
import { formatEuro, formatNumber } from '../../lib/numberInput'
import { computeOfferBreakdown } from '../../calculations/pricing'
import ReportFooter from './ReportFooter'

interface Props {
  data: ReportData
  calculation: CalculationResult
  style?: CSSProperties
}

const CHART_W = 680
const CHART_H = 155
const PAD_L = 46
const PAD_R = 16
const PAD_T = 14
const PAD_B = 24
const PLOT_W = CHART_W - PAD_L - PAD_R
const PLOT_H = CHART_H - PAD_T - PAD_B

const SituationPage = forwardRef<HTMLDivElement, Props>(({ data, calculation, style }, ref) => {
  const { system } = data
  const { financial, financialWithExtraPanels, suggestedAdditionalKitKwc } = calculation

  const solutionParts: string[] = system.hasExistingPv
    ? [`Panneaux existants ${system.kitKwc} kWc`]
    : [`Kit PV ${system.kitKwc} kWc`]
  if (system.batteryMode === 'physique') solutionParts.push(`Batterie physique ${system.batteryKwh} kWh`)
  if (system.batteryMode === 'virtuelle') solutionParts.push('Batterie virtuelle (abonnement)')
  if (system.heatPump) solutionParts.push('Pompe à chaleur')
  if (system.hotWaterThermo) solutionParts.push('Eau chaude thermodynamique')

  const milestones = financial ? financial.projection.filter((p) => [1, 5, 10, 15, 20].includes(p.year)) : []

  // Client déjà équipé : le kit existant n'apparaît pas dans l'offre (prix à
  // 0, cf. computeOfferBreakdown qui ignore les lignes à 0€) et seule l'aide
  // batterie dédiée s'applique, pas l'aide PV neuf.
  const subsidiesForOffer = system.hasExistingPv ? data.finance.batterySubsidies : data.finance.subsidies
  const offer = financial
    ? computeOfferBreakdown({
        kitKwc: system.kitKwc,
        kitInstalledPrice: system.hasExistingPv ? 0 : (data.finance.kitInstalledPrice as number),
        batteryInstalledPrice: system.batteryMode === 'physique' ? (data.finance.batteryInstalledPrice as number) : 0,
        subsidies: subsidiesForOffer,
      })
    : null

  let chartSvg: JSX.Element | null = null
  if (financial) {
    const maxValue = Math.max(financial.totalSaving20y, financial.installationCost) * 1.08 || 1
    const xForYear = (year: number) => PAD_L + ((year - 1) / 19) * PLOT_W
    const yForValue = (value: number) => PAD_T + PLOT_H - (Math.max(0, value) / maxValue) * PLOT_H

    const points = financial.projection.map((p) => `${xForYear(p.year)},${yForValue(p.cumulativeSaving)}`).join(' ')
    const costY = yForValue(financial.installationCost)
    const roiX = financial.roiYears !== null ? xForYear(Math.min(20, Math.max(1, financial.roiYears))) : null
    const roiY = financial.roiYears !== null ? yForValue(financial.installationCost) : null

    chartSvg = (
      <svg width={CHART_W} height={CHART_H} viewBox={`0 0 ${CHART_W} ${CHART_H}`}>
        <line x1={PAD_L} y1={PAD_T} x2={PAD_L} y2={PAD_T + PLOT_H} stroke="var(--border)" strokeWidth={1} />
        <line x1={PAD_L} y1={PAD_T + PLOT_H} x2={CHART_W - PAD_R} y2={PAD_T + PLOT_H} stroke="var(--border)" strokeWidth={1} />

        <line
          x1={PAD_L}
          y1={costY}
          x2={CHART_W - PAD_R}
          y2={costY}
          stroke="var(--slate)"
          strokeWidth={1.2}
          strokeDasharray="4 4"
        />
        <text x={CHART_W - PAD_R} y={costY - 6} fontSize={10} fill="var(--slate)" textAnchor="end">
          {system.hasExistingPv ? 'Coût batterie' : 'Coût installation'} — {formatEuro(financial.installationCost)}
        </text>

        <polyline points={points} fill="none" stroke="var(--green)" strokeWidth={2.5} />

        {roiX !== null && roiY !== null && (
          <>
            <circle cx={roiX} cy={roiY} r={4.5} fill="var(--orange)" stroke="var(--white)" strokeWidth={1.5} />
            <text x={roiX} y={roiY - 12} fontSize={10} fontWeight={700} fill="var(--orange)" textAnchor="middle">
              Retour sur investissement
            </text>
          </>
        )}

        {[1, 5, 10, 15, 20].map((year) => (
          <text key={year} x={xForYear(year)} y={CHART_H - 8} fontSize={10} fill="var(--slate)" textAnchor="middle">
            {year}a
          </text>
        ))}
      </svg>
    )
  }

  return (
    <div className="report-page finance-page" ref={ref} style={style}>
      <div className="report-page__eyebrow">Votre situation</div>
      <h2 className="section-title" style={{ marginTop: 8, marginBottom: 4 }}>
        Simulation financière
      </h2>
      <p className="section-subtitle">Projection basée sur votre consommation réelle et votre grille tarifaire.</p>

      {!financial ? (
        <div className="empty-state">
          {system.hasExistingPv
            ? 'À compléter : renseignez le prix de la batterie pour générer la simulation financière.'
            : 'À compléter : renseignez le prix du kit PV et de la batterie pour générer la simulation financière.'}
        </div>
      ) : (
        <>
          <div className="dashboard-grid">
            <div className="dash-card">
              <div className="dash-card__label">
                {system.hasExistingPv ? 'Facture actuelle (avec PV, sans batterie)' : 'Facture annuelle actuelle'}
              </div>
              <div className="dash-card__value">{formatEuro(financial.currentInvoice)}</div>
            </div>
            <div className="dash-card dash-card--green">
              <div className="dash-card__label">
                {system.hasExistingPv ? 'Économie annuelle apportée par la batterie' : 'Économie annuelle estimée'}
              </div>
              <div className="dash-card__value">{formatEuro(financial.year1Saving)}</div>
            </div>
            <div className="dash-card">
              <div className="dash-card__label">{system.hasExistingPv ? 'Nouvelle facture avec batterie' : 'Nouvelle facture estimée'}</div>
              <div className="dash-card__value">{formatEuro(financial.newInvoice)}</div>
            </div>
            <div className="dash-card">
              <div className="dash-card__label">{system.hasExistingPv ? 'Investissement batterie' : 'Investissement estimé'}</div>
              <div className="dash-card__value">{formatEuro(financial.installationCost)}</div>
            </div>
            {financial.annualServiceFee > 0 && (
              <div className="dash-card">
                <div className="dash-card__label">Abonnement batterie virtuelle</div>
                <div className="dash-card__value">{formatEuro(financial.annualServiceFee / 12)} / mois</div>
              </div>
            )}
            {financial.equipmentYear1Saving > 0 && (
              <div className="dash-card dash-card--green">
                <div className="dash-card__label">Économie PAC / eau chaude thermo. (an 1)</div>
                <div className="dash-card__value">{formatEuro(financial.equipmentYear1Saving)}</div>
              </div>
            )}
            <div className="dash-card dash-card--orange dash-card--full">
              <div>
                <div className="dash-card__label">Retour sur investissement</div>
                <div className="dash-card__value">
                  {financial.roiYears !== null ? `${formatNumber(financial.roiYears, 1)} ans` : 'Non atteint sur 20 ans'}
                </div>
              </div>
            </div>
            {financial.monthlyPayment !== null ? (
              <>
                <div className="dash-card">
                  <div className="dash-card__label">Solution(s) proposée(s)</div>
                  <div className="dash-card__value" style={{ fontSize: 13 }}>{solutionParts.join(' · ')}</div>
                </div>
                <div className="dash-card">
                  <div className="dash-card__label">Mensualité indicative*</div>
                  <div className="dash-card__value">{formatEuro(financial.monthlyPayment)} / mois</div>
                </div>
              </>
            ) : (
              <div className="dash-card dash-card--full">
                <div className="dash-card__label">Solution(s) proposée(s)</div>
                <div className="dash-card__value" style={{ fontSize: 14 }}>{solutionParts.join(' · ')}</div>
              </div>
            )}
          </div>

          {offer && offer.lines.length > 0 && (
            <>
              <h3 className="section-title" style={{ fontSize: 14, marginTop: 4 }}>
                Détail de l'offre
              </h3>
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Poste</th>
                    <th className="num">Prix HT</th>
                    <th className="num">TVA</th>
                    <th className="num">Prix TTC</th>
                  </tr>
                </thead>
                <tbody>
                  {offer.lines.map((line) => (
                    <tr key={line.label}>
                      <td>{line.label}</td>
                      <td className="num">{formatEuro(line.ht)}</td>
                      <td className="num">{formatEuro(line.tva)} ({line.tvaRatePercent}%)</td>
                      <td className="num">{formatEuro(line.ttc)}</td>
                    </tr>
                  ))}
                  <tr>
                    <td><strong>Total</strong></td>
                    <td className="num">{formatEuro(offer.totalHt)}</td>
                    <td className="num">{formatEuro(offer.totalTva)}</td>
                    <td className="num">{formatEuro(offer.totalTtc)}</td>
                  </tr>
                  {subsidiesForOffer > 0 && (
                    <tr>
                      <td>{system.hasExistingPv ? 'Aide batterie' : 'Aides / subventions'}</td>
                      <td className="num" colSpan={2}></td>
                      <td className="num">– {formatEuro(subsidiesForOffer)}</td>
                    </tr>
                  )}
                  <tr>
                    <td><strong>Coût net</strong></td>
                    <td className="num" colSpan={2}></td>
                    <td className="num"><strong>{formatEuro(offer.netAfterSubsidies)}</strong></td>
                  </tr>
                </tbody>
              </table>
              <p className="context-block__note">
                TVA indicative : 10% ≤3 kWc / 20% au-delà (kit), 20% (batterie) — à valider avant diffusion.
              </p>
            </>
          )}

          <div className="finance-chart-wrap">{chartSvg}</div>

          <table className="report-table">
            <thead>
              <tr>
                <th>Horizon</th>
                <th className="num">{system.hasExistingPv ? 'Facture avant batterie' : 'Facture sans PV'}</th>
                <th className="num">Économie annuelle</th>
                <th className="num">Économie cumulée</th>
              </tr>
            </thead>
            <tbody>
              {milestones.map((m) => (
                <tr key={m.year}>
                  <td>{m.year} ans</td>
                  <td className="num">{formatEuro(m.invoiceWithoutPV)}</td>
                  <td className="num">{formatEuro(m.yearlySaving)}</td>
                  <td className="num">{formatEuro(m.cumulativeSaving)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="finance-final-row">
            <div className="callout callout--light">
              <strong>Économies cumulées sur 20 ans :</strong> {formatEuro(financial.totalSaving20y)}
            </div>
            <div className="callout callout--light">
              <strong>Gain net sur 20 ans :</strong> {formatEuro(financial.netGain20y)}
            </div>
          </div>

          {financialWithExtraPanels && (
            <>
              <h3 className="section-title" style={{ fontSize: 14, marginTop: 16 }}>
                Avec ou sans les {suggestedAdditionalKitKwc} kWc de panneaux en plus ?
              </h3>
              <p className="section-subtitle">
                Même point de départ (facture actuelle avec vos panneaux existants, sans batterie) — comparaison de
                ce qu'apportent les deux options.
              </p>
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Option</th>
                    <th className="num">Investissement</th>
                    <th className="num">Économie annuelle</th>
                    <th className="num">Nouvelle facture</th>
                    <th className="num">Retour sur invest.</th>
                    <th className="num">Gain net 20 ans</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Batterie seule ({system.batteryKwh} kWh)</td>
                    <td className="num">{formatEuro(financial.installationCost)}</td>
                    <td className="num">{formatEuro(financial.year1Saving)}</td>
                    <td className="num">{formatEuro(financial.newInvoice)}</td>
                    <td className="num">
                      {financial.roiYears !== null ? `${formatNumber(financial.roiYears, 1)} ans` : 'Non atteint (20 ans)'}
                    </td>
                    <td className="num">{formatEuro(financial.netGain20y)}</td>
                  </tr>
                  <tr>
                    <td>
                      Batterie + {suggestedAdditionalKitKwc} kWc en plus
                    </td>
                    <td className="num">{formatEuro(financialWithExtraPanels.installationCost)}</td>
                    <td className="num">{formatEuro(financialWithExtraPanels.year1Saving)}</td>
                    <td className="num">{formatEuro(financialWithExtraPanels.newInvoice)}</td>
                    <td className="num">
                      {financialWithExtraPanels.roiYears !== null
                        ? `${formatNumber(financialWithExtraPanels.roiYears, 1)} ans`
                        : 'Non atteint (20 ans)'}
                    </td>
                    <td className="num">{formatEuro(financialWithExtraPanels.netGain20y)}</td>
                  </tr>
                </tbody>
              </table>
              <p className="context-block__note">
                Les deux lignes partent de la même facture actuelle (
                {formatEuro(financial.currentInvoice)}) — seul change ce qui est ajouté à l'installation existante.
              </p>
            </>
          )}
        </>
      )}

      <ReportFooter
        pageNumber={5}
        note={
          financial?.monthlyPayment !== null && financial?.monthlyPayment !== undefined
            ? `Projection sur 20 ans basée sur une hausse du prix de l'électricité et une dégradation des panneaux définies dans le formulaire. *Mensualité indicative sur ${data.finance.loanDurationYears} ans à ${data.finance.loanRateAnnualPercent} % — simulation non contractuelle, hors conditions d'octroi.`
            : "Projection sur 20 ans basée sur une hausse du prix de l'électricité et une dégradation des panneaux définies dans le formulaire. À affiner selon l'évolution réelle des tarifs."
        }
      />
    </div>
  )
})

SituationPage.displayName = 'SituationPage'
export default SituationPage
