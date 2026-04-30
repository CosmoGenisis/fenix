'use client'

import { AlertCircle, X } from 'lucide-react'
import { useState, useEffect, Component } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export type AlertType = 'error' | 'warning' | 'success' | 'info'

interface ErrorAlertProps {
  message: string
  type?: AlertType
  autoClose?: boolean
  autoCloseDuration?: number
  onClose?: () => void
  className?: string
  showIcon?: boolean
}

export function ErrorAlert({
  message,
  type = 'error',
  autoClose = true,
  autoCloseDuration = 5000,
  onClose,
  className = '',
  showIcon = true,
}: ErrorAlertProps) {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    if (!autoClose || !isVisible) return

    const timer = setTimeout(() => {
      setIsVisible(false)
      onClose?.()
    }, autoCloseDuration)

    return () => clearTimeout(timer)
  }, [autoClose, autoCloseDuration, onClose, isVisible])

  if (!isVisible) return null

  const styles = {
    error: {
      bg: 'bg-red-50',
      border: 'border-l-4 border-red-500',
      text: 'text-red-800',
      icon: 'text-red-500',
    },
    warning: {
      bg: 'bg-yellow-50',
      border: 'border-l-4 border-yellow-500',
      text: 'text-yellow-800',
      icon: 'text-yellow-500',
    },
    success: {
      bg: 'bg-green-50',
      border: 'border-l-4 border-green-500',
      text: 'text-green-800',
      icon: 'text-green-500',
    },
    info: {
      bg: 'bg-blue-50',
      border: 'border-l-4 border-blue-500',
      text: 'text-blue-800',
      icon: 'text-blue-500',
    },
  }

  const style = styles[type]

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className={`${style.bg} ${style.border} p-4 rounded-md flex items-start justify-between gap-3 ${className}`}
        >
          <div className="flex items-start gap-3">
            {showIcon && <AlertCircle className={`${style.icon} w-5 h-5 flex-shrink-0 mt-0.5`} />}
            <p className={`${style.text} text-sm leading-relaxed`}>{message}</p>
          </div>
          <button
            onClick={() => {
              setIsVisible(false)
              onClose?.()
            }}
            className={`${style.text} hover:opacity-70 transition-opacity flex-shrink-0`}
            aria-label="Close alert"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

interface ErrorBoundaryProps {
  children: React.ReactNode
  fallback?: (error: Error, retry: () => void) => React.ReactNode
}

interface ErrorBoundaryState {
  error: Error | null
  hasError: boolean
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { error: null, hasError: false }
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo)
  }

  retry = () => {
    this.setState({ error: null, hasError: false })
  }

  render() {
    if (this.state.hasError && this.state.error) {
      return (
        this.props.fallback?.(this.state.error, this.retry) || (
          <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
            <h2 className="text-lg font-semibold text-red-900 mb-2">Something went wrong</h2>
            <p className="text-red-700 mb-4">{this.state.error.message}</p>
            <button
              onClick={this.retry}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
            >
              Try again
            </button>
          </div>
        )
      )
    }

    return this.props.children
  }
}
