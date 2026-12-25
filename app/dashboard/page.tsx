import { Suspense } from 'react'
export const dynamic = 'force-dynamic'
import { Activity, Zap, Download, Sparkles, ChevronRight, CheckCircle2, Receipt } from 'lucide-react'
import { getTotalBalance } from '@/lib/data/accounts'
import { getRecentTransactions } from '@/lib/data/transactions'
import { getAccounts } from '@/lib/data/accounts'
import { getCategories } from '@/lib/data/categories'
import { getSources } from '@/lib/data/sources'
import { 
    getOverviewStats, 
    getMonthlyIncome, 
    getMonthlyExpense, 
    getMonthlyTrendData,
    getIncomeVsExpense,
    getTopExpensesByCategory
} from '@/lib/data/dashboard'
import { getUserBaseCurrency } from '@/lib/actions/user'
import { formatDateShort } from '@/lib/format'
import { DashboardHeaderActions } from '@/components/features/dashboard-header-actions'
import { DashboardQuickActions } from '@/components/features/dashboard-quick-actions'
import { PredictionsPanel } from '@/components/features/predictions-panel'
import { IncomeExpenseChart } from '@/components/features/income-expense-chart'
import { CategoryBreakdownChart } from '@/components/features/category-breakdown-chart'
import { SpendingTrendChart } from '@/components/features/spending-trend-chart'
import { CardWidget } from '@/components/features/card-widget'
import { IncognitoAmount } from '@/components/features/incognito-amount'
import { CurrencyExchanger } from '@/components/features/currency-exchanger'
import { DashboardAccountSelector } from '@/components/features/dashboard-account-selector'
import Link from 'next/link'

function getCurrentPeriod() {
	const now = new Date()
	return { year: now.getFullYear(), month: now.getMonth() + 1 }
}

