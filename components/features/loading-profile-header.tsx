'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { LoadingIndicator } from '@/components/ui/loading-indicator'
import { ChevronRight } from 'lucide-react'

interface LoadingProfileHeaderProps {
  name: string
  email?: string
  avatarUrl?: string
  isLoading?: boolean
  onNext?: () => void
  showNavigation?: boolean
  loadingVariant?: 'spinner' | 'dots' | 'bars' | 'pulse'
}

export function LoadingProfileHeader({
  name,
  email,
  avatarUrl,
  isLoading = false,
  onNext,
  showNavigation = false,
  loadingVariant = 'spinner',
}: LoadingProfileHeaderProps) {
  const [isNavigating, setIsNavigating] = useState(false)

  const handleNext = async () => {
    if (onNext) {
      setIsNavigating(true)
      try {
        await onNext()
      } finally {
        setIsNavigating(false)
      }
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex items-center justify-between gap-4 p-4 rounded-lg bg-white border border-slate-200 shadow-sm"
    >
      <div className="flex items-center gap-3 flex-1">
        {/* Avatar */}
        {avatarUrl && (
          <motion.img
            src={avatarUrl}
            alt={name}
            className="w-12 h-12 rounded-full object-cover shadow-sm"
            whileHover={{ scale: 1.05 }}
          />
        )}

        {/* Profile Info */}
        <div className="flex-1 min-w-0">
          <h2 className="text-sm font-semibold text-slate-900 truncate">{name}</h2>
          {email && <p className="text-xs text-slate-500 truncate">{email}</p>}
        </div>

        {/* Loading Badge or Status */}
        <div className="flex items-center gap-2">
          {isLoading || isNavigating ? (
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="px-3 py-1 rounded-full bg-slate-50 border border-slate-200 flex items-center gap-2"
            >
              <LoadingIndicator
                isLoading={true}
                variant={loadingVariant}
                size="sm"
                text="Loading"
                className="whitespace-nowrap"
              />
            </motion.div>
          ) : (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 flex items-center gap-2"
            >
              <div className="w-2 h-2 bg-emerald-500 rounded-full" />
              <span className="text-xs font-medium text-emerald-700">Ready</span>
            </motion.div>
          )}
        </div>
      </div>

      {/* Next Button */}
      {showNavigation && (
        <motion.button
          onClick={handleNext}
          disabled={isLoading || isNavigating}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="p-2 hover:bg-slate-100 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
          title="Next"
        >
          <ChevronRight className="w-5 h-5 text-slate-600" />
        </motion.button>
      )}
    </motion.div>
  )
}
