import { useMemo, useState } from 'react'
import type {
  CalculationResult,
  ClientInfo,
  ConsumptionInfo,
  EnergyScenario,
  EquipmentInfo,
  FinanceInfo,
  FinancialResult,
  ReportData,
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
  suggestAdditionalKitKwc,
  suggestBatteryKwh,
  suggestBatteryKwhFromSurplus,
  suggestKitKwc,
} from '../calculations/sizing'
import { computeEnergyScenario, computeProduction, deriveTotalConsumptionFromGridImport } from '../calculations/energyModel'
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
  pdlNumber: '',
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
  batteryMode: 'physique',
  hasExistingPv: false,
  additionalKitKwc: 0,
  additionalKitAuto: true,
  heatPump: false,
  hotWaterThermo: false,
}

// Batterie virtuelle : abonnement mensuel indicatif (ex. offre type
// MyLight150, ~13€/mois) — à ajuster selon l'offre réellement disponible
// dans votre secteur au moment du RDV.
const emptyFinance: FinanceInfo = {
  kitInstalledPrice: '',
  batteryInstalledPrice: '',
  batteryVirtualMonthlyFee: 13,
  subsidies: 0,
  batterySubsidies: 0,
  additionalKitInstalledPrice: '',
  additionalKitSubsidies: 0,
  buybackRateCents: 1.1,
  electricityPriceIncrease: 5,
  panelDegradation: 0.5,
  financingEnabled: false,
  loanDurationYears: 15,
  loanRateAnnualPercent: 4.5,
  heatPumpCurrentAnnualCost: '',
  heatPumpSavingsPercent: 55,
  hotWaterCurrentAnnualCost: '',
  hotWaterSavingsPercent: 70,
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
// Ce matériel standard ne s'applique pas à un client déjà équipé
// (system.hasExistingPv) : ses panneaux/onduleur existants ne sont pas
// repris dans l'offre, cf. EquipmentForm.tsx et EquipmentPage.tsx.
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
  // Ce que le champ "consommation" du formulaire contient réellement dépend
  // du mode : consommation totale du logement pour une installation neuve,
  // ou énergie ACHETÉE AU RÉSEAU (Hello Watt / Enedis « Ma consommation »,
  // panneaux déjà déduits) pour un client déjà équipé — cf.
  // deriveTotalConsumptionFromGridImport ci-dessous pour la reconstitution.
  const rawConsumptionKwh = typeof consumption.annualConsumptionKwh === 'number' ? consumption.annualConsumptionKwh : 0

  const suggestedKitKwc = useMemo(
    () => suggestKitKwc(rawConsumptionKwh, regionYield),
    [rawConsumptionKwh, regionYield]
  )

  // Apply auto-suggestions while the user hasn't manually touched the select.
  const effectiveKitKwc = system.kitAuto ? suggestedKitKwc : system.kitKwc

  // Production des panneaux déjà en place (ou du kit neuf) — nécessaire dès
  // maintenant pour reconstituer la consommation totale à partir de l'achat
  // réseau quand hasExistingPv est vrai (cf. plus bas).
  const production = computeProduction(effectiveKitKwc, regionYield, orientationFactor)

  const annualConsumptionKwh = system.hasExistingPv
    ? deriveTotalConsumptionFromGridImport(rawConsumptionKwh, consumption.dayConsumptionPercent, production)
    : rawConsumptionKwh

  const suggestedBatteryKwh = useMemo(() => {
    if (!system.hasExistingPv) return suggestBatteryKwh(annualConsumptionKwh, consumption.dayConsumptionPercent)
    // Surplus actuellement exporté (sans batterie), à capacité de kit fixe —
    // cf. commentaire de suggestBatteryKwhFromSurplus : un kit existant peut
    // ne couvrir même pas la demande de jour, auquel cas il n'y a rien à
    // stocker et une suggestion basée sur le seul besoin de nuit serait
    // trompeuse (batterie qui ne se remplirait jamais).
    const consoDay = annualConsumptionKwh * (consumption.dayConsumptionPercent / 100)
    const selfConsoDirect = Math.min(production, consoDay)
    const exportedNoBattery = Math.max(0, production - selfConsoDirect)
    return suggestBatteryKwhFromSurplus(exportedNoBattery)
  }, [system.hasExistingPv, annualConsumptionKwh, consumption.dayConsumptionPercent, production])

  const effectiveBatteryKwh = system.batteryAuto ? suggestedBatteryKwh : system.batteryKwh

  // Chiffre concret "combien de panneaux en plus" quand le kit existant est
  // trop petit pour dégager du surplus — cf. suggestAdditionalKitKwc. Reste
  // à 0 pour une installation neuve ou un kit déjà suffisant.
  const suggestedAdditionalKitKwc = useMemo(() => {
    if (!system.hasExistingPv) return 0
    return suggestAdditionalKitKwc(effectiveKitKwc, annualConsumptionKwh, regionYield)
  }, [system.hasExistingPv, effectiveKitKwc, annualConsumptionKwh, regionYield])

  const effectiveAdditionalKitKwc = system.additionalKitAuto ? suggestedAdditionalKitKwc : system.additionalKitKwc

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
  function setBatteryMode(mode: SystemInfo['batteryMode']) {
    setSystem((prev) => ({ ...prev, batteryMode: mode }))
  }
  function setAdditionalKitKwc(value: number) {
    setSystem((prev) => ({ ...prev, additionalKitKwc: value, additionalKitAuto: false }))
  }
  function setHasExistingPv(value: boolean) {
    // kitKwc devient une saisie manuelle ("puissance déjà installée") dès
    // qu'on bascule sur ce mode — l'auto-suggestion (dimensionnée pour une
    // installation neuve à partir de la conso) n'a plus de sens ici. On fige
    // la valeur affichée au moment du bascule (au lieu de révéler la valeur
    // brute jamais mise à jour pendant que "Auto" était actif) pour éviter
    // qu'un kWc différent n'apparaisse d'un coup à l'écran.
    setSystem((prev) => ({
      ...prev,
      hasExistingPv: value,
      kitKwc: value ? effectiveKitKwc : prev.kitKwc,
      kitAuto: value ? false : prev.kitAuto,
    }))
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

  function loadDossier(data: ReportData) {
    // Merge sur les valeurs par défaut : un dossier sauvegardé avant l'ajout
    // d'un champ (ex. hasExistingPv, batterySubsidies) ne doit pas charger
    // `undefined` dedans et casser les calculs financiers (NaN).
    setClient({ ...emptyClient, ...data.client })
    setConsumption({ ...emptyConsumption, ...data.consumption })
    setRoof({ ...emptyRoof, ...data.roof })
    setSystem({ ...defaultSystem, ...data.system })
    setFinance({ ...emptyFinance, ...data.finance })
    setEquipment({ ...emptyEquipment, ...data.equipment })
  }

  const maxKwcFromRoof = roof.roofSurface !== '' ? maxKwcFromRoofSurface(roof.roofSurface) : null
  const roofExceeded = maxKwcFromRoof !== null && effectiveKitKwc > maxKwcFromRoof

  const hasConsumptionData = annualConsumptionKwh > 0 && consumption.pricePerKwh !== '' && consumption.pricePerKwh > 0
  // Le prix de la batterie posée n'est requis que pour une batterie physique
  // (achat) — sans stockage ou en batterie virtuelle (abonnement), ce champ
  // ne bloque pas le calcul. Le prix du kit PV n'est requis que pour une
  // installation neuve : un client déjà équipé ne le paie pas dans cette offre.
  const hasBatteryPriceIfNeeded =
    system.batteryMode !== 'physique' || (finance.batteryInstalledPrice !== '' && finance.batteryInstalledPrice >= 0)
  const hasFinanceData = system.hasExistingPv
    ? hasBatteryPriceIfNeeded
    : finance.kitInstalledPrice !== '' && finance.kitInstalledPrice > 0 && hasBatteryPriceIfNeeded

  const calculation: CalculationResult = useMemo(() => {
    let energy: EnergyScenario | null = null
    if (hasConsumptionData) {
      energy = computeEnergyScenario(
        annualConsumptionKwh,
        consumption.dayConsumptionPercent,
        production,
        effectiveBatteryKwh,
        system.batteryMode
      )
    }

    let financial: FinancialResult | null = null
    if (hasConsumptionData && hasFinanceData && energy) {
      financial = computeFinancials({
        annualConsumptionKwh,
        pricePerKwh: consumption.pricePerKwh as number,
        // Client déjà équipé : le kit existant n'est pas vendu, il ne rentre
        // ni dans le coût ni dans les aides chiffrées ici (aide batterie
        // dédiée à la place, cf. batterySubsidies).
        kitInstalledPrice: system.hasExistingPv ? 0 : (finance.kitInstalledPrice as number),
        batteryInstalledPrice: finance.batteryInstalledPrice as number,
        batteryMode: system.batteryMode,
        batteryVirtualMonthlyFee: finance.batteryVirtualMonthlyFee,
        // Aide PV ignorée pour un client déjà équipé (champ masqué, non
        // applicable) ; l'aide batterie s'additionne dans les deux cas.
        subsidies: (system.hasExistingPv ? 0 : finance.subsidies) + finance.batterySubsidies,
        selfConsoWithBattery: energy.selfConsoWithBattery,
        exportedWithBattery: energy.exportedWithBattery,
        selfConsoBaseline: system.hasExistingPv ? energy.selfConsoDirect : 0,
        exportedBaseline: system.hasExistingPv ? energy.exportedNoBattery : 0,
        buybackRateCents: finance.buybackRateCents,
        electricityPriceIncreasePercent: finance.electricityPriceIncrease,
        panelDegradationPercent: finance.panelDegradation,
        financingEnabled: finance.financingEnabled,
        loanDurationYears: finance.loanDurationYears,
        loanRateAnnualPercent: finance.loanRateAnnualPercent,
        heatPump: system.heatPump,
        heatPumpCurrentAnnualCost: finance.heatPumpCurrentAnnualCost === '' ? 0 : finance.heatPumpCurrentAnnualCost,
        heatPumpSavingsPercent: finance.heatPumpSavingsPercent,
        hotWaterThermo: system.hotWaterThermo,
        hotWaterCurrentAnnualCost: finance.hotWaterCurrentAnnualCost === '' ? 0 : finance.hotWaterCurrentAnnualCost,
        hotWaterSavingsPercent: finance.hotWaterSavingsPercent,
      })
    }

    // Comparatif "et si on ajoutait des panneaux" — toujours comparé à la
    // MÊME situation actuelle (energy.selfConsoDirect/exportedNoBattery,
    // existant sans batterie ni panneau en plus), pour que les deux
    // scénarios (batterie seule / batterie + panneaux) soient mesurés sur la
    // même base et réellement comparables dans le rapport.
    let energyWithExtraPanels: EnergyScenario | null = null
    let financialWithExtraPanels: FinancialResult | null = null
    let hasExtraPanelsFinanceData = false
    if (system.hasExistingPv && effectiveAdditionalKitKwc > 0 && hasConsumptionData && energy) {
      const productionWithExtra = computeProduction(effectiveKitKwc + effectiveAdditionalKitKwc, regionYield, orientationFactor)
      energyWithExtraPanels = computeEnergyScenario(
        annualConsumptionKwh,
        consumption.dayConsumptionPercent,
        productionWithExtra,
        effectiveBatteryKwh,
        system.batteryMode
      )
      hasExtraPanelsFinanceData =
        hasFinanceData && finance.additionalKitInstalledPrice !== '' && (finance.additionalKitInstalledPrice as number) >= 0
      if (hasExtraPanelsFinanceData) {
        financialWithExtraPanels = computeFinancials({
          annualConsumptionKwh,
          pricePerKwh: consumption.pricePerKwh as number,
          kitInstalledPrice: finance.additionalKitInstalledPrice as number,
          batteryInstalledPrice: finance.batteryInstalledPrice as number,
          batteryMode: system.batteryMode,
          batteryVirtualMonthlyFee: finance.batteryVirtualMonthlyFee,
          subsidies: finance.batterySubsidies + finance.additionalKitSubsidies,
          selfConsoWithBattery: energyWithExtraPanels.selfConsoWithBattery,
          exportedWithBattery: energyWithExtraPanels.exportedWithBattery,
          selfConsoBaseline: energy.selfConsoDirect,
          exportedBaseline: energy.exportedNoBattery,
          buybackRateCents: finance.buybackRateCents,
          electricityPriceIncreasePercent: finance.electricityPriceIncrease,
          panelDegradationPercent: finance.panelDegradation,
          financingEnabled: finance.financingEnabled,
          loanDurationYears: finance.loanDurationYears,
          loanRateAnnualPercent: finance.loanRateAnnualPercent,
          heatPump: system.heatPump,
          heatPumpCurrentAnnualCost: finance.heatPumpCurrentAnnualCost === '' ? 0 : finance.heatPumpCurrentAnnualCost,
          heatPumpSavingsPercent: finance.heatPumpSavingsPercent,
          hotWaterThermo: system.hotWaterThermo,
          hotWaterCurrentAnnualCost: finance.hotWaterCurrentAnnualCost === '' ? 0 : finance.hotWaterCurrentAnnualCost,
          hotWaterSavingsPercent: finance.hotWaterSavingsPercent,
        })
      }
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
      suggestedAdditionalKitKwc,
      energyWithExtraPanels,
      financialWithExtraPanels,
      hasExtraPanelsFinanceData,
    }
  }, [
    effectiveKitKwc,
    effectiveBatteryKwh,
    effectiveAdditionalKitKwc,
    production,
    system.batteryMode,
    system.hasExistingPv,
    system.heatPump,
    system.hotWaterThermo,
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
    suggestedAdditionalKitKwc,
    maxKwcFromRoof,
    roofExceeded,
  ])

  return {
    client,
    consumption,
    roof,
    system: {
      ...system,
      kitKwc: effectiveKitKwc,
      batteryKwh: effectiveBatteryKwh,
      additionalKitKwc: effectiveAdditionalKitKwc,
    },
    finance,
    equipment,
    calculation,
    updateClient,
    updateConsumption,
    updateRoof,
    setKitKwc,
    setBatteryKwh,
    setBatteryMode,
    setHasExistingPv,
    setAdditionalKitKwc,
    updateSystem,
    updateFinance,
    updateEquipment,
    resetAll,
    loadDossier,
  }
}

export type ReportStateApi = ReturnType<typeof useReportState>