type Props = {
    searchParams?: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function DashboardPage(props: Props) {
    const searchParams = props.searchParams ? await props.searchParams : {}
    const range = typeof searchParams.range === 'string' ? searchParams.range : '1m'
    const accountId = typeof searchParams.account === 'string' ? searchParams.account : undefined

	const { year, month } = getCurrentPeriod()
	
	const [totalBalance, income, expense, transactions, accounts, categories, sources] = await Promise.all([
		getTotalBalance(),
		getMonthlyIncome(year, month),
		getMonthlyExpense(year, month),
		getRecentTransactions(8),
        getAccounts(true),
        getCategories(),
        getSources()
	])

	const recentCounts = {
		income: transactions.filter((tx) => tx.type === 'INCOME').length,
		expense: transactions.filter((tx) => tx.type === 'EXPENSE').length,
		transfer: transactions.filter((tx) => tx.type === 'TRANSFER').length,
	}
	const recentTotal = Math.max(transactions.length, 1)

	return (
		<div className="p-8 lg:p-12 w-full max-w-[1400px] mx-auto space-y-8 font-jakarta">
			{/* Top Header */}
			<header className="flex items-center justify-between mb-2">
				<h1 className="text-4xl font-medium tracking-tight text-slate-900">Dashboard</h1>
				<div className="lg:hidden">
                    <DashboardHeaderActions />
                </div>
			</header>

			{/* Metrics Pill Grid */}
			<section className="grid grid-cols-2 md:grid-cols-4 gap-4">
				<div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md hover:-translate-y-1 transition-all duration-300 cursor-pointer">
					<div className="w-6 h-6 rounded-md bg-blue-50 text-blue-500 mb-6 flex items-center justify-center">
						<Activity className="w-3.5 h-3.5" />
					</div>
					<div>
						<p className="text-[11px] font-medium text-slate-500 tracking-tight mb-1">Total Transactions</p>
						<p className="text-xl font-bold tracking-tight text-slate-900">{transactions.length}</p>
					</div>
				</div>
				<div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md hover:-translate-y-1 transition-all duration-300 cursor-pointer">
					<div className="w-6 h-6 rounded-md bg-purple-50 text-purple-500 mb-6 flex items-center justify-center">
						<Download className="w-3.5 h-3.5" />
					</div>
					<div>
						<p className="text-[11px] font-medium text-slate-500 tracking-tight mb-1">Incoming Transfers</p>
						<p className="text-xl font-bold tracking-tight text-slate-900"><IncognitoAmount amount={income} /></p>
					</div>
				</div>
				<div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md hover:-translate-y-1 transition-all duration-300 cursor-pointer">
					<div className="w-6 h-6 rounded-md bg-rose-50 text-rose-500 mb-6 flex items-center justify-center">
						<Receipt className="w-3.5 h-3.5" />
					</div>
					<div>
						<p className="text-[11px] font-medium text-slate-500 tracking-tight mb-1">Spending This Month</p>
						<p className="text-xl font-bold tracking-tight text-slate-900"><IncognitoAmount amount={expense} /></p>
					</div>
				</div>
				<div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md hover:-translate-y-1 transition-all duration-300 cursor-pointer">
					<div className="w-6 h-6 rounded-md bg-emerald-50 text-emerald-500 mb-6 flex items-center justify-center">
						<Zap className="w-3.5 h-3.5" />
					</div>
					<div>
						<p className="text-[11px] font-medium text-slate-500 tracking-tight mb-1">Total Balance</p>
						<p className="text-xl font-bold tracking-tight text-slate-900"><IncognitoAmount amount={totalBalance} /></p>
					</div>
				</div>
			</section>

			{/* Import guidance */}
			<section className="relative overflow-hidden w-full rounded-[2rem] bg-gradient-to-r from-blue-100 via-purple-50 to-orange-50/50 p-8 shadow-sm">
				<div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
					<div className="max-w-2xl">
						<h2 className="text-xl md:text-2xl font-medium tracking-tight text-slate-900 mb-2">Bring in records without typing every transaction.</h2>
						<p className="text-xs text-slate-600 font-medium leading-relaxed">Import a statement or screenshot, review low-confidence rows, and keep duplicates out of your history.</p>
					</div>
					<Link href="/dashboard/imports" className="inline-flex shrink-0 items-center justify-center rounded-full bg-slate-950 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800">Open imports</Link>
				</div>
			</section>

			{/* Main Grids */}
			<div className="grid lg:grid-cols-[1fr_380px] gap-8 pb-4">
				
				{/* Left Side: Activity Log */}
				<section className="bg-white rounded-[2rem] shadow-sm border border-slate-100 p-8 flex flex-col h-full">
					<div className="flex items-center justify-between mb-8">
						<div>
							<h3 className="text-lg font-medium text-slate-900 tracking-tight">Activity Log</h3>
							<p className="text-xs text-slate-500 font-medium mt-1">All recent charges, transfers, and recurring payments.</p>
						</div>
						<Link href="/dashboard/history" className="text-[11px] font-bold tracking-wide text-slate-600 hover:text-slate-900 transition-colors">See all</Link>
					</div>
					<div className="space-y-4">
						{transactions.length === 0 ? (
							<div className="py-12 text-center text-sm text-slate-500">No recent transactions.</div>
						) : (
							transactions.map((tx) => (
								<div key={tx.id} className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-xl transition-colors group border-b border-slate-50 pb-4 last:border-0 cursor-pointer">
									<div className="flex items-center gap-4">
										<div className="w-10 h-10 rounded-full flex items-center justify-center bg-slate-50 border border-slate-100">
											<Receipt className="w-4 h-4 text-slate-600" />
										</div>
										<div>
											<p className="text-sm font-bold text-slate-900">{tx.description}</p>
											<p className="text-[11px] font-medium text-slate-500 mt-0.5">{tx.categoryName || 'General'} • {formatDateShort(tx.date)}</p>
										</div>
									</div>
									<div className="flex items-center gap-8">
										<div className="flex items-center gap-1.5 min-w-[80px]">
											{tx.type === 'EXPENSE' ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <CheckCircle2 className="w-3.5 h-3.5 text-blue-500" />}
											<span className="text-[11px] font-medium text-slate-700">Completed</span>
										</div>
										<div className="text-right min-w-[60px]">
											<p className="text-sm font-bold text-slate-900"><IncognitoAmount amount={Math.abs(parseFloat(tx.amount || '0'))} /></p>
											<p className="text-[9px] font-medium text-slate-400 capitalize mt-0.5">{tx.accountName}</p>
										</div>
									</div>
								</div>
							))
						)}
					</div>
				</section>

				{/* Right Side: Widgets */}
				<aside className="space-y-6">
                        {/* Interactive Dynamic Card Widget */}
                        <CardWidget initialAccounts={accounts.map(acc => ({
                            id: acc.id,
                            name: acc.name,
                            color: acc.color,
                            balance: acc.balance,
                            currency: acc.currency,
                        }))} />

					<div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6">
						<h3 className="text-[15px] font-medium tracking-tight text-slate-900 mb-1">Financial Actions</h3>
						<p className="text-xs text-slate-500 font-medium tracking-tight mb-5">Quickly share reports, add TX, or compare.</p>
						<DashboardQuickActions accounts={accounts} categories={categories} sources={sources} />
					</div>

					{/* Activity Overview */}
					<div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6">
						<div className="flex items-start justify-between mb-6">
							<div>
								<h3 className="text-[15px] font-medium tracking-tight text-slate-900 mb-1">Activity Overview</h3>
								<p className="text-xs text-slate-500 font-medium">{transactions.length} recent transactions shown</p>
							</div>
							<div className="text-lg font-medium text-slate-900">{transactions.length}</div>
						</div>
						<div className="w-full flex h-6 rounded-sm overflow-hidden gap-1 mb-4">
							<div className="h-full bg-slate-900" style={{ width: `${(recentCounts.expense / recentTotal) * 100}%` }} />
							<div className="h-full bg-emerald-700/80" style={{ width: `${(recentCounts.income / recentTotal) * 100}%` }} />
							<div className="h-full bg-orange-400" style={{ width: `${(recentCounts.transfer / recentTotal) * 100}%` }} />
						</div>
						<div className="flex items-center justify-between mt-4 border-t border-slate-50 pt-4">
							<div className="flex items-center gap-4 text-[10px] text-slate-500 font-medium tracking-tight">
								<p>Expenses <span className="font-bold text-slate-900 ml-1">{recentCounts.expense}</span></p>
								<p>Transfers <span className="font-bold text-slate-900 ml-1">{recentCounts.transfer}</span></p>
								<p>Income <span className="font-bold text-slate-900 ml-1">{recentCounts.income}</span></p>
							</div>
							<Link href="/dashboard/history" className="w-6 h-6 flex items-center justify-center rounded border border-slate-200 hover:bg-slate-50 text-slate-400 hover:text-slate-600 transition-colors">
								<ChevronRight className="w-3 h-3" />
							</Link>
						</div>
					</div>
					
					{/* Currency Exchanger */}
					<CurrencyExchanger />

					{/* Small History Card */}
					<Link href="/dashboard/history" className="block bg-white/70 backdrop-blur-sm rounded-3xl border border-slate-100/60 p-6 flex items-center justify-between opacity-80 hover:opacity-100 transition-opacity">
					   <div>
					   	<h3 className="text-[15px] font-medium tracking-tight text-slate-900 mb-1">History</h3>
					   	<p className="text-xs text-slate-500 font-medium">View all past transactions.</p>
					   </div>
					   <div className="w-8 h-8 rounded-full flex items-center justify-center -mr-2 text-slate-400">
					     <ChevronRight className="w-4 h-4" />
					   </div>
					</Link>
				</aside>
			</div>

            {/* Analytics & Intelligence Additions */}
            <div className="flex items-center justify-between mt-8 mb-6">
                <h2 className="text-2xl font-medium tracking-tight text-slate-900 flex items-center gap-2">
                    <Sparkles className="w-6 h-6 text-amber-500" /> Analytics & Intelligence
                </h2>
                <DashboardAccountSelector accounts={accounts} />
            </div>
            <div className="grid gap-6 lg:grid-cols-2 mb-8">
                <Suspense fallback={<div className="h-[300px] bg-white rounded-[2rem] border border-slate-100 animate-pulse" />}>
                   <IncomeExpenseChartWrapper year={year} month={month} range={range} accountId={accountId} />
                </Suspense>
                <Suspense fallback={<div className="h-[300px] bg-white rounded-[2rem] border border-slate-100 animate-pulse" />}>
                    <CategoryBreakdownChartWrapper year={year} month={month} accountId={accountId} />
                </Suspense>
            </div>
            
            <Suspense fallback={<div className="h-[300px] bg-white rounded-[2rem] border border-slate-100 animate-pulse mb-8" />}>
                <SpendingTrendChartWrapper accountId={accountId} />
            </Suspense>

            <Suspense fallback={<div className="h-[400px] bg-white rounded-[2rem] border border-slate-100 animate-pulse" />}>
                <PredictionsPanelWrapper year={year} month={month} accountId={accountId} />
            </Suspense>
		</div>
	)
}

// Wrappers for Server-Side Data Fetching for Charts
async function IncomeExpenseChartWrapper({ year, month, range, accountId }: { year: number, month: number, range: string, accountId?: string }) {
	const baseCurrency = await getUserBaseCurrency()
    
    let monthsCount = 1;
    let subtitle = "Comparison for the current month";
    if (range === '3m') { monthsCount = 3; subtitle = "Comparison for the last 3 months"; }
    else if (range === '6m') { monthsCount = 6; subtitle = "Comparison for the last 6 months"; }
    else if (range === '12m') { monthsCount = 12; subtitle = "Comparison for the current year"; }
    else if (range === 'custom') { monthsCount = 24; subtitle = "Custom date range comparison"; }
    
	const { income, expense } = await getIncomeVsExpense(year, month, monthsCount, accountId)
	return (
        <div className="bg-white rounded-[2rem] p-4 shadow-sm border border-slate-100 flex flex-col h-full">
            <IncomeExpenseChart income={income} expense={expense} currency={baseCurrency} subtitle={subtitle} />
        </div>
    )
}

async function CategoryBreakdownChartWrapper({ year, month, accountId }: { year: number, month: number, accountId?: string }) {
	const baseCurrency = await getUserBaseCurrency()
	const [categoryData, stats] = await Promise.all([
		getTopExpensesByCategory(year, month, 1, accountId),
		getOverviewStats(),
	])
	return (
        <div className="bg-white rounded-[2rem] p-4 shadow-sm border border-slate-100">
            <CategoryBreakdownChart data={categoryData} categoriesCount={stats.categories} displayCurrency={baseCurrency} view="month" />
        </div>
    )
}

async function SpendingTrendChartWrapper({ accountId }: { accountId?: string }) {
	const baseCurrency = await getUserBaseCurrency()
	const trendData = await getMonthlyTrendData(6, accountId)
	return (
        <div className="bg-white rounded-[2rem] p-4 shadow-sm border border-slate-100">
            <SpendingTrendChart data={trendData} currency={baseCurrency} />
        </div>
    )
}

async function PredictionsPanelWrapper({ year, month, accountId }: { year: number; month: number; accountId?: string }) {
	const baseCurrency = await getUserBaseCurrency()
	const [income, expense, categories, trendData] = await Promise.all([
		getMonthlyIncome(year, month, 1, accountId),
		getMonthlyExpense(year, month, 1, accountId),
		getTopExpensesByCategory(year, month, 1, accountId),
		getMonthlyTrendData(6, accountId),
	])
	return (
        <div className="bg-white rounded-[2rem] p-4 shadow-sm border border-slate-100">
		    <PredictionsPanel
			    income={income}
			    expenses={expense}
			    categories={categories}
			    months={trendData}
			    currency={baseCurrency}
		    />
        </div>
	)
}
