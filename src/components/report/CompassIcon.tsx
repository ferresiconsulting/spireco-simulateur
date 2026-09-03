import type { Orientation } from '../../types'

interface Props {
  orientation: Orientation
  size?: number
}

// Compass-rose dot positions on a 36x36 viewBox, radius 14 around center (18,18).
const N: [number, number] = [18, 4]
const S: [number, number] = [18, 32]
const E: [number, number] = [32, 18]
const W: [number, number] = [4, 18]
const SE: [number, number] = [27.9, 27.9]
const SW: [number, number] = [8.1, 27.9]

const HIGHLIGHTS: Record<Orientation, [number, number][]> = {
  Sud: [S],
  'Sud-Est/Sud-Ouest': [SE, SW],
  'Est/Ouest': [E, W],
  Nord: [N],
}

export default function CompassIcon({ orientation, size = 18 }: Props) {
  const highlighted = HIGHLIGHTS[orientation]

  return (
    <svg width={size} height={size} viewBox="0 0 36 36">
      <circle cx={18} cy={18} r={14} fill="none" stroke="var(--border)" strokeWidth={1.5} />
      {[N, S, E, W].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={1.4} fill="var(--card-2)" />
      ))}
      {highlighted.map(([x, y]) => (
        <circle key={`hl-${x}-${y}`} cx={x} cy={y} r={2.6} fill="var(--orange)" />
      ))}
      <circle cx={18} cy={18} r={2} fill="var(--navy)" />
    </svg>
  )
}
