export type FinanceTransactionType = 'INCOME' | 'EXPENSE' | 'TRANSFER'

export interface FinanceTransaction {
  amount: number
  type: FinanceTransactionType
  category: string
}

export interface FinanceSummary {
  income: number
  expenses: number
  net: number
  savingsRate: number
  transactionCount: number
}

function finiteAmount(amount: number): number {
  return Number.isFinite(amount) ? Math.abs(amount) : 0
}

export function summarizeTransactions(
  transactions: readonly FinanceTransaction[],
): FinanceSummary {
  let income = 0
  let expenses = 0

  for (const transaction of transactions) {
    const amount = finiteAmount(transaction.amount)
    if (transaction.type === 'INCOME') income += amount
    if (transaction.type === 'EXPENSE') expenses += amount
  }

  const net = income - expenses
  return {
    income,
    expenses,
    net,
    savingsRate: income > 0 ? (net / income) * 100 : 0,
    transactionCount: transactions.length,
  }
}

export function categoryTotals(
  transactions: readonly FinanceTransaction[],
  type: FinanceTransactionType = 'EXPENSE',
): Array<{ category: string; total: number }> {
  const totals = new Map<string, number>()

  for (const transaction of transactions) {
    if (transaction.type !== type) continue
    const category = transaction.category.trim() || 'Uncategorized'
    totals.set(category, (totals.get(category) ?? 0) + finiteAmount(transaction.amount))
  }

  return [...totals.entries()]
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total || a.category.localeCompare(b.category))
}

export function budgetProgress(spent: number, limit: number): number {
  if (!Number.isFinite(spent) || !Number.isFinite(limit) || limit <= 0) return 0
  return Math.min(Math.max((Math.abs(spent) / limit) * 100, 0), 100)
}

export function goalProgress(current: number, target: number): number {
  if (!Number.isFinite(current) || !Number.isFinite(target) || target <= 0) return 0
  return Math.min(Math.max((current / target) * 100, 0), 100)
}

/**
 * Weighted moving average: recent months carry more weight than older months.
 * Returns 0 for an empty or invalid history instead of producing NaN.
 */
export function forecastNextMonth(monthlyValues: readonly number[]): number {
  const values = monthlyValues.filter(Number.isFinite).map(Math.abs)
  if (values.length === 0) return 0

  let weightedTotal = 0
  let totalWeight = 0
  values.forEach((value, index) => {
    const weight = index + 1
    weightedTotal += value * weight
    totalWeight += weight
  })

  return weightedTotal / totalWeight
}
