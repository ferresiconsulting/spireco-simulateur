import { useDebouncedValue } from '../../hooks/useDebouncedValue'

interface Props {
  address: string
  postalCode: string
  city: string
}

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined

export default function AddressPreview({ address, postalCode, city }: Props) {
  const fullAddress = [address.trim(), postalCode.trim(), city.trim()].filter(Boolean).join(', ')
  const isComplete = Boolean(address.trim() && postalCode.trim() && city.trim())
  const debouncedAddress = useDebouncedValue(isComplete ? fullAddress : '', 900)

  if (!API_KEY) return null
  if (!debouncedAddress) return null

  const encoded = encodeURIComponent(debouncedAddress)
  const streetViewUrl = `https://maps.googleapis.com/maps/api/streetview?size=380x220&location=${encoded}&fov=80&key=${API_KEY}`
  const satelliteUrl = `https://maps.googleapis.com/maps/api/staticmap?center=${encoded}&zoom=19&size=380x220&maptype=satellite&markers=color:orange%7C${encoded}&key=${API_KEY}`

  return (
    <div className="address-preview">
      <div className="address-preview__item">
        <span className="address-preview__label">Vue de la rue</span>
        <img className="address-preview__img" src={streetViewUrl} alt="Vue de la rue de l'adresse du client" loading="lazy" />
      </div>
      <div className="address-preview__item">
        <span className="address-preview__label">Vue satellite</span>
        <img className="address-preview__img" src={satelliteUrl} alt="Vue satellite de l'adresse du client" loading="lazy" />
      </div>
    </div>
  )
}
