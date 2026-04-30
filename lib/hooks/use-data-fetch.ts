'use client'

import { useState, useCallback, useEffect } from 'react'
import { toast } from 'sonner'
import {
  retryWithBackoff,
  getDataWithFallback,
  getRecoveryStrategy,
  fetchWithCompleteStrategy,
  isOnline,
  isNetworkError,
  clearCacheEntry,
  formatRecoverySuggestion,
  type RetryOptions,
  type FallbackOptions,
} from '@/lib/error-recovery'
import { AppError, createAppError, parseError } from '@/lib/error-handler'

interface UseDataFetchOptions<T> extends FallbackOptions<T> {
  retryOptions?: RetryOptions
  autoFetch?: boolean
  onSuccess?: (data: T) => void
  onError?: (error: AppError) => void
}

/**
 * Hook for fetching data with automatic error recovery and fallbacks
 */
export function useDataFetch<T>(
  fetchFn: () => Promise<T>,
  options: UseDataFetchOptions<T> = {}
) {
  const {
    fallbackData,
    fallbackFn,
    cacheKey,
    cacheDurationMs,
    autoFetch = true,
    onSuccess,
    onError,
  } = options

  const [data, setData] = useState<T | undefined>(fallbackData)
  const [error, setError] = useState<AppError | null>(null)
  const [source, setSource] = useState<'fresh' | 'cache' | 'fallback' | 'offline' | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [retryCount, setRetryCount] = useState(0)

  const fetch = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await getDataWithFallback(fetchFn, {
        fallbackData,
        fallbackFn,
        cacheKey,
        cacheDurationMs,
      })

      setData(result.data)
      setSource(result.source)
      setError(result.error || null)
      onSuccess?.(result.data)

      return result
    } catch (err) {
      const appError = parseError(err)
      setError(appError)
      setSource(null)
      onError?.(appError)

      toast.error(formatRecoverySuggestion(appError))
      throw appError
    } finally {
      setIsLoading(false)
    }
  }, [fetchFn, fallbackData, fallbackFn, cacheKey, cacheDurationMs, onSuccess, onError])

  const retry = useCallback(async () => {
    setRetryCount((prev) => prev + 1)
    await fetch()
  }, [fetch])

  const refresh = useCallback(async () => {
    if (cacheKey) {
      clearCacheEntry(cacheKey)
    }
    await fetch()
  }, [fetch, cacheKey])

  useEffect(() => {
    if (autoFetch) {
      fetch()
    }
  }, [autoFetch, fetch])

  return {
    data,
    error,
    isLoading,
    source,
    retryCount,
    fetch,
    retry,
    refresh,
    canRetry: error ? getRecoveryStrategy(error).canRecover : false,
  }
}

interface UseAsyncDataOptions<T> extends UseDataFetchOptions<T> {
  shouldRetry?: boolean
}

/**
 * Advanced hook with automatic retry and complete error recovery strategy
 */
