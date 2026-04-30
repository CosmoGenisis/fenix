'use client'

import { LifeBuoy } from 'lucide-react'
import { motion } from 'framer-motion'
import Link from 'next/link'

export function SupportFab() {
    return (
        <div className="fixed bottom-8 right-8 z-50">
            <Link href="/dashboard/support">
                <motion.button 
                    whileHover={{ scale: 1.1, y: -4 }}
                    whileTap={{ scale: 0.9 }}
                    className="w-14 h-14 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-lg shadow-indigo-600/30 hover:bg-indigo-700 transition-colors"
                >
                    <LifeBuoy className="w-6 h-6" />
                </motion.button>
            </Link>
        </div>
    )
}
