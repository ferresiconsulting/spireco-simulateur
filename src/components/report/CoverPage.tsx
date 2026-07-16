import { forwardRef } from 'react'
import type { CSSProperties } from 'react'
import type { ReportData } from '../../types'

interface Props {
  data: ReportData
  style?: CSSProperties
}

const CoverPage = forwardRef<HTMLDivElement, Props>(({ data, style }, ref) => {
  const { client, system } = data
  const fullName = `${client.firstName} ${client.lastName}`.trim() || 'votre projet'
  const formattedDate = client.visitDate
    ? new Date(client.visitDate).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })
    : '—'

  return (
    <div className="report-page cover-page" ref={ref} style={style}>
      <div className="cover__banner">
        <div className="cover__logo-row">
          <div className="cover__logo-mark" />
          <div className="cover__wordmark">SPIRECO</div>
        </div>
        <div className="report-page__eyebrow">Guide commercial 2026</div>
        <h1 className="cover__title">
          Reprenez le contrôle
          <span>de votre énergie</span>
        </h1>
        <p className="cover__subtitle">Étude personnalisée pour {fullName}</p>
      </div>

      <div className="cover__body">
        <table className="cover__info-table">
          <tbody>
            <tr>
              <td>Adresse</td>
              <td>
                {client.address || '—'}
                {client.postalCode || client.city ? `, ${client.postalCode} ${client.city}` : ''}
              </td>
            </tr>
            <tr>
              <td>Téléphone</td>
              <td>{client.phone || '—'}</td>
            </tr>
            <tr>
              <td>Email</td>
              <td>{client.email || '—'}</td>
            </tr>
            <tr>
              <td>Date de visite</td>
              <td>{formattedDate}</td>
            </tr>
          </tbody>
        </table>

        <div className="cover__pitch">
          Ce dossier a été préparé en direct avec vous, à partir de votre consommation réelle. Il présente un
          dimensionnement solaire + batterie adapté à votre logement, la projection financière sur 20 ans, et les
          prochaines étapes pour démarrer votre projet dès aujourd'hui.
        </div>

        <div className="cover__pills">
          <span className="pill pill--active">Solaire</span>
          <span className="pill pill--active">Batterie</span>
          <span className={`pill ${system.heatPump ? 'pill--active' : ''}`}>Pompe à chaleur</span>
          <span className={`pill ${system.hotWaterThermo ? 'pill--active' : ''}`}>Eau chaude</span>
        </div>
      </div>

      <div className="cover__footer">
        <span>SPIRECO — filiale du Groupe INNOV8</span>
        <span>Votre commercial : {client.salesRep || '—'}</span>
      </div>
    </div>
  )
})

CoverPage.displayName = 'CoverPage'
export default CoverPage
