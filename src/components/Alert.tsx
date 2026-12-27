import type { ReactNode } from 'react'
import { cn } from './ui.ts'

export function Alert({ tone, children }: { tone: 'ok' | 'error'; children: ReactNode }) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'rounded-xl border px-4 py-3 text-sm',
        tone === 'ok' ? 'border-mint-200 bg-mint-50 text-mint-700' : 'border-rose-200 bg-rose-50 text-rose-700',
      )}
    >
      {children}
    </div>
  )
}
