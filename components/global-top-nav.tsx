'use client'

import { useRouter, usePathname } from 'next/navigation'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { SidebarToggle } from '@/components/features/sidebar-toggle'
import { motion } from 'framer-motion'
import { DashboardHeaderActions } from '@/components/features/dashboard-header-actions'

export function GlobalTopNav() {
    const router = useRouter()
    const pathname = usePathname()
    
    return (
        <div className="sticky top-0 z-40 bg-[#eff1f4]/90 backdrop-blur-md px-8 w-full flex items-center justify-between h-20 shrink-0">
            <div className="flex items-center gap-3">
                <SidebarToggle />
                
                {/* Back / Forward Buttons */}
                <div className="hidden lg:flex items-center gap-1 bg-white border border-slate-200 rounded-full p-1 shadow-[0_2px_8px_rgba(0,0,0,0.04)] h-10">
                    <motion.button 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => router.back()} 
                        className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-slate-50 text-slate-600 transition-colors"
                        title="Go Back"
                    >
                        <ChevronLeft className="w-4 h-4 text-slate-800" strokeWidth={2.5} />
                    </motion.button>
                    <div className="w-px h-4 bg-slate-200 mx-0.5" />
                    <motion.button 
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => router.forward()} 
                        className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-slate-50 text-slate-600 transition-colors"
                        title="Go Forward"
                    >
                        <ChevronRight className="w-4 h-4 text-slate-800" strokeWidth={2.5} />
                    </motion.button>
                </div>
            </div>

            {/* Optional Header Actions for Dashboard only, otherwise empty or universal header actions */}
            {pathname === '/dashboard' && (
                <div className="hidden lg:block">
                    <DashboardHeaderActions />
                </div>
            )}
        </div>
    )
}
