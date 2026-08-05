interface Props {
  pageNumber: number
  totalPages?: number
  note?: string
  compact?: boolean
  light?: boolean
}

export default function ReportFooter({ pageNumber, totalPages = 7, note, compact = false, light = false }: Props) {
  if (compact) {
    return (
      <div className={`report-footer report-footer--compact${light ? ' report-footer--light' : ''}`}>
        {pageNumber}/{totalPages}
      </div>
    )
  }

  return (
    <div className="report-footer">
      {note && <div className="report-footer__note">{note}</div>}
      <div className="report-footer__row">
        <span>SPIRECO — Étude solaire personnalisée</span>
        <span>{pageNumber}/{totalPages}</span>
      </div>
    </div>
  )
}
