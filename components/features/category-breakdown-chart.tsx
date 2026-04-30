'use client'

import { ChartConfig, ChartContainer, ChartTooltip } from '@/components/ui/chart'
import { Pie, PieChart, Cell } from 'recharts'
import { formatCurrency, DEFAULT_CURRENCY } from '@/lib/format'
import { useBalanceVisibility } from '@/contexts/balance-visibility-context'

interface CategoryBreakdownChartProps {
	data: Array<{ categoryName: string; total: number; currency: string }>
	categoriesCount?: number
	displayCurrency?: string
	view?: 'month' | 'year'
}

const COLORS = ['#8b5cf6', '#3b82f6', '#f59e0b', '#10b981', '#ec4899', '#06b6d4']

const chartConfig = {
	total: {
		label: 'Amount',
		color: 'hsl(var(--chart-1))',
	},
} satisfies ChartConfig

export function CategoryBreakdownChart({ data, categoriesCount, displayCurrency, view = 'month' }: CategoryBreakdownChartProps) {
	const { isBalanceVisible } = useBalanceVisibility()
	
	if (data.length === 0) {
		return (
			<div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col h-[380px] items-center justify-center">
				<p className="text-sm font-medium tracking-tight text-slate-500">No expense data available for {view === 'year' ? 'this year' : 'this month'}.</p>
			</div>
		)
	}

	const total = data.reduce((sum, item) => sum + item.total, 0)
	
	const chartData = data.map((item, index) => ({
		name: item.categoryName,
		value: item.total,
		color: COLORS[index % COLORS.length],
		percent: (item.total / total) * 100,
	}))

	const currency = displayCurrency || data[0]?.currency || DEFAULT_CURRENCY
	
	const formatAmount = (amount: number) => {
		if (!isBalanceVisible) return '••••••'
		return formatCurrency(amount, currency)
	}

	return (
		<div className="bg-white rounded-[2rem] p-6 shadow-[0_2px_12px_rgba(0,0,0,0.02)] border border-slate-100 transition-all hover:shadow-md hover:-translate-y-1 duration-300">
            <div className="flex items-start justify-between mb-8 px-2">
                <div>
                    <h3 className="text-lg font-medium text-slate-900 tracking-tight mb-1">Category Breakdown</h3>
                    <p className="text-xs font-medium text-slate-500">Top spending categories {view === 'year' ? 'this year' : 'this month'}</p>
                </div>
                {categoriesCount !== undefined && (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold tracking-tight text-indigo-600 bg-indigo-50">
                        {categoriesCount} Categories tracked
                    </div>
                )}
            </div>

            <div className="flex flex-col">
				<div className="flex-1 min-h-0 pb-4">
					<ChartContainer config={chartConfig} className="h-[200px] sm:h-[240px] lg:h-[260px] w-full">
						<PieChart>
							<Pie
								data={chartData}
								cx="50%"
								cy="50%"
								innerRadius="60%"
								outerRadius="85%"
                                paddingAngle={5}
								dataKey="value"
								nameKey="name"
                                cornerRadius={4}
                                isAnimationActive={true}
                                animationDuration={1000}
                                animationEasing="ease-out"
							>
								{chartData.map((entry, index) => (
									<Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" className="hover:opacity-80 transition-opacity outline-none" />
								))}
							</Pie>
							<ChartTooltip
								content={({ active, payload }) => {
									if (active && payload && payload.length) {
										return (
											<div className="rounded-xl border border-slate-100 bg-white/80 backdrop-blur-md p-3 shadow-xl">
                                                <div className="flex flex-col gap-1.5">
                                                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">{payload[0].name}</span>
                                                    <span className="text-sm font-bold text-slate-900">
                                                        {formatAmount(payload[0].value as number)}
                                                    </span>
                                                </div>
											</div>
										)
									}
									return null
								}}
							/>
						</PieChart>
					</ChartContainer>
				</div>
                
				<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-50 flex-shrink-0 px-2">
					{chartData.map((entry, index) => (
						<div
							key={`legend-${index}`}
							className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-slate-50 border border-slate-100 hover:border-slate-200 hover:bg-slate-100 transition-colors"
						>
							<div className="flex items-center gap-2.5 min-w-0 flex-1">
								<div
									className="h-3 w-3 shrink-0 rounded-full shadow-sm"
									style={{ backgroundColor: entry.color }}
								/>
								<span className="text-xs font-bold text-slate-700 truncate tracking-tight">{entry.name}</span>
							</div>
							<div className="flex flex-col items-end shrink-0 leading-tight">
								<span className="text-[10px] text-slate-500 font-bold tracking-tight">
									{entry.percent.toFixed(1)}%
								</span>
								<span className="text-xs font-bold text-slate-900 tracking-tight">
									{formatAmount(entry.value)}
								</span>
							</div>
						</div>
					))}
				</div>
            </div>
		</div>
	)
}
