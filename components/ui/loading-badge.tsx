'use client'

import { motion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'

interface LoadingBadgeProps {
  isLoading?: boolean
  onClick?: () => void
  variant?: 'spinner' | 'dots' | 'pulse'
}

export function LoadingBadge({ isLoading = true, onClick, variant = 'spinner' }: LoadingBadgeProps) {
  if (!isLoading) return null

  const spinnerContent = (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      className="relative w-3 h-3"
    >
      <svg className="w-full h-full" viewBox="0 0 24 24" fill="none">
        <circle
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="2"
          opacity="0.3"
        />
        <path
          d="M 12 2 A 10 10 0 0 1 22 12"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </motion.div>
  )

  const dotsContent = (
    <div className="flex items-center gap-1">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="w-1 h-1 bg-current rounded-full"
          animate={{ scale: [0.8, 1.2, 0.8] }}
          transition={{
            duration: 1.2,
            repeat: Infinity,
            delay: i * 0.2,
          }}
        />
      ))}
    </div>
  )

  const pulseContent = (
    <motion.div
      className="w-3 h-3 rounded-full bg-current"
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{ duration: 1.5, repeat: Infinity }}
    />
  )

  const variantContent = {
    spinner: spinnerContent,
    dots: dotsContent,
    pulse: pulseContent,
  }

  return (
    <motion.button
      onClick={onClick}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      whileHover={onClick ? { scale: 1.05 } : undefined}
      whileTap={onClick ? { scale: 0.95 } : undefined}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-emerald-50 to-emerald-50 border border-emerald-200 text-emerald-600 text-xs font-medium hover:shadow-md transition-shadow hover:border-emerald-300"
      disabled={!onClick}
    >
      <span className="text-emerald-500">{variantContent[variant]}</span>
      <span>Loading</span>
      {onClick && <ChevronRight className="w-3 h-3 ml-0.5 opacity-75" />}
    </motion.button>
  )
}
