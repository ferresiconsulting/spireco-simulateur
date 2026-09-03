// Import d'un export CSV de consommation (Enedis "Mon Compte Particulier" —
// courbe de charge, ou export quotidien/horaire équivalent).
//
// Objectif : ne pas dépendre d'un format figé (les exports Enedis varient
// selon la version du portail) mais reconnaître, dans l'en-tête, une colonne
// date/heure et une colonne de valeur numérique, puis répartir chaque
// relevé entre "jour" (6h-22h) et "nuit" (22h-6h) pour calculer un vrai
// pourcentage de consommation en journée — plus fiable qu'une estimation
// à la louche. Les unités (W, Wh, kWh) n'ont pas besoin d'être connues :
// seul le ratio jour/nuit est utilisé, pas les valeurs absolues.

export interface CsvImportResult {
  dayConsumptionPercent: number
  pointsCount: number
  dayPoints: number
  nightPoints: number
  periodStart: string | null
  periodEnd: string | null
}

const DAY_START_HOUR = 6
const DAY_END_HOUR = 22

const DATE_COLUMN_HINTS = ['horodate', 'date', 'heure', 'datetime', 'timestamp']
const VALUE_COLUMN_HINTS = ['valeur', 'value', 'consommation', 'conso', 'puissance', 'énergie', 'energie', 'kwh', 'wh']

function detectDelimiter(headerLine: string): string {
  const candidates = [';', ',', '\t']
  let best = ';'
  let bestCount = -1
  for (const c of candidates) {
    const count = headerLine.split(c).length
    if (count > bestCount) {
      bestCount = count
      best = c
    }
  }
  return best
}

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
}

function findColumnIndex(headers: string[], hints: string[]): number {
  const normalized = headers.map(normalize)
  for (const hint of hints) {
    const idx = normalized.findIndex((h) => h.includes(hint))
    if (idx !== -1) return idx
  }
  return -1
}

function parseHour(rawDate: string): number | null {
  // Formats usuels rencontrés : "2026-03-01T14:30:00+01:00", "01/03/2026 14:30",
  // "2026-03-01 14:30:00", ou une colonne "Heure" isolée du type "14:30".
  const isoMatch = rawDate.match(/T?(\d{1,2}):(\d{2})/)
  if (isoMatch) return Number(isoMatch[1])

  const parsed = new Date(rawDate)
  if (!Number.isNaN(parsed.getTime())) return parsed.getHours()

  return null
}

function parseIsoLikeDate(rawDate: string): string | null {
  const parsed = new Date(rawDate)
  if (!Number.isNaN(parsed.getTime())) return parsed.toISOString().slice(0, 10)
  const dmy = rawDate.match(/(\d{2})\/(\d{2})\/(\d{4})/)
  if (dmy) return `${dmy[3]}-${dmy[2]}-${dmy[1]}`
  return null
}

export function parseConsumptionCsv(text: string): CsvImportResult {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)

  if (lines.length < 2) {
    throw new Error("Fichier vide ou illisible — vérifiez qu'il s'agit bien d'un export CSV.")
  }

  const delimiter = detectDelimiter(lines[0])
  const headers = lines[0].split(delimiter).map((h) => h.replace(/["']/g, '').trim())

  const dateColIdx = findColumnIndex(headers, DATE_COLUMN_HINTS)
  const valueColIdx = findColumnIndex(headers, VALUE_COLUMN_HINTS)

  if (dateColIdx === -1 || valueColIdx === -1) {
    throw new Error(
      "Colonnes non reconnues. Le fichier doit contenir une colonne date/heure (ex. « Horodate ») et une colonne de valeur (ex. « Valeur », « Consommation »)."
    )
  }

  let dayPoints = 0
  let nightPoints = 0
  let periodStart: string | null = null
  let periodEnd: string | null = null

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(delimiter)
    if (cols.length <= Math.max(dateColIdx, valueColIdx)) continue

    const rawDate = cols[dateColIdx].replace(/["']/g, '').trim()
    const rawValue = cols[valueColIdx].replace(/["']/g, '').replace(',', '.').trim()
    const value = Number(rawValue)
    if (!rawDate || Number.isNaN(value)) continue

    const hour = parseHour(rawDate)
    if (hour === null) continue

    const isDay = hour >= DAY_START_HOUR && hour < DAY_END_HOUR
    if (isDay) dayPoints += value
    else nightPoints += value

    const isoDate = parseIsoLikeDate(rawDate)
    if (isoDate) {
      if (!periodStart || isoDate < periodStart) periodStart = isoDate
      if (!periodEnd || isoDate > periodEnd) periodEnd = isoDate
    }
  }

  const total = dayPoints + nightPoints
  if (total <= 0) {
    throw new Error("Aucune donnée exploitable trouvée dans le fichier — vérifiez le format de l'export.")
  }

  return {
    dayConsumptionPercent: Math.round((dayPoints / total) * 1000) / 10,
    pointsCount: Math.round(total),
    dayPoints: Math.round(dayPoints),
    nightPoints: Math.round(nightPoints),
    periodStart,
    periodEnd,
  }
}
