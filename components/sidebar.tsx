'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Wallet, Menu, ArrowLeftRight, CreditCard, Bot, ChevronRight, Eye, EyeOff, LifeBuoy, Settings, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUser } from '@clerk/nextjs'
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import Image from 'next/image'
import { useBalanceVisibility } from '@/contexts/balance-visibility-context'
import { useSidebarVisibility } from '@/contexts/sidebar-visibility-context'
import { motion, AnimatePresence } from 'framer-motion'
import { useClerk } from '@clerk/nextjs'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'

const navigation = [
	{ name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
	{ name: 'Payment', href: '/dashboard/transactions', icon: ArrowLeftRight },
	{ name: 'Cards', href: '/dashboard/accounts', icon: CreditCard },
	{ name: 'Sources', href: '/dashboard/sources', icon: Wallet },
	{ name: 'AI History', href: '/dashboard/history', icon: Bot },
	{ name: 'Settings', href: '/dashboard/settings', icon: Settings },
	{ name: 'Support', href: '/dashboard/support', icon: LifeBuoy },
]

export function Sidebar({ totalBalance = '0.00' }: { totalBalance?: string }) {
	const [open, setOpen] = useState(false)
	const { user } = useUser()
	const { signOut, openUserProfile } = useClerk()
	const { isBalanceVisible, toggleBalanceVisibility } = useBalanceVisibility()
	const { isSidebarVisible } = useSidebarVisibility()

	const sidebarContent = (
		<div className="flex flex-col h-full bg-white text-slate-800 p-6 rounded-r-3xl border-r border-slate-100 shadow-[2px_0_12px_rgba(0,0,0,0.02)] relative overflow-y-auto">
			{/* Logo Area */}
			<div className="flex items-center gap-2 mb-10 shrink-0">
				<div className="relative flex h-8 w-8 items-center justify-center shrink-0">
					{/* 4 interlocking orange curves forming a circle */}
					<div className="absolute inset-0 rounded-full border-4 border-amber-400 border-b-transparent/0 border-l-transparent/0 rotate-45 opacity-80" />
					<div className="absolute inset-1 rounded-full border-4 border-amber-500 border-t-transparent/0 border-r-transparent/0 -rotate-45 opacity-90" />
				</div>
				<AnimatePresence>
					{isSidebarVisible && (
						<motion.h1 
							initial={{ opacity: 0, width: 0 }}
							animate={{ opacity: 1, width: 'auto' }}
							exit={{ opacity: 0, width: 0 }}
							className="text-xl font-bold tracking-tight whitespace-nowrap"
						>
							Fenix
						</motion.h1>
					)}
				</AnimatePresence>
			</div>

			{/* Welcome Message */}
			<AnimatePresence>
				{isSidebarVisible ? (
					<motion.div 
						initial={{ opacity: 0, height: 0 }}
						animate={{ opacity: 1, height: 'auto' }}
						exit={{ opacity: 0, height: 0 }}
						className="mb-6 shrink-0 overflow-hidden"
					>
						<h2 className="text-2xl font-medium tracking-tight text-slate-900 leading-[1.1]">
							Welcome back,<br />
							{user?.firstName || 'User'} :)
						</h2>
					</motion.div>
				) : (
					<div className="mb-6 shrink-0 h-4" />
				)}
			</AnimatePresence>

			{/* Navigation Grid (2 Columns, or 1 Col if hidden) */}
			<nav className={cn(
				"gap-2 mb-auto z-10 w-full relative",
				isSidebarVisible ? "grid grid-cols-2" : "flex flex-col items-center"
			)}>
				{navigation.map((item) => {
					const Icon = item.icon
					return (
						<SidebarLink key={item.href} href={item.href} onClick={() => setOpen(false)} isSidebarVisible={isSidebarVisible}>
							<div className="flex flex-col items-center justify-center p-3 gap-1 h-full">
								<Icon className={cn("shrink-0", isSidebarVisible ? "w-5 h-5 mb-1" : "w-5 h-5")} strokeWidth={1.5} />
								<AnimatePresence>
									{isSidebarVisible && (
										<motion.span 
											initial={{ opacity: 0, height: 0 }}
											animate={{ opacity: 1, height: 'auto' }}
											exit={{ opacity: 0, height: 0 }}
											className="text-[11px] font-medium tracking-tight overflow-hidden"
										>
											{item.name}
										</motion.span>
									)}
								</AnimatePresence>
							</div>
						</SidebarLink>
					)
				})}
			</nav>



			{/* Total Account Balance & Visibility Toggle */}
			<AnimatePresence>
				{isSidebarVisible && (
					<motion.div 
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0, height: 0 }}
						className="mb-6 cursor-pointer group shrink-0 overflow-hidden" 
						onClick={toggleBalanceVisibility}
					>
						<p className="text-3xl font-medium text-emerald-700 tracking-tight mb-1 whitespace-nowrap">
							{isBalanceVisible ? `$${totalBalance}` : '****'}
						</p>
						<div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
						<p className="text-xs font-medium text-slate-600 whitespace-nowrap">Total Account Balance</p>
						{isBalanceVisible ? <EyeOff className="w-3 h-3 text-slate-600 shrink-0" /> : <Eye className="w-3 h-3 text-slate-600 shrink-0" />}
						</div>
					</motion.div>
				)}
			</AnimatePresence>

			{/* Profile Info Corner */}
			<DropdownMenu>
				<DropdownMenuTrigger asChild>
					<div className={cn("flex items-center transition-all bg-slate-50 border border-slate-100 shrink-0 cursor-pointer hover:bg-slate-100", isSidebarVisible ? "justify-between rounded-2xl p-3" : "justify-center rounded-full p-2")}>
						<div className="flex items-center gap-3">
							<div className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-slate-200">
								<Image src={user?.imageUrl || "https://i.pravatar.cc/150"} alt="User Avatar" width={32} height={32} className="w-full h-full object-cover" />
							</div>
							<AnimatePresence>
								{isSidebarVisible && (
									<motion.div
										initial={{ opacity: 0, width: 0 }}
										animate={{ opacity: 1, width: 'auto' }}
										exit={{ opacity: 0, width: 0 }}
										className="overflow-hidden whitespace-nowrap text-left"
									>
										<p className="text-sm font-bold text-slate-900 leading-none">{user?.fullName || 'User Name'}</p>
										<p className="text-[10px] text-slate-500 mt-1">{user?.primaryEmailAddress?.emailAddress || 'user@example.com'}</p>
									</motion.div>
								)}
							</AnimatePresence>
						</div>
						<AnimatePresence>
							{isSidebarVisible && (
								<motion.div 
									initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
									className="w-5 h-5 flex items-center justify-center opacity-40 shrink-0"
								>
									<ChevronRight className="w-4 h-4 rotate-90" />
								</motion.div>
							)}
						</AnimatePresence>
					</div>
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end" className="w-56" side="right" sideOffset={8}>
					<DropdownMenuLabel>My Account</DropdownMenuLabel>
					<DropdownMenuSeparator />
					<DropdownMenuItem onClick={() => openUserProfile()} className="cursor-pointer">
						<Settings className="w-4 h-4 mr-2" />
						Manage Account
					</DropdownMenuItem>
					<DropdownMenuSeparator />
					<DropdownMenuItem onClick={() => signOut({ redirectUrl: '/' })} className="cursor-pointer text-red-600 focus:text-red-600">
						<LogOut className="w-4 h-4 mr-2" />
						Log Out
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
		</div>
	)

	return (
		<>
			{/* Desktop Sidebar */}
			<motion.aside 
				animate={{ width: isSidebarVisible ? 280 : 88 }}
				transition={{ type: 'spring', stiffness: 300, damping: 30 }}
				className="hidden lg:flex flex-col h-full shrink-0 relative z-20"
			>
				{sidebarContent}
			</motion.aside>

			{/* Mobile Sidebar */}
			<Sheet open={open} onOpenChange={setOpen}>
				<SheetTrigger asChild>
					<Button
						variant="ghost"
						size="icon"
						className="lg:hidden fixed top-4 left-4 z-50 h-10 w-10 bg-white shadow-sm border border-slate-100 rounded-xl"
					>
						<Menu className="h-5 w-5" />
						<span className="sr-only">Open menu</span>
					</Button>
				</SheetTrigger>
				<SheetContent side="left" className="w-[300px] p-0 border-r-0 bg-transparent">
					<SheetTitle className="sr-only">Navigation Menu</SheetTitle>
					<div className="flex h-full flex-col">
						{sidebarContent}
					</div>
				</SheetContent>
			</Sheet>
		</>
	)
}

function SidebarLink({
	href,
	children,
	onClick,
	isSidebarVisible,
}: {
	href: string
	children: React.ReactNode
	onClick?: () => void
	isSidebarVisible?: boolean
}) {
	const pathname = usePathname()
	// Highlight only if exact match for dashboard, or starts with href for others
    const isActive = href === '/dashboard' ? pathname === href : pathname.startsWith(href)

	return (
		<Link
			href={href}
			onClick={onClick}
			className={cn(
				'rounded-2xl transition-all duration-300 flex items-center justify-center shadow-sm w-full',
				isActive
					? 'bg-slate-900 text-white shadow-lg shadow-slate-900/25 scale-[1.02]'
					: 'bg-white text-slate-500 border border-transparent hover:border-slate-100 hover:bg-slate-50 hover:text-slate-700',
				isSidebarVisible ? 'h-[88px]' : 'h-14 w-14 mb-2'
			)}
		>
			{children}
		</Link>
	)
}
