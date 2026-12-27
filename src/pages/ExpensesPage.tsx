import { useMemo, useState, type FormEvent } from 'react'
import { Pencil, Plus, Receipt, Trash2 } from 'lucide-react'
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
import { categoryKey, methodKey } from '../lib/labels.ts'
import { validateCategory, validateDatedAmount, type FieldErrors } from '../lib/validate.ts'
import { EXPENSE_CATEGORIES, type Expense, type ExpenseCategory, type PaymentMethod } from '../types.ts'

type Period = 'all' | 'today' | 'month'

const blank = {
  description: '',
  amount: '',
  date: todayISO(),
  category: 'stock' as ExpenseCategory,
  method: 'cash' as PaymentMethod,
}

export function ExpensesPage() {
  const { t, lang } = useLanguage()
  const { expenses, addExpense, updateExpense, deleteExpense } = useStore()
  const [query, setQuery] = useState('')
  const [period, setPeriod] = useState<Period>('all')
  const [category, setCategory] = useState<'all' | ExpenseCategory>('all')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Expense | null>(null)
  const [form, setForm] = useState(blank)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [pending, setPending] = useState<Expense | null>(null)
  const [notice, setNotice] = useState<MessageKey | null>(null)
  const today = todayISO()

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return expenses
      .filter((expense) => (period === 'today' ? expense.date === today : period === 'month' ? isSameMonth(expense.date, today) : true))
      .filter((expense) => (category === 'all' ? true : expense.category === category))
      .filter((expense) => (q ? expense.description.toLowerCase().includes(q) : true))
      .sort(byDateDesc)
  }, [expenses, period, category, query, today])

  const openCreate = () => {
    setEditing(null)
    setForm({ ...blank, date: todayISO() })
    setErrors({})
    setOpen(true)
  }

  const openEdit = (expense: Expense) => {
    setEditing(expense)
    setForm({
      description: expense.description,
      amount: String(expense.amount),
      date: expense.date,
      category: expense.category,
      method: expense.method,
    })
    setErrors({})
    setOpen(true)
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const next = validateDatedAmount(form)
    if (!validateCategory(form.category)) next.category = 'categoryError'
    setErrors(next)
    const parsed = parseAmount(form.amount)
    if (Object.keys(next).length > 0 || parsed === null) return
    const input = {
      date: form.date,
      description: form.description,
      amount: parsed,
      category: form.category,
      method: form.method,
    }
    const result = editing ? updateExpense(editing.id, input) : addExpense(input)
    if (!result.ok) {
      setNotice(result.error)
      return
    }
    setOpen(false)
    setNotice('savedExpense')
  }

  const filtersActive = query !== '' || period !== 'all' || category !== 'all'

  return (
    <div className="space-y-5">
      <PageHeader title={t('expensesTitle')} subtitle={t('expensesSubtitle')}>
        <button type="button" className={btnPrimary} onClick={openCreate}>
          <Plus size={16} />
          {t('addExpense')}
        </button>
      </PageHeader>
      {notice ? <Alert tone={notice === 'savedExpense' ? 'ok' : 'error'}>{t(notice)}</Alert> : null}
      <div className="grid gap-3 md:grid-cols-4">
        <Field label={t('searchDetails')} htmlFor="expense-search">
          <TextInput id="expense-search" value={query} onChange={(event) => setQuery(event.target.value)} />
        </Field>
        <Field label={t('filter')} htmlFor="expense-period">
          <SelectInput id="expense-period" value={period} onChange={(event) => setPeriod(event.target.value as Period)}>
            <option value="all">{t('all')}</option>
            <option value="today">{t('today')}</option>
            <option value="month">{t('thisMonth')}</option>
          </SelectInput>
        </Field>
        <Field label={t('category')} htmlFor="expense-category-filter">
          <SelectInput
            id="expense-category-filter"
            value={category}
            onChange={(event) => setCategory(event.target.value as 'all' | ExpenseCategory)}
          >
            <option value="all">{t('allCategories')}</option>
            {EXPENSE_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {t(categoryKey[item])}
              </option>
            ))}
          </SelectInput>
        </Field>
        <div className="rounded-2xl bg-rose-50 px-4 py-3 md:self-end">
          <p className="text-xs font-medium text-rose-700">{t('filteredTotal')}</p>
          <p className="text-xl font-semibold text-rose-700 tabular-nums">{formatINR(sumAmounts(rows), lang)}</p>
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
              setCategory('all')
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
            icon={<Receipt size={20} />}
            title={filtersActive ? t('noMatches') : t('expensesTitle')}
            body={filtersActive ? t('noMatches') : t('emptyExpenses')}
            action={filtersActive ? null : <button type="button" className={btnPrimary} onClick={openCreate}>{t('addExpense')}</button>}
          />
        }
        columns={[
          { key: 'date', header: t('date'), render: (row) => formatDate(row.date, lang) },
          { key: 'category', header: t('category'), render: (row) => <Badge tone="slate">{t(categoryKey[row.category])}</Badge> },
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
      <Modal open={open} title={editing ? t('editExpense') : t('addExpense')} onClose={() => setOpen(false)}>
        <form className="space-y-4" onSubmit={onSubmit}>
          <p className="text-xs text-slate-500">{t('required')}</p>
          <Field label={t('category')} htmlFor="expense-category" required error={errors.category ? t(errors.category) : undefined}>
            <SelectInput
              id="expense-category"
              value={form.category}
              invalid={Boolean(errors.category)}
              onChange={(event) => setForm({ ...form, category: event.target.value as ExpenseCategory })}
            >
              {EXPENSE_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {t(categoryKey[item])}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label={t('description')} htmlFor="expense-description" required error={errors.description ? t(errors.description) : undefined}>
            <TextInput
              id="expense-description"
              value={form.description}
              maxLength={120}
              invalid={Boolean(errors.description)}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
            />
          </Field>
          <Field label={t('amount')} htmlFor="expense-amount" required error={errors.amount ? t(errors.amount) : undefined}>
            <TextInput
              id="expense-amount"
              value={form.amount}
              inputMode="decimal"
              invalid={Boolean(errors.amount)}
              onChange={(event) => setForm({ ...form, amount: event.target.value })}
            />
          </Field>
          <Field label={t('date')} htmlFor="expense-date" required error={errors.date ? t(errors.date) : undefined}>
            <TextInput
              id="expense-date"
              type="date"
              max={todayISO()}
              value={form.date}
              invalid={Boolean(errors.date)}
              onChange={(event) => setForm({ ...form, date: event.target.value })}
            />
          </Field>
          <Field label={t('method')} htmlFor="expense-method">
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
        body={t('deleteExpenseBody')}
        confirmLabel={t('yesDelete')}
        cancelLabel={t('cancel')}
        onClose={() => setPending(null)}
        onConfirm={() => {
          if (pending) deleteExpense(pending.id)
          setPending(null)
        }}
      />
    </div>
  )
}
