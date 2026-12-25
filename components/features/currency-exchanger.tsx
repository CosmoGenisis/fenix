'use client'

import { useEffect, useState } from 'react'
import { ArrowUpDown, RefreshCcw } from 'lucide-react'
import { motion } from 'framer-motion'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const SUPPORTED_CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'INR'] as const

const formatValue = (value: number) =>
  new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)

export function CurrencyExchanger() {
  const [amount, setAmount] = useState('1000')
  const [fromCurrency, setFromCurrency] = useState('USD')
  const [toCurrency, setToCurrency] = useState('INR')
  const [rate, setRate] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function loadRate() {
      setLoading(true)
      setError('')
      try {
        const params = new URLSearchParams({
          from: fromCurrency,
          to: toCurrency,
          amount: '1',
        })
        const response = await fetch(`/api/currency/exchange?${params}`, {
          signal: controller.signal,
        })
        const data = (await response.json()) as { rate?: number; error?: string }
        if (!response.ok || typeof data.rate !== 'number' || !Number.isFinite(data.rate)) {
          throw new Error(data.error || 'Exchange rate unavailable')
        }
        setRate(data.rate)
      } catch (caught) {
        if (caught instanceof DOMException && caught.name === 'AbortError') return
        setRate(null)
        setError('Exchange rate unavailable. Check the provider configuration and try again.')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    void loadRate()
    return () => controller.abort()
  }, [fromCurrency, toCurrency])

  const numericAmount = Number(amount.replace(/,/g, ''))
  const converted =
    rate !== null && Number.isFinite(numericAmount)
      ? formatValue(numericAmount * rate)
      : '—'

  function swapCurrencies() {
    setFromCurrency(toCurrency)
    setToCurrency(fromCurrency)
  }

  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
      <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-indigo-50/50 blur-3xl" />
      <div className="relative mb-6 flex items-start justify-between">
        <div>
          <h3 className="mb-1 text-[15px] font-medium tracking-tight text-slate-900">Currency Exchange</h3>
          <p className="text-xs font-medium text-slate-500">Provider-backed conversion estimate</p>
        </div>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 text-slate-400" aria-hidden="true">
          <RefreshCcw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
        </div>
      </div>

      <div className="relative space-y-4">
        <div className="rounded-2xl border border-slate-100/60 bg-slate-50 p-4">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-tight text-slate-500">Amount</p>
          <div className="flex items-center gap-3">
            <Select value={fromCurrency} onValueChange={setFromCurrency}>
              <SelectTrigger aria-label="From currency" className="h-9 w-[90px] border-0 bg-white text-sm font-bold shadow-sm focus:ring-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SUPPORTED_CURRENCIES.map((currency) => (
                  <SelectItem key={currency} value={currency} className="text-sm font-medium">{currency}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              aria-label="Amount to convert"
              inputMode="decimal"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="h-9 flex-1 border-0 bg-transparent px-0 text-right text-xl font-bold tracking-tight text-slate-900 shadow-none focus-visible:ring-0"
              placeholder="0.00"
            />
          </div>
        </div>

        <div className="relative z-10 -my-6 flex justify-center">
          <motion.button
            type="button"
            aria-label="Swap currencies"
            whileHover={{ scale: 1.1, rotate: 180 }}
            whileTap={{ scale: 0.9 }}
            onClick={swapCurrencies}
            className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-slate-900 text-white shadow-md"
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
          </motion.button>
        </div>

        <div className="rounded-2xl border border-slate-100/60 bg-slate-50 p-4">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-tight text-slate-500">Converted estimate</p>
          <div className="flex items-center gap-3">
            <Select value={toCurrency} onValueChange={setToCurrency}>
              <SelectTrigger aria-label="To currency" className="h-9 w-[90px] border-0 bg-white text-sm font-bold shadow-sm focus:ring-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SUPPORTED_CURRENCIES.map((currency) => (
                  <SelectItem key={currency} value={currency} className="text-sm font-medium">{currency}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex-1 truncate text-right text-2xl font-bold tracking-tight text-emerald-600" aria-live="polite">
              {loading ? '…' : converted}
            </div>
          </div>
        </div>
      </div>

      <div className="relative mt-5 text-center" aria-live="polite">
        {error ? (
          <p role="alert" className="text-xs font-medium text-rose-600">{error}</p>
        ) : (
          <p className="text-[10px] font-medium tracking-tight text-slate-400">
            {rate === null ? 'Loading exchange rate…' : `1 ${fromCurrency} = ${rate.toFixed(4)} ${toCurrency}`}
          </p>
        )}
      </div>
    </div>
  )
}
