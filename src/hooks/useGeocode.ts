import { useEffect, useRef, useState } from 'react'
import { useDebouncedValue } from './useDebouncedValue'

export interface Coordinates {
  lat: number
  lon: number
}

export type GeocodeStatus = 'idle' | 'loading' | 'found' | 'not-found' | 'error'

const GEOCODE_URL = 'https://nominatim.openstreetmap.org/search'

export function useGeocode(address: string, postalCode: string, city: string) {
  const fullAddress = [address.trim(), postalCode.trim(), city.trim()].filter(Boolean).join(', ')
  const isComplete = Boolean(address.trim() && postalCode.trim() && city.trim())
  const debouncedAddress = useDebouncedValue(isComplete ? fullAddress : '', 900)

  const [coords, setCoords] = useState<Coordinates | null>(null)
  const [status, setStatus] = useState<GeocodeStatus>('idle')
  // Cache by query string so switching between two already-resolved addresses
  // (e.g. re-focusing an earlier client) doesn't re-hit the Nominatim API.
  const cacheRef = useRef<Map<string, Coordinates>>(new Map())

  useEffect(() => {
    if (!debouncedAddress) {
      setCoords(null)
      setStatus('idle')
      return
    }

    const cached = cacheRef.current.get(debouncedAddress)
    if (cached) {
      setCoords(cached)
      setStatus('found')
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
        const found = { lat: parseFloat(results[0].lat), lon: parseFloat(results[0].lon) }
        cacheRef.current.set(debouncedAddress, found)
        setCoords(found)
        setStatus('found')
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        setCoords(null)
        setStatus('error')
      })

    return () => controller.abort()
  }, [debouncedAddress])

  return { coords, status }
}
