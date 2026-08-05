import { useMemo, useState } from 'react'
import type {
  CalculationResult,
  ClientInfo,
  ConsumptionInfo,
  EnergyScenario,
  EquipmentInfo,
  FinanceInfo,
  FinancialResult,
  RoofInfo,
  SystemInfo,
} from '../types'
import {
  KIT_SIZES,
  ORIENTATION_FACTOR,
  REGION_YIELD,
  BATTERY_SIZES,
  maxKwcFromRoofSurface,
  panelsCount,
  suggestBatteryKwh,
  suggestKitKwc,
} from '../calculations/sizing'
import { computeEnergyScenario, computeProduction } from '../calculations/energyModel'
import { computeFinancials } from '../calculations/financials'

function todayISO(): string {
  const d = new Date()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}

const emptyClient: ClientInfo = {
  firstName: '',
  lastName: '',
  address: '',
  postalCode: '',
  city: '',
  phone: '',
  email: '',
  visitDate: todayISO(),
  salesRep: '',
}

const emptyConsumption: ConsumptionInfo = {
  annualConsumptionKwh: '',
  pricePerKwh: '',
  dayConsumptionPercent: 60,
}

const emptyRoof: RoofInfo = {
  region: 'PACA',
  orientation: 'Sud',
  roofSurface: '',
}

const defaultSystem: SystemInfo = {
  kitKwc: KIT_SIZES[0],
  batteryKwh: BATTERY_SIZES[0],
  kitAuto: true,
  batteryAuto: true,
  heatPump: false,
  hotWaterThermo: false,
}

const emptyFinance: FinanceInfo = {
  kitInstalledPrice: '',
  batteryInstalledPrice: '',
  subsidies: 0,
  buybackRateCents: 1.1,
  electricityPriceIncrease: 5,
  panelDegradation: 0.5,
  financingEnabled: false,
  loanDurationYears: 15,
  loanRateAnnualPercent: 4.5,
}

// Panneaux, onduleur et batterie : matériel standard SPIRECO (confirmé par
// le commercial le 05/08/2026), pré-rempli par défaut mais modifiable en
// RDV si un dossier utilise autre chose (cf. INVERTER_PRESETS dans
// EquipmentForm.tsx pour basculer rapidement sur un micro-onduleur
// Enphase/APsystems quand ce n'est pas du Huawei).
// Panneaux : MaviWatt 500 (réf. MW500M10RT-B60HBT), N-Type biverre/
// bifacial, 30 ans garantie produit ET performance — source fiche
// technique constructeur (MAVISUN, DOC PV 500 MAVIWATT.pdf, fournie le
// 05/08/2026). Onduleur/batterie : garantie usuelle du marché (~10 ans),
// à ajuster selon la fiche technique réelle si elle diffère.
const emptyEquipment: EquipmentInfo = {
  panelBrand: 'Maviwatt',
  panelModel: 'MW500M10RT-B60HBT',
  panelWarrantyYears: 30,
  inverterType: 'central',
  inverterBrand: 'Huawei',
  inverterModel: '',
  inverterWarrantyYears: 10,
  batteryBrand: 'Huawei',
  batteryModel: 'Luna 2000',
  batteryWarrantyYears: 10,
}

