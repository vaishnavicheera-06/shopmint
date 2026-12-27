import type { ReactNode } from 'react'
import { card } from './ui.ts'

export type Column<T> = {
  key: string
  header: string
  align?: 'left' | 'right'
  render: (row: T) => ReactNode
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  empty,
}: {
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => string
  empty: ReactNode
}) {
  if (rows.length === 0) {
    return <div className={card}>{empty}</div>
  }

  return (
    <div className={`${card} overflow-x-auto`}>
      <table className="responsive-table w-full min-w-[640px] border-collapse md:min-w-full">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/80">
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={`px-4 py-3 text-xs font-semibold tracking-wide text-slate-500 uppercase ${
                  column.align === 'right' ? 'text-right' : 'text-left'
                }`}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)} className="border-b border-slate-100 last:border-0">
              {columns.map((column) => (
                <td
                  key={column.key}
                  data-label={column.header}
                  className={`px-4 py-3.5 text-sm text-slate-700 ${column.align === 'right' ? 'text-right tabular-nums' : 'text-left'}`}
                >
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
