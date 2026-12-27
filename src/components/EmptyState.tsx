import type { ReactNode } from 'react'

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: ReactNode
  title: string
  body: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center px-4 py-12 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-navy-900/5 text-navy-800">{icon}</div>
      <h2 className="mt-4 text-base font-semibold text-navy-900">{title}</h2>
      <p className="mt-1 max-w-sm text-sm leading-6 text-slate-600">{body}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}
