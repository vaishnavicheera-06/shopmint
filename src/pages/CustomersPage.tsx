import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Eye, Pencil, Plus, Search, Trash2, Users } from 'lucide-react'
import { Alert } from '../components/Alert.tsx'
import { Badge } from '../components/Badge.tsx'
import { ConfirmDialog } from '../components/ConfirmDialog.tsx'
import { DataTable } from '../components/DataTable.tsx'
import { EmptyState } from '../components/EmptyState.tsx'
import { Field, TextArea, TextInput } from '../components/Field.tsx'
import { Modal } from '../components/Modal.tsx'
import { PageHeader } from '../components/PageHeader.tsx'
import { btnPrimary, card, iconBtn, inputClass } from '../components/ui.ts'
import { useLanguage } from '../context/LanguageContext.tsx'
import { useStore } from '../context/StoreContext.tsx'
import { collections, creditGiven, outstandingFor } from '../lib/calc.ts'
import { formatDate, formatINR } from '../lib/format.ts'
import { fill, type MessageKey } from '../lib/i18n.ts'
import { creditKey } from '../lib/labels.ts'
import { validateCustomer, type FieldErrors } from '../lib/validate.ts'
import type { Customer } from '../types.ts'

const blank = { name: '', phone: '', address: '', notes: '' }

