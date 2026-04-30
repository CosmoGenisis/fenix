'use client'

import { Menu } from 'lucide-react'
import { motion } from 'framer-motion'
import { useSidebarVisibility } from '@/contexts/sidebar-visibility-context'

export function SidebarToggle() {
    const { toggleSidebarVisibility, setSidebarVisibility } = useSidebarVisibility()

    return (
        <motion.button 
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleSidebarVisibility}
            onDoubleClick={() => setSidebarVisibility(true)}
            className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-md text-slate-800 outline-none transition-all hidden lg:flex shrink-0"
        >
            <Menu className="w-4 h-4" />
        </motion.button>
    )
}
