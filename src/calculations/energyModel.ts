import type { BatteryMode, EnergyScenario } from '../types'

const BATTERY_ROUND_TRIP_EFFICIENCY = 0.9
// Batterie virtuelle : pas de perte de charge/décharge physique, mais un
// ratio de restitution contractuel s'applique presque toujours (frais du
// fournisseur, ex. MyLight150). Faute de contrat précis à cette étape, on
// retient par prudence le même ratio que la batterie physique — à ajuster
// ici si vous travaillez avec un fournisseur dont le ratio réel est connu.
const VIRTUAL_BATTERY_RESTITUTION_RATIO = 0.9
const REALISM_CAP = 0.95

export function computeProduction(kitKwc: number, regionYield: number, orientationFactor: number): number {
  return kitKwc * regionYield * orientationFactor
}

/**
 * Client déjà équipé de panneaux : ce que le commercial peut relever
 * directement (Hello Watt « Ma consommation », espace Enedis, ou la facture)
 * est l'ÉNERGIE ACHETÉE AU RÉSEAU — pas la consommation totale du logement.
 * Les deux diffèrent exactement du volume déjà autoconsommé grâce aux
 * panneaux en place, qui n'apparaît nulle part sur ce relevé. Injecter ce
 * chiffre tel quel dans le modèle comme "consommation annuelle" (pensé pour
 * une installation neuve, où achat réseau = consommation totale puisqu'il
 * n'y a pas encore de PV) sous-estime donc le vrai besoin et fausse tous les
 * taux d'autoconsommation/autoproduction en aval.
 *
 * On reconstitue ici la consommation totale réelle à partir de trois
 * données connues : l'achat réseau annuel (exact, relevé), la production
 * estimée des panneaux existants, et la répartition jour/nuit habituelle du
 * foyer (même hypothèse que le reste du modèle : toute la demande de jour
 * est prioritairement couverte par la production, dans la limite de celle-ci).
 *
 * Deux cas, mutuellement exclusifs :
 *  A) la production couvre toute la demande de jour → aucun achat réseau le
 *     jour, tout l'achat réseau relevé correspond à la conso de nuit ⇒
 *     total = achatRéseau / (1 - jour%).
 *  B) la production ne suffit pas → tout est autoconsommé directement (rien
 *     n'est exporté), et l'achat réseau comble le reste (jour + nuit) ⇒
 *     total = achatRéseau + production.
 * Le cas correct est déterminé en vérifiant laquelle des deux hypothèses est
 * cohérente avec elle-même (la production suffit-elle, oui ou non, à couvrir
 * la demande de jour du total qu'elle implique).
 */
export function deriveTotalConsumptionFromGridImport(
  gridImportKwh: number,
  dayConsumptionPercent: number,
  production: number
): number {
  if (gridImportKwh <= 0) return 0
  const d = Math.min(0.999, Math.max(0, dayConsumptionPercent / 100))

  const totalIfProductionCoversDay = gridImportKwh / (1 - d)
  const dayDemandIfProductionCoversDay = d * totalIfProductionCoversDay
  if (production >= dayDemandIfProductionCoversDay) {
    return totalIfProductionCoversDay
  }
  return gridImportKwh + production
}

export function computeEnergyScenario(
  annualConsumptionKwh: number,
  dayConsumptionPercent: number,
  production: number,
  batteryKwh: number,
  batteryMode: BatteryMode
): EnergyScenario {
  const consoDay = annualConsumptionKwh * (dayConsumptionPercent / 100)
  const consoNight = annualConsumptionKwh * (1 - dayConsumptionPercent / 100)

  const selfConsoDirect = Math.min(production, consoDay)
  const exportedNoBattery = Math.max(0, production - selfConsoDirect)
  const importedNoBattery = Math.max(0, annualConsumptionKwh - selfConsoDirect)
  const selfConsoRateNoBattery = production > 0 ? selfConsoDirect / production : 0
  const selfProductionRateNoBattery = annualConsumptionKwh > 0 ? selfConsoDirect / annualConsumptionKwh : 0

  // Batterie physique : plafonnée par sa capacité (un cycle plein par jour,
  // 365 j/an). Batterie virtuelle : pas de capacité physique, tout le
  // surplus exporté est potentiellement récupérable. Sans stockage : rien.
  let capturableGross = 0
  if (batteryMode === 'physique') {
    capturableGross = Math.min(exportedNoBattery, batteryKwh * 365)
  } else if (batteryMode === 'virtuelle') {
    capturableGross = exportedNoBattery
  }
  const restitutionRatio = batteryMode === 'virtuelle' ? VIRTUAL_BATTERY_RESTITUTION_RATIO : BATTERY_ROUND_TRIP_EFFICIENCY
  const capturedByBattery = capturableGross * restitutionRatio

  let selfConsoWithBattery = Math.min(annualConsumptionKwh, selfConsoDirect + capturedByBattery)
  let selfProductionRateWithBattery = annualConsumptionKwh > 0 ? selfConsoWithBattery / annualConsumptionKwh : 0

  let cappedAt95 = false
  if (selfProductionRateWithBattery > REALISM_CAP) {
    cappedAt95 = true
    selfProductionRateWithBattery = REALISM_CAP
    selfConsoWithBattery = REALISM_CAP * annualConsumptionKwh
  }

  const importedWithBattery = Math.max(0, annualConsumptionKwh - selfConsoWithBattery)
  const exportedWithBattery = Math.max(0, production - selfConsoDirect - capturableGross)

  return {
    production,
    consoDay,
    consoNight,
    selfConsoDirect,
    exportedNoBattery,
    importedNoBattery,
    selfConsoRateNoBattery,
    selfProductionRateNoBattery,
    capturedByBattery,
    selfConsoWithBattery,
    selfProductionRateWithBattery,
    importedWithBattery,
    exportedWithBattery,
    cappedAt95,
  }
}
