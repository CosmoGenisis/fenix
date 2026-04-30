'use client'

import { useState } from 'react'
import { motion, AnimatePresence, Variants } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { ChartConfig, ChartContainer, ChartTooltip } from '@/components/ui/chart'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { Brain, TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Info, RefreshCw, Minus } from 'lucide-react'
import { formatCurrency, DEFAULT_CURRENCY } from '@/lib/format'
import { useBalanceVisibility } from '@/contexts/balance-visibility-context'

interface PredictionData {
  nextMonthExpense: number
  nextMonthIncome: number
  savingsRate: number
  trend: 'increasing' | 'decreasing' | 'stable'
  riskLevel: 'low' | 'medium' | 'high'
  insights: Array<{ title: string; description: string; type: 'warning' | 'success' | 'info' }>
  recommendations: string[]
  categoryPredictions: Array<{ category: string; predicted: number; change: number }>
  forecastMonths: Array<{ month: string; income: number; expense: number; savings: number }>
}

interface PredictionsPanelProps {
  income: number
  expenses: number
  categories?: Array<{ categoryName: string; total: number }>
  months?: Array<{ month: string; income: number; expense: number }>
  currency?: string
}

const chartConfig = {
  income: { label: 'Income', color: 'hsl(142, 76%, 36%)' },
  expense: { label: 'Expense', color: 'hsl(0, 84%, 60%)' },
  savings: { label: 'Savings', color: 'hsl(217, 91%, 60%)' },
} satisfies ChartConfig

const insightIcons = {
  warning: AlertTriangle,
  success: CheckCircle,
  info: Info,
}
const insightColors = {
  warning: 'text-amber-500 bg-amber-50 border-amber-200',
  success: 'text-emerald-500 bg-emerald-50 border-emerald-200',
  info: 'text-blue-500 bg-blue-50 border-blue-200',
}

const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
}

const itemVariants: Variants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
}

