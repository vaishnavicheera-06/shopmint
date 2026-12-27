import type { ReactNode } from 'react'
import { cn } from './ui.ts'

const tones = {
  navy: 'bg-navy-900/5 text-navy-800',
  mint: 'bg-mint-50 text-mint-700',
  amber: 'bg-amber-50 text-amber-800',
  slate: 'bg-slate-100 text-slate-600',
}

export function Badge({ children, tone }: { children: ReactNode; tone: keyof typeof tones }) {
  return (
    <span className={cn('inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold', tones[tone])}>
      {children}
    </span>
  )
}
