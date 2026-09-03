export type Region = 'PACA' | 'AURA'
export type Orientation = 'Sud' | 'Sud-Est/Sud-Ouest' | 'Est/Ouest' | 'Nord'

export interface ClientInfo {
  firstName: string
  lastName: string
  address: string
  postalCode: string
  city: string
  phone: string
  email: string
  visitDate: string
  salesRep: string
  pdlNumber: string
}

export interface ConsumptionInfo {
  annualConsumptionKwh: number | ''
  pricePerKwh: number | ''
  dayConsumptionPercent: number
}

export interface RoofInfo {
  region: Region
  orientation: Orientation
  roofSurface: number | ''
}

export type BatteryMode = 'aucune' | 'physique' | 'virtuelle'

export interface SystemInfo {
  kitKwc: number
  batteryKwh: number
  kitAuto: boolean
  batteryAuto: boolean
  batteryMode: BatteryMode
  // Client équipé de panneaux avant le RDV : kitKwc représente alors la
  // puissance déjà installée (pas un kit à vendre), le kit PV sort de
  // l'investissement chiffré, et les économies affichées ne reflètent que
  // l'apport de la batterie par rapport à la situation actuelle du client.
  hasExistingPv: boolean
  // Kit existant trop petit pour dégager du surplus (cf.
  // suggestAdditionalKitKwc) : puissance à ajouter proposée en complément,
  // pour comparer dans le rapport "batterie seule" vs "batterie + panneaux
  // en plus". Ignoré si hasExistingPv est faux ou si la valeur est à 0.
  additionalKitKwc: number
  additionalKitAuto: boolean
  heatPump: boolean
  hotWaterThermo: boolean
}

export interface FinanceInfo {
  kitInstalledPrice: number | ''
  batteryInstalledPrice: number | ''
  batteryVirtualMonthlyFee: number
  // Aides liées au kit PV neuf (prime autoconsommation, etc.) — non
  // applicables quand system.hasExistingPv est vrai.
  subsidies: number
  // Aide dédiée à l'ajout d'une batterie seule (aide régionale stockage,
  // etc.) — distincte de `subsidies` pour ne pas mélanger les deux dans le
  // rapport, utilisée à la place de `subsidies` quand hasExistingPv est vrai.
  batterySubsidies: number
  // Prix et aide du kit complémentaire (panneaux en plus) proposé en option
  // quand le kit existant est trop petit pour dégager du surplus — cf.
  // system.additionalKitKwc. Ignorés tant que cette puissance est à 0.
  additionalKitInstalledPrice: number | ''
  additionalKitSubsidies: number
  buybackRateCents: number
  electricityPriceIncrease: number
  panelDegradation: number
  financingEnabled: boolean
  loanDurationYears: number
  loanRateAnnualPercent: number
  heatPumpCurrentAnnualCost: number | ''
  heatPumpSavingsPercent: number
  hotWaterCurrentAnnualCost: number | ''
  hotWaterSavingsPercent: number
}

export type InverterType = 'central' | 'micro'

export interface EquipmentInfo {
  panelBrand: string
  panelModel: string
  panelWarrantyYears: number | ''
  inverterType: InverterType
  inverterBrand: string
  inverterModel: string
  inverterWarrantyYears: number | ''
  batteryBrand: string
  batteryModel: string
  batteryWarrantyYears: number | ''
}

export interface ReportData {
  client: ClientInfo
  consumption: ConsumptionInfo
  roof: RoofInfo
  system: SystemInfo
  finance: FinanceInfo
  equipment: EquipmentInfo
}

export interface YearProjection {
  year: number
  pricePerKwh: number
  invoiceWithoutPV: number
  yearlySaving: number
  cumulativeSaving: number
}

export interface EnergyScenario {
  production: number
  consoDay: number
  consoNight: number
  selfConsoDirect: number
  exportedNoBattery: number
  importedNoBattery: number
  selfConsoRateNoBattery: number
  selfProductionRateNoBattery: number
  capturedByBattery: number
  selfConsoWithBattery: number
  selfProductionRateWithBattery: number
  importedWithBattery: number
  exportedWithBattery: number
  cappedAt95: boolean
}

export interface FinancialResult {
  currentInvoice: number
  installationCost: number
  year1Saving: number
  annualServiceFee: number
  equipmentYear1Saving: number
  newInvoice: number
  projection: YearProjection[]
  roiYears: number | null
  totalSaving20y: number
  netGain20y: number
  monthlyPayment: number | null
}

export interface CalculationResult {
  regionYield: number
  orientationFactor: number
  suggestedKitKwc: number
  suggestedBatteryKwh: number
  maxKwcFromRoofSurface: number | null
  roofExceeded: boolean
  energy: EnergyScenario | null
  financial: FinancialResult | null
  panelsCount: number
  hasConsumptionData: boolean
  hasFinanceData: boolean
  // Comparatif "et si on ajoutait des panneaux" — uniquement pertinent pour
  // un client déjà équipé (system.hasExistingPv) dont le kit ne couvre pas
  // sa demande de jour. suggestedAdditionalKitKwc reste calculé même à 0
  // (kit déjà suffisant) ; les scénarios *WithExtraPanels sont nuls tant que
  // additionalKitKwc est à 0 ou que les données nécessaires manquent.
  suggestedAdditionalKitKwc: number
  energyWithExtraPanels: EnergyScenario | null
  financialWithExtraPanels: FinancialResult | null
  hasExtraPanelsFinanceData: boolean
}