export function PredictionsPanel({ income, expenses, categories = [], months = [], currency = DEFAULT_CURRENCY }: PredictionsPanelProps) {
  const [predictions, setPredictions] = useState<PredictionData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { isBalanceVisible } = useBalanceVisibility()

  const fmt = (v: number) => isBalanceVisible ? formatCurrency(v, currency) : '••••••'

  const generate = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/predictions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ income, expenses, categories, months }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed')
      setPredictions(data.predictions)
    } catch {
      setError('Failed to generate predictions. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const TrendIcon = predictions?.trend === 'increasing' ? TrendingUp
    : predictions?.trend === 'decreasing' ? TrendingDown : Minus

  const riskColors = {
    low: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    medium: 'bg-amber-50 text-amber-700 border-amber-100',
    high: 'bg-rose-50 text-rose-700 border-rose-100',
  }

  return (
    <div className="bg-white rounded-[2rem] p-6 sm:p-8 shadow-[0_2px_12px_rgba(0,0,0,0.02)] border border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-200">
                    <Brain className="h-6 w-6 text-white" />
                </div>
                <div>
                    <h3 className="text-xl font-bold text-slate-900 tracking-tight">AI Predictions</h3>
                    <p className="text-xs font-medium text-slate-500">Intelligent forecasting for the next 3 months</p>
                </div>
            </div>
            <Button 
                onClick={generate} 
                disabled={loading} 
                className="rounded-xl shadow-sm bg-slate-900 text-white hover:bg-slate-800 transition-all font-semibold"
            >
                {loading ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : <Brain className="h-4 w-4 mr-2" />}
                {predictions ? 'Refresh Insights' : 'Generate Forecast'}
            </Button>
        </div>

        {error && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-rose-50 border border-rose-100 text-rose-600 rounded-xl p-4 text-sm font-medium mb-6">
                {error}
            </motion.div>
        )}

        {!predictions && !loading && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="relative">
                    <div className="absolute inset-0 bg-indigo-200 blur-3xl opacity-20 rounded-full animate-pulse" />
                    <Brain className="h-16 w-16 text-slate-300 relative z-10 mx-auto mb-4" />
                </div>
                <p className="text-sm font-medium text-slate-500 max-w-sm">Tap the button above to unlock powerful AI forecasts based on your unique spending patterns.</p>
            </div>
        )}

        {loading && (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
                <div className="relative w-16 h-16">
                    <div className="absolute inset-0 rounded-full border-4 border-indigo-100" />
                    <div className="absolute inset-0 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin" />
                    <Brain className="absolute inset-0 m-auto h-6 w-6 text-indigo-500" />
                </div>
                <p className="text-sm font-bold text-slate-600 tracking-tight animate-pulse">Running neural networks...</p>
            </div>
        )}

        <AnimatePresence mode="wait">
            {predictions && !loading && (
                <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-8">
                    
                    {/* Summary row */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <motion.div variants={itemVariants} className="bg-slate-50 border border-slate-100 rounded-2xl p-4 sm:p-5 flex flex-col justify-center">
                            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-tight mb-1">Next Month Income</p>
                            <p className="text-xl sm:text-2xl font-bold text-emerald-500 tracking-tight">{fmt(predictions.nextMonthIncome)}</p>
                        </motion.div>
                        <motion.div variants={itemVariants} className="bg-slate-50 border border-slate-100 rounded-2xl p-4 sm:p-5 flex flex-col justify-center">
                            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-tight mb-1">Next Month Expense</p>
                            <p className="text-xl sm:text-2xl font-bold text-rose-500 tracking-tight">{fmt(predictions.nextMonthExpense)}</p>
                        </motion.div>
                        <motion.div variants={itemVariants} className="bg-slate-50 border border-slate-100 rounded-2xl p-4 sm:p-5 flex flex-col justify-center">
                            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-tight mb-1">Savings Rate</p>
                            <p className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">{isBalanceVisible ? `${predictions.savingsRate.toFixed(1)}%` : '•••'}</p>
                        </motion.div>
                        <motion.div variants={itemVariants} className="bg-slate-50 border border-slate-100 rounded-2xl p-4 sm:p-5 flex flex-col justify-center">
                            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-tight mb-2">Algorithm Risk Level</p>
                            <div className="flex items-center">
                                <span className={`inline-flex items-center border rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-tight ${riskColors[predictions.riskLevel]}`}>
                                    {predictions.riskLevel}
                                </span>
                            </div>
                        </motion.div>
                    </div>

                    <div className="flex flex-col lg:flex-row gap-8">
                        {/* 3-month forecast chart */}
                        {predictions.forecastMonths?.length > 0 && (
                            <motion.div variants={itemVariants} className="flex-1">
                                <h4 className="text-sm font-bold text-slate-900 tracking-tight mb-4">3-Month Trajectory</h4>
                                <div className="h-[240px] w-full">
                                    <ChartContainer config={chartConfig} className="h-full w-full">
                                        <BarChart data={predictions.forecastMonths} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                                            <defs>
                                                <linearGradient id="AIIncome" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="0%" stopColor="#10b981" />
                                                    <stop offset="100%" stopColor="#34d399" />
                                                </linearGradient>
                                                <linearGradient id="AIExpense" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="0%" stopColor="#f43f5e" />
                                                    <stop offset="100%" stopColor="#fb7185" />
                                                </linearGradient>
                                                <linearGradient id="AISavings" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="0%" stopColor="#3b82f6" />
                                                    <stop offset="100%" stopColor="#60a5fa" />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-slate-100" />
                                            <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }} dy={10} />
                                            <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }} dx={-10}
                                                tickFormatter={v => isBalanceVisible ? `${(v / 1000).toFixed(0)}k` : ''} />
                                            <ChartTooltip
                                                cursor={{fill: 'transparent'}}
                                                content={({ active, payload, label }) => {
                                                    if (!active || !payload?.length) return null
                                                    return (
                                                        <div className="rounded-xl border border-slate-100 bg-white/90 backdrop-blur-md p-4 shadow-xl space-y-2 min-w-[160px]">
                                                            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-tight mb-2">{label}</p>
                                                            {payload.map(p => (
                                                                <div key={p.dataKey} className="flex items-center justify-between gap-4">
                                                                    <div className="flex items-center gap-2">
                                                                        <div className="h-2 w-2 rounded-full" style={{ background: p.color }} />
                                                                        <span className="text-xs font-medium text-slate-600">{p.name}</span>
                                                                    </div>
                                                                    <span className="text-xs font-bold text-slate-900">{fmt(p.value as number)}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )
                                                }}
                                            />
                                            <Bar dataKey="income" fill="url(#AIIncome)" radius={[4, 4, 0, 0]} barSize={12} className="hover:opacity-80 transition-opacity" />
                                            <Bar dataKey="expense" fill="url(#AIExpense)" radius={[4, 4, 0, 0]} barSize={12} className="hover:opacity-80 transition-opacity" />
                                            <Bar dataKey="savings" fill="url(#AISavings)" radius={[4, 4, 0, 0]} barSize={12} className="hover:opacity-80 transition-opacity" />
                                        </BarChart>
                                    </ChartContainer>
                                </div>
                            </motion.div>
                        )}

                        <motion.div variants={itemVariants} className="flex-1 space-y-6">
                            {/* Trend tag */}
                            <div>
                                <h4 className="text-sm font-bold text-slate-900 tracking-tight mb-3">Overall Trend</h4>
                                <div className="inline-flex items-center gap-2 bg-slate-50 border border-slate-100 px-4 py-2 rounded-xl">
                                    <TrendIcon className={`h-4 w-4 ${predictions.trend === 'increasing' ? 'text-rose-500' : predictions.trend === 'decreasing' ? 'text-emerald-500' : 'text-slate-500'}`} />
                                    <span className="text-xs font-bold text-slate-600 tracking-tight">AI detects <span className="text-slate-900 capitalize">{predictions.trend}</span> spending</span>
                                </div>
                            </div>

                            {/* Category predictions */}
                            {predictions.categoryPredictions?.length > 0 && (
                                <div>
                                    <h4 className="text-sm font-bold text-slate-900 tracking-tight mb-3">Category Watchlist</h4>
                                    <div className="grid grid-cols-1 gap-2">
                                        {predictions.categoryPredictions.map((cp, i) => (
                                            <div key={i} className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-100 px-4 py-3">
                                                <span className="text-xs font-bold text-slate-700">{cp.category}</span>
                                                <div className="flex items-center gap-3">
                                                    <span className="text-xs font-bold text-slate-900">{fmt(cp.predicted)}</span>
                                                    <span className={`text-[11px] font-bold px-2 py-1 rounded-md ${cp.change > 0 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                                                        {cp.change > 0 ? '+' : ''}{cp.change.toFixed(1)}%
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4 border-t border-slate-50">
                        {/* Insights */}
                        {predictions.insights?.length > 0 && (
                            <motion.div variants={itemVariants} className="space-y-3">
                                <h4 className="text-sm font-bold text-slate-900 tracking-tight mb-4">Smart Insights</h4>
                                {predictions.insights.map((insight, i) => {
                                    const Icon = insightIcons[insight.type]
                                    return (
                                        <div key={i} className={`flex gap-4 rounded-xl border p-4 ${insightColors[insight.type]}`}>
                                            <Icon className="h-5 w-5 mt-0.5 shrink-0" />
                                            <div>
                                                <p className="text-sm font-bold tracking-tight mb-1">{insight.title}</p>
                                                <p className="text-xs font-medium opacity-90 leading-relaxed">{insight.description}</p>
                                            </div>
                                        </div>
                                    )
                                })}
                            </motion.div>
                        )}

                        {/* Recommendations */}
                        {predictions.recommendations?.length > 0 && (
                            <motion.div variants={itemVariants} className="space-y-3">
                                <h4 className="text-sm font-bold text-slate-900 tracking-tight mb-4">Actionable Advice</h4>
                                <div className="bg-slate-50 border border-slate-100 rounded-xl p-5">
                                    <ul className="space-y-3">
                                        {predictions.recommendations.map((rec, i) => (
                                            <li key={i} className="flex items-start gap-3">
                                                <div className="h-5 w-5 rounded-full bg-indigo-100 flex items-center justify-center shrink-0 mt-0.5">
                                                    <div className="h-2 w-2 rounded-full bg-indigo-500" />
                                                </div>
                                                <span className="text-xs font-medium text-slate-700 leading-relaxed">{rec}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </motion.div>
                        )}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    </div>
  )
}
