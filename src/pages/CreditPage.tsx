import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BookOpen, Trash2 } from 'lucide-react'
import { Alert } from '../components/Alert.tsx'
import { Badge } from '../components/Badge.tsx'
import { ChoicePills } from '../components/ChoicePills.tsx'
import { ConfirmDialog } from '../components/ConfirmDialog.tsx'
import { DataTable } from '../components/DataTable.tsx'
import { EmptyState } from '../components/EmptyState.tsx'
import { Field, SelectInput, TextInput } from '../components/Field.tsx'
import { PageHeader } from '../components/PageHeader.tsx'
import { btnPrimary, btnSecondary, card, iconBtn } from '../components/ui.ts'
import { useLanguage } from '../context/LanguageContext.tsx'
import { useStore } from '../context/StoreContext.tsx'
import { byDateDesc, outstandingFor, totalOutstanding } from '../lib/calc.ts'
import { formatDate, formatINR, parseAmount, todayISO } from '../lib/format.ts'
import { fill, type MessageKey } from '../lib/i18n.ts'
import { creditKey } from '../lib/labels.ts'
import { validateDate, type FieldErrors } from '../lib/validate.ts'
import type { CreditEntry, CreditType } from '../types.ts'

export function CreditPage() {
  const { t, lang } = useLanguage()
  const { customers, credits, addCredit, deleteCredit } = useStore()
  const [params, setParams] = useSearchParams()
  const customerFilter = params.get('customer') ?? 'all'
  const [customerId, setCustomerId] = useState(customerFilter !== 'all' ? customerFilter : '')
  const [type, setType] = useState<CreditType>('credit')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(todayISO())
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [typeFilter, setTypeFilter] = useState<'all' | CreditType>('all')
  const [notice, setNotice] = useState<MessageKey | null>(null)
  const [pending, setPending] = useState<CreditEntry | null>(null)

  useEffect(() => {
    if (customerFilter !== 'all') setCustomerId(customerFilter)
  }, [customerFilter])

  const names = useMemo(() => {
    return new Map(customers.map((customer) => [customer.id, customer.name]))
  }, [customers])

  const selectedDue = customerId ? outstandingFor(credits, customerId) : 0
  const rows = useMemo(() => {
    return credits
      .filter((entry) => (customerFilter === 'all' ? true : entry.customerId === customerFilter))
      .filter((entry) => (typeFilter === 'all' ? true : entry.type === typeFilter))
      .sort(byDateDesc)
  }, [credits, customerFilter, typeFilter])

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const next: FieldErrors = {}
    if (!customerId) next.customerId = 'customerRequired'
    if (parseAmount(amount) === null) next.amount = 'amountError'
    const dateError = validateDate(date)
    if (dateError) next.date = dateError
    const parsed = parseAmount(amount)
    if (customerId && type === 'repayment' && parsed !== null && parsed - outstandingFor(credits, customerId) > 0) {
      next.amount = 'overpay'
    }
    setErrors(next)
    if (Object.keys(next).length > 0 || parsed === null) return
    const result = addCredit({ customerId, type, amount: parsed, date, note })
    if (!result.ok) {
      setErrors({ amount: result.error })
      setNotice(result.error)
      return
    }
    setAmount('')
    setNote('')
    setNotice('entrySaved')
  }

  const filtersActive = customerFilter !== 'all' || typeFilter !== 'all'

  return (
    <div className="space-y-5">
      <PageHeader title={t('creditTitle')} subtitle={t('creditSubtitle')} />
      {notice ? <Alert tone={notice === 'entrySaved' ? 'ok' : 'error'}>{t(notice)}</Alert> : null}
      {customers.length === 0 ? (
        <div className={card}>
          <EmptyState
            icon={<BookOpen size={20} />}
            title={t('creditTitle')}
            body={t('creditNeedsCustomer')}
            action={
              <Link to="/customers" className={btnPrimary}>
                {t('addCustomer')}
              </Link>
            }
          />
        </div>
      ) : (
        <form className={`${card} space-y-4 p-5`} onSubmit={onSubmit}>
          <p className="text-sm text-slate-600">{t('creditHelp')}</p>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label={t('customer')} htmlFor="credit-customer" required error={errors.customerId ? t(errors.customerId) : undefined}>
              <SelectInput
                id="credit-customer"
                value={customerId}
                invalid={Boolean(errors.customerId)}
                onChange={(event) => {
                  setCustomerId(event.target.value)
                  setErrors((current) => ({ ...current, customerId: undefined }))
                }}
              >
                <option value="">{t('selectCustomer')}</option>
                {[...customers]
                  .sort((a, b) => a.name.localeCompare(b.name))
                  .map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name} · {customer.phone}
                    </option>
                  ))}
              </SelectInput>
            </Field>
            <Field label={t('type')} htmlFor="credit-type">
              <ChoicePills
                label={t('type')}
                value={type}
                onChange={setType}
                options={[
                  { value: 'credit', label: t('credit') },
                  { value: 'repayment', label: t('repayment') },
                ]}
              />
            </Field>
            <Field
              label={t('amount')}
              htmlFor="credit-amount"
              required
              error={errors.amount ? t(errors.amount) : undefined}
              hint={
                customerId
                  ? type === 'repayment'
                    ? fill(t('dueHint'), { amount: formatINR(selectedDue, lang) })
                    : t('creditHint')
                  : undefined
              }
            >
              <TextInput
                id="credit-amount"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                inputMode="decimal"
                placeholder="0"
                invalid={Boolean(errors.amount)}
              />
            </Field>
            <Field label={t('date')} htmlFor="credit-date" required error={errors.date ? t(errors.date) : undefined}>
              <TextInput
                id="credit-date"
                type="date"
                value={date}
                max={todayISO()}
                onChange={(event) => setDate(event.target.value)}
                invalid={Boolean(errors.date)}
              />
            </Field>
            <Field label={t('note')} htmlFor="credit-note" hint={t('optional')}>
              <TextInput
                id="credit-note"
                value={note}
                maxLength={160}
                placeholder={t('placeholderNote')}
                onChange={(event) => setNote(event.target.value)}
              />
            </Field>
            <div className="rounded-2xl bg-amber-50 px-4 py-3 md:self-end">
              <p className="text-xs font-medium text-amber-800">{customerId ? t('currentDue') : t('outstanding')}</p>
              <p className="mt-1 text-2xl font-semibold text-amber-800 tabular-nums">
                {formatINR(customerId ? selectedDue : totalOutstanding(credits), lang)}
              </p>
              <p className="text-xs text-amber-800/80">{customerId ? (selectedDue > 0 ? names.get(customerId) : t('paidUp')) : fill(t('withDue'), { count: customers.filter((customer) => outstandingFor(credits, customer.id) > 0).length })}</p>
            </div>
          </div>
          <div className="flex justify-end">
            <button type="submit" className={btnPrimary}>
              {t('recordEntry')}
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="grid flex-1 gap-3 sm:grid-cols-2">
          <Field label={t('customer')} htmlFor="filter-customer">
            <SelectInput
              id="filter-customer"
              value={customerFilter}
              onChange={(event) => {
                const value = event.target.value
                if (value === 'all') setParams({})
                else setParams({ customer: value })
              }}
            >
              <option value="all">{t('allCustomers')}</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label={t('type')} htmlFor="filter-type">
            <SelectInput
              id="filter-type"
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value as 'all' | CreditType)}
            >
              <option value="all">{t('all')}</option>
              <option value="credit">{t('credit')}</option>
              <option value="repayment">{t('repayment')}</option>
            </SelectInput>
          </Field>
        </div>
        {filtersActive ? (
          <button
            type="button"
            className={btnSecondary}
            onClick={() => {
              setParams({})
              setTypeFilter('all')
            }}
          >
            {t('clearFilters')}
          </button>
        ) : null}
      </div>
      <p className="text-sm text-slate-500">{fill(t('showing'), { count: rows.length })}</p>
      <DataTable
        rows={rows}
        rowKey={(row) => row.id}
        empty={<EmptyState icon={<BookOpen size={20} />} title={t('history')} body={t('emptyCredit')} />}
        columns={[
          { key: 'date', header: t('date'), render: (row) => formatDate(row.date, lang) },
          {
            key: 'customer',
            header: t('customer'),
            render: (row) => <span className="font-medium text-navy-900">{names.get(row.customerId) ?? t('emptyValue')}</span>,
          },
          {
            key: 'type',
            header: t('type'),
            render: (row) => <Badge tone={row.type === 'credit' ? 'amber' : 'mint'}>{t(creditKey[row.type])}</Badge>,
          },
          { key: 'note', header: t('note'), render: (row) => row.note || t('emptyValue') },
          {
            key: 'amount',
            header: t('amount'),
            align: 'right',
            render: (row) => (
              <span className={row.type === 'credit' ? 'font-semibold text-amber-700' : 'font-semibold text-mint-700'}>
                {formatINR(row.amount, lang)}
              </span>
            ),
          },
          {
            key: 'actions',
            header: t('actions'),
            align: 'right',
            render: (row) => (
              <button type="button" className={iconBtn} aria-label={t('delete')} onClick={() => setPending(row)}>
                <Trash2 size={16} />
              </button>
            ),
          },
        ]}
      />
      <ConfirmDialog
        open={Boolean(pending)}
        title={t('confirmTitle')}
        body={t('deleteEntryBody')}
        confirmLabel={t('yesDelete')}
        cancelLabel={t('cancel')}
        onClose={() => setPending(null)}
        onConfirm={() => {
          if (!pending) return
          const result = deleteCredit(pending.id)
          setPending(null)
          if (!result.ok) setNotice(result.error)
        }}
      />
    </div>
  )
}
