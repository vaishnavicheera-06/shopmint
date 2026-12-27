export const PAYMENT_METHODS = ['cash', 'upi'] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]

export const CREDIT_TYPES = ['credit', 'repayment'] as const
export type CreditType = (typeof CREDIT_TYPES)[number]

export const EXPENSE_CATEGORIES = ['stock', 'rent', 'electricity', 'transport', 'wages', 'other'] as const
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number]

export type Customer = {
  id: string
  name: string
  phone: string
  address: string
  notes: string
  createdAt: string
}

export type CreditEntry = {
  id: string
  customerId: string
  type: CreditType
  amount: number
  date: string
  note: string
  createdAt: string
}

export type Sale = {
  id: string
  date: string
  description: string
  amount: number
  method: PaymentMethod
  createdAt: string
}

export type Expense = {
  id: string
  date: string
  category: ExpenseCategory
  description: string
  amount: number
  method: PaymentMethod
  createdAt: string
}

export type StoreData = {
  version: 1
  customers: Customer[]
  credits: CreditEntry[]
  sales: Sale[]
  expenses: Expense[]
}

export type CustomerInput = {
  name: string
  phone: string
  address: string
  notes: string
}

export type CreditInput = {
  customerId: string
  type: CreditType
  amount: number
  date: string
  note: string
}

export type SaleInput = {
  date: string
  description: string
  amount: number
  method: PaymentMethod
}

export type ExpenseInput = {
  date: string
  category: ExpenseCategory
  description: string
  amount: number
  method: PaymentMethod
}
