/**
 * Géométrie de tuiles "slippy map" (schéma standard OSM/WMTS Google Maps
 * "PM" = Pseudo-Mercator) + accès aux tuiles d'orthophotos IGN.
 *
 * Source imagerie : Géoplateforme IGN (data.geopf.fr), couche
 * ORTHOIMAGERY.ORTHOPHOTOS (BD ORTHO, résolution ~20cm). Service public
 * gratuit, sans clé API, CORS activé (vérifié le 05/08/2026 — en-tête
 * `access-control-allow-origin: *` présent sur les réponses GetTile).
 */

export const TILE_SIZE = 256

export interface TileCoord {
  x: number
  y: number
}

/** Position (fractionnaire) d'un point lat/lon dans la grille de tuiles au niveau de zoom donné. */
export function lonLatToTileFloat(lat: number, lon: number, zoom: number): TileCoord {
  const latRad = (lat * Math.PI) / 180
  const n = Math.pow(2, zoom)
  const x = ((lon + 180) / 360) * n
  const y = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n
  return { x, y }
}

export function ignOrthophotoTileUrl(z: number, x: number, y: number): string {
  const params = new URLSearchParams({
    SERVICE: 'WMTS',
    VERSION: '1.0.0',
    REQUEST: 'GetTile',
    LAYER: 'ORTHOIMAGERY.ORTHOPHOTOS',
    STYLE: 'normal',
    TILEMATRIXSET: 'PM',
    TILEMATRIX: String(z),
    TILEROW: String(y),
    TILECOL: String(x),
    FORMAT: 'image/jpeg',
  })
  return `https://data.geopf.fr/wmts?${params.toString()}`
}
