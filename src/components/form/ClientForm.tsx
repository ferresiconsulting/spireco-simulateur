import type { ClientInfo } from '../../types'
import type { Coordinates, GeocodeStatus } from '../../hooks/useGeocode'
import AddressPreview from './AddressPreview'

interface Props {
  client: ClientInfo
  onChange: (patch: Partial<ClientInfo>) => void
  geocode: { coords: Coordinates | null; status: GeocodeStatus }
}

export default function ClientForm({ client, onChange, geocode }: Props) {
  return (
    <section className="form-section">
      <h2 className="form-section__title">
        <span className="form-section__number">1</span>Client
      </h2>
      <div className="field-grid">
        <div className="field">
          <label>Prénom</label>
          <input value={client.firstName} onChange={(e) => onChange({ firstName: e.target.value })} placeholder="Jean" />
        </div>
        <div className="field">
          <label>Nom</label>
          <input value={client.lastName} onChange={(e) => onChange({ lastName: e.target.value })} placeholder="Dupont" />
        </div>
        <div className="field field--full">
          <label>Adresse</label>
          <input value={client.address} onChange={(e) => onChange({ address: e.target.value })} placeholder="12 rue des Oliviers" />
        </div>
        <div className="field">
          <label>Code postal</label>
          <input value={client.postalCode} onChange={(e) => onChange({ postalCode: e.target.value })} placeholder="13100" />
        </div>
        <div className="field">
          <label>Ville</label>
          <input value={client.city} onChange={(e) => onChange({ city: e.target.value })} placeholder="Aix-en-Provence" />
        </div>
        <div className="field">
          <label>Téléphone</label>
          <input value={client.phone} onChange={(e) => onChange({ phone: e.target.value })} placeholder="06 12 34 56 78" />
        </div>
        <div className="field">
          <label>Email</label>
          <input type="email" value={client.email} onChange={(e) => onChange({ email: e.target.value })} placeholder="jean.dupont@mail.fr" />
        </div>
        <div className="field">
          <label>Date de visite</label>
          <input type="date" value={client.visitDate} onChange={(e) => onChange({ visitDate: e.target.value })} />
        </div>
        <div className="field">
          <label>Commercial</label>
          <input value={client.salesRep} onChange={(e) => onChange({ salesRep: e.target.value })} placeholder="Nom du commercial" />
        </div>
        <div className="field">
          <label>N° PDL (Point de Livraison)</label>
          <input
            value={client.pdlNumber}
            onChange={(e) => onChange({ pdlNumber: e.target.value })}
            placeholder="14 chiffres, sur la facture ou le compteur Linky"
            maxLength={14}
          />
        </div>
      </div>
      <AddressPreview coords={geocode.coords} status={geocode.status} />
    </section>
  )
}
