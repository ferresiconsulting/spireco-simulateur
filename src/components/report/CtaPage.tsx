import { forwardRef } from 'react'
import type { CSSProperties } from 'react'
import ReportFooter from './ReportFooter'

interface Props {
  style?: CSSProperties
}

const CERTIFICATIONS = ['RGE QualiPV', 'Garantie 20 ans', 'Assurance décennale']

const CtaPage = forwardRef<HTMLDivElement, Props>(({ style }, ref) => {
  return (
    <div className="report-page cta-page" ref={ref} style={style}>
      <div className="report-page__eyebrow">Prochaines étapes</div>
      <h1 className="cta-title">On passe à l'action ?</h1>

      <div className="cta-steps">
        <div className="cta-step">
          <div className="cta-step__num">1</div>
          <div className="cta-step__text">On valide l'étude et la simulation ensemble, aujourd'hui.</div>
        </div>
        <div className="cta-step">
          <div className="cta-step__num">2</div>
          <div className="cta-step__text">On cale une date de pose sous quelques semaines.</div>
        </div>
        <div className="cta-step">
          <div className="cta-step__num">3</div>
          <div className="cta-step__text">Mise en service, puis suivi de votre production.</div>
        </div>
      </div>

      <div className="cta-banner">
        <div className="cta-banner__title">Votre dossier est prêt. Il ne manque que votre signature.</div>
        <div className="cta-banner__sub">
          Avec SPIRECO, <strong>un seul interlocuteur</strong> vous accompagne de l'étude à la mise en service, sur
          les régions <strong>Lyon</strong> et <strong>PACA</strong>.
        </div>
      </div>

      {/* TODO: à valider avant diffusion — remplacer par les certifications/garanties réellement détenues par SPIRECO. */}
      <div className="cert-row">
        {CERTIFICATIONS.map((cert) => (
          <div className="cert-badge" key={cert}>
            {cert}
          </div>
        ))}
      </div>

      <div className="agreement-box">
        <div className="agreement-box__title">Bon pour accord</div>
        <div className="agreement-check">
          <span className="agreement-check__box" />
          <span>Je souhaite démarrer mon projet avec SPIRECO sur la base de cette étude.</span>
        </div>
        <div className="signature-row">
          <div className="signature-block">
            <div className="signature-block__label">Signature du client</div>
            <div className="signature-block__line" />
          </div>
          <div className="signature-block">
            <div className="signature-block__label">Signature du commercial</div>
            <div className="signature-block__line" />
          </div>
        </div>
      </div>

      <ReportFooter pageNumber={6} compact />
    </div>
  )
})

CtaPage.displayName = 'CtaPage'
export default CtaPage
