import { useMemo, useState } from 'react'
import { Printer } from 'lucide-react'
import { Badge } from '../components/Badge.tsx'
import { ChoicePills } from '../components/ChoicePills.tsx'
import { DataTable } from '../components/DataTable.tsx'
import { EmptyState } from '../components/EmptyState.tsx'
import { Field, TextInput } from '../components/Field.tsx'
import { PageHeader } from '../components/PageHeader.tsx'
import { StatCard } from '../components/StatCard.tsx'
import { btnSecondary, card } from '../components/ui.ts'
import { useLanguage } from '../context/LanguageContext.tsx'
import { useStore } from '../context/StoreContext.tsx'
import { byDateDesc, collections, creditGiven, netCash, sumAmounts } from '../lib/calc.ts'
import { BarChart3 } from 'lucide-react'
import { addDays, currentMonth, formatDate, formatINR, formatMonth, todayISO } from '../lib/format.ts'
import { categoryKey, creditKey, methodKey } from '../lib/labels.ts'
import type { ExpenseCategory } from '../types.ts'

type Mode = 'daily' | 'monthly'

type ActivityRow = {
  id: string
  sort: string
  type: string
  tone: 'navy' | 'mint' | 'amber' | 'slate'
  details: string
  amount: number
}

type DayRow = {
  date: string
  sales: number
  collected: number
  given: number
  expenses: number
  net: number
}

