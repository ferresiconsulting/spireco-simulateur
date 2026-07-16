import { forwardRef } from 'react'
import type { CSSProperties } from 'react'

interface Props {
  style?: CSSProperties
}

const ContextPage = forwardRef<HTMLDivElement, Props>(({ style }, ref) => {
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
        <div className="context-block__stats">
          <div className="stat-card">
            <div className="stat-card__value">66-70 %</div>
            <div className="stat-card__label">Chauffage</div>
          </div>
          <div className="stat-card">
            <div className="stat-card__value">11-20 %</div>
            <div className="stat-card__label">Eau chaude sanitaire</div>
          </div>
          <div className="stat-card">
            <div className="stat-card__value">10-15 %</div>
            <div className="stat-card__label">Électroménager</div>
          </div>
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
    </div>
  )
})

ContextPage.displayName = 'ContextPage'
export default ContextPage
