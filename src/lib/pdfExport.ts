import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import type { ReportPageRefs } from '../components/report/ReportPreview'
import type { ClientInfo } from '../types'

const A4_WIDTH_PX = 794
const A4_HEIGHT_PX = 1123
const A4_WIDTH_MM = 210
const A4_HEIGHT_MM = 297

const COMBINING_DIACRITICS = /[̀-ͯ]/g

function waitForPaint(): Promise<void> {
  // Uses setTimeout rather than requestAnimationFrame: rAF callbacks are
  // suspended indefinitely on a hidden/background document (e.g. tab not
  // focused), which would hang the export forever.
  return new Promise((resolve) => setTimeout(resolve, 50))
}

async function captureElement(el: HTMLDivElement): Promise<string> {
  // The caller is responsible for making sure `el` is already laid out
  // unscaled (forExport) before this runs — see ReportPreview's `forExport`
  // prop, applied via flushSync in App.tsx. Do not toggle el.style.transform
  // here: any unrelated React re-render during the capture loop would
  // reapply the scaled preview transform mid-capture and truncate the page.
  const canvas = await html2canvas(el, {
    scale: 2,
    backgroundColor: '#ffffff',
    useCORS: true,
    width: A4_WIDTH_PX,
    height: A4_HEIGHT_PX,
    windowWidth: A4_WIDTH_PX,
    windowHeight: A4_HEIGHT_PX,
  })
  return canvas.toDataURL('image/png', 1.0)
}

function sanitizeFilePart(value: string): string {
  return value
    .trim()
    .normalize('NFD')
    .replace(COMBINING_DIACRITICS, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
}

function buildFileName(client: ClientInfo): string {
  const name = sanitizeFilePart(`${client.lastName}_${client.firstName}`) || 'Prospect'
  const date = new Date().toISOString().slice(0, 10)
  return `Etude_SPIRECO_${name}_${date}.pdf`
}

export async function exportReportToPdf(pageRefs: ReportPageRefs, client: ClientInfo): Promise<void> {
  const orderedRefs = [pageRefs.cover, pageRefs.context, pageRefs.analysis, pageRefs.situation, pageRefs.cta]
  const elements = orderedRefs.map((r) => r.current).filter((el): el is HTMLDivElement => el !== null)

  if (elements.length === 0) {
    throw new Error('Pages du rapport introuvables.')
  }

  const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' })

  await waitForPaint()

  for (let i = 0; i < elements.length; i++) {
    const dataUrl = await captureElement(elements[i])
    if (i > 0) doc.addPage()
    doc.addImage(dataUrl, 'PNG', 0, 0, A4_WIDTH_MM, A4_HEIGHT_MM)
  }

  doc.save(buildFileName(client))
}
