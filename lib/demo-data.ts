import type { FinanceTransaction } from './finance'

export interface DemoTransaction extends FinanceTransaction {
  id: string
  description: string
  account: string
  date: string
  currency: 'INR' | 'USD'
}

export const demoAccounts = [
  { id: 'salary', name: 'Salary account', balance: 84250, currency: 'INR' },
  { id: 'wallet', name: 'Everyday wallet', balance: 12640, currency: 'INR' },
  { id: 'investments', name: 'Investment account', balance: 158900, currency: 'INR' },
] as const

export const demoTransactions: DemoTransaction[] = [
  { id: 'demo-1', description: 'Monthly salary', category: 'Income', account: 'Salary account', date: '2026-12-01', amount: 92000, type: 'INCOME', currency: 'INR' },
  { id: 'demo-2', description: 'Apartment rent', category: 'Housing', account: 'Salary account', date: '2026-12-03', amount: 24000, type: 'EXPENSE', currency: 'INR' },
  { id: 'demo-3', description: 'Groceries', category: 'Food & Dining', account: 'Everyday wallet', date: '2026-12-05', amount: 4850, type: 'EXPENSE', currency: 'INR' },
  { id: 'demo-4', description: 'Metro card', category: 'Transport', account: 'Everyday wallet', date: '2026-12-07', amount: 1200, type: 'EXPENSE', currency: 'INR' },
  { id: 'demo-5', description: 'Freelance design payment', category: 'Income', account: 'Salary account', date: '2026-12-10', amount: 18500, type: 'INCOME', currency: 'INR' },
  { id: 'demo-6', description: 'Electricity bill', category: 'Bills & Utilities', account: 'Salary account', date: '2026-12-12', amount: 2130, type: 'EXPENSE', currency: 'INR' },
  { id: 'demo-7', description: 'Index fund contribution', category: 'Investments', account: 'Investment account', date: '2026-12-15', amount: 15000, type: 'EXPENSE', currency: 'INR' },
  { id: 'demo-8', description: 'Restaurant dinner', category: 'Food & Dining', account: 'Everyday wallet', date: '2026-12-18', amount: 1760, type: 'EXPENSE', currency: 'INR' },
  { id: 'demo-9', description: 'Cloud tools', category: 'Software', account: 'Salary account', date: '2026-12-20', amount: 1499, type: 'EXPENSE', currency: 'INR' },
]

export const demoBudgets = [
  { category: 'Food & Dining', limit: 9000 },
  { category: 'Transport', limit: 3500 },
  { category: 'Bills & Utilities', limit: 4000 },
  { category: 'Software', limit: 2500 },
] as const

export const demoGoals = [
  { name: 'Emergency fund', current: 126000, target: 200000 },
  { name: 'New laptop', current: 48500, target: 85000 },
] as const
