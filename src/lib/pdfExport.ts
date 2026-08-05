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

const IMAGE_LOAD_TIMEOUT_MS = 4000

// Waits for every <img> inside `el` (e.g. the roof satellite mosaic) to
// finish loading before html2canvas captures the page — otherwise the tile
// images race the capture and the page comes out blank/grey in the
// exported PDF, even though it looks fine on screen (network-loaded images
// paint asynchronously; the preview tab just gives them more time).
// Bounded by a timeout so one slow/broken tile can't hang PDF generation —
// worst case that single page prints with a gap rather than never finishing.
function waitForImages(el: HTMLElement): Promise<void> {
  const images = Array.from(el.querySelectorAll('img'))
  const pending = images.filter((img) => !img.complete)
  if (pending.length === 0) return Promise.resolve()

  return Promise.race([
    Promise.all(
      pending.map(
        (img) =>
          new Promise<void>((resolve) => {
            img.addEventListener('load', () => resolve(), { once: true })
            img.addEventListener('error', () => resolve(), { once: true })
          })
      )
    ).then(() => undefined),
    new Promise<void>((resolve) => setTimeout(resolve, IMAGE_LOAD_TIMEOUT_MS)),
  ])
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
  // JPEG, not PNG: each page is a lossless-vs-lossy tradeoff, and pages with
  // photographic content (cover photo, satellite tiles) blow up hugely as
  // PNG (~10-15 MB/page, ~70-100 MB for a 5-7 page dossier — too big to
  // email, slow to generate/open). Quality 0.92 is visually indistinguishable
  // for a business document at this resolution and cuts file size by roughly
  // 10-20x. Background is always opaque white (see backgroundColor above),
  // so JPEG's lack of transparency support costs nothing here.
  return canvas.toDataURL('image/jpeg', 0.92)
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
  const orderedRefs = [
    pageRefs.cover,
    pageRefs.context,
    pageRefs.analysis,
    pageRefs.roofmap,
    pageRefs.situation,
    pageRefs.equipment,
    pageRefs.cta,
  ]
  const elements = orderedRefs.map((r) => r.current).filter((el): el is HTMLDivElement => el !== null)

  if (elements.length === 0) {
    throw new Error('Pages du rapport introuvables.')
  }

  const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4', compress: true })

  await waitForPaint()

  for (let i = 0; i < elements.length; i++) {
    await waitForImages(elements[i])
    const dataUrl = await captureElement(elements[i])
    if (i > 0) doc.addPage()
    doc.addImage(dataUrl, 'JPEG', 0, 0, A4_WIDTH_MM, A4_HEIGHT_MM)
  }

  doc.save(buildFileName(client))
}
