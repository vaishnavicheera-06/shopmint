import type { CreditEntry, Customer, Expense, Sale, StoreData } from '../types.ts'
import { addDays, todayISO } from './format.ts'

const ITEMS = [
  'Rice 25kg',
  'Sunflower oil 1L',
  'Toor dal 1kg',
  'Sugar 1kg',
  'Atta 10kg',
  'Milk, eggs and bread',
  'Surf Excel 1kg',
  'Tea powder',
  'Biscuits and snacks',
  'Onions and tomatoes',
  'Soap and toothpaste',
  'Maggi family pack',
  'Chilli powder',
  'Salt and spices',
  'Ghee 500ml',
  'Poha 1kg',
  'Cooking oil 5L',
  'Detergent bars',
] as const

function stamp(dayOffset: number, hour: number): string {
  const iso = addDays(todayISO(), -dayOffset)
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1, hour, (dayOffset * 7) % 50, 0).toISOString()
}

function customer(
  id: string,
  name: string,
  phone: string,
  address: string,
  notes: string,
  daysAgo: number,
): Customer {
  return { id, name, phone, address, notes, createdAt: stamp(daysAgo, 9) }
}

export function createDemoData(): StoreData {
  const today = todayISO()
  const customers: Customer[] = [
    customer('c1', 'Ramesh Goud', '9848011122', 'Madhapur', 'Monthly rice account', 120),
    customer('c2', 'Lakshmi Devi', '9010203040', 'Ameerpet', 'Pays on Saturdays', 100),
    customer('c3', 'Suresh Reddy', '9988776655', 'Kukatpally', 'Wholesale neighbour', 90),
    customer('c4', 'Anitha Kumari', '9123456780', 'Begumpet', '', 40),
    customer('c5', 'Venkatesh Rao', '9700012345', 'Secunderabad', 'Ask before large credit', 80),
    customer('c6', 'Padma Latha', '9393939391', 'Tarnaka', '', 70),
    customer('c7', 'Kiran Kumar', '8008001122', 'LB Nagar', 'New customer', 20),
    customer('c8', 'Fatima Begum', '9640123456', 'Charminar', 'Festival orders', 60),
    customer('c9', 'Srinivas', '9885012345', 'Dilsukhnagar', 'Settled account', 50),
  ]

  const credits: CreditEntry[] = [
    entry('k1', 'c1', 'credit', 2450, 10, 'Rice, oil and dal'),
    entry('k2', 'c1', 'credit', 1800, 4, 'Atta and sugar'),
    entry('k3', 'c1', 'repayment', 1000, 2, 'Part payment'),
    entry('k4', 'c1', 'credit', 350, 0, 'Tea and biscuits'),
    entry('k5', 'c2', 'credit', 860, 14, 'Household items'),
    entry('k6', 'c2', 'repayment', 860, 8, 'Full payment'),
    entry('k7', 'c3', 'credit', 4200, 7, 'Wholesale rice bags'),
    entry('k8', 'c3', 'repayment', 1000, 3, 'Cash received'),
    entry('k9', 'c3', 'repayment', 500, 0, 'UPI part payment'),
    entry('k10', 'c4', 'credit', 540, 1, 'Oil and soap'),
    entry('k11', 'c5', 'credit', 3100, 11, 'Monthly provisions'),
    entry('k12', 'c5', 'credit', 900, 5, 'Ghee and spices'),
    entry('k13', 'c5', 'repayment', 2000, 5, 'Evening collection'),
    entry('k14', 'c6', 'credit', 1500, 16, 'Family order'),
    entry('k15', 'c6', 'repayment', 1500, 9, 'Settled'),
    entry('k16', 'c7', 'credit', 760, 2, 'First udhaar'),
    entry('k17', 'c8', 'credit', 2200, 6, 'Festival groceries'),
    entry('k18', 'c8', 'repayment', 500, 0, 'Morning collection'),
    entry('k19', 'c9', 'credit', 400, 20, 'Small balance'),
    entry('k20', 'c9', 'repayment', 400, 13, 'Cleared'),
  ]

  const featured: Sale[] = [
    sale('s1', 0, 'Rice 25kg, sunflower oil 1L', 1450, 'cash', 9),
    sale('s2', 0, 'Atta 5kg, sugar, tea powder', 680, 'upi', 11),
    sale('s3', 0, 'Milk, eggs and bread', 240, 'cash', 13),
    sale('s4', 0, 'Toor dal, chilli powder', 520, 'upi', 18),
    sale('s5', 1, 'Rice 25kg', 980, 'cash', 10),
    sale('s6', 1, 'Oil, soap and toothpaste', 760, 'upi', 16),
    sale('s7', 1, 'Biscuits and snacks', 430, 'cash', 19),
    sale('s8', 2, 'Atta 10kg and sugar', 1860, 'cash', 9),
    sale('s9', 2, 'Vegetables and milk', 940, 'upi', 17),
    sale('s10', 3, 'Household cleaning', 1320, 'cash', 10),
    sale('s11', 3, 'Cooking oil 5L', 2100, 'upi', 12),
    sale('s12', 3, 'Bread and eggs', 260, 'cash', 18),
    sale('s13', 4, 'Tea powder and snacks', 760, 'cash', 11),
    sale('s14', 4, 'Dal and spices', 540, 'upi', 15),
    sale('s15', 5, 'Festival rice and oil', 3200, 'cash', 9),
    sale('s16', 5, 'Ghee 500ml', 880, 'upi', 14),
    sale('s17', 6, 'Provisions combo', 1490, 'cash', 10),
    sale('s18', 6, 'Atta, sugar and poha', 1720, 'upi', 13),
    sale('s19', 6, 'Milk and bread', 610, 'cash', 19),
  ]

  const older: Sale[] = []
  let sequence = 100
  for (let day = 7; day <= 40; day += 1) {
    const count = 2 + (day % 3)
    for (let index = 0; index < count; index += 1) {
      const raw = 80 + ((day * 131 + index * 47) % 1700)
      const amount = Math.round(raw / 10) * 10
      const item = ITEMS[(day + index) % ITEMS.length] ?? ITEMS[0]
      older.push(sale(`s-${sequence}`, day, item, amount, (day + index) % 3 === 0 ? 'upi' : 'cash', 10 + index))
      sequence += 1
    }
  }

  const expenses: Expense[] = [
    expense('e1', 0, 'transport', 'Auto to the wholesale market', 180, 'cash'),
    expense('e2', 2, 'stock', 'Rice and oil from wholesale', 6400, 'upi'),
    expense('e3', 4, 'wages', 'Helper half-week wages', 600, 'cash'),
    expense('e4', 6, 'electricity', 'Shop current bill', 2140, 'upi'),
    expense('e5', 9, 'transport', 'Goods delivery', 250, 'cash'),
    expense('e6', 11, 'stock', 'Dal, sugar and atta stock', 4800, 'cash'),
    expense('e7', 15, 'rent', 'Shop rent', 12000, 'upi'),
    expense('e8', 18, 'wages', 'Helper wages', 600, 'cash'),
    expense('e9', 22, 'stock', 'Wholesale refill', 5300, 'upi'),
    expense('e10', 24, 'other', 'Shop bags and register book', 320, 'cash'),
  ]

  return {
    version: 1,
    customers,
    credits,
    sales: [...featured, ...older],
    expenses,
  }

  function entry(
    id: string,
    customerId: string,
    type: CreditEntry['type'],
    amount: number,
    dayOffset: number,
    note: string,
  ): CreditEntry {
    return {
      id,
      customerId,
      type,
      amount,
      date: addDays(today, -dayOffset),
      note,
      createdAt: stamp(dayOffset, type === 'repayment' ? 18 : 12),
    }
  }

  function sale(
    id: string,
    dayOffset: number,
    description: string,
    amount: number,
    method: Sale['method'],
    hour: number,
  ): Sale {
    return {
      id,
      date: addDays(today, -dayOffset),
      description,
      amount,
      method,
      createdAt: stamp(dayOffset, hour),
    }
  }

  function expense(
    id: string,
    dayOffset: number,
    category: Expense['category'],
    description: string,
    amount: number,
    method: Expense['method'],
  ): Expense {
    return {
      id,
      date: addDays(today, -dayOffset),
      category,
      description,
      amount,
      method,
      createdAt: stamp(dayOffset, 8),
    }
  }
}
