import type { MessageKey } from './i18n.ts'
import { normalizePhone, parseAmount, todayISO } from './format.ts'
import { EXPENSE_CATEGORIES, type Customer, type ExpenseCategory } from '../types.ts'

export type FieldErrors = Partial<Record<string, MessageKey>>

export function validateCustomer(
  input: { name: string; phone: string; address: string; notes: string },
  customers: Customer[],
  ignoreId?: string,
): FieldErrors {
  const errors: FieldErrors = {}
  if (input.name.trim().length < 2) errors.name = 'nameError'
  const phone = normalizePhone(input.phone)
  if (!/^[6-9]\d{9}$/.test(phone)) errors.phone = 'phoneError'
  else if (customers.some((customer) => customer.phone === phone && customer.id !== ignoreId)) {
    errors.phone = 'duplicatePhone'
  }
  if (input.address.trim().length > 120) errors.address = 'descError'
  if (input.notes.trim().length > 200) errors.notes = 'descError'
  return errors
}

export function validateDatedAmount(input: {
  amount: string
  date: string
  description: string
}): FieldErrors {
  const errors: FieldErrors = {}
  if (parseAmount(input.amount) === null) errors.amount = 'amountError'
  const dateError = validateDate(input.date)
  if (dateError) errors.date = dateError
  if (input.description.trim().length < 2) errors.description = 'descError'
  return errors
}

export function validateDate(date: string): MessageKey | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return 'dateError'
  const [year, month, day] = date.split('-').map(Number)
  const parsed = new Date(year ?? 0, (month ?? 1) - 1, day ?? 1)
  const valid =
    parsed.getFullYear() === year && parsed.getMonth() === (month ?? 1) - 1 && parsed.getDate() === day
  if (!valid) return 'dateError'
  if (date > todayISO()) return 'futureError'
  return null
}

export function validateCategory(category: string): category is ExpenseCategory {
  return (EXPENSE_CATEGORIES as readonly string[]).includes(category)
}
