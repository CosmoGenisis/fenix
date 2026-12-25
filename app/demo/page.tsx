'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  PiggyBank,
  Plus,
  RotateCcw,
  Search,
  Target,
  Wallet,
} from 'lucide-react'
import {
  demoAccounts,
  demoBudgets,
  demoGoals,
  demoTransactions,
  type DemoTransaction,
} from '@/lib/demo-data'
import {
  budgetProgress,
  categoryTotals,
  goalProgress,
  summarizeTransactions,
} from '@/lib/finance'
import { formatCurrency } from '@/lib/currency'

type Filter = 'ALL' | 'INCOME' | 'EXPENSE'

export default function DemoPage() {
  const [transactions, setTransactions] = useState<DemoTransaction[]>(demoTransactions)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('ALL')
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Food & Dining')
  const [type, setType] = useState<'INCOME' | 'EXPENSE'>('EXPENSE')
  const [formError, setFormError] = useState('')

  const summary = useMemo(() => summarizeTransactions(transactions), [transactions])
  const categories = useMemo(() => categoryTotals(transactions), [transactions])
  const totalBalance = demoAccounts.reduce((sum, account) => sum + account.balance, 0)

  const visibleTransactions = transactions.filter((transaction) => {
    const matchesFilter = filter === 'ALL' || transaction.type === filter
    const haystack = `${transaction.description} ${transaction.category} ${transaction.account}`.toLowerCase()
    return matchesFilter && haystack.includes(query.trim().toLowerCase())
  })

  function addTransaction(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const parsedAmount = Number(amount)

    if (!description.trim()) {
      setFormError('Add a short description.')
      return
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFormError('Enter an amount greater than zero.')
      return
    }

    setTransactions((current) => [
      {
        id: `demo-local-${Date.now()}`,
        description: description.trim(),
        category,
        account: 'Everyday wallet',
        date: new Date().toISOString().slice(0, 10),
        amount: parsedAmount,
        type,
        currency: 'INR',
      },
      ...current,
    ])
    setDescription('')
    setAmount('')
    setFormError('')
  }

  function resetDemo() {
    setTransactions(demoTransactions)
    setQuery('')
    setFilter('ALL')
    setFormError('')
  }

  return (
    <main className="min-h-screen bg-[#f7f4ec] px-4 py-6 text-slate-900 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col gap-5 rounded-[2rem] bg-slate-950 p-6 text-white shadow-xl sm:p-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-amber-300 hover:text-amber-200">
              <ArrowLeft className="h-4 w-4" /> Back to Fenix
            </Link>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-amber-300">Interactive sample-data demo</p>
            <h1 className="text-4xl font-black tracking-tight sm:text-5xl">See Fenix working, without an account.</h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
              This page uses clearly labelled sample data and local browser state only. Nothing is saved,
              no bank is connected, and no real financial information is shown.
            </p>
          </div>
          <button
            type="button"
            onClick={resetDemo}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-200"
          >
            <RotateCcw className="h-4 w-4" /> Reset sample data
          </button>
        </header>

        <section aria-label="Sample account summary" className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard icon={<Wallet className="h-5 w-5" />} label="Sample total balance" value={formatCurrency(totalBalance, 'INR')} />
          <MetricCard icon={<ArrowDownLeft className="h-5 w-5" />} label="Income in demo" value={formatCurrency(summary.income, 'INR')} tone="emerald" />
          <MetricCard icon={<ArrowUpRight className="h-5 w-5" />} label="Spending in demo" value={formatCurrency(summary.expenses, 'INR')} tone="rose" />
          <MetricCard icon={<PiggyBank className="h-5 w-5" />} label="Savings rate" value={`${summary.savingsRate.toFixed(1)}%`} tone="amber" />
        </section>

        <div className="grid gap-6 xl:grid-cols-[1.55fr_1fr]">
          <section className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-7" aria-labelledby="transactions-heading">
            <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 id="transactions-heading" className="text-2xl font-black tracking-tight">Transactions</h2>
                <p className="mt-1 text-sm text-slate-500">Search, filter and add a local sample transaction.</p>
              </div>
              <div className="flex rounded-full bg-slate-100 p-1" aria-label="Filter transactions">
                {(['ALL', 'INCOME', 'EXPENSE'] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setFilter(option)}
                    aria-pressed={filter === option}
                    className={`rounded-full px-4 py-2 text-xs font-bold transition ${filter === option ? 'bg-slate-950 text-white' : 'text-slate-600 hover:text-slate-950'}`}
                  >
                    {option === 'ALL' ? 'All' : option === 'INCOME' ? 'Income' : 'Expenses'}
                  </button>
                ))}
              </div>
            </div>

            <label className="relative mb-5 block">
              <span className="sr-only">Search sample transactions</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search description, category or account"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-100"
              />
            </label>

            {visibleTransactions.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center">
                <p className="font-bold">No sample transactions match.</p>
                <p className="mt-2 text-sm text-slate-500">Try another search or reset the demo.</p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {visibleTransactions.map((transaction) => (
                  <li key={transaction.id} className="flex items-center justify-between gap-4 py-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${transaction.type === 'INCOME' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                        {transaction.type === 'INCOME' ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">{transaction.description}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{transaction.category} · {transaction.account} · {transaction.date}</p>
                      </div>
                    </div>
                    <p className={`shrink-0 text-sm font-black ${transaction.type === 'INCOME' ? 'text-emerald-600' : 'text-slate-900'}`}>
                      {transaction.type === 'INCOME' ? '+' : '−'}{formatCurrency(transaction.amount, transaction.currency)}
                    </p>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={addTransaction} className="mt-7 rounded-3xl bg-slate-50 p-5" aria-labelledby="add-transaction-heading">
              <h3 id="add-transaction-heading" className="mb-4 flex items-center gap-2 font-black"><Plus className="h-4 w-4" /> Add a local sample transaction</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-bold text-slate-600">
                  Description
                  <input value={description} onChange={(event) => setDescription(event.target.value)} placeholder="e.g. Book purchase" className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium outline-none focus:border-amber-400" />
                </label>
                <label className="text-xs font-bold text-slate-600">
                  Amount (INR)
                  <input value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="decimal" placeholder="0.00" className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium outline-none focus:border-amber-400" />
                </label>
                <label className="text-xs font-bold text-slate-600">
                  Type
                  <select value={type} onChange={(event) => setType(event.target.value as 'INCOME' | 'EXPENSE')} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium outline-none focus:border-amber-400">
                    <option value="EXPENSE">Expense</option>
                    <option value="INCOME">Income</option>
                  </select>
                </label>
                <label className="text-xs font-bold text-slate-600">
                  Category
                  <select value={category} onChange={(event) => setCategory(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium outline-none focus:border-amber-400">
                    {['Food & Dining', 'Transport', 'Bills & Utilities', 'Software', 'Housing', 'Investments', 'Income'].map((option) => <option key={option}>{option}</option>)}
                  </select>
                </label>
              </div>
              {formError && <p role="alert" className="mt-3 text-sm font-semibold text-rose-600">{formError}</p>}
              <button type="submit" className="mt-4 rounded-full bg-slate-950 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800">Add to demo</button>
            </form>
          </section>

          <aside className="space-y-6">
            <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm" aria-labelledby="accounts-heading">
              <h2 id="accounts-heading" className="mb-5 text-xl font-black">Sample accounts</h2>
              <div className="space-y-3">
                {demoAccounts.map((account) => (
                  <div key={account.id} className="flex items-center justify-between rounded-2xl bg-slate-50 p-4">
                    <span className="text-sm font-bold">{account.name}</span>
                    <span className="text-sm font-black">{formatCurrency(account.balance, account.currency)}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm" aria-labelledby="budgets-heading">
              <h2 id="budgets-heading" className="mb-5 text-xl font-black">Budget progress</h2>
              <div className="space-y-5">
                {demoBudgets.map((budget) => {
                  const spent = categories.find((item) => item.category === budget.category)?.total ?? 0
                  const progress = budgetProgress(spent, budget.limit)
                  return (
                    <div key={budget.category}>
                      <div className="mb-2 flex justify-between gap-3 text-xs font-bold">
                        <span>{budget.category}</span>
                        <span className="text-slate-500">{formatCurrency(spent, 'INR')} / {formatCurrency(budget.limit, 'INR')}</span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label={`${budget.category} budget`} aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
                        <div className="h-full rounded-full bg-amber-400" style={{ width: `${progress}%` }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>

            <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm" aria-labelledby="goals-heading">
              <h2 id="goals-heading" className="mb-5 flex items-center gap-2 text-xl font-black"><Target className="h-5 w-5 text-amber-500" /> Sample goals</h2>
              <div className="space-y-5">
                {demoGoals.map((goal) => {
                  const progress = goalProgress(goal.current, goal.target)
                  return (
                    <div key={goal.name}>
                      <div className="mb-2 flex justify-between gap-3 text-xs font-bold">
                        <span>{goal.name}</span>
                        <span className="text-slate-500">{progress.toFixed(0)}%</span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label={`${goal.name} progress`} aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
                        <div className="h-full rounded-full bg-emerald-500" style={{ width: `${progress}%` }} />
                      </div>
                      <p className="mt-2 text-xs text-slate-500">{formatCurrency(goal.current, 'INR')} of {formatCurrency(goal.target, 'INR')}</p>
                    </div>
                  )
                })}
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  )
}

function MetricCard({
  icon,
  label,
  value,
  tone = 'slate',
}: {
  icon: React.ReactNode
  label: string
  value: string
  tone?: 'slate' | 'emerald' | 'rose' | 'amber'
}) {
  const tones = {
    slate: 'bg-slate-100 text-slate-700',
    emerald: 'bg-emerald-50 text-emerald-600',
    rose: 'bg-rose-50 text-rose-600',
    amber: 'bg-amber-50 text-amber-600',
  }

  return (
    <article className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm">
      <span className={`mb-8 flex h-10 w-10 items-center justify-center rounded-xl ${tones[tone]}`}>{icon}</span>
      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-black tracking-tight">{value}</p>
    </article>
  )
}
