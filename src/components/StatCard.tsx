import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { card, cn } from './ui.ts'

const tones = {
  mint: 'bg-mint-50 text-mint-700',
  amber: 'bg-amber-50 text-amber-700',
  navy: 'bg-navy-900/5 text-navy-800',
  rose: 'bg-rose-50 text-rose-700',
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone,
  to,
}: {
  label: string
  value: string
  hint?: string
  icon: ReactNode
  tone: keyof typeof tones
  to?: string
}) {
  const body = (
    <article className={cn(card, 'h-full p-5 transition', to && 'group-hover:-translate-y-0.5 group-hover:shadow-md')}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-600">{label}</p>
          <p className="mt-2 truncate text-2xl font-semibold tracking-tight text-navy-900 tabular-nums">{value}</p>
          {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
        </div>
        <div className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-2xl', tones[tone])}>{icon}</div>
      </div>
    </article>
  )

  if (!to) return body
  return (
    <Link to={to} className="group block h-full rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900">
      {body}
    </Link>
  )
}