export function useAsyncData<T>(
  fetchFn: () => Promise<T>,
  options: UseAsyncDataOptions<T> = {}
) {
  const {
    fallbackData,
    fallbackFn,
    cacheKey,
    retryOptions,
    autoFetch = true,
    shouldRetry = true,
    onSuccess,
    onError,
  } = options

  const [data, setData] = useState<T | undefined>(fallbackData)
  const [error, setError] = useState<AppError | null>(null)
  const [recovery, setRecovery] = useState<ReturnType<typeof getRecoveryStrategy> | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isRecovering, setIsRecovering] = useState(false)
  const [source, setSource] = useState<'fresh' | 'cache' | 'fallback' | 'offline' | null>(null)
  const isOnlineStatus = typeof window !== 'undefined' ? isOnline() : true

  const fetch = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    setRecovery(null)
    setIsRecovering(true)

    try {
      const result = await fetchWithCompleteStrategy({
        fetchFn,
        cacheKey,
        fallbackData,
        fallbackFn,
        retryOptions,
        context: { action: 'useAsyncData' },
      })

      setData(result.data)
      setSource(result.source)
      setError(result.error || null)
      setRecovery(result.recovery || null)
      onSuccess?.(result.data)

      if (result.error) {
        toast.info(formatRecoverySuggestion(result.error), {
          description: `Data loaded from ${result.source}`,
        })
      }

      return result
    } catch (err) {
      const appError = parseError(err)
      setError(appError)
      setRecovery(getRecoveryStrategy(appError))
      onError?.(appError)

      toast.error(formatRecoverySuggestion(appError))
      throw appError
    } finally {
      setIsLoading(false)
      setIsRecovering(false)
    }
  }, [fetchFn, cacheKey, fallbackData, fallbackFn, retryOptions, onSuccess, onError])

  const retry = useCallback(async () => {
    setIsRecovering(true)
    await fetch()
  }, [fetch])

  const refresh = useCallback(async () => {
    if (cacheKey) {
      clearCacheEntry(cacheKey)
    }
    await fetch()
  }, [fetch, cacheKey])

  const clearError = useCallback(() => {
    setError(null)
    setRecovery(null)
  }, [])

  useEffect(() => {
    if (autoFetch) {
      fetch()
    }
  }, [autoFetch, fetch])

  // Auto-retry on network recovery
  useEffect(() => {
    if (!shouldRetry || !error || !isOnlineStatus) return

    const handleOnline = () => {
      if (isNetworkError(error)) {
        toast.info('Connection restored. Retrying...')
        retry()
      }
    }

    window.addEventListener('online', handleOnline)
    return () => window.removeEventListener('online', handleOnline)
  }, [error, shouldRetry, retry, isOnlineStatus])


  return {
    data,
    error,
    recovery,
    isLoading,
    isRecovering,
    source,
    isOnline: isOnlineStatus,
    fetch,
    retry,
    refresh,
    clearError,
    canAutoRetry: error ? recovery?.canRecover : false,
  }
}

/**
 * Hook for handling operations with fallback and retry
 */
export function useOperationWithFallback<T>(
  operation: () => Promise<T>,
  options: {
    fallback?: T
    retryOptions?: RetryOptions
    onSuccess?: (data: T) => void
    onError?: (error: AppError) => void
  } = {}
) {
  const [data, setData] = useState<T | undefined>(options.fallback)
  const [error, setError] = useState<AppError | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const execute = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const { data: result, error: retryError } = await retryWithBackoff(operation, options.retryOptions)

      if (result !== undefined) {
        setData(result)
        options.onSuccess?.(result)
        toast.success('Operation completed successfully')
        return result
      }

      throw retryError
    } catch (err) {
      const appError = parseError(err)
      setError(appError)
      options.onError?.(appError)

      // Use fallback if available
      if (options.fallback !== undefined) {
        setData(options.fallback)
        toast.warning(formatRecoverySuggestion(appError))
        return options.fallback
      }

      toast.error(formatRecoverySuggestion(appError))
      throw appError
    } finally {
      setIsLoading(false)
    }
  }, [operation, options])

  return {
    data,
    error,
    isLoading,
    execute,
  }
}

/**
 * Hook for monitoring network status and providing offline fallback
 */
export function useOfflineAwareFetch<T>(
  fetchFn: () => Promise<T>,
  options: {
    fallbackData?: T
    cacheKey?: string
    onOffline?: () => void
    onOnline?: () => void
  } = {}
) {
  const [isOnline, setIsOnline] = useState(true)

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true)
      options.onOnline?.()
    }

    const handleOffline = () => {
      setIsOnline(false)
      options.onOffline?.()
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [options])

  const fetch = useCallback(
    async () => {
      if (!isOnline) {
        return {
          data: options.fallbackData,
          error: createAppError('API_ERROR', {
            userMessage: 'You appear to be offline. Showing cached data.',
            statusCode: 0,
          }),
          source: 'offline' as const,
        }
      }

      return getDataWithFallback(fetchFn, {
        fallbackData: options.fallbackData,
        cacheKey: options.cacheKey,
      })
    },
    [isOnline, fetchFn, options.fallbackData, options.cacheKey]
  )

  return {
    isOnline,
    fetch,
  }
}
