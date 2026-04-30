'use client'

import { ChartConfig, ChartContainer, ChartTooltip } from '@/components/ui/chart'
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { formatCurrency, DEFAULT_CURRENCY } from '@/lib/format'
import { useBalanceVisibility } from '@/contexts/balance-visibility-context'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface MonthData {
  month: string
  income: number
  expense: number
  savings: number
}

interface SpendingTrendChartProps {
  data: MonthData[]
  currency?: string
}

const chartConfig = {
  income: { label: 'Income', color: 'hsl(142, 76%, 36%)' },
  expense: { label: 'Expense', color: 'hsl(0, 84%, 60%)' },
  savings: { label: 'Savings', color: 'hsl(217, 91%, 60%)' },
} satisfies ChartConfig

export function SpendingTrendChart({ data, currency = DEFAULT_CURRENCY }: SpendingTrendChartProps) {
  const { isBalanceVisible } = useBalanceVisibility()

  const fmt = (v: number) => isBalanceVisible ? formatCurrency(v, currency) : '••••••'

  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col h-[380px] items-center justify-center">
         <p className="text-sm font-medium tracking-tight text-slate-500">No trend data available yet.</p>
      </div>
    )
  }

  const last = data[data.length - 1]
  const prev = data[data.length - 2]
  const trendPct = prev && prev.expense > 0
    ? ((last.expense - prev.expense) / prev.expense) * 100
    : 0
  const TrendIcon = trendPct > 2 ? TrendingUp : trendPct < -2 ? TrendingDown : Minus
  const trendColor = trendPct > 2 ? 'text-red-500 bg-red-50' : trendPct < -2 ? 'text-emerald-500 bg-emerald-50' : 'text-slate-500 bg-slate-50'

  return (
    <div className="bg-white rounded-[2rem] p-6 shadow-[0_2px_12px_rgba(0,0,0,0.02)] border border-slate-100 transition-all hover:shadow-md hover:-translate-y-1 duration-300">
      <div className="flex items-start justify-between mb-8 px-2">
        <div>
          <h3 className="text-lg font-medium text-slate-900 tracking-tight mb-1">Spending Trend</h3>
          <p className="text-xs font-medium text-slate-500">6-Month historical analysis of your cash flow</p>
        </div>
        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold tracking-tight ${trendColor}`}>
          <TrendIcon className="w-3 h-3" />
          {Math.abs(trendPct).toFixed(1)}% vs last month
        </div>
      </div>
      
      <div className="h-[280px] w-full">
        <ChartContainer config={chartConfig} className="h-full w-full">
          <AreaChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="fillIncome" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-income)" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="var(--color-income)" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="fillExpense" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-expense)" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="var(--color-expense)" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="fillSavings" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-savings)" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="var(--color-savings)" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-slate-100" />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 500 }} dy={10} />
            <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 500 }} dx={-10} tickFormatter={v => isBalanceVisible ? `${(v / 1000).toFixed(0)}k` : ''} />
            <ChartTooltip
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null
                return (
                  <div className="rounded-xl border border-slate-100 bg-white/80 backdrop-blur-md p-4 shadow-xl space-y-2 min-w-[160px]">
                    <p className="text-[11px] font-bold text-slate-800 tracking-tight uppercase mb-2">{label}</p>
                    {payload.map(p => (
                      <div key={p.dataKey} className="flex items-center justify-between gap-6">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-2 rounded-full shadow-sm" style={{ background: p.color }} />
                          <span className="text-xs font-medium text-slate-600">{p.name}</span>
                        </div>
                        <span className="text-xs font-bold text-slate-900">{fmt(p.value as number)}</span>
                      </div>
                    ))}
                  </div>
                )
              }}
            />
            <Area type="monotone" dataKey="income" stroke="var(--color-income)" strokeWidth={3} fill="url(#fillIncome)" activeDot={{ r: 6, strokeWidth: 0 }} isAnimationActive={true} animationDuration={1000} animationEasing="ease-out" />
            <Area type="monotone" dataKey="expense" stroke="var(--color-expense)" strokeWidth={3} fill="url(#fillExpense)" activeDot={{ r: 6, strokeWidth: 0 }} isAnimationActive={true} animationDuration={1000} animationEasing="ease-out" animationBegin={200} />
            <Area type="monotone" dataKey="savings" stroke="var(--color-savings)" strokeWidth={3} fill="url(#fillSavings)" strokeDasharray="4 4" activeDot={{ r: 6, strokeWidth: 0 }} isAnimationActive={true} animationDuration={1000} animationEasing="ease-out" animationBegin={400} />
          </AreaChart>
        </ChartContainer>
      </div>
    </div>
  )
}
