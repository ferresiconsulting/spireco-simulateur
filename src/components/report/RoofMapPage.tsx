import { forwardRef, useMemo, useState } from 'react'
import type { CSSProperties } from 'react'
import type { ReportData } from '../../types'
import type { Coordinates, GeocodeStatus } from '../../hooks/useGeocode'
import { TILE_SIZE, ignOrthophotoTileUrl, lonLatToTileFloat } from '../../lib/tileMath'
import ReportFooter from './ReportFooter'
import CompassIcon from './CompassIcon'

interface Props {
  data: ReportData
  coords: Coordinates | null
  geocodeStatus: GeocodeStatus
  style?: CSSProperties
}

// Zoom 19 + mosaïque 3x3 tuiles IGN (256px) ≈ 55m/tuile à cette latitude,
// soit une fenêtre d'environ 165m de large recentrée sur l'adresse — assez
// pour voir la toiture du client et son voisinage immédiat.
const ZOOM = 19
const GRID_RADIUS = 1 // tuiles de -1 à +1 autour du centre => grille 3x3
const VIEWPORT_SIZE = 460

const RoofMapPage = forwardRef<HTMLDivElement, Props>(({ data, coords, geocodeStatus, style }, ref) => {
  const { roof, system, client } = data
  const [loadedCount, setLoadedCount] = useState(0)

  const tiles = useMemo(() => {
    if (!coords) return null
    const { x: xf, y: yf } = lonLatToTileFloat(coords.lat, coords.lon, ZOOM)
    const tileX0 = Math.floor(xf)
    const tileY0 = Math.floor(yf)
    const offsetX = (xf - tileX0) * TILE_SIZE
    const offsetY = (yf - tileY0) * TILE_SIZE

    const cells: { key: string; url: string; left: number; top: number }[] = []
    for (let row = -GRID_RADIUS; row <= GRID_RADIUS; row++) {
      for (let col = -GRID_RADIUS; col <= GRID_RADIUS; col++) {
        cells.push({
          key: `${col}-${row}`,
          url: ignOrthophotoTileUrl(ZOOM, tileX0 + col, tileY0 + row),
          left: (col + GRID_RADIUS) * TILE_SIZE,
          top: (row + GRID_RADIUS) * TILE_SIZE,
        })
      }
    }
    // Position du marqueur dans la mosaïque : la tuile centrale occupe la
    // cellule du milieu, qui démarre à (GRID_RADIUS * TILE_SIZE) px.
    const markerX = GRID_RADIUS * TILE_SIZE + offsetX
    const markerY = GRID_RADIUS * TILE_SIZE + offsetY
    return { cells, markerX, markerY, mosaicSize: (GRID_RADIUS * 2 + 1) * TILE_SIZE }
  }, [coords])

  const allLoaded = tiles !== null && loadedCount >= tiles.cells.length
  const address = [client.address, client.postalCode, client.city].filter(Boolean).join(', ')

  return (
    <div className="report-page roofmap-page" ref={ref} style={style}>
      <div className="report-page__eyebrow">Votre toiture</div>
      <h2 className="section-title" style={{ marginTop: 8, marginBottom: 4 }}>
        Vue aérienne de votre site
      </h2>
      <p className="section-subtitle">{address || 'Adresse à renseigner pour afficher la vue aérienne.'}</p>

      {geocodeStatus !== 'found' || !coords || !tiles ? (
        <div className="empty-state">
          {geocodeStatus === 'loading'
            ? 'Localisation en cours…'
            : geocodeStatus === 'not-found'
              ? "Adresse introuvable — vérifiez l'orthographe dans la section Client."
              : 'À compléter : renseignez une adresse complète (rue, code postal, ville) pour afficher la vue aérienne.'}
        </div>
      ) : (
        <>
          <div className="roofmap__viewport">
            <div
              className="roofmap__mosaic"
              style={{
                width: tiles.mosaicSize,
                height: tiles.mosaicSize,
                transform: `translate(${VIEWPORT_SIZE / 2 - tiles.markerX}px, ${VIEWPORT_SIZE / 2 - tiles.markerY}px)`,
              }}
            >
              {tiles.cells.map((cell) => (
                <img
                  key={cell.key}
                  src={cell.url}
                  alt=""
                  crossOrigin="anonymous"
                  className="roofmap__tile"
                  style={{ left: cell.left, top: cell.top, width: TILE_SIZE, height: TILE_SIZE }}
                  onLoad={() => setLoadedCount((n) => n + 1)}
                  onError={() => setLoadedCount((n) => n + 1)}
                />
              ))}
            </div>
            <div className="roofmap__marker" />
            {!allLoaded && <div className="roofmap__loading">Chargement de la vue aérienne…</div>}
            <div className="roofmap__attribution">© IGN — Géoplateforme (BD ORTHO)</div>
          </div>

          <div className="roofmap__info-row">
            <div className="dash-card">
              <div className="dash-card__label">Orientation toiture</div>
              <div className="dash-card__value dash-card__value--icon">
                <CompassIcon orientation={roof.orientation} size={20} />
                {roof.orientation}
              </div>
            </div>
            <div className="dash-card">
              <div className="dash-card__label">Système proposé</div>
              <div className="dash-card__value" style={{ fontSize: 15 }}>{system.kitKwc} kWc</div>
            </div>
            <div className="dash-card">
              <div className="dash-card__label">Surface toiture disponible</div>
              <div className="dash-card__value" style={{ fontSize: 15 }}>
                {roof.roofSurface !== '' ? `${roof.roofSurface} m²` : 'Non renseignée'}
              </div>
            </div>
          </div>
        </>
      )}

      <ReportFooter
        pageNumber={4}
        note="Vue aérienne à titre indicatif (géocodage automatique de l'adresse saisie) — ne remplace pas un relevé terrain précis de l'orientation et des ombrages."
      />
    </div>
  )
})

RoofMapPage.displayName = 'RoofMapPage'
export default RoofMapPage
