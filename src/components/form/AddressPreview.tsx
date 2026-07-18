import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'

interface Props {
  address: string
  postalCode: string
  city: string
}

interface Coordinates {
  lat: number
  lon: number
}

const GEOCODE_URL = 'https://nominatim.openstreetmap.org/search'

export default function AddressPreview({ address, postalCode, city }: Props) {
  const fullAddress = [address.trim(), postalCode.trim(), city.trim()].filter(Boolean).join(', ')
  const isComplete = Boolean(address.trim() && postalCode.trim() && city.trim())
  const debouncedAddress = useDebouncedValue(isComplete ? fullAddress : '', 900)

  const [coords, setCoords] = useState<Coordinates | null>(null)
  const [status, setStatus] = useState<'idle' | 'loading' | 'found' | 'not-found' | 'error'>('idle')

  const mapContainerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markerRef = useRef<L.CircleMarker | null>(null)

  useEffect(() => {
    if (!debouncedAddress) {
      setCoords(null)
      setStatus('idle')
      return
    }

    const controller = new AbortController()
    setStatus('loading')

    const params = new URLSearchParams({
      format: 'json',
      q: debouncedAddress,
      limit: '1',
      countrycodes: 'fr',
    })

    fetch(`${GEOCODE_URL}?${params.toString()}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((results: Array<{ lat: string; lon: string }>) => {
        if (results.length === 0) {
          setCoords(null)
          setStatus('not-found')
          return
        }
        setCoords({ lat: parseFloat(results[0].lat), lon: parseFloat(results[0].lon) })
        setStatus('found')
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        setCoords(null)
        setStatus('error')
      })

    return () => controller.abort()
  }, [debouncedAddress])

  // The map container only stays mounted while status === 'found' (see JSX
  // below); once it unmounts, the Leaflet instance bound to it is no longer
  // usable, so tear it down and let the next 'found' state build a fresh one.
  useEffect(() => {
    if (status !== 'found' && mapRef.current) {
      mapRef.current.remove()
      mapRef.current = null
      markerRef.current = null
    }
  }, [status])

  // Create the map once the container is mounted (i.e. once status === 'found').
  useEffect(() => {
    if (status !== 'found' || !coords || !mapContainerRef.current) return

    if (!mapRef.current) {
      mapRef.current = L.map(mapContainerRef.current, {
        zoomControl: false,
        attributionControl: true,
      })
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '© OpenStreetMap contributors',
      }).addTo(mapRef.current)
    }

    mapRef.current.setView([coords.lat, coords.lon], 18)

    if (markerRef.current) {
      markerRef.current.setLatLng([coords.lat, coords.lon])
    } else {
      markerRef.current = L.circleMarker([coords.lat, coords.lon], {
        radius: 9,
        color: '#ffffff',
        weight: 2,
        fillColor: '#f0a22e',
        fillOpacity: 1,
      }).addTo(mapRef.current)
    }

    // Leaflet needs a nudge after its container becomes visible/sized.
    setTimeout(() => mapRef.current?.invalidateSize(), 0)
  }, [status, coords])

  useEffect(() => {
    return () => {
      mapRef.current?.remove()
      mapRef.current = null
      markerRef.current = null
    }
  }, [])

  if (status === 'idle') return null

  return (
    <div className="address-preview">
      <span className="address-preview__label">Localisation</span>
      {status === 'loading' && <p className="address-preview__hint">Recherche de l'adresse…</p>}
      {status === 'not-found' && <p className="address-preview__hint">Adresse introuvable — vérifie l'orthographe.</p>}
      {status === 'error' && <p className="address-preview__hint">Impossible de charger la carte pour le moment.</p>}
      {status === 'found' && <div ref={mapContainerRef} className="address-preview__map" />}
    </div>
  )
}
