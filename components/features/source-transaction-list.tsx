'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ChevronDown, ChevronRight } from 'lucide-react'
import * as LucideIcons from 'lucide-react'
import { formatCurrency, formatDateShort, DEFAULT_CURRENCY } from '@/lib/format'
import { TransactionAmount } from './transaction-amount'
import { SourceActions } from './source-actions'
import { useBalanceVisibility } from '@/contexts/balance-visibility-context'
import { cn } from '@/lib/utils'

interface Tx {
  id: string
  amount: string
  description: string
  date: Date | string
  type: 'INCOME' | 'EXPENSE' | 'TRANSFER'
  currency: string
  accountName: string | null
}

interface SourceWithTx {
  id: string
  name: string
  icon: string
  transactions: Tx[]
  totalIncome: number
  totalExpense: number
}

interface Props {
  source: SourceWithTx
  baseCurrency: string
}

export function SourceTransactionList({ source, baseCurrency }: Props) {
  const [open, setOpen] = useState(false)
  const { isBalanceVisible } = useBalanceVisibility()

  const IconComponent =
    (LucideIcons as unknown as Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>>)[source.icon] ||
    LucideIcons.Briefcase

  const txCount = source.transactions.length
  const fmt = (n: number) => isBalanceVisible ? formatCurrency(n, baseCurrency) : '••••••'

  const sorted = [...source.transactions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  )
  const visible = open ? sorted : sorted.slice(0, 5)

  return (
    <Card className="transition-shadow duration-200 hover:shadow-md overflow-hidden">
      <CardHeader
        className="p-4 cursor-pointer select-none"
        onClick={() => setOpen(o => !o)}
      >
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
            <IconComponent className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-base">{source.name}</span>
              <Badge variant="secondary" className="text-xs">
                {txCount} transaction{txCount !== 1 ? 's' : ''}
              </Badge>
            </div>
            <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground flex-wrap">
              {source.totalIncome > 0 && (
                <span className="text-green-500">Earned: {fmt(source.totalIncome)}</span>
              )}
              {source.totalExpense > 0 && (
                <span className="text-red-500">Spent: {fmt(source.totalExpense)}</span>
              )}
              {txCount === 0 && <span>No transactions yet</span>}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0" onClick={e => e.stopPropagation()}>
            <SourceActions source={source} />
          </div>
          <div className="text-muted-foreground">
            {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </div>
        </div>
      </CardHeader>

      {txCount > 0 && (
        <CardContent className={cn('p-0 border-t', !open && 'hidden sm:block')}>
          <div className={cn(open ? 'block' : 'hidden sm:block')}>
            <div className="divide-y">
              {visible.map(tx => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between px-4 py-3 hover:bg-accent/40 transition-colors"
                >
                  <div className="flex-1 min-w-0 mr-4">
                    <p className="text-sm font-medium truncate">{tx.description}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {formatDateShort(tx.date)}
                      {tx.accountName && <span> · {tx.accountName}</span>}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={cn(
                      'text-xs px-2 py-0.5 rounded-full font-medium',
                      tx.type === 'INCOME'
                        ? 'bg-green-500/10 text-green-600 dark:text-green-400'
                        : tx.type === 'TRANSFER'
                        ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                        : 'bg-red-500/10 text-red-600 dark:text-red-400'
                    )}>
                      {tx.type}
                    </span>
                    <TransactionAmount
                      amount={tx.amount}
                      currency={tx.currency || DEFAULT_CURRENCY}
                      type={tx.type}
                      className="text-sm"
                    />
                  </div>
                </div>
              ))}
            </div>

            {txCount > 5 && (
              <button
                onClick={() => setOpen(o => !o)}
                className="w-full py-2.5 text-xs text-muted-foreground hover:text-foreground hover:bg-accent/30 transition-colors border-t"
              >
                {open ? 'Show less' : `Show all ${txCount} transactions`}
              </button>
            )}
          </div>

          <div className="sm:hidden">
            <button
              onClick={() => setOpen(o => !o)}
              className="w-full py-2.5 text-xs text-muted-foreground hover:text-foreground hover:bg-accent/30 transition-colors"
            >
              {open ? 'Hide transactions' : `Show ${txCount} transaction${txCount !== 1 ? 's' : ''}`}
            </button>
          </div>
        </CardContent>
      )}
    </Card>
  )
}
