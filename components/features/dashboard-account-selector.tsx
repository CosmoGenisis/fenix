'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface Account {
    id: string
    name: string
}

interface DashboardAccountSelectorProps {
    accounts: Account[]
}

export function DashboardAccountSelector({ accounts }: DashboardAccountSelectorProps) {
    const router = useRouter()
    const searchParams = useSearchParams()

    const currentAccount = searchParams?.get('account') || 'all'

    const handleAccountChange = (value: string) => {
        const params = new URLSearchParams(searchParams?.toString() || '')
        if (value === 'all') {
            params.delete('account')
        } else {
            params.set('account', value)
        }
        router.push(`?${params.toString()}`, { scroll: false })
    }

    return (
        <Select value={currentAccount} onValueChange={handleAccountChange}>
            <SelectTrigger className="w-[180px] h-9 text-sm font-semibold bg-white border border-slate-200 rounded-full shadow-sm outline-none focus:ring-0">
                <SelectValue placeholder="All Accounts" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl shadow-xl border-slate-100">
                <SelectItem value="all" className="text-sm font-medium cursor-pointer rounded-xl">All Accounts</SelectItem>
                {accounts.map((acc) => (
                    <SelectItem key={acc.id} value={acc.id} className="text-sm font-medium cursor-pointer rounded-xl">
                        {acc.name}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    )
}
