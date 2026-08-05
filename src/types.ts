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

export interface SystemInfo {
  kitKwc: number
  batteryKwh: number
  kitAuto: boolean
  batteryAuto: boolean
  heatPump: boolean
  hotWaterThermo: boolean
}

export interface FinanceInfo {
  kitInstalledPrice: number | ''
  batteryInstalledPrice: number | ''
  subsidies: number
  buybackRateCents: number
  electricityPriceIncrease: number
  panelDegradation: number
  financingEnabled: boolean
  loanDurationYears: number
  loanRateAnnualPercent: number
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
}
