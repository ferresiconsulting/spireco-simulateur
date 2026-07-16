import type { EnergyScenario } from '../types'

const BATTERY_ROUND_TRIP_EFFICIENCY = 0.9
const REALISM_CAP = 0.95

export function computeProduction(kitKwc: number, regionYield: number, orientationFactor: number): number {
  return kitKwc * regionYield * orientationFactor
}

export function computeEnergyScenario(
  annualConsumptionKwh: number,
  dayConsumptionPercent: number,
  production: number,
  batteryKwh: number
): EnergyScenario {
  const consoDay = annualConsumptionKwh * (dayConsumptionPercent / 100)
  const consoNight = annualConsumptionKwh * (1 - dayConsumptionPercent / 100)

  const selfConsoDirect = Math.min(production, consoDay)
  const exportedNoBattery = Math.max(0, production - selfConsoDirect)
  const importedNoBattery = Math.max(0, annualConsumptionKwh - selfConsoDirect)
  const selfConsoRateNoBattery = production > 0 ? selfConsoDirect / production : 0
  const selfProductionRateNoBattery = annualConsumptionKwh > 0 ? selfConsoDirect / annualConsumptionKwh : 0

  const capturableGross = Math.min(exportedNoBattery, batteryKwh * 365)
  const capturedByBattery = capturableGross * BATTERY_ROUND_TRIP_EFFICIENCY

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