export function ReportsPage() {
  const { t, lang } = useLanguage()
  const { customers, credits, sales, expenses } = useStore()
  const [mode, setMode] = useState<Mode>('daily')
  const [date, setDate] = useState(todayISO())
  const [month, setMonth] = useState(currentMonth())
  const names = useMemo(() => new Map(customers.map((customer) => [customer.id, customer.name])), [customers])

  const daySales = sales.filter((sale) => sale.date === date)
  const dayCredits = credits.filter((entry) => entry.date === date)
  const dayExpenses = expenses.filter((expense) => expense.date === date)
  const monthSales = sales.filter((sale) => sale.date.slice(0, 7) === month)
  const monthCredits = credits.filter((entry) => entry.date.slice(0, 7) === month)
  const monthExpenses = expenses.filter((expense) => expense.date.slice(0, 7) === month)

  const activeSales = mode === 'daily' ? daySales : monthSales
  const activeCredits = mode === 'daily' ? dayCredits : monthCredits
  const activeExpenses = mode === 'daily' ? dayExpenses : monthExpenses
  const salesTotal = sumAmounts(activeSales)
  const collected = collections(activeCredits)
  const given = creditGiven(activeCredits)
  const expenseTotal = sumAmounts(activeExpenses)
  const net = netCash(salesTotal, collected, expenseTotal)

  const activity: ActivityRow[] = [
    ...activeSales.map((sale) => ({
      id: sale.id,
      sort: sale.createdAt,
      type: t(methodKey[sale.method]),
      tone: sale.method === 'upi' ? 'mint' as const : 'navy' as const,
      details: sale.description,
      amount: sale.amount,
    })),
    ...activeCredits.map((entry) => ({
      id: entry.id,
      sort: entry.createdAt,
      type: t(creditKey[entry.type]),
      tone: entry.type === 'credit' ? 'amber' as const : 'mint' as const,
      details: `${names.get(entry.customerId) ?? t('emptyValue')}${entry.note ? ` · ${entry.note}` : ''}`,
      amount: entry.amount,
    })),
    ...activeExpenses.map((expense) => ({
      id: expense.id,
      sort: expense.createdAt,
      type: t(categoryKey[expense.category as ExpenseCategory]),
      tone: 'slate' as const,
      details: expense.description,
      amount: expense.amount,
    })),
  ].sort((left, right) => (left.sort < right.sort ? 1 : -1))

  const days = useMemo(() => {
    const [year, monthNumber] = month.split('-').map(Number)
    const count = new Date(year ?? 1970, monthNumber ?? 1, 0).getDate()
    const built: DayRow[] = []
    for (let day = count; day >= 1; day -= 1) {
      const iso = `${month}-${String(day).padStart(2, '0')}`
      if (iso > todayISO()) continue
      const daySale = sumAmounts(sales.filter((sale) => sale.date === iso))
      const dayCredit = credits.filter((entry) => entry.date === iso)
      const dayExpense = sumAmounts(expenses.filter((expense) => expense.date === iso))
      const collectedDay = collections(dayCredit)
      const givenDay = creditGiven(dayCredit)
      if (daySale === 0 && collectedDay === 0 && givenDay === 0 && dayExpense === 0) continue
      built.push({
        date: iso,
        sales: daySale,
        collected: collectedDay,
        given: givenDay,
        expenses: dayExpense,
        net: netCash(daySale, collectedDay, dayExpense),
      })
    }
    return built
  }, [month, sales, credits, expenses])

  const periodLabel = mode === 'daily' ? formatDate(date || todayISO(), lang) : formatMonth(month || currentMonth(), lang)
  void addDays
  void byDateDesc

  return (
    <div className="space-y-6">
      <PageHeader title={t('reportsTitle')} subtitle={t('reportsSubtitle')}>
        <button type="button" className={`${btnSecondary} no-print`} onClick={() => window.print()}>
          <Printer size={16} />
          {t('print')}
        </button>
      </PageHeader>
      <div className="no-print grid gap-3 md:grid-cols-[220px_220px]">
        <Field label={t('filter')} htmlFor="report-mode">
          <ChoicePills
            label={t('filter')}
            value={mode}
            onChange={setMode}
            options={[
              { value: 'daily', label: t('daily') },
              { value: 'monthly', label: t('monthly') },
            ]}
          />
        </Field>
        {mode === 'daily' ? (
          <Field label={t('chooseDate')} htmlFor="report-date">
            <TextInput id="report-date" type="date" max={todayISO()} value={date} onChange={(event) => setDate(event.target.value)} />
          </Field>
        ) : (
          <Field label={t('chooseMonth')} htmlFor="report-month">
            <TextInput id="report-month" type="month" max={currentMonth()} value={month} onChange={(event) => setMonth(event.target.value)} />
          </Field>
        )}
      </div>
      <h2 className="text-lg font-semibold text-navy-900">{periodLabel}</h2>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard tone="mint" icon={<BarChart3 size={18} />} label={t('weekSales')} value={formatINR(salesTotal, lang)} hint={`${t('cashSales')} ${formatINR(sumAmounts(activeSales.filter((sale) => sale.method === 'cash')), lang)} · ${t('upiSales')} ${formatINR(sumAmounts(activeSales.filter((sale) => sale.method === 'upi')), lang)}`} />
        <StatCard tone="navy" icon={<BarChart3 size={18} />} label={t('todayCollections')} value={formatINR(collected, lang)} hint={t('collectionsHint')} />
        <StatCard tone="amber" icon={<BarChart3 size={18} />} label={t('creditGiven')} value={formatINR(given, lang)} />
        <StatCard tone="rose" icon={<BarChart3 size={18} />} label={t('expensesTitle')} value={formatINR(expenseTotal, lang)} />
      </section>
      <div className={`${card} px-5 py-4`}>
        <p className="text-sm text-slate-600">{t('netCash')}</p>
        <p className={`mt-1 text-3xl font-semibold tabular-nums ${net < 0 ? 'text-rose-700' : 'text-mint-700'}`}>{formatINR(net, lang)}</p>
        <p className="mt-2 text-xs leading-5 text-slate-500">{t('netHint')}</p>
      </div>
      {mode === 'daily' ? (
        <DataTable
          rows={activity}
          rowKey={(row) => row.id}
          empty={<EmptyState icon={<BarChart3 size={20} />} title={t('activity')} body={t('noActivity')} />}
          columns={[
            { key: 'type', header: t('type'), render: (row) => <Badge tone={row.tone}>{row.type}</Badge> },
            { key: 'details', header: t('details'), render: (row) => row.details },
            { key: 'amount', header: t('amount'), align: 'right', render: (row) => <span className="font-semibold">{formatINR(row.amount, lang)}</span> },
          ]}
        />
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-navy-900">{t('dayBreakdown')}</h3>
            <p className="text-xs text-slate-500">{t('quietDays')}</p>
          </div>
          <DataTable
            rows={days}
            rowKey={(row) => row.date}
            empty={<EmptyState icon={<BarChart3 size={20} />} title={t('dayBreakdown')} body={t('noActivity')} />}
            columns={[
              { key: 'date', header: t('date'), render: (row) => formatDate(row.date, lang) },
              { key: 'sales', header: t('weekSales'), align: 'right', render: (row) => formatINR(row.sales, lang) },
              { key: 'collected', header: t('todayCollections'), align: 'right', render: (row) => formatINR(row.collected, lang) },
              { key: 'given', header: t('creditGiven'), align: 'right', render: (row) => formatINR(row.given, lang) },
              { key: 'expenses', header: t('expensesTitle'), align: 'right', render: (row) => formatINR(row.expenses, lang) },
              {
                key: 'net',
                header: t('netCash'),
                align: 'right',
                render: (row) => <span className={row.net < 0 ? 'font-semibold text-rose-700' : 'font-semibold text-mint-700'}>{formatINR(row.net, lang)}</span>,
              },
            ]}
          />
        </div>
      )}
    </div>
  )
}
