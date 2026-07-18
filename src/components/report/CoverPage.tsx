import { forwardRef } from 'react'
import type { CSSProperties } from 'react'
import type { ReportData } from '../../types'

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

  return (
    <div className="report-page cover-page" ref={ref} style={style}>
      <img className="cover__photo" src="/cover-photo.jpg" alt="" />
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
        </div>

        <div className="cover__logo-badge">
          <img className="cover__logo-img" src="/spireco-logo.png" alt="SPIRECO" />
        </div>

        <p className="cover__salesrep">Votre commercial : {client.salesRep || '—'}</p>
      </div>
    </div>
  )
})

CoverPage.displayName = 'CoverPage'
export default CoverPage
