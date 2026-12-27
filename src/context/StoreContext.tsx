import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createDemoData } from '../lib/demo.ts'
import { normalizePhone, roundMoney } from '../lib/format.ts'
import { deletingCreditGoesNegative, outstandingFor } from '../lib/calc.ts'
import type { MessageKey } from '../lib/i18n.ts'
import { loadState, saveState } from '../lib/storage.ts'
import { validateCategory, validateCustomer, validateDate } from '../lib/validate.ts'
import type {
  CreditInput,
  Customer,
  CustomerInput,
  Expense,
  ExpenseInput,
  Sale,
  SaleInput,
  StoreData,
} from '../types.ts'

export type ActionResult = { ok: true } | { ok: false; error: MessageKey }

type StoreValue = StoreData & {
  addCustomer: (input: CustomerInput) => ActionResult
  updateCustomer: (id: string, input: CustomerInput) => ActionResult
  deleteCustomer: (id: string) => void
  addCredit: (input: CreditInput) => ActionResult
  deleteCredit: (id: string) => ActionResult
  addSale: (input: SaleInput) => ActionResult
  updateSale: (id: string, input: SaleInput) => ActionResult
  deleteSale: (id: string) => void
  addExpense: (input: ExpenseInput) => ActionResult
  updateExpense: (id: string, input: ExpenseInput) => ActionResult
  deleteExpense: (id: string) => void
  resetDemo: () => void
}

const StoreContext = createContext<StoreValue | null>(null)

function createId(): string {
  return crypto.randomUUID()
}

