import type { StoreData } from '../types.ts'

export const STORAGE_KEY = 'shopmint.v1'

export function loadState(): StoreData | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw) as Partial<StoreData>
    if (data.version !== 1) return null
    if (!Array.isArray(data.customers) || !Array.isArray(data.credits)) return null
    if (!Array.isArray(data.sales) || !Array.isArray(data.expenses)) return null
    return data as StoreData
  } catch {
    return null
  }
}

export function saveState(data: StoreData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // The shop can keep working in memory if the browser blocks storage.
  }
}
