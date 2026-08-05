import type { RefObject } from 'react'
import type { CalculationResult, ReportData } from '../../types'
import type { Coordinates, GeocodeStatus } from '../../hooks/useGeocode'
import { useElementWidth } from '../../hooks/useElementWidth'
import CoverPage from './CoverPage'
import ContextPage from './ContextPage'
import AnalysisPage from './AnalysisPage'
import RoofMapPage from './RoofMapPage'
import SituationPage from './SituationPage'
import EquipmentPage from './EquipmentPage'
import CtaPage from './CtaPage'

export interface ReportPageRefs {
  cover: RefObject<HTMLDivElement>
  context: RefObject<HTMLDivElement>
  analysis: RefObject<HTMLDivElement>
  roofmap: RefObject<HTMLDivElement>
  situation: RefObject<HTMLDivElement>
  equipment: RefObject<HTMLDivElement>
  cta: RefObject<HTMLDivElement>
}

interface Props {
  data: ReportData
  calculation: CalculationResult
  pageRefs: ReportPageRefs
  geocode: { coords: Coordinates | null; status: GeocodeStatus }
  forExport?: boolean
}

const A4_WIDTH = 794
const A4_HEIGHT = 1123

export default function ReportPreview({ data, calculation, pageRefs, geocode, forExport = false }: Props) {
  const { ref, width } = useElementWidth<HTMLDivElement>()
  const DESKTOP_MAX_SCALE = 0.7
  const previewScale = width > 0 ? Math.min(DESKTOP_MAX_SCALE, width / A4_WIDTH) : DESKTOP_MAX_SCALE
  const scale = forExport ? 1 : previewScale

  // During export, the transform must be driven by React state (not a
  // one-off DOM mutation from pdfExport.ts) — any unrelated re-render
  // (e.g. the "Génération en cours…" button toggling) would otherwise
  // reapply the scaled transform mid-capture and truncate the page.
  const pageStyle = { transform: forExport ? 'none' : `scale(${scale})`, transformOrigin: 'top left' as const }

  const pages = [
    { key: 'cover', label: 'Page 1 — Couverture', node: <CoverPage ref={pageRefs.cover} data={data} style={pageStyle} /> },
    {
      key: 'context',
      label: 'Page 2 — Le contexte 2026',
      node: <ContextPage ref={pageRefs.context} data={data} calculation={calculation} style={pageStyle} />,
    },
    {
      key: 'analysis',
      label: 'Page 3 — Analyse & système recommandé',
      node: <AnalysisPage ref={pageRefs.analysis} data={data} calculation={calculation} style={pageStyle} />,
    },
    {
      key: 'roofmap',
      label: 'Page 4 — Votre toiture',
      node: (
        <RoofMapPage
          ref={pageRefs.roofmap}
          data={data}
          coords={geocode.coords}
          geocodeStatus={geocode.status}
          style={pageStyle}
        />
      ),
    },
    {
      key: 'situation',
      label: 'Page 5 — Votre situation',
      node: <SituationPage ref={pageRefs.situation} data={data} calculation={calculation} style={pageStyle} />,
    },
    {
      key: 'equipment',
      label: 'Page 6 — Équipements posés',
      node: <EquipmentPage ref={pageRefs.equipment} data={data} calculation={calculation} style={pageStyle} />,
    },
    { key: 'cta', label: 'Page 7 — Prochaines étapes', node: <CtaPage ref={pageRefs.cta} style={pageStyle} /> },
  ]

  return (
    <div ref={ref} style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
      {pages.map((page) => (
        <div key={page.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--slate)' }}>{page.label}</span>
          <div
            className="page-frame"
            style={{
              width: A4_WIDTH * scale,
              height: A4_HEIGHT * scale,
              overflow: forExport ? 'visible' : 'hidden',
            }}
          >
            {page.node}
          </div>
        </div>
      ))}
    </div>
  )
}
