import { Sidebar } from '@/components/sidebar'
import { BalanceVisibilityProvider } from '@/contexts/balance-visibility-context'
import { SidebarVisibilityProvider } from '@/contexts/sidebar-visibility-context'
import { CurrencyProvider } from '@/contexts/currency-context'
import { getTotalBalance } from '@/lib/data/accounts'
import { SupportFab } from '@/components/features/support-fab'

import { GlobalTopNav } from '@/components/global-top-nav'
import { GlobalSwipeNavigation } from '@/components/features/global-swipe-navigation'

export default async function DashboardLayout({
	children,
}: {
	children: React.ReactNode
}) {
    const rawBalance = await getTotalBalance()
    const formattedBalance = parseFloat(rawBalance).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

	return (
		<BalanceVisibilityProvider>
			<SidebarVisibilityProvider>
				<CurrencyProvider>
					<div className="flex h-screen overflow-hidden bg-[#eff1f4] text-slate-900 font-jakarta">
						<Sidebar totalBalance={formattedBalance} />

						<main className="flex-[1] overflow-y-auto bg-[#eff1f4] relative">
                            <GlobalSwipeNavigation />
                            <GlobalTopNav />
							<div className="min-h-full">
								{children}
							</div>
							<SupportFab />
						</main>
					</div>
				</CurrencyProvider>
			</SidebarVisibilityProvider>
		</BalanceVisibilityProvider>
	)
}
