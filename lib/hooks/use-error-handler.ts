'use client'

import { useState, useCallback } from 'react'
import { toast } from 'sonner'
import { AppError, parseError, logError } from '@/lib/error-handler'

interface UseErrorHandlerOptions {
  onError?: (error: AppError) => void
  logErrors?: boolean
  showToast?: boolean
}

export function useErrorHandler(options: UseErrorHandlerOptions = {}) {
  const { onError, logErrors = true, showToast = true } = options
  const [error, setError] = useState<AppError | null>(null)

  const handleError = useCallback(
    (err: unknown, context?: { component?: string; action?: string }) => {
      const appError = parseError(err)

      if (logErrors) {
        logError(err instanceof Error ? err : new Error(String(err)), {
          component: context?.component,
          action: context?.action,
        })
      }

      setError(appError)

      if (showToast) {
        toast.error(appError.userMessage, {
          description: process.env.NODE_ENV === 'development' ? appError.message : undefined,
        })
      }

      onError?.(appError)

      return appError
    },
    [onError, logErrors, showToast]
  )

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  return { error, handleError, clearError }
}

interface UseAsyncErrorHandlerOptions extends UseErrorHandlerOptions {
  onSuccess?: () => void
}

export function useAsyncErrorHandler(options: UseAsyncErrorHandlerOptions = {}) {
  const { onSuccess, ...errorOptions } = options
  const { error, handleError, clearError } = useErrorHandler(errorOptions)
  const [isLoading, setIsLoading] = useState(false)

  const execute = useCallback(
    async <T,>(fn: () => Promise<T>, context?: { component?: string; action?: string }): Promise<T | undefined> => {
      try {
        setIsLoading(true)
        const result = await fn()
        setIsLoading(false)
        clearError()
        onSuccess?.()
        return result
      } catch (err) {
        setIsLoading(false)
        handleError(err, context)
        return undefined
      }
    },
    [handleError, clearError, onSuccess]
  )

  return { error, isLoading, execute, clearError }
}

/**
 * Hook for managing multiple errors with a queue
 */
export function useErrorQueue() {
  const [errors, setErrors] = useState<AppError[]>([])

  const addError = useCallback((err: unknown, context?: { component?: string; action?: string }) => {
    const appError = parseError(err)
    setErrors((prev) => [...prev, appError])
    logError(err instanceof Error ? err : new Error(String(err)), context)

    toast.error(appError.userMessage, {
      description: process.env.NODE_ENV === 'development' ? appError.message : undefined,
    })
  }, [])

  const removeError = useCallback((index: number) => {
    setErrors((prev) => prev.filter((_, i) => i !== index))
  }, [])

  const clearErrors = useCallback(() => {
    setErrors([])
  }, [])

  return { errors, addError, removeError, clearErrors }
}