export function useReportState() {
  const [client, setClient] = useState<ClientInfo>({ ...emptyClient })
  const [consumption, setConsumption] = useState<ConsumptionInfo>({ ...emptyConsumption })
  const [roof, setRoof] = useState<RoofInfo>({ ...emptyRoof })
  const [system, setSystem] = useState<SystemInfo>({ ...defaultSystem })
  const [finance, setFinance] = useState<FinanceInfo>({ ...emptyFinance })
  const [equipment, setEquipment] = useState<EquipmentInfo>({ ...emptyEquipment })

  const regionYield = REGION_YIELD[roof.region]
  const orientationFactor = ORIENTATION_FACTOR[roof.orientation]
  const annualConsumptionKwh = typeof consumption.annualConsumptionKwh === 'number' ? consumption.annualConsumptionKwh : 0

  const suggestedKitKwc = useMemo(
    () => suggestKitKwc(annualConsumptionKwh, regionYield),
    [annualConsumptionKwh, regionYield]
  )
  const suggestedBatteryKwh = useMemo(
    () => suggestBatteryKwh(annualConsumptionKwh, consumption.dayConsumptionPercent),
    [annualConsumptionKwh, consumption.dayConsumptionPercent]
  )

  // Apply auto-suggestions while the user hasn't manually touched the select.
  const effectiveKitKwc = system.kitAuto ? suggestedKitKwc : system.kitKwc
  const effectiveBatteryKwh = system.batteryAuto ? suggestedBatteryKwh : system.batteryKwh

  function updateClient(patch: Partial<ClientInfo>) {
    setClient((prev) => ({ ...prev, ...patch }))
  }
  function updateConsumption(patch: Partial<ConsumptionInfo>) {
    setConsumption((prev) => ({ ...prev, ...patch }))
  }
  function updateRoof(patch: Partial<RoofInfo>) {
    setRoof((prev) => ({ ...prev, ...patch }))
  }
  function setKitKwc(value: number) {
    setSystem((prev) => ({ ...prev, kitKwc: value, kitAuto: false }))
  }
  function setBatteryKwh(value: number) {
    setSystem((prev) => ({ ...prev, batteryKwh: value, batteryAuto: false }))
  }
  function updateSystem(patch: Partial<Pick<SystemInfo, 'heatPump' | 'hotWaterThermo'>>) {
    setSystem((prev) => ({ ...prev, ...patch }))
  }
  function updateFinance(patch: Partial<FinanceInfo>) {
    setFinance((prev) => ({ ...prev, ...patch }))
  }
  function updateEquipment(patch: Partial<EquipmentInfo>) {
    setEquipment((prev) => ({ ...prev, ...patch }))
  }

  function resetAll() {
    setClient({ ...emptyClient, visitDate: todayISO() })
    setConsumption({ ...emptyConsumption })
    setRoof({ ...emptyRoof })
    setSystem({ ...defaultSystem })
    setFinance({ ...emptyFinance })
    setEquipment({ ...emptyEquipment })
  }

  const maxKwcFromRoof = roof.roofSurface !== '' ? maxKwcFromRoofSurface(roof.roofSurface) : null
  const roofExceeded = maxKwcFromRoof !== null && effectiveKitKwc > maxKwcFromRoof

  const hasConsumptionData = annualConsumptionKwh > 0 && consumption.pricePerKwh !== '' && consumption.pricePerKwh > 0
  const hasFinanceData =
    finance.kitInstalledPrice !== '' &&
    finance.kitInstalledPrice > 0 &&
    finance.batteryInstalledPrice !== '' &&
    finance.batteryInstalledPrice >= 0

  const calculation: CalculationResult = useMemo(() => {
    const production = computeProduction(effectiveKitKwc, regionYield, orientationFactor)

    let energy: EnergyScenario | null = null
    if (hasConsumptionData) {
      energy = computeEnergyScenario(annualConsumptionKwh, consumption.dayConsumptionPercent, production, effectiveBatteryKwh)
    }

    let financial: FinancialResult | null = null
    if (hasConsumptionData && hasFinanceData && energy) {
      financial = computeFinancials({
        annualConsumptionKwh,
        pricePerKwh: consumption.pricePerKwh as number,
        kitInstalledPrice: finance.kitInstalledPrice as number,
        batteryInstalledPrice: finance.batteryInstalledPrice as number,
        subsidies: finance.subsidies,
        selfConsoWithBattery: energy.selfConsoWithBattery,
        exportedWithBattery: energy.exportedWithBattery,
        buybackRateCents: finance.buybackRateCents,
        electricityPriceIncreasePercent: finance.electricityPriceIncrease,
        panelDegradationPercent: finance.panelDegradation,
        financingEnabled: finance.financingEnabled,
        loanDurationYears: finance.loanDurationYears,
        loanRateAnnualPercent: finance.loanRateAnnualPercent,
      })
    }

    return {
      regionYield,
      orientationFactor,
      suggestedKitKwc,
      suggestedBatteryKwh,
      maxKwcFromRoofSurface: maxKwcFromRoof,
      roofExceeded,
      energy,
      financial,
      panelsCount: panelsCount(effectiveKitKwc),
      hasConsumptionData,
      hasFinanceData,
    }
  }, [
    effectiveKitKwc,
    effectiveBatteryKwh,
    regionYield,
    orientationFactor,
    hasConsumptionData,
    hasFinanceData,
    annualConsumptionKwh,
    consumption.dayConsumptionPercent,
    consumption.pricePerKwh,
    finance,
    suggestedKitKwc,
    suggestedBatteryKwh,
    maxKwcFromRoof,
    roofExceeded,
  ])

  return {
    client,
    consumption,
    roof,
    system: { ...system, kitKwc: effectiveKitKwc, batteryKwh: effectiveBatteryKwh },
    finance,
    equipment,
    calculation,
    updateClient,
    updateConsumption,
    updateRoof,
    setKitKwc,
    setBatteryKwh,
    updateSystem,
    updateFinance,
    updateEquipment,
    resetAll,
  }
}

export type ReportStateApi = ReturnType<typeof useReportState>
