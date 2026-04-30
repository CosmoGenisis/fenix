'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Calendar } from 'lucide-react'

export function DashboardRangeSelector({ initialRange = '1m' }: { initialRange?: string }) {
	const router = useRouter()
	const searchParams = useSearchParams()

	const currentRange = searchParams?.get('range') || initialRange

	const handleRangeChange = (value: string) => {
		const params = new URLSearchParams(searchParams?.toString() || '')
		params.set('range', value)
		router.push(`?${params.toString()}`, { scroll: false })
	}

	return (
		<div className="flex items-center gap-2">
			<Calendar className="w-4 h-4 text-slate-400" />
			<Select value={currentRange} onValueChange={handleRangeChange}>
				<SelectTrigger className="w-[130px] h-9 text-xs font-semibold bg-white border border-slate-200 rounded-full shadow-sm outline-none focus:ring-0">
					<SelectValue placeholder="Select Range" />
				</SelectTrigger>
				<SelectContent className="rounded-2xl shadow-xl border-slate-100">
					<SelectItem value="1m" className="text-xs font-medium cursor-pointer rounded-xl">1 Month</SelectItem>
					<SelectItem value="3m" className="text-xs font-medium cursor-pointer rounded-xl">3 Months</SelectItem>
					<SelectItem value="6m" className="text-xs font-medium cursor-pointer rounded-xl">6 Months</SelectItem>
					<SelectItem value="12m" className="text-xs font-medium cursor-pointer rounded-xl">Yearly</SelectItem>
				</SelectContent>
			</Select>
		</div>
	)
}
