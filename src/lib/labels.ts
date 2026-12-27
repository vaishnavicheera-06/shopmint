import type { MessageKey } from './i18n.ts'
import type { CreditType, ExpenseCategory, PaymentMethod } from '../types.ts'

export const categoryKey: Record<ExpenseCategory, MessageKey> = {
  stock: 'catStock',
  rent: 'catRent',
  electricity: 'catElectricity',
  transport: 'catTransport',
  wages: 'catWages',
  other: 'catOther',
}

export const methodKey: Record<PaymentMethod, MessageKey> = {
  cash: 'cash',
  upi: 'upi',
}

export const creditKey: Record<CreditType, MessageKey> = {
  credit: 'credit',
  repayment: 'repayment',
}
