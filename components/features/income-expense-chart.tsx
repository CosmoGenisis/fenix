'use client'

import { ChartConfig, ChartContainer, ChartTooltip } from '@/components/ui/chart'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { formatCurrency, DEFAULT_CURRENCY } from '@/lib/format'
import { useBalanceVisibility } from '@/contexts/balance-visibility-context'
import { useRouter, useSearchParams } from 'next/navigation'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface IncomeExpenseChartProps {
	income: number
	expense: number
	currency?: string
	subtitle?: string
}

const chartConfig = {
	income: {
		label: 'Income',
		color: 'hsl(142, 76%, 36%)',
	},
	expense: {
		label: 'Expense',
		color: 'hsl(0, 84%, 60%)',
	},
} satisfies ChartConfig

export function IncomeExpenseChart({ income, expense, currency = DEFAULT_CURRENCY, subtitle = "Comparison for the current month" }: IncomeExpenseChartProps) {
	const { isBalanceVisible } = useBalanceVisibility()
	const router = useRouter()
	const searchParams = useSearchParams()

	const currentRange = searchParams?.get('range') || '1m'

	const handleRangeChange = (value: string) => {
		const params = new URLSearchParams(searchParams?.toString() || '')
		params.set('range', value)
		router.push(`?${params.toString()}`, { scroll: false })
	}

	const data = [
		{ name: 'Income', income: income, expense: 0 },
		{ name: 'Expense', income: 0, expense: expense }
	]

	const netAmount = income - expense
	
	const formatAmount = (amount: number) => {
		if (!isBalanceVisible) return '••••••'
		return formatCurrency(amount, currency)
	}

	return (
		<div className="bg-white rounded-[2rem] p-6 shadow-[0_2px_12px_rgba(0,0,0,0.02)] border border-slate-100 transition-all hover:shadow-md hover:-translate-y-1 duration-300 flex flex-col h-full">
            <div className="flex items-start justify-between mb-8 px-2">
                <div>
                    <h3 className="text-lg font-medium text-slate-900 tracking-tight mb-1">Income vs Expense</h3>
                    <p className="text-xs font-medium text-slate-500">{subtitle}</p>
                </div>
                <div className="flex items-center gap-2">
			        <Select value={currentRange} onValueChange={handleRangeChange}>
				        <SelectTrigger className="w-[120px] h-8 text-[11px] font-semibold bg-white border border-slate-200 rounded-full shadow-sm outline-none focus:ring-0">
					        <SelectValue placeholder="Select Range" />
				        </SelectTrigger>
				        <SelectContent className="rounded-2xl shadow-xl border-slate-100">
					        <SelectItem value="1m" className="text-xs font-medium cursor-pointer rounded-xl">Monthly</SelectItem>
					        <SelectItem value="3m" className="text-xs font-medium cursor-pointer rounded-xl">Quarterly</SelectItem>
					        <SelectItem value="12m" className="text-xs font-medium cursor-pointer rounded-xl">Yearly</SelectItem>
                            <SelectItem value="custom" className="text-xs font-medium cursor-pointer rounded-xl">Custom</SelectItem>
				        </SelectContent>
			        </Select>
		        </div>
            </div>

            <div className="flex-grow space-y-4">
				<ChartContainer config={chartConfig} className="h-[200px] sm:h-[220px] lg:h-[250px] w-full">
					<BarChart data={data}>
                        <defs>
                            <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                                <stop offset="95%" stopColor="#34d399" stopOpacity={1}/>
                            </linearGradient>
                            <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.8}/>
                                <stop offset="95%" stopColor="#fb7185" stopOpacity={1}/>
                            </linearGradient>
                        </defs>
						<CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-slate-100" />
						<XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }} dy={10} />
						<YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 500 }} dx={-10} tickFormatter={v => isBalanceVisible ? (v >= 1000 ? `${(v / 1000).toFixed(1).replace('.0', '')}k` : `${v}`) : ''} />
						<ChartTooltip
							cursor={{ fill: 'transparent' }}
							content={({ active, payload }) => {
								if (active && payload && payload.length) {
									const incomeValue = data[0].income
									const expenseValue = data[1].expense
									
									return (
										<div className="rounded-xl border border-slate-100 bg-white/80 backdrop-blur-md p-4 shadow-xl space-y-3 min-w-[200px]">
                                            <div className="flex items-center justify-between">
                                                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">Income</span>
                                                <span className="text-sm font-bold text-emerald-500">{formatAmount(incomeValue)}</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">Expense</span>
                                                <span className="text-sm font-bold text-rose-500">{formatAmount(expenseValue)}</span>
                                            </div>
                                            <div className="border-t border-slate-100 pt-3">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs font-bold text-slate-900 tracking-tight">Net</span>
                                                    <span className={`text-sm font-bold ${netAmount >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                                        {formatAmount(Math.abs(netAmount))}
                                                    </span>
                                                </div>
                                            </div>
										</div>
									)
								}
								return null
							}}
						/>
						<Bar dataKey="income" fill="url(#colorIncome)" radius={[6, 6, 0, 0]} barSize={52} className="transition-opacity hover:opacity-90 outline-none" isAnimationActive={true} animationDuration={1000} animationEasing="ease-out" />
						<Bar dataKey="expense" fill="url(#colorExpense)" radius={[6, 6, 0, 0]} barSize={52} className="transition-opacity hover:opacity-90 outline-none" isAnimationActive={true} animationDuration={1000} animationEasing="ease-out" animationBegin={200} />
					</BarChart>
				</ChartContainer>

				<div className="flex items-center justify-between pt-6 border-t border-slate-50 px-2 mt-auto">
                    <div>
                        <p className="text-[11px] text-slate-500 font-medium uppercase tracking-tight">Net Amount</p>
                        <p className={`text-xl font-bold tracking-tight mt-0.5 ${netAmount >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                            {netAmount < 0 ? '-' : ''}{formatAmount(Math.abs(netAmount))}
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-[11px] text-slate-500 font-medium uppercase tracking-tight">Savings Rate</p>
                        <p className="text-xl font-bold tracking-tight mt-0.5 text-slate-900">
                            {!isBalanceVisible ? '•••' : income > 0 ? ((netAmount / income) * 100).toFixed(1) : '0.0'}%
                        </p>
                    </div>
				</div>
            </div>
		</div>
	)
}
