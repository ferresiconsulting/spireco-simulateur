import type { FinancialResult, YearProjection } from '../types'

const PROJECTION_YEARS = 20

export function computeFinancials(params: {
  annualConsumptionKwh: number
  pricePerKwh: number
  kitKwc: number
  pricePerKwc: number
  batteryKwh: number
  pricePerKwhBattery: number
  subsidies: number
  selfConsoWithBattery: number
  exportedWithBattery: number
  buybackRateCents: number
  electricityPriceIncreasePercent: number
  panelDegradationPercent: number
}): FinancialResult {
  const {
    annualConsumptionKwh,
    pricePerKwh,
    kitKwc,
    pricePerKwc,
    batteryKwh,
    pricePerKwhBattery,
    subsidies,
    selfConsoWithBattery,
    exportedWithBattery,
    buybackRateCents,
    electricityPriceIncreasePercent,
    panelDegradationPercent,
  } = params

  const buybackRate = buybackRateCents / 100
  const electricityPriceIncrease = electricityPriceIncreasePercent / 100
  const panelDegradation = panelDegradationPercent / 100

  const currentInvoice = annualConsumptionKwh * pricePerKwh
  const installationCost = kitKwc * pricePerKwc + batteryKwh * pricePerKwhBattery - subsidies
  const year1Saving = selfConsoWithBattery * pricePerKwh + exportedWithBattery * buybackRate
  const newInvoice = Math.max(0, currentInvoice - year1Saving)

  const projection: YearProjection[] = []
  let cumulative = 0
  for (let n = 1; n <= PROJECTION_YEARS; n++) {
    const priceAtYearN = pricePerKwh * Math.pow(1 + electricityPriceIncrease, n - 1)
    const degradationFactor = Math.pow(1 - panelDegradation, n - 1)
    const yearlySaving =
      selfConsoWithBattery * degradationFactor * priceAtYearN +
      exportedWithBattery * degradationFactor * buybackRate
    cumulative += yearlySaving
    const invoiceWithoutPV = annualConsumptionKwh * priceAtYearN
    projection.push({
      year: n,
      pricePerKwh: priceAtYearN,
      invoiceWithoutPV,
      yearlySaving,
      cumulativeSaving: cumulative,
    })
  }

  let roiYears: number | null = null
  if (installationCost > 0) {
    let prevCumulative = 0
    for (const p of projection) {
      if (p.cumulativeSaving >= installationCost) {
        const fraction = (installationCost - prevCumulative) / (p.cumulativeSaving - prevCumulative)
        roiYears = p.year - 1 + fraction
        break
      }
      prevCumulative = p.cumulativeSaving
    }
  } else {
    roiYears = 0
  }

  const totalSaving20y = projection[projection.length - 1]?.cumulativeSaving ?? 0
  const netGain20y = totalSaving20y - installationCost

  return {
    currentInvoice,
    installationCost,
    year1Saving,
    newInvoice,
    projection,
    roiYears,
    totalSaving20y,
    netGain20y,
  }
}
