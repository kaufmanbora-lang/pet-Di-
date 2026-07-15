import type { WeightEntry } from '../types'

interface WeightChartProps {
  entries: WeightEntry[]
  compact?: boolean
}

export function WeightChart({ entries, compact = false }: WeightChartProps) {
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date))
  if (sorted.length < 2) return <div className="chart-empty">Добавьте ещё одно измерение, чтобы увидеть график</div>

  const width = 340
  const height = compact ? 106 : 150
  const values = sorted.map((entry) => entry.value)
  const min = Math.min(...values) - 0.5
  const max = Math.max(...values) + 0.5
  const span = Math.max(1, max - min)
  const step = width / Math.max(1, sorted.length - 1)
  const points = sorted.map((entry, index) => ({
    x: index * step,
    y: height - ((entry.value - min) / span) * (height - 28) - 14,
    value: entry.value,
  }))
  const line = points.map((point) => `${point.x},${point.y}`).join(' ')
  const area = `0,${height} ${line} ${width},${height}`

  return (
    <div className={compact ? 'weight-chart compact' : 'weight-chart'}>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="График изменения веса">
        <defs>
          <linearGradient id="weight-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--accent)" stopOpacity="0.28" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={area} fill="url(#weight-area)" />
        <polyline points={line} fill="none" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((point, index) => (
          <circle key={sorted[index].id} cx={point.x} cy={point.y} r={index === points.length - 1 ? 6 : 4} fill="var(--surface)" stroke="var(--accent)" strokeWidth="3" />
        ))}
      </svg>
    </div>
  )
}
