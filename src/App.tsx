import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useReportState } from './hooks/useReportState'
import { useGeocode } from './hooks/useGeocode'
import ClientForm from './components/form/ClientForm'
import ConsumptionForm from './components/form/ConsumptionForm'
import RoofForm from './components/form/RoofForm'
import SystemForm from './components/form/SystemForm'
import FinanceForm from './components/form/FinanceForm'
import EquipmentForm from './components/form/EquipmentForm'
import DossierManager from './components/form/DossierManager'
import ReportPreview from './components/report/ReportPreview'
import type { ReportPageRefs } from './components/report/ReportPreview'
import { exportReportToPdf } from './lib/pdfExport'
import './styles/app.css'
import './styles/form.css'
import './styles/report.css'

export default function App() {
  const {
    client,
    consumption,
    roof,
    system,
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
  } = useReportState()

  const [isExporting, setIsExporting] = useState(false)
  const [currentDossierId, setCurrentDossierId] = useState<string | null>(null)
  const geocode = useGeocode(client.address, client.postalCode, client.city)

  const pageRefs: ReportPageRefs = {
    cover: useRef<HTMLDivElement>(null),
    context: useRef<HTMLDivElement>(null),
    analysis: useRef<HTMLDivElement>(null),
    roofmap: useRef<HTMLDivElement>(null),
    situation: useRef<HTMLDivElement>(null),
    equipment: useRef<HTMLDivElement>(null),
    cta: useRef<HTMLDivElement>(null),
  }

  const reportData = { client, consumption, roof, system, finance, equipment }

  async function handleGeneratePdf() {
    // flushSync forces the unscaled (forExport) layout to commit to the DOM
    // synchronously, before html2canvas starts reading it.
    flushSync(() => setIsExporting(true))
    try {
      await exportReportToPdf(pageRefs, client)
    } catch (err) {
      console.error(err)
      window.alert("Une erreur est survenue pendant la génération du PDF. Réessayez.")
    } finally {
      setIsExporting(false)
    }
  }

  function handleReset() {
    if (window.confirm('Réinitialiser toutes les données saisies pour ce client ?')) {
      resetAll()
      setCurrentDossierId(null)
    }
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__brand">
          <div className="app-header__logo" />
          <div>
            <div className="app-header__title">SPIRECO</div>
            <div className="app-header__subtitle">Simulateur prospect — RDV client</div>
          </div>
        </div>
      </header>

      <div className="form-panel">
        <DossierManager
          data={reportData}
          currentId={currentDossierId}
          onSaved={(id) => setCurrentDossierId(id)}
          onLoad={(data, id) => {
            loadDossier(data)
            setCurrentDossierId(id)
          }}
        />
        <ClientForm client={client} onChange={updateClient} geocode={geocode} />
        <ConsumptionForm
          consumption={consumption}
          hasExistingPv={system.hasExistingPv}
          onHasExistingPvChange={setHasExistingPv}
          onChange={updateConsumption}
        />
        <RoofForm
          roof={roof}
          onChange={updateRoof}
          roofExceeded={calculation.roofExceeded}
          maxKwc={calculation.maxKwcFromRoofSurface}
        />
        <SystemForm
          system={system}
          onKitChange={setKitKwc}
          onBatteryChange={setBatteryKwh}
          onBatteryModeChange={setBatteryMode}
          onAdditionalKitChange={setAdditionalKitKwc}
          onSystemChange={updateSystem}
        />
        <FinanceForm
          finance={finance}
          batteryMode={system.batteryMode}
          hasExistingPv={system.hasExistingPv}
          additionalKitKwc={system.additionalKitKwc}
          heatPump={system.heatPump}
          hotWaterThermo={system.hotWaterThermo}
          onChange={updateFinance}
        />
        <EquipmentForm
          equipment={equipment}
          batteryMode={system.batteryMode}
          hasExistingPv={system.hasExistingPv}
          onChange={updateEquipment}
        />

        <div className="actions-bar">
          <button className="btn btn-secondary" onClick={handleReset} disabled={isExporting}>
            Nouveau client / réinitialiser
          </button>
          <button className="btn btn-primary" onClick={handleGeneratePdf} disabled={isExporting}>
            {isExporting ? 'Génération en cours…' : 'Générer le PDF'}
          </button>
        </div>
      </div>

      <div className="preview-panel">
        <ReportPreview
          data={reportData}
          calculation={calculation}
          pageRefs={pageRefs}
          geocode={geocode}
          forExport={isExporting}
        />
      </div>
    </div>
  )
}
