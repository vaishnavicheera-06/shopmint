import { formatINR } from '../lib/format.ts'
import type { Lang } from '../lib/i18n.ts'

export type ChartPoint = {
  date: string
  label: string
  sales: number
  expenses: number
}

export function SalesChart({
  points,
  lang,
  salesLabel,
  expensesLabel,
  title,
}: {
  points: ChartPoint[]
  lang: Lang
  salesLabel: string
  expensesLabel: string
  title: string
}) {
  const width = 640
  const height = 250
  const pad = { left: 44, right: 8, top: 16, bottom: 32 }
  const innerW = width - pad.left - pad.right
  const innerH = height - pad.top - pad.bottom
  const max = Math.max(1, ...points.flatMap((point) => [point.sales, point.expenses]))
  const ticks = [0, 0.5, 1]
  const groupW = points.length === 0 ? innerW : innerW / points.length
  const barW = Math.min(16, groupW * 0.28)

  const y = (value: number) => pad.top + innerH - (value / max) * innerH

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-mint-500" />
          {salesLabel}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-navy-800" />
          {expensesLabel}
        </span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title} className="h-auto w-full">
        {ticks.map((tick) => {
          const value = max * tick
          const lineY = y(value)
          return (
            <g key={tick}>
              <line x1={pad.left} x2={width - pad.right} y1={lineY} y2={lineY} stroke="#e2e8f0" />
              <text x={pad.left - 8} y={lineY + 4} textAnchor="end" fontSize="11" fill="#64748b">
                {formatAxis(value, lang)}
              </text>
            </g>
          )
        })}
        {points.map((point, index) => {
          const center = pad.left + groupW * index + groupW / 2
          const salesH = innerH - (y(point.sales) - pad.top)
          const expenseH = innerH - (y(point.expenses) - pad.top)
          return (
            <g key={point.date}>
              <rect
                x={center - barW - 2}
                y={y(point.sales)}
                width={barW}
                height={Math.max(salesH, 0)}
                rx="4"
                fill="#14915a"
              >
                <title>{`${point.label} ${salesLabel}: ${formatINR(point.sales, lang)}`}</title>
              </rect>
              <rect
                x={center + 2}
                y={y(point.expenses)}
                width={barW}
                height={Math.max(expenseH, 0)}
                rx="4"
                fill="#143056"
              >
                <title>{`${point.label} ${expensesLabel}: ${formatINR(point.expenses, lang)}`}</title>
              </rect>
              <text x={center} y={height - 10} textAnchor="middle" fontSize="11" fill="#475569">
                {point.label}
              </text>
            </g>
          )
        })}
      </svg>
      <table className="sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th>Date</th>
            <th>{salesLabel}</th>
            <th>{expensesLabel}</th>
          </tr>
        </thead>
        <tbody>
          {points.map((point) => (
            <tr key={point.date}>
              <td>{point.label}</td>
              <td>{formatINR(point.sales, lang)}</td>
              <td>{formatINR(point.expenses, lang)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function formatAxis(value: number, lang: Lang): string {
  if (value >= 1000) {
    const compact = value / 1000
    const digits = compact >= 10 ? 0 : 1
    return `${new Intl.NumberFormat(lang === 'te' ? 'te-IN' : 'en-IN', { maximumFractionDigits: digits }).format(compact)}k`
  }
  return new Intl.NumberFormat(lang === 'te' ? 'te-IN' : 'en-IN', { maximumFractionDigits: 0 }).format(value)
}
