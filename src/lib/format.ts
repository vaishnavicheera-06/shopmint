import type { Lang } from './i18n.ts'

export function roundMoney(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100
}

export function todayISO(date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function currentMonth(date = new Date()): string {
  return todayISO(date).slice(0, 7)
}

export function addDays(iso: string, days: number): string {
  const [year, month, day] = iso.split('-').map(Number)
  const next = new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1)
  next.setDate(next.getDate() + days)
  return todayISO(next)
}

export function toDate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1)
}

export function formatDate(iso: string, lang: Lang): string {
  return new Intl.DateTimeFormat(lang === 'te' ? 'te-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(toDate(iso))
}

export function formatWeekday(iso: string, lang: Lang): string {
  return new Intl.DateTimeFormat(lang === 'te' ? 'te-IN' : 'en-IN', {
    weekday: 'short',
  }).format(toDate(iso))
}

export function formatMonth(yearMonth: string, lang: Lang): string {
  const [year, month] = yearMonth.split('-').map(Number)
  return new Intl.DateTimeFormat(lang === 'te' ? 'te-IN' : 'en-IN', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(year ?? 1970, (month ?? 1) - 1, 1))
}

export function formatINR(amount: number, lang: Lang): string {
  const rounded = roundMoney(amount)
  const hasPaise = Math.abs(rounded % 1) > 0
  return new Intl.NumberFormat(lang === 'te' ? 'te-IN' : 'en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasPaise ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(rounded)
}

export function parseAmount(raw: string): number | null {
  const trimmed = raw.trim()
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return null
  const amount = roundMoney(Number(trimmed))
  if (!Number.isFinite(amount) || amount <= 0 || amount > 10_000_000) return null
  return amount
}

export function normalizePhone(raw: string): string {
  let digits = raw.replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2)
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1)
  return digits
}

export function isOnDate(iso: string, date: string): boolean {
  return iso === date
}

export function isInMonth(iso: string, yearMonth: string): boolean {
  return iso.slice(0, 7) === yearMonth
}

export function isSameMonth(iso: string, today = todayISO()): boolean {
  return iso.slice(0, 7) === today.slice(0, 7)
}
