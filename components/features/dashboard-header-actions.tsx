'use client'

import { Calendar, Sparkles } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { PeriodPicker } from '@/components/ui/period-picker'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { motion } from 'framer-motion'

export function DashboardHeaderActions() {
    const router = useRouter()

    return (
        <div className="flex items-center gap-3">
            {/* Calendar / Period Picker */}
            <Popover>
                <PopoverTrigger asChild>
                    <motion.button 
                        whileHover={{ scale: 1.05, y: -2 }}
                        whileTap={{ scale: 0.95 }}
                        className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-slate-200 shadow-sm hover:shadow text-slate-600 outline-none"
                    >
                        <Calendar className="w-4 h-4" />
                    </motion.button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-[340px] p-4 bg-white rounded-2xl shadow-xl border-slate-100">
                    <p className="text-xs font-semibold tracking-tight text-slate-500 mb-2 uppercase">Select Date Range</p>
                    <PeriodPicker />
                </PopoverContent>
            </Popover>

            {/* AI Assistant */}
            <motion.button 
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push('/dashboard/ai-assistant')}
                className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-slate-200 shadow-sm hover:shadow text-amber-500 outline-none"
            >
                <Sparkles className="w-4 h-4" />
            </motion.button>
        </div>
    )
}
