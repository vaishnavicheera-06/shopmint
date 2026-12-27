import { useMemo, useState, type FormEvent } from 'react'
import { Pencil, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { Alert } from '../components/Alert.tsx'
import { Badge } from '../components/Badge.tsx'
import { ChoicePills } from '../components/ChoicePills.tsx'
import { ConfirmDialog } from '../components/ConfirmDialog.tsx'
import { DataTable } from '../components/DataTable.tsx'
import { EmptyState } from '../components/EmptyState.tsx'
import { Field, SelectInput, TextInput } from '../components/Field.tsx'
import { Modal } from '../components/Modal.tsx'
import { PageHeader } from '../components/PageHeader.tsx'
import { btnPrimary, btnSecondary, iconBtn } from '../components/ui.ts'
import { useLanguage } from '../context/LanguageContext.tsx'
import { useStore } from '../context/StoreContext.tsx'
import { byDateDesc, sumAmounts } from '../lib/calc.ts'
import { formatDate, formatINR, isSameMonth, parseAmount, todayISO } from '../lib/format.ts'
import { fill, type MessageKey } from '../lib/i18n.ts'
import { methodKey } from '../lib/labels.ts'
import { validateDatedAmount, type FieldErrors } from '../lib/validate.ts'
import type { PaymentMethod, Sale } from '../types.ts'

type Period = 'all' | 'today' | 'month'

const blank = { description: '', amount: '', date: todayISO(), method: 'cash' as PaymentMethod }

export function SalesPage() {
  const { t, lang } = useLanguage()
  const { sales, addSale, updateSale, deleteSale } = useStore()
  const [query, setQuery] = useState('')
  const [period, setPeriod] = useState<Period>('all')
  const [method, setMethod] = useState<'all' | PaymentMethod>('all')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Sale | null>(null)
  const [form, setForm] = useState(blank)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [pending, setPending] = useState<Sale | null>(null)
  const [notice, setNotice] = useState<MessageKey | null>(null)
  const today = todayISO()

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return sales
      .filter((sale) => (period === 'today' ? sale.date === today : period === 'month' ? isSameMonth(sale.date, today) : true))
      .filter((sale) => (method === 'all' ? true : sale.method === method))
      .filter((sale) => (q ? sale.description.toLowerCase().includes(q) : true))
      .sort(byDateDesc)
  }, [sales, period, method, query, today])

  const openCreate = () => {
    setEditing(null)
    setForm({ ...blank, date: todayISO() })
    setErrors({})
    setOpen(true)
  }

  const openEdit = (sale: Sale) => {
    setEditing(sale)
    setForm({ description: sale.description, amount: String(sale.amount), date: sale.date, method: sale.method })
    setErrors({})
    setOpen(true)
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const next = validateDatedAmount(form)
    setErrors(next)
    const parsed = parseAmount(form.amount)
    if (Object.keys(next).length > 0 || parsed === null) return
    const input = { date: form.date, description: form.description, amount: parsed, method: form.method }
    const result = editing ? updateSale(editing.id, input) : addSale(input)
    if (!result.ok) {
      setErrors({ amount: result.error })
      return
    }
    setOpen(false)
    setNotice('savedSale')
  }

  const filtersActive = query !== '' || period !== 'all' || method !== 'all'

  return (
    <div className="space-y-5">
      <PageHeader title={t('salesTitle')} subtitle={t('salesSubtitle')}>
        <button type="button" className={btnPrimary} onClick={openCreate}>
          <Plus size={16} />
          {t('addSale')}
        </button>
      </PageHeader>
      {notice ? <Alert tone="ok">{t(notice)}</Alert> : null}
      <div className="grid gap-3 md:grid-cols-4">
        <Field label={t('searchDetails')} htmlFor="sale-search">
          <TextInput id="sale-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('placeholderItem')} />
        </Field>
        <Field label={t('filter')} htmlFor="sale-period">
          <SelectInput id="sale-period" value={period} onChange={(event) => setPeriod(event.target.value as Period)}>
            <option value="all">{t('all')}</option>
            <option value="today">{t('today')}</option>
            <option value="month">{t('thisMonth')}</option>
          </SelectInput>
        </Field>
        <Field label={t('method')} htmlFor="sale-method-filter">
          <SelectInput id="sale-method-filter" value={method} onChange={(event) => setMethod(event.target.value as 'all' | PaymentMethod)}>
            <option value="all">{t('allMethods')}</option>
            <option value="cash">{t('cash')}</option>
            <option value="upi">{t('upi')}</option>
          </SelectInput>
        </Field>
        <div className="rounded-2xl bg-mint-50 px-4 py-3 md:self-end">
          <p className="text-xs font-medium text-mint-700">{t('filteredTotal')}</p>
          <p className="text-xl font-semibold text-mint-700 tabular-nums">{formatINR(sumAmounts(rows), lang)}</p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-500">{fill(t('showing'), { count: rows.length })}</p>
        {filtersActive ? (
          <button
            type="button"
            className={btnSecondary}
            onClick={() => {
              setQuery('')
              setPeriod('all')
              setMethod('all')
            }}
          >
            {t('clearFilters')}
          </button>
        ) : null}
      </div>
      <DataTable
        rows={rows}
        rowKey={(row) => row.id}
        empty={
          <EmptyState
            icon={<ShoppingBag size={20} />}
            title={filtersActive ? t('noMatches') : t('salesTitle')}
            body={filtersActive ? t('noMatches') : t('emptySales')}
            action={filtersActive ? null : <button type="button" className={btnPrimary} onClick={openCreate}>{t('addSale')}</button>}
          />
        }
        columns={[
          { key: 'date', header: t('date'), render: (row) => formatDate(row.date, lang) },
          { key: 'description', header: t('description'), render: (row) => <span className="font-medium text-navy-900">{row.description}</span> },
          { key: 'method', header: t('method'), render: (row) => <Badge tone={row.method === 'upi' ? 'mint' : 'navy'}>{t(methodKey[row.method])}</Badge> },
          { key: 'amount', header: t('amount'), align: 'right', render: (row) => <span className="font-semibold">{formatINR(row.amount, lang)}</span> },
          {
            key: 'actions',
            header: t('actions'),
            align: 'right',
            render: (row) => (
              <div className="flex justify-end gap-1">
                <button type="button" className={iconBtn} aria-label={t('edit')} onClick={() => openEdit(row)}>
                  <Pencil size={16} />
                </button>
                <button type="button" className={iconBtn} aria-label={t('delete')} onClick={() => setPending(row)}>
                  <Trash2 size={16} />
                </button>
              </div>
            ),
          },
        ]}
      />
      <Modal open={open} title={editing ? t('editSale') : t('addSale')} onClose={() => setOpen(false)}>
        <form className="space-y-4" onSubmit={onSubmit}>
          <p className="text-xs text-slate-500">{t('required')}</p>
          <Field label={t('description')} htmlFor="sale-description" required error={errors.description ? t(errors.description) : undefined}>
            <TextInput
              id="sale-description"
              value={form.description}
              maxLength={120}
              placeholder={t('placeholderItem')}
              invalid={Boolean(errors.description)}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
            />
          </Field>
          <Field label={t('amount')} htmlFor="sale-amount" required error={errors.amount ? t(errors.amount) : undefined}>
            <TextInput
              id="sale-amount"
              value={form.amount}
              inputMode="decimal"
              placeholder="0"
              invalid={Boolean(errors.amount)}
              onChange={(event) => setForm({ ...form, amount: event.target.value })}
            />
          </Field>
          <Field label={t('date')} htmlFor="sale-date" required error={errors.date ? t(errors.date) : undefined}>
            <TextInput id="sale-date" type="date" max={todayISO()} value={form.date} invalid={Boolean(errors.date)} onChange={(event) => setForm({ ...form, date: event.target.value })} />
          </Field>
          <Field label={t('method')} htmlFor="sale-method">
            <ChoicePills
              label={t('method')}
              value={form.method}
              onChange={(value) => setForm({ ...form, method: value })}
              options={[
                { value: 'cash', label: t('cash') },
                { value: 'upi', label: t('upi') },
              ]}
            />
          </Field>
          <div className="flex justify-end gap-2">
            <button type="button" className={btnSecondary} onClick={() => setOpen(false)}>
              {t('cancel')}
            </button>
            <button type="submit" className={btnPrimary}>
              {t('save')}
            </button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog
        open={Boolean(pending)}
        title={t('confirmTitle')}
        body={t('deleteSaleBody')}
        confirmLabel={t('yesDelete')}
        cancelLabel={t('cancel')}
        onClose={() => setPending(null)}
        onConfirm={() => {
          if (pending) deleteSale(pending.id)
          setPending(null)
        }}
      />
    </div>
  )
}
