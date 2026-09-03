import type { BatteryMode, FinancialResult, YearProjection } from '../types'

const PROJECTION_YEARS = 20

export function computeFinancials(params: {
  annualConsumptionKwh: number
  pricePerKwh: number
  kitInstalledPrice: number
  batteryInstalledPrice: number
  batteryMode: BatteryMode
  batteryVirtualMonthlyFee: number
  subsidies: number
  selfConsoWithBattery: number
  exportedWithBattery: number
  // Autoconsommation/export "de référence", déjà acquis avant la mesure
  // chiffrée ici — 0 pour une installation neuve (référence = aucun PV).
  // Pour un client déjà équipé de panneaux (ajout de batterie seule), on
  // passe ici energy.selfConsoDirect / energy.exportedNoBattery : la
  // facture de référence et les économies ne reflètent alors que ce que la
  // batterie apporte en plus de l'installation PV déjà en place.
  selfConsoBaseline?: number
  exportedBaseline?: number
  buybackRateCents: number
  electricityPriceIncreasePercent: number
  panelDegradationPercent: number
  financingEnabled?: boolean
  loanDurationYears?: number
  loanRateAnnualPercent?: number
  heatPump?: boolean
  heatPumpCurrentAnnualCost?: number
  heatPumpSavingsPercent?: number
  hotWaterThermo?: boolean
  hotWaterCurrentAnnualCost?: number
  hotWaterSavingsPercent?: number
}): FinancialResult {
  const {
    annualConsumptionKwh,
    pricePerKwh,
    kitInstalledPrice,
    batteryInstalledPrice,
    batteryMode,
    batteryVirtualMonthlyFee,
    subsidies,
    selfConsoWithBattery,
    exportedWithBattery,
    selfConsoBaseline = 0,
    exportedBaseline = 0,
    buybackRateCents,
    electricityPriceIncreasePercent,
    panelDegradationPercent,
    financingEnabled,
    loanDurationYears,
    loanRateAnnualPercent,
    heatPump,
    heatPumpCurrentAnnualCost = 0,
    heatPumpSavingsPercent = 0,
    hotWaterThermo,
    hotWaterCurrentAnnualCost = 0,
    hotWaterSavingsPercent = 0,
  } = params

  const buybackRate = buybackRateCents / 100
  const electricityPriceIncrease = electricityPriceIncreasePercent / 100
  const panelDegradation = panelDegradationPercent / 100

  // Batterie physique : coût d'achat unique, intégré à l'investissement.
  // Batterie virtuelle : pas d'achat, un abonnement annuel qui vient réduire
  // l'économie nette chaque année (facturé par le fournisseur de la
  // batterie virtuelle, pas par vous — ne rentre donc pas dans le coût
  // d'installation). Abonnement retenu constant sur 20 ans, non indexé
  // (simplification à affiner si votre fournisseur applique une révision).
  const annualServiceFee = batteryMode === 'virtuelle' ? batteryVirtualMonthlyFee * 12 : 0
  // Facture de référence : brute (aucun PV) pour une installation neuve, ou
  // nette de l'autoconsommation/export déjà acquis pour un client déjà
  // équipé (cf. selfConsoBaseline/exportedBaseline ci-dessus).
  const currentInvoice =
    annualConsumptionKwh * pricePerKwh - selfConsoBaseline * pricePerKwh - exportedBaseline * buybackRate
  const installationCost = kitInstalledPrice + (batteryMode === 'physique' ? batteryInstalledPrice : 0) - subsidies
  const grossYear1Saving =
    (selfConsoWithBattery - selfConsoBaseline) * pricePerKwh + (exportedWithBattery - exportedBaseline) * buybackRate

  // Pompe à chaleur / eau chaude thermodynamique : économie estimée à partir
  // de la facture actuelle du poste concerné (chauffage / ECS, distincte de
  // la facture électrique générale) et d'un taux d'économie usuel du marché
  // (PAC air-eau vs. chauffage électrique direct ~50-65 % ; ballon
  // thermodynamique vs. cumulus classique ~65-75 %). Ces coûts/taux sont
  // saisis par le commercial et doivent être ajustés au cas du client.
  const heatPumpYear1Saving = heatPump ? heatPumpCurrentAnnualCost * (heatPumpSavingsPercent / 100) : 0
  const hotWaterYear1Saving = hotWaterThermo ? hotWaterCurrentAnnualCost * (hotWaterSavingsPercent / 100) : 0
  const equipmentYear1Saving = heatPumpYear1Saving + hotWaterYear1Saving

  const year1Saving = grossYear1Saving - annualServiceFee + equipmentYear1Saving
  const newInvoice = Math.max(0, currentInvoice - grossYear1Saving)

  const projection: YearProjection[] = []
  let cumulative = 0
  for (let n = 1; n <= PROJECTION_YEARS; n++) {
    const priceAtYearN = pricePerKwh * Math.pow(1 + electricityPriceIncrease, n - 1)
    const degradationFactor = Math.pow(1 - panelDegradation, n - 1)
    // Le PV existant dégrade au même rythme que le PV neuf simulé ici (même
    // panneaux physiques) — la baseline est donc réduite par le même facteur
    // pour ne comparer que ce que la batterie change réellement chaque année.
    const grossYearlySaving =
      (selfConsoWithBattery - selfConsoBaseline) * degradationFactor * priceAtYearN +
      (exportedWithBattery - exportedBaseline) * degradationFactor * buybackRate
    const equipmentYearlySaving = equipmentYear1Saving * Math.pow(1 + electricityPriceIncrease, n - 1)
    const yearlySaving = grossYearlySaving - annualServiceFee + equipmentYearlySaving
    cumulative += yearlySaving
    const invoiceWithoutPV =
      annualConsumptionKwh * priceAtYearN -
      selfConsoBaseline * degradationFactor * priceAtYearN -
      exportedBaseline * degradationFactor * buybackRate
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

  let monthlyPayment: number | null = null
  if (financingEnabled && loanDurationYears && loanDurationYears > 0 && installationCost > 0) {
    const monthlyRate = (loanRateAnnualPercent ?? 0) / 100 / 12
    const months = loanDurationYears * 12
    monthlyPayment =
      monthlyRate > 0
        ? (installationCost * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months))
        : installationCost / months
  }

  return {
    currentInvoice,
    installationCost,
    year1Saving,
    annualServiceFee,
    equipmentYear1Saving,
    newInvoice,
    projection,
    roiYears,
    totalSaving20y,
    netGain20y,
    monthlyPayment,
  }
}