export function CustomersPage() {
  const { t, lang } = useLanguage()
  const { customers, credits, addCustomer, updateCustomer, deleteCustomer } = useStore()
  const [query, setQuery] = useState('')
  const [form, setForm] = useState(blank)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [editing, setEditing] = useState<Customer | null>(null)
  const [open, setOpen] = useState(false)
  const [viewing, setViewing] = useState<Customer | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Customer | null>(null)
  const [notice, setNotice] = useState<MessageKey | null>(null)

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    const digits = query.replace(/\D/g, '')
    return [...customers]
      .filter((customer) => {
        if (!q) return true
        const nameMatch = customer.name.toLowerCase().includes(q) || customer.address.toLowerCase().includes(q)
        const phoneMatch = digits.length > 0 && customer.phone.includes(digits)
        return nameMatch || phoneMatch
      })
      .sort((left, right) => left.name.localeCompare(right.name, lang === 'te' ? 'te' : 'en'))
  }, [customers, query, lang])

  const openCreate = () => {
    setEditing(null)
    setForm(blank)
    setErrors({})
    setOpen(true)
  }

  const openEdit = (customer: Customer) => {
    setEditing(customer)
    setForm({
      name: customer.name,
      phone: customer.phone,
      address: customer.address,
      notes: customer.notes,
    })
    setErrors({})
    setOpen(true)
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const nextErrors = validateCustomer(form, customers, editing?.id)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    const result = editing ? updateCustomer(editing.id, form) : addCustomer(form)
    if (!result.ok) {
      setErrors({ phone: result.error })
      return
    }
    setOpen(false)
    setNotice('savedCustomer')
  }

  const history = viewing
    ? credits.filter((entry) => entry.customerId === viewing.id).sort((a, b) => (a.date < b.date ? 1 : -1))
    : []
  const due = viewing ? outstandingFor(credits, viewing.id) : 0

  return (
    <div className="space-y-5">
      <PageHeader title={t('customersTitle')} subtitle={t('customersSubtitle')}>
        <button type="button" className={btnPrimary} onClick={openCreate}>
          <Plus size={16} />
          {t('addCustomer')}
        </button>
      </PageHeader>
      {notice ? <Alert tone="ok">{t(notice)}</Alert> : null}
      <div className={`${card} flex items-center gap-2 px-3`}>
        <Search size={16} className="text-slate-400" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t('searchCustomers')}
          aria-label={t('searchCustomers')}
          className={`${inputClass} border-0 px-0 shadow-none focus:ring-0`}
        />
      </div>
      <DataTable
        rows={rows}
        rowKey={(row) => row.id}
        empty={
          <EmptyState
            icon={<Users size={20} />}
            title={query ? t('noMatches') : t('customersTitle')}
            body={query ? t('noMatches') : t('emptyCustomers')}
            action={
              query ? null : (
                <button type="button" className={btnPrimary} onClick={openCreate}>
                  {t('addCustomer')}
                </button>
              )
            }
          />
        }
        columns={[
          {
            key: 'name',
            header: t('name'),
            render: (row) => <span className="font-medium text-navy-900">{row.name}</span>,
          },
          { key: 'phone', header: t('phone'), render: (row) => row.phone },
          {
            key: 'address',
            header: t('address'),
            render: (row) => row.address || t('emptyValue'),
          },
          {
            key: 'due',
            header: t('balance'),
            align: 'right',
            render: (row) => {
              const amount = outstandingFor(credits, row.id)
              return (
                <span className={amount > 0 ? 'font-semibold text-amber-700' : 'text-mint-700'}>
                  {formatINR(amount, lang)}
                </span>
              )
            },
          },
          {
            key: 'actions',
            header: t('actions'),
            align: 'right',
            render: (row) => (
              <div className="flex justify-end gap-1">
                <button type="button" className={iconBtn} aria-label={`${t('view')} ${row.name}`} onClick={() => setViewing(row)}>
                  <Eye size={16} />
                </button>
                <button type="button" className={iconBtn} aria-label={`${t('edit')} ${row.name}`} onClick={() => openEdit(row)}>
                  <Pencil size={16} />
                </button>
                <button type="button" className={iconBtn} aria-label={`${t('delete')} ${row.name}`} onClick={() => setPendingDelete(row)}>
                  <Trash2 size={16} />
                </button>
              </div>
            ),
          },
        ]}
      />

      <Modal open={open} title={editing ? t('editCustomer') : t('addCustomer')} onClose={() => setOpen(false)}>
        <form className="space-y-4" onSubmit={onSubmit}>
          <p className="text-xs text-slate-500">{t('required')}</p>
          <Field label={t('name')} htmlFor="customer-name" required error={errors.name ? t(errors.name) : undefined}>
            <TextInput
              id="customer-name"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder={t('placeholderName')}
              maxLength={60}
              autoComplete="name"
              invalid={Boolean(errors.name)}
              required
            />
          </Field>
          <Field label={t('phone')} htmlFor="customer-phone" required error={errors.phone ? t(errors.phone) : undefined}>
            <TextInput
              id="customer-phone"
              value={form.phone}
              onChange={(event) => setForm({ ...form, phone: event.target.value })}
              inputMode="numeric"
              autoComplete="tel"
              maxLength={14}
              invalid={Boolean(errors.phone)}
              required
            />
          </Field>
          <Field label={t('address')} htmlFor="customer-address" hint={t('optional')}>
            <TextInput
              id="customer-address"
              value={form.address}
              onChange={(event) => setForm({ ...form, address: event.target.value })}
              placeholder={t('placeholderAddress')}
              maxLength={120}
            />
          </Field>
          <Field label={t('notes')} htmlFor="customer-notes" hint={t('optional')}>
            <TextArea
              id="customer-notes"
              value={form.notes}
              onChange={(event) => setForm({ ...form, notes: event.target.value })}
              placeholder={t('placeholderNote')}
              maxLength={200}
            />
          </Field>
          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button type="button" className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600" onClick={() => setOpen(false)}>
              {t('cancel')}
            </button>
            <button type="submit" className={btnPrimary}>
              {t('save')}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(viewing)} title={t('viewCustomer')} onClose={() => setViewing(null)} wide>
        {viewing ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-xl font-semibold text-navy-900">{viewing.name}</h3>
                <p className="mt-1 text-sm text-slate-600">
                  <a className="font-medium text-navy-800 underline-offset-2 hover:underline" href={`tel:${viewing.phone}`}>
                    {viewing.phone}
                  </a>
                </p>
                <p className="text-sm text-slate-600">{viewing.address || t('emptyValue')}</p>
              </div>
              <div className="rounded-2xl bg-amber-50 px-4 py-3 text-right">
                <p className="text-xs font-medium text-amber-800">{t('currentDue')}</p>
                <p className="text-xl font-semibold text-amber-800 tabular-nums">{formatINR(due, lang)}</p>
              </div>
            </div>
            <dl className="grid gap-3 sm:grid-cols-3">
              <Info label={t('creditGiven')} value={formatINR(creditGiven(history), lang)} />
              <Info label={t('totalRepaid')} value={formatINR(collections(history), lang)} />
              <Info label={t('memberSince')} value={formatDate(viewing.createdAt.slice(0, 10), lang)} />
            </dl>
            {viewing.notes ? <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700">{viewing.notes}</p> : null}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <h4 className="text-sm font-semibold text-navy-900">{t('latestEntries')}</h4>
                <Link to={`/credit?customer=${viewing.id}`} className="text-sm font-semibold text-mint-700" onClick={() => setViewing(null)}>
                  {t('openLedger')}
                </Link>
              </div>
              {history.length === 0 ? (
                <p className="text-sm text-slate-600">{t('emptyCredit')}</p>
              ) : (
                <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {history.slice(0, 8).map((entry) => (
                    <li key={entry.id} className="flex items-center justify-between gap-3 px-3 py-2.5">
                      <div>
                        <Badge tone={entry.type === 'credit' ? 'amber' : 'mint'}>{t(creditKey[entry.type])}</Badge>
                        <p className="mt-1 text-xs text-slate-500">
                          {formatDate(entry.date, lang)}
                          {entry.note ? ` · ${entry.note}` : ''}
                        </p>
                      </div>
                      <span className="text-sm font-semibold tabular-nums">{formatINR(entry.amount, lang)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={t('confirmTitle')}
        body={pendingDelete ? fill(t('deleteCustomerBody'), { name: pendingDelete.name }) : ''}
        confirmLabel={t('yesDelete')}
        cancelLabel={t('cancel')}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteCustomer(pendingDelete.id)
          setPendingDelete(null)
          setViewing(null)
        }}
      />
    </div>
  )
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 px-3 py-3">
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="mt-1 text-sm font-semibold text-navy-900">{value}</dd>
    </div>
  )
}
