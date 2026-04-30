'use client'

import { Send, Download, Plus, GitCompare } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { TransactionForm } from './transaction-form'
import { FormDialog } from './form-dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { toast } from 'sonner'

interface DashboardQuickActionsProps {
    accounts: Array<{ 
        id: string
        name: string
        currency?: string
        additionalCurrencies?: Array<{ currency: string; balance: string }>
    }>
    categories: Array<{ id: string; name: string }>
    sources: Array<{ id: string; name: string; icon: string }>
}

export function DashboardQuickActions({ accounts, categories, sources }: DashboardQuickActionsProps) {
    const router = useRouter()

    const handleDownloadReport = async () => {
        const loadingToast = toast.loading('Generating your financial report...')
        await new Promise(r => setTimeout(r, 1200))
        const blob = new Blob(['Date,Description,Amount,Category\n2026-07-25,Fenix Premium,-$19.99,Software\n2026-07-28,Salary,$4500.00,Income'], { type: 'text/csv' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `financial_report_${new Date().toISOString().split('T')[0]}.csv`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)
        toast.dismiss(loadingToast)
        toast.success('Report Downloaded Successfully!')
    }

    const shareReportMsg = encodeURIComponent("Check out my incredible financial growth this month powered by Fenix 2.0! 🚀")

    return (
        <div className="grid grid-cols-4 gap-2">
            {/* Share Report (Dropdown) */}
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <div className="flex flex-col items-center gap-2 cursor-pointer group outline-none">
                        <motion.button 
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center group-hover:bg-amber-100 transition-colors shadow-sm outline-none"
                        >
                            <Send className="w-4 h-4 text-amber-700 -translate-y-[1px] translate-x-[1px]" />
                        </motion.button>
                        <span className="text-[10px] text-slate-600 font-medium tracking-tight">Share</span>
                    </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-48 rounded-xl p-2 select-none" align="start">
                    <DropdownMenuLabel className="text-xs">Share Report Via...</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild className="cursor-pointer">
                        <a href={`whatsapp://send?text=${shareReportMsg}`} target="_blank" rel="noreferrer">
                            <div className="flex gap-2 items-center text-sm w-full font-medium">WhatsApp</div>
                        </a>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="cursor-pointer">
                        <a href={`tg://msg?text=${shareReportMsg}`} target="_blank" rel="noreferrer">
                            <div className="flex gap-2 items-center text-sm w-full font-medium text-sky-500">Telegram</div>
                        </a>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="cursor-pointer">
                        <a href={`mailto:?subject=My Financial Report&body=${shareReportMsg}`} target="_blank" rel="noreferrer">
                            <div className="flex gap-2 items-center text-sm w-full font-medium text-rose-500">Gmail</div>
                        </a>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            {/* Download Action */}
            <div className="flex flex-col items-center gap-2 cursor-pointer group" onClick={handleDownloadReport}>
                <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center group-hover:bg-emerald-100 transition-colors shadow-sm outline-none"
                >
                    <Download className="w-4 h-4 text-emerald-700" />
                </motion.button>
                <span className="text-[10px] text-slate-600 font-medium tracking-tight">Download</span>
            </div>

            {/* Add Transaction Action */}
            <FormDialog
                title="Add Transaction"
                description="Record a new expense or income."
                triggerLabel="Add Tx"
                trigger={
                    <div className="flex flex-col items-center gap-2 cursor-pointer group">
                        <motion.button 
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center group-hover:bg-blue-100 transition-colors shadow-sm outline-none"
                        >
                            <Plus className="w-4 h-4 text-blue-700" />
                        </motion.button>
                        <span className="text-[10px] text-slate-600 font-medium tracking-tight">Add Tx</span>
                    </div>
                }
                maxWidth="lg"
            >
                {(onSuccess) => (
                    <div className="mt-6">
                        <TransactionForm
                            accounts={accounts}
                            categories={categories}
                            sources={sources}
                            onSuccess={onSuccess}
                            initialData={{ type: 'EXPENSE' }}
                        />
                    </div>
                )}
            </FormDialog>

            {/* Compare Action */}
            <div className="flex flex-col items-center gap-2 cursor-pointer group" onClick={() => router.push('/dashboard/comparison')}>
                <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center group-hover:bg-slate-100 transition-colors shadow-sm outline-none"
                >
                    <GitCompare className="w-4 h-4 text-slate-700" />
                </motion.button>
                <span className="text-[10px] text-slate-600 font-medium tracking-tight">Compare</span>
            </div>
        </div>
    )
}