function moneyError(amount: number, date: string, description: string): MessageKey | null {
  if (!Number.isFinite(amount) || amount <= 0 || amount > 10_000_000) return 'amountError'
  const dateError = validateDate(date)
  if (dateError) return dateError
  if (description.trim().length < 2) return 'descError'
  return null
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<StoreData>(() => loadState() ?? createDemoData())
  const dataRef = useRef(data)
  dataRef.current = data

  useEffect(() => {
    saveState(data)
  }, [data])

  const api = useMemo<StoreValue>(() => {
    const commit = (next: StoreData) => {
      dataRef.current = next
      setData(next)
    }

    return {
      ...data,
      addCustomer: (input) => {
        const errors = validateCustomer(input, dataRef.current.customers)
        const first = Object.values(errors)[0]
        if (first) return { ok: false, error: first }
        const now = new Date().toISOString()
        const customer: Customer = {
          id: createId(),
          name: input.name.trim(),
          phone: normalizePhone(input.phone),
          address: input.address.trim(),
          notes: input.notes.trim(),
          createdAt: now,
        }
        commit({ ...dataRef.current, customers: [customer, ...dataRef.current.customers] })
        return { ok: true }
      },
      updateCustomer: (id, input) => {
        const errors = validateCustomer(input, dataRef.current.customers, id)
        const first = Object.values(errors)[0]
        if (first) return { ok: false, error: first }
        if (!dataRef.current.customers.some((customer) => customer.id === id)) return { ok: false, error: 'nameError' }
        commit({
          ...dataRef.current,
          customers: dataRef.current.customers.map((customer) =>
            customer.id === id
              ? {
                  ...customer,
                  name: input.name.trim(),
                  phone: normalizePhone(input.phone),
                  address: input.address.trim(),
                  notes: input.notes.trim(),
                }
              : customer,
          ),
        })
        return { ok: true }
      },
      deleteCustomer: (id) => {
        commit({
          ...dataRef.current,
          customers: dataRef.current.customers.filter((customer) => customer.id !== id),
          credits: dataRef.current.credits.filter((entry) => entry.customerId !== id),
        })
      },
      addCredit: (input) => {
        const customer = dataRef.current.customers.find((item) => item.id === input.customerId)
        if (!customer) return { ok: false, error: 'customerRequired' }
        const problem = moneyError(input.amount, input.date, input.note.trim() || 'note')
        if (problem && problem !== 'descError') return { ok: false, error: problem }
        const dateError = validateDate(input.date)
        if (dateError) return { ok: false, error: dateError }
        const due = outstandingFor(dataRef.current.credits, input.customerId)
        if (input.type === 'repayment' && roundMoney(input.amount - due) > 0) {
          return { ok: false, error: 'overpay' }
        }
        if (roundMoney(input.amount) <= 0) return { ok: false, error: 'amountError' }
        commit({
          ...dataRef.current,
          credits: [
            {
              id: createId(),
              customerId: input.customerId,
              type: input.type,
              amount: roundMoney(input.amount),
              date: input.date,
              note: input.note.trim(),
              createdAt: new Date().toISOString(),
            },
            ...dataRef.current.credits,
          ],
        })
        return { ok: true }
      },
      deleteCredit: (id) => {
        const entry = dataRef.current.credits.find((item) => item.id === id)
        if (!entry) return { ok: true }
        if (deletingCreditGoesNegative(dataRef.current.credits, entry)) {
          return { ok: false, error: 'cannotDelete' }
        }
        commit({
          ...dataRef.current,
          credits: dataRef.current.credits.filter((item) => item.id !== id),
        })
        return { ok: true }
      },
      addSale: (input) => {
        const problem = moneyError(input.amount, input.date, input.description)
        if (problem) return { ok: false, error: problem }
        const sale: Sale = {
          id: createId(),
          ...input,
          description: input.description.trim(),
          amount: roundMoney(input.amount),
          createdAt: new Date().toISOString(),
        }
        commit({ ...dataRef.current, sales: [sale, ...dataRef.current.sales] })
        return { ok: true }
      },
      updateSale: (id, input) => {
        const problem = moneyError(input.amount, input.date, input.description)
        if (problem) return { ok: false, error: problem }
        if (!dataRef.current.sales.some((sale) => sale.id === id)) return { ok: false, error: 'descError' }
        commit({
          ...dataRef.current,
          sales: dataRef.current.sales.map((sale) =>
            sale.id === id
              ? { ...sale, ...input, description: input.description.trim(), amount: roundMoney(input.amount) }
              : sale,
          ),
        })
        return { ok: true }
      },
      deleteSale: (id) => {
        commit({ ...dataRef.current, sales: dataRef.current.sales.filter((sale) => sale.id !== id) })
      },
      addExpense: (input) => {
        if (!validateCategory(input.category)) return { ok: false, error: 'categoryError' }
        const problem = moneyError(input.amount, input.date, input.description)
        if (problem) return { ok: false, error: problem }
        const expense: Expense = {
          id: createId(),
          ...input,
          description: input.description.trim(),
          amount: roundMoney(input.amount),
          createdAt: new Date().toISOString(),
        }
        commit({ ...dataRef.current, expenses: [expense, ...dataRef.current.expenses] })
        return { ok: true }
      },
      updateExpense: (id, input) => {
        if (!validateCategory(input.category)) return { ok: false, error: 'categoryError' }
        const problem = moneyError(input.amount, input.date, input.description)
        if (problem) return { ok: false, error: problem }
        if (!dataRef.current.expenses.some((expense) => expense.id === id)) return { ok: false, error: 'descError' }
        commit({
          ...dataRef.current,
          expenses: dataRef.current.expenses.map((expense) =>
            expense.id === id
              ? { ...expense, ...input, description: input.description.trim(), amount: roundMoney(input.amount) }
              : expense,
          ),
        })
        return { ok: true }
      },
      deleteExpense: (id) => {
        commit({ ...dataRef.current, expenses: dataRef.current.expenses.filter((expense) => expense.id !== id) })
      },
      resetDemo: () => {
        commit(createDemoData())
      },
    }
  }, [data])

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext)
  if (!value) throw new Error('useStore must be used within StoreProvider')
  return value
}
