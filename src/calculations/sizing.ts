import type { Orientation, Region } from '../types'

/**
 * Rendement régional retenu, en kWh produits par kWc installé et par an
 * (toiture Sud, référence pour ORIENTATION_FACTOR.Sud = 1.0).
 *
 * AURA corrigé le 05/08/2026 : la valeur précédente (1400) surestimait la
 * production de ~10 à 14% par rapport aux mesures PVGIS (JRC, toiture 30°,
 * moyenne 2005-2020) sur les principales villes de la région, y compris
 * Lyon (zone de chalandise déclarée de SPIRECO) :
 *   Lyon 1265 · Clermont-Ferrand 1232 · Grenoble 1288 · Valence 1388
 * Valeur retenue : moyenne arrondie de ces 4 points (≈1293 → 1300).
 * PACA (1500) n'a pas été modifié : déjà cohérent avec PVGIS (≈1560 mesuré
 * à Saint-Victoret), marge conservatrice existante conservée à l'identique.
 */
export const REGION_YIELD: Record<Region, number> = {
  PACA: 1500,
  AURA: 1300,
}

export const ORIENTATION_FACTOR: Record<Orientation, number> = {
  Sud: 1.0,
  'Sud-Est/Sud-Ouest': 0.95,
  'Est/Ouest': 0.85,
  Nord: 0.65,
}

export const KIT_SIZES = [3, 4.5, 6, 9, 12, 15, 18] as const
export const BATTERY_SIZES = [5, 10, 15, 20, 25, 30] as const

export const PANEL_WATTAGE_WC = 500

function nearestStandardSize(raw: number, sizes: readonly number[]): number {
  return sizes.reduce((closest, size) =>
    Math.abs(size - raw) < Math.abs(closest - raw) ? size : closest
  , sizes[0])
}

export function suggestKitKwc(annualConsumptionKwh: number, regionYield: number): number {
  if (annualConsumptionKwh <= 0 || regionYield <= 0) return KIT_SIZES[0]
  const rawKit = annualConsumptionKwh / regionYield
  return nearestStandardSize(rawKit, KIT_SIZES)
}

export function suggestBatteryKwh(annualConsumptionKwh: number, dayConsumptionPercent: number): number {
  if (annualConsumptionKwh <= 0) return BATTERY_SIZES[0]
  const consoNight = annualConsumptionKwh * (1 - dayConsumptionPercent / 100)
  const rawBattery = Math.max(5, Math.ceil(consoNight / 365 / 5) * 5)
  return nearestStandardSize(rawBattery, BATTERY_SIZES)
}

/**
 * Client déjà équipé : contrairement à une installation neuve (où le kit
 * est dimensionné en même temps que la batterie, donc quasi toujours assez
 * de surplus à stocker), un kit existant peut très bien ne couvrir même pas
 * la demande de jour — auquel cas il n'y a AUCUN surplus exporté à capter,
 * et suggérer une grosse batterie sur la seule base du besoin de nuit
 * (suggestBatteryKwh ci-dessus) serait trompeur : elle ne se remplirait
 * jamais. On borne donc la suggestion par le surplus réellement disponible.
 */
export function suggestBatteryKwhFromSurplus(exportedAnnualKwh: number): number {
  if (exportedAnnualKwh <= 0) return BATTERY_SIZES[0]
  const rawBattery = exportedAnnualKwh / 365
  return nearestStandardSize(rawBattery, BATTERY_SIZES)
}

/**
 * Client déjà équipé, kit trop petit pour dégager du surplus : le chiffre
 * concret à donner en RDV pour "combien de panneaux en plus faudrait-il".
 * Même heuristique que suggestKitKwc (production annuelle ≈ consommation
 * annuelle), mais sans le calage sur le catalogue KIT_SIZES — ce n'est pas
 * un kit neuf à vendre seul, juste un complément dont la taille dépend de ce
 * qui est déjà en toiture. Arrondi au demi-kWc (1 panneau de 500 Wc, cf.
 * PANEL_WATTAGE_WC) pour rester un chiffre commercialement concret.
 */
export function suggestAdditionalKitKwc(
  existingKitKwc: number,
  totalConsumptionKwh: number,
  regionYield: number
): number {
  if (totalConsumptionKwh <= 0 || regionYield <= 0) return 0
  const idealTotalKwc = totalConsumptionKwh / regionYield
  const rawAdditional = Math.max(0, idealTotalKwc - existingKitKwc)
  return Math.round(rawAdditional * 2) / 2
}

export function maxKwcFromRoofSurface(roofSurfaceM2: number): number {
  return Math.floor((roofSurfaceM2 / 5.5) * 2) / 2
}

export function panelsCount(kitKwc: number): number {
  return Math.round((kitKwc * 1000) / PANEL_WATTAGE_WC)
}
