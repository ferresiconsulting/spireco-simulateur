import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { Coordinates, GeocodeStatus } from '../../hooks/useGeocode'

interface Props {
  coords: Coordinates | null
  status: GeocodeStatus
}

// Le géocodage (useGeocode) est piloté depuis App.tsx et partagé avec
// RoofMapPage — un seul appel Nominatim par adresse, pas un par consommateur.
export default function AddressPreview({ coords, status }: Props) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markerRef = useRef<L.CircleMarker | null>(null)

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
