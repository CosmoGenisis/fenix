'use client'

import { motion } from 'framer-motion'
import { ChevronRight, Loader2 } from 'lucide-react'

interface LoadingIndicatorProps {
  isLoading?: boolean
  size?: 'sm' | 'md' | 'lg'
  variant?: 'spinner' | 'dots' | 'bars' | 'pulse'
  text?: string
  showNextButton?: boolean
  onNext?: () => void
  className?: string
}

export function LoadingIndicator({
  isLoading = true,
  size = 'md',
  variant = 'spinner',
  text,
  showNextButton = false,
  onNext,
  className = '',
}: LoadingIndicatorProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  }

  const textSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  }

  if (!isLoading) return null

  const spinnerContent = (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      className={sizeClasses[size]}
    >
      <Loader2 className="w-full h-full text-emerald-500" strokeWidth={2} />
    </motion.div>
  )

  const dotsContent = (
    <div className="flex items-center gap-1.5">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="w-2 h-2 bg-emerald-500 rounded-full"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{
            duration: 1.4,
            repeat: Infinity,
            delay: i * 0.2,
          }}
        />
      ))}
    </div>
  )

  const barsContent = (
    <div className="flex items-end gap-1 h-6">
      {[0, 1, 2, 3].map((i) => (
        <motion.div
          key={i}
          className="w-1 bg-emerald-500 rounded-t"
          animate={{ height: ['8px', '20px', '12px', '8px'] }}
          transition={{
            duration: 1.2,
            repeat: Infinity,
            delay: i * 0.15,
          }}
        />
      ))}
    </div>
  )

  const pulseContent = (
    <motion.div
      className={`${sizeClasses[size]} rounded-full bg-emerald-500`}
      animate={{ opacity: [0.4, 1, 0.4] }}
      transition={{ duration: 1.5, repeat: Infinity }}
    />
  )

  const variantContent = {
    spinner: spinnerContent,
    dots: dotsContent,
    bars: barsContent,
    pulse: pulseContent,
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -5 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -5 }}
      className={`flex items-center gap-2 ${className}`}
    >
      {variantContent[variant]}
      {text && <span className={`text-slate-600 ${textSizeClasses[size]}`}>{text}</span>}
      {showNextButton && (
        <motion.button
          onClick={onNext}
          whileHover={{ x: 4 }}
          whileTap={{ scale: 0.95 }}
          className="ml-2 p-1 hover:bg-slate-100 rounded-full transition-colors"
          title="Next"
        >
          <ChevronRight className="w-4 h-4 text-slate-400 hover:text-slate-600" />
        </motion.button>
      )}
    </motion.div>
  )
}
