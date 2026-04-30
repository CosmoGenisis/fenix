'use client'

/**
 * Example: Error Recovery in Real Components
 * This file shows best practice patterns for using error recovery
 * Copy and adapt these patterns to your components
 */

import { useState } from 'react'
import { useAsyncData, useOperationWithFallback } from '@/lib/hooks/use-data-fetch'
import { ErrorAlert } from '@/components/ui/error-alert'
import { AppError } from '@/lib/error-handler'
import { motion } from 'framer-motion'

interface Transaction {
  id: string
  description: string
  category: string
  amount: number
}

interface Account {
  id: string
  name: string
  type: string
  balance: number
  status?: string
}

/**
 * Example 1: Data Display with Error Recovery
 */
export function TransactionsExample() {
  const {
    data: transactions,
    error,
    isLoading,
    isRecovering,
    retry,
    refresh,
    source,
    canAutoRetry,
  } = useAsyncData(
    async () => {
      const res = await fetch('/api/transactions')
      if (!res.ok) throw new Error('Failed to fetch transactions')
      return res.json()
    },
    {
      cacheKey: 'transactions-list',
      fallbackData: [],
      cacheDurationMs: 5 * 60 * 1000,
      retryOptions: {
        maxRetries: 3,
        initialDelayMs: 1000,
        shouldRetry: (error) => error.statusCode >= 500 || error.code === 'RATE_LIMIT',
      },
      onSuccess: (data) => {
        console.log(`📥 Loaded ${data.length} transactions`)
      },
      onError: (error) => {
        console.error('❌ Failed to load transactions:', error.userMessage)
      },
    }
  )

  if (isLoading) {
    return (
      <div className="space-y-2 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
        <div className="h-4 bg-gray-200 rounded"></div>
        <div className="h-4 bg-gray-200 rounded w-5/6"></div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Show status badge */}
      {source && (
        <div className="text-xs text-gray-500">
          📍 Data source: <span className="font-bold">{source}</span>
          {source === 'cache' && ' (Cached)'}
          {source === 'fallback' && ' (Using default data)'}
        </div>
      )}

      {/* Show error if present */}
      {error && (
        <div className="space-y-3">
          <ErrorAlert
            message={error.userMessage}
            type="warning"
            autoClose={false}
          />
          <div className="flex gap-2">
            {canAutoRetry && (
              <button
                onClick={retry}
                className="text-sm px-3 py-1 bg-yellow-600 text-white rounded hover:bg-yellow-700"
              >
                {isRecovering ? 'Retrying...' : 'Retry'}
              </button>
            )}
            <button
              onClick={refresh}
              className="text-sm px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Refresh
            </button>
          </div>
        </div>
      )}

      {/* Show data */}
      <div className="space-y-3">
{transactions?.map((tx: Transaction) => (
          <motion.div
            key={tx.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="p-3 border rounded hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-center">
              <div>
                <p className="font-medium">{tx.description}</p>
                <p className="text-sm text-gray-500">{tx.category}</p>
              </div>
              <p className={`font-bold ${tx.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {tx.amount >= 0 ? '+' : '-'}${Math.abs(tx.amount).toFixed(2)}
              </p>
            </div>
          </motion.div>
        ))}

        {(!transactions || transactions.length === 0) && !isLoading && (
          <div className="text-center py-8 text-gray-500">
            <p>No transactions found</p>
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * Example 2: Form Submission with Fallback
 */
export function CreateAccountExample() {
  const [formData, setFormData] = useState({ name: '', type: 'checking', balance: 0 })
  const [tempId] = useState(() => `temp-${Date.now()}`)

  const { data: savedAccount, error, isLoading, execute } = useOperationWithFallback(
    async () => {
      const res = await fetch('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      if (!res.ok) throw new Error('Failed to create account')
      return res.json()
    },
    {
      fallback: {
        id: tempId,
        ...formData,
        status: 'pending',
      } as Account,
      retryOptions: {
        maxRetries: 2,
        initialDelayMs: 500,
      },
      onSuccess: () => {
        setFormData({ name: '', type: 'checking', balance: 0 })
      },
      onError: () => {
        // Error handling
      },
    }
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await execute()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <ErrorAlert
          message={error.userMessage}
          type="error"
          autoClose={false}
        />
      )}

      {savedAccount && (
        <div className="p-4 bg-green-50 border border-green-200 rounded">
          <p className="text-green-800">
            ✅ Account created{savedAccount.status === 'pending' ? ' (Offline - Syncing...)' : ''}
          </p>
          <p className="text-sm text-green-700 mt-1">{savedAccount.name}</p>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium mb-1">Account Name</label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full px-3 py-2 border rounded"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Account Type</label>
        <select
          value={formData.type}
          onChange={(e) => setFormData({ ...formData, type: e.target.value })}
          className="w-full px-3 py-2 border rounded"
        >
          <option value="checking">Checking</option>
          <option value="savings">Savings</option>
          <option value="investment">Investment</option>
        </select>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
      >
        {isLoading ? 'Creating...' : 'Create Account'}
      </button>
    </form>
  )
}

/**
 * Example 3: Multi-Section Dashboard with Partial Loading
 */
export function DashboardExample() {
  const balanceSection = useAsyncData(
    async () => {
      const res = await fetch('/api/dashboard/balance')
      if (!res.ok) throw new Error()
      return res.json()
    },
    {
      cacheKey: 'balance',
      fallbackData: { total: 0, currency: 'USD' },
      autoFetch: true,
    }
  )

  const budgetSection = useAsyncData(
    async () => {
      const res = await fetch('/api/dashboard/budget')
      if (!res.ok) throw new Error()
      return res.json()
    },
    {
      cacheKey: 'budget',
      fallbackData: { spent: 0, limit: 0 },
      autoFetch: true,
    }
  )

  const transactionsSection = useAsyncData(
    async () => {
      const res = await fetch('/api/dashboard/transactions')
      if (!res.ok) throw new Error()
      return res.json()
    },
    {
      cacheKey: 'recent-transactions',
      fallbackData: [],
      autoFetch: true,
    }
  )

  const sections = [balanceSection, budgetSection, transactionsSection]
  const hasAnyError = sections.some((s) => s.error)

  return (
    <div className="space-y-6">
      {/* Global error notice */}
      {hasAnyError && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded">
          <p className="text-blue-800 text-sm">
            💡 Some data is being loaded from cache. Attempting to refresh...
          </p>
        </div>
      )}

      {/* Balance Section */}
      <DashboardSection
        title="Balance"
        isLoading={balanceSection.isLoading}
        error={balanceSection.error}
      >
        <div className="text-3xl font-bold">
          {balanceSection.data.currency} {balanceSection.data.total.toFixed(2)}
        </div>
      </DashboardSection>

      {/* Budget Section */}
      <DashboardSection
        title="Budget"
        isLoading={budgetSection.isLoading}
        error={budgetSection.error}
      >
        <div className="space-y-2">
          <div className="flex justify-between">
            <span>Spent</span>
            <span className="font-bold">${budgetSection.data.spent.toFixed(2)}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full"
              style={{
                width: `${(budgetSection.data.spent / budgetSection.data.limit) * 100}%`,
              }}
            />
          </div>
          <div className="text-sm text-gray-500">
            Limit: ${budgetSection.data.limit.toFixed(2)}
          </div>
        </div>
      </DashboardSection>

      {/* Transactions Section */}
      <DashboardSection
        title="Recent Transactions"
        isLoading={transactionsSection.isLoading}
        error={transactionsSection.error}
      >
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {transactionsSection.data?.map((tx: Transaction) => (
            <div key={tx.id} className="flex justify-between py-2 border-b">
              <span className="text-sm">{tx.description}</span>
              <span className={tx.amount >= 0 ? 'text-green-600' : 'text-red-600'}>
                {tx.amount >= 0 ? '+' : ''} ${tx.amount.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </DashboardSection>
    </div>
  )
}

interface DashboardSectionProps {
  title: string
  isLoading: boolean
  error: AppError | null
  children: React.ReactNode
}

function DashboardSection({ title, isLoading, error, children }: DashboardSectionProps) {
  return (
    <div className="p-6 border rounded-lg bg-white">
      <h2 className="text-lg font-semibold mb-4">{title}</h2>

      {error && <ErrorAlert message={error.userMessage} type="warning" autoClose={false} />}

      {isLoading && !error && (
        <div className="h-20 bg-gray-100 rounded animate-pulse" />
      )}

      {!isLoading && children}
    </div>
  )
}

export default function ErrorRecoveryExamples() {
  const [activeTab, setActiveTab] = useState('transactions')

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Error Recovery Examples</h1>

      <div className="flex gap-2 mb-6">
        {['transactions', 'account', 'dashboard'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded capitalize transition-colors ${
              activeTab === tab ? 'bg-blue-600 text-white' : 'bg-gray-200'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="bg-gray-50 p-6 rounded-lg">
        {activeTab === 'transactions' && <TransactionsExample />}
        {activeTab === 'account' && <CreateAccountExample />}
        {activeTab === 'dashboard' && <DashboardExample />}
      </div>
    </div>
  )
}
