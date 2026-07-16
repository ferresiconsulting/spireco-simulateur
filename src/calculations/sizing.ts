import type { Orientation, Region } from '../types'

export const REGION_YIELD: Record<Region, number> = {
  PACA: 1500,
  AURA: 1400,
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

export function maxKwcFromRoofSurface(roofSurfaceM2: number): number {
  return Math.floor((roofSurfaceM2 / 5.5) * 2) / 2
}

export function panelsCount(kitKwc: number): number {
  return Math.round((kitKwc * 1000) / PANEL_WATTAGE_WC)
}
