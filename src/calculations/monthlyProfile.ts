import type { Region } from '../types'

/**
 * Répartition mensuelle de la production PV (en % de la production annuelle),
 * par région couverte par SPIRECO.
 *
 * Source : PVGIS v5.2 (JRC, base d'irradiation PVGIS-SARAH2, moyenne 2005-2020),
 * toiture inclinée à 30°, orientation Sud, point représentatif par région :
 *   - PACA : Saint-Victoret (13730) — lat 43.44, lon 5.22
 *   - AURA : agglomération lyonnaise — lat 45.75, lon 4.85
 * Relevé le 05/08/2026 via https://re.jrc.ec.europa.eu/api/v5_2/PVcalc
 *
 * Remplace un profil national générique par une forme de courbe propre à
 * chaque région (PACA a un creux hivernal moins marqué qu'AURA). Le total
 * annuel affiché reste calculé par le modèle existant (sizing.ts /
 * energyModel.ts) — ces pourcentages ne font que répartir ce total sur les
 * 12 mois, ils ne changent pas le chiffre annuel déjà validé commercialement.
 *
 * Note : PVGIS n'envoie pas d'en-tête CORS (vérifié — pas d'appel possible
 * depuis le navigateur), d'où le choix de figer ces valeurs plutôt que
 * d'interroger l'API en direct pendant un RDV (qui casserait aussi la
 * promesse "100 % client-side" du simulateur).
 */
export const MONTHLY_PRODUCTION_SHARE_PERCENT: Record<Region, number[]> = {
  PACA: [5.7, 6.7, 8.8, 9.5, 10.2, 10.5, 11.1, 10.5, 9.0, 7.3, 5.6, 5.3],
  AURA: [4.4, 5.8, 9.0, 10.4, 10.6, 11.4, 11.9, 11.1, 9.7, 7.1, 4.7, 3.9],
}

export const MONTH_LABELS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']

export interface MonthlyProductionPoint {
  label: string
  pct: number
  kwh: number
}

export function computeMonthlyProduction(region: Region, annualProductionKwh: number): MonthlyProductionPoint[] {
  const shares = MONTHLY_PRODUCTION_SHARE_PERCENT[region]
  return shares.map((pct, i) => ({
    label: MONTH_LABELS[i],
    pct,
    kwh: (pct / 100) * annualProductionKwh,
  }))
}
