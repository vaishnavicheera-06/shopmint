import { Link } from 'react-router-dom'
import { BookOpen, Receipt, ShoppingBag, Wallet } from 'lucide-react'
import { Badge } from '../components/Badge.tsx'
import { PageHeader } from '../components/PageHeader.tsx'
import { SalesChart, type ChartPoint } from '../components/SalesChart.tsx'
import { StatCard } from '../components/StatCard.tsx'
import { card } from '../components/ui.ts'
import { useLanguage } from '../context/LanguageContext.tsx'
import { useStore } from '../context/StoreContext.tsx'
import { byDateDesc, collections, creditGiven, netCash, outstandingFor, sumAmounts, totalOutstanding } from '../lib/calc.ts'
import { addDays, formatDate, formatINR, formatWeekday, isSameMonth, todayISO } from '../lib/format.ts'
import { fill } from '../lib/i18n.ts'
import { methodKey } from '../lib/labels.ts'

export function DashboardPage() {
  const { t, lang } = useLanguage()
  const { customers, credits, sales, expenses } = useStore()
  const today = todayISO()

  const todaySales = sales.filter((sale) => sale.date === today)
  const monthSales = sales.filter((sale) => isSameMonth(sale.date, today))
  const todayCredits = credits.filter((entry) => entry.date === today)
  const monthCredits = credits.filter((entry) => isSameMonth(entry.date, today))
  const todayExpenses = expenses.filter((expense) => expense.date === today)
  const monthExpenses = expenses.filter((expense) => isSameMonth(expense.date, today))

  const salesToday = sumAmounts(todaySales)
  const collectedToday = collections(todayCredits)
  const expensesToday = sumAmounts(todayExpenses)
  const due = totalOutstanding(credits)
  const owing = customers.filter((customer) => outstandingFor(credits, customer.id) > 0)

  const points: ChartPoint[] = Array.from({ length: 7 }, (_, index) => {
    const date = addDays(today, index - 6)
    return {
      date,
      label: formatWeekday(date, lang),
      sales: sumAmounts(sales.filter((sale) => sale.date === date)),
      expenses: sumAmounts(expenses.filter((expense) => expense.date === date)),
    }
  })

  const recent = [...sales].sort(byDateDesc).slice(0, 6)
  const topDue = customers
    .map((customer) => ({ customer, due: outstandingFor(credits, customer.id) }))
    .filter((row) => row.due > 0)
    .sort((left, right) => right.due - left.due)
    .slice(0, 5)

  const cashToday = sumAmounts(todaySales.filter((sale) => sale.method === 'cash'))
  const upiToday = sumAmounts(todaySales.filter((sale) => sale.method === 'upi'))

  return (
    <div className="space-y-6">
      <PageHeader title={t('dashboardTitle')} subtitle={t('dashboardSubtitle')}>
        <p className="rounded-full bg-white px-3 py-1.5 text-sm font-medium text-slate-600 shadow-sm ring-1 ring-slate-200">
          {formatDate(today, lang)}
        </p>
      </PageHeader>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          to="/sales"
          tone="mint"
          icon={<ShoppingBag size={18} />}
          label={t('todaySales')}
          value={formatINR(salesToday, lang)}
          hint={fill(t('monthHint'), { amount: formatINR(sumAmounts(monthSales), lang) })}
        />
        <StatCard
          to="/credit"
          tone="amber"
          icon={<BookOpen size={18} />}
          label={t('outstanding')}
          value={formatINR(due, lang)}
          hint={fill(t('withDue'), { count: owing.length })}
        />
        <StatCard
          to="/credit"
          tone="navy"
          icon={<Wallet size={18} />}
          label={t('todayCollections')}
          value={formatINR(collectedToday, lang)}
          hint={fill(t('monthHint'), { amount: formatINR(collections(monthCredits), lang) })}
        />
        <StatCard
          to="/expenses"
          tone="rose"
          icon={<Receipt size={18} />}
          label={t('todayExpenses')}
          value={formatINR(expensesToday, lang)}
          hint={fill(t('monthHint'), { amount: formatINR(sumAmounts(monthExpenses), lang) })}
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-5">
        <div className={`${card} p-5 lg:col-span-3`}>
          <h2 className="text-base font-semibold text-navy-900">{t('weekTitle')}</h2>
          <div className="mt-4">
            <SalesChart
              points={points}
              lang={lang}
              title={t('weekTitle')}
              salesLabel={t('weekSales')}
              expensesLabel={t('weekExpenses')}
            />
          </div>
        </div>
        <div className={`${card} p-5 lg:col-span-2`}>
          <h2 className="text-base font-semibold text-navy-900">{t('netCash')}</h2>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-navy-900 tabular-nums">
            {formatINR(netCash(salesToday, collectedToday, expensesToday), lang)}
          </p>
          <p className="mt-1 text-xs text-slate-500">{t('today')}</p>
          <dl className="mt-5 space-y-3 text-sm">
            <Row label={t('cashSales')} value={formatINR(cashToday, lang)} />
            <Row label={t('upiSales')} value={formatINR(upiToday, lang)} />
            <Row label={t('creditGiven')} value={formatINR(creditGiven(todayCredits), lang)} />
            <Row label={t('todayCollections')} value={formatINR(collectedToday, lang)} />
            <Row label={t('todayExpenses')} value={formatINR(expensesToday, lang)} />
          </dl>
          <p className="mt-4 text-xs leading-5 text-slate-500">{t('netHint')}</p>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-5">
        <div className={`${card} overflow-hidden lg:col-span-3`}>
          <div className="flex items-center justify-between px-5 py-4">
            <h2 className="text-base font-semibold text-navy-900">{t('recentSales')}</h2>
            <Link to="/sales" className="text-sm font-semibold text-mint-700 hover:text-mint-600">
              {t('viewAll')}
            </Link>
          </div>
          <ul className="divide-y divide-slate-100">
            {recent.map((sale) => (
              <li key={sale.id} className="flex items-center justify-between gap-3 px-5 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-navy-900">{sale.description}</p>
                  <p className="text-xs text-slate-500">{formatDate(sale.date, lang)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge tone={sale.method === 'upi' ? 'mint' : 'navy'}>{t(methodKey[sale.method])}</Badge>
                  <span className="text-sm font-semibold text-navy-900 tabular-nums">{formatINR(sale.amount, lang)}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className={`${card} overflow-hidden lg:col-span-2`}>
          <div className="flex items-center justify-between px-5 py-4">
            <h2 className="text-base font-semibold text-navy-900">{t('topDue')}</h2>
            <Link to="/credit" className="text-sm font-semibold text-mint-700 hover:text-mint-600">
              {t('viewAll')}
            </Link>
          </div>
          {topDue.length === 0 ? (
            <p className="px-5 pb-6 text-sm text-slate-600">{t('noDueCustomers')}</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {topDue.map(({ customer, due: amount }) => (
                <li key={customer.id}>
                  <Link
                    to={`/credit?customer=${customer.id}`}
                    className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-navy-900">{customer.name}</p>
                      <p className="text-xs text-slate-500">{customer.phone}</p>
                    </div>
                    <span className="text-sm font-semibold text-amber-700 tabular-nums">{formatINR(amount, lang)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-slate-600">{label}</dt>
      <dd className="font-semibold text-navy-900 tabular-nums">{value}</dd>
    </div>
  )
}
