import type { CreditEntry } from '../types.ts'
import { roundMoney } from './format.ts'

export function sumAmounts(items: { amount: number }[]): number {
  return roundMoney(items.reduce((total, item) => total + item.amount, 0))
}

export function outstandingFor(entries: CreditEntry[], customerId: string): number {
  return roundMoney(
    entries.reduce((total, entry) => {
      if (entry.customerId !== customerId) return total
      return entry.type === 'credit' ? total + entry.amount : total - entry.amount
    }, 0),
  )
}

export function totalOutstanding(entries: CreditEntry[]): number {
  return roundMoney(
    entries.reduce((total, entry) => {
      return entry.type === 'credit' ? total + entry.amount : total - entry.amount
    }, 0),
  )
}

export function creditGiven(entries: CreditEntry[]): number {
  return sumAmounts(entries.filter((entry) => entry.type === 'credit'))
}

export function collections(entries: CreditEntry[]): number {
  return sumAmounts(entries.filter((entry) => entry.type === 'repayment'))
}

export function netCash(sales: number, collected: number, expenses: number): number {
  return roundMoney(sales + collected - expenses)
}

export function deletingCreditGoesNegative(entries: CreditEntry[], entry: CreditEntry): boolean {
  if (entry.type !== 'credit') return false
  const balance = outstandingFor(entries, entry.customerId)
  return roundMoney(balance - entry.amount) < 0
}

export function byDateDesc<T extends { date: string; createdAt: string }>(left: T, right: T): number {
  if (left.date !== right.date) return left.date < right.date ? 1 : -1
  return left.createdAt < right.createdAt ? 1 : -1
}
