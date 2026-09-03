import { forwardRef } from 'react'
import type { CSSProperties } from 'react'
import type { ReportData } from '../../types'
import { buildDossierRef } from '../../lib/dossierRef'
import ReportFooter from './ReportFooter'
import coverPhoto from '../../assets/cover-photo.jpg'
import spirecoLogo from '../../assets/spireco-logo.png'

interface Props {
  data: ReportData
  style?: CSSProperties
}

const CoverPage = forwardRef<HTMLDivElement, Props>(({ data, style }, ref) => {
  const { client } = data
  const fullName = `${client.firstName} ${client.lastName}`.trim() || 'votre projet'
  const formattedDate = client.visitDate
    ? new Date(client.visitDate).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })
    : '—'

  const dossierRef = buildDossierRef(client)

  return (
    <div className="report-page cover-page" ref={ref} style={style}>
      {/* Fond en background-image plutôt qu'un <img> + object-fit: cover : html2canvas
          (utilisé pour l'export PDF) ne respecte pas object-fit sur une balise <img> et
          rendait cette zone blanche dans le PDF, alors qu'elle s'affichait normalement à
          l'écran (le <img> reste un DOM natif, seule sa capture dans le canvas était en
          cause) — cf. limitation connue de html2canvas avec object-fit. */}
      <div
        className="cover__photo"
        style={{ backgroundImage: `url(${coverPhoto})` }}
        role="img"
        aria-label=""
      />
      <div className="cover__scrim-top" />
      <div className="cover__scrim-bottom" />

      <div className="cover__hero">
        <div className="report-page__eyebrow cover__eyebrow-pill">Guide commercial 2026</div>
        <h1 className="cover__title">
          Votre étude solaire
          <span className="cover__title-line2">personnalisée</span>
        </h1>
        <p className="cover__name">{fullName}</p>
      </div>

      <div className="cover__foot">
        <div className="cover__info-row">
          <div>
            <span className="cover__info-label">Adresse</span>
            <span className="cover__info-value">
              {client.address || '—'}
              {client.postalCode || client.city ? `, ${client.postalCode} ${client.city}` : ''}
            </span>
          </div>
          <div>
            <span className="cover__info-label">Téléphone</span>
            <span className="cover__info-value">{client.phone || '—'}</span>
          </div>
          <div>
            <span className="cover__info-label">Date de visite</span>
            <span className="cover__info-value">{formattedDate}</span>
          </div>
          <div>
            <span className="cover__info-label">Réf. dossier</span>
            <span className="cover__info-value">{dossierRef}</span>
          </div>
        </div>

        <div className="cover__logo-badge">
          {/* Même raison qu'au-dessus : background-image au lieu de <img>, pour que
              html2canvas capture bien le logo dans le PDF exporté. */}
          <div
            className="cover__logo-img"
            style={{ backgroundImage: `url(${spirecoLogo})` }}
            role="img"
            aria-label="SPIRECO"
          />
        </div>

        <p className="cover__salesrep">Votre commercial : {client.salesRep || '—'}</p>
      </div>

      <ReportFooter pageNumber={1} compact light />
    </div>
  )
})

CoverPage.displayName = 'CoverPage'
export default CoverPage
