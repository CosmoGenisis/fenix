'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useGlobalLoading } from '@/contexts/global-loading-context'

export function GlobalScrollingLoader() {
  const { isLoading } = useGlobalLoading()

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          className="fixed inset-0 flex items-center justify-center z-[9999] bg-black/20 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            className="relative w-20 h-20"
          >
            {/* Outer rotating circle */}
            <svg className="w-full h-full" viewBox="0 0 100 100" fill="none">
              <defs>
                <linearGradient id="gradientStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>
              </defs>
              <circle
                cx="50"
                cy="50"
                r="45"
                stroke="url(#gradientStroke)"
                strokeWidth="3"
                strokeDasharray="282 282"
                strokeDashoffset="70"
                strokeLinecap="round"
              />
            </svg>

            {/* Logo/Icon in center */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-12 h-12 bg-emerald-500 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-lg">
                F
              </div>
            </div>
          </motion.div>

          {/* Optional loading text */}
          <div className="absolute bottom-20 text-center">
            <p className="text-slate-700 text-sm font-medium">Loading...</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
