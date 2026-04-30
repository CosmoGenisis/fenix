/**
 * Enhanced Error Handling with Fallback Options
 * Provides graceful error recovery and fallback strategies for better UX
 */

import { AppError, parseError, createAppError, logError } from '@/lib/error-handler'

export interface RetryOptions {
  maxRetries?: number
  initialDelayMs?: number
  maxDelayMs?: number
  backoffMultiplier?: number
  shouldRetry?: (error: AppError, attempt: number) => boolean
}

export interface FallbackOptions<T> {
  fallbackData?: T
  fallbackFn?: () => Promise<T> | T
  cacheKey?: string
  cacheDurationMs?: number
}

export interface ErrorRecoveryStrategy {
  canRecover: boolean
  suggestedAction?: 'retry' | 'clearCache' | 'refreshData' | 'offline' | 'reportIssue'
  recoveryMessage?: string
  recoveryAction?: () => Promise<void>
}

/**
 * In-memory cache for fallback data
 */
const dataCache = new Map<string, { data: unknown; timestamp: number }>()

/**
 * Retry logic with exponential backoff
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<{ data?: T; error?: AppError; attempts: number }> {
  const {
    maxRetries = 3,
    initialDelayMs = 1000,
    maxDelayMs = 10000,
    backoffMultiplier = 2,
    shouldRetry = (error) => error.statusCode >= 500 || error.code === 'RATE_LIMIT',
  } = options

  let lastError: AppError | null = null
  let delay = initialDelayMs

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const data = await fn()
      return { data, attempts: attempt }
    } catch (error) {
      lastError = parseError(error)

      // Don't retry if the error is not retryable
      if (!shouldRetry(lastError, attempt)) {
        return { error: lastError, attempts: attempt }
      }

      // Last attempt, return error
      if (attempt === maxRetries) {
        return { error: lastError, attempts: attempt }
      }

      // Wait before retrying
      await new Promise((resolve) => setTimeout(resolve, delay))
      delay = Math.min(delay * backoffMultiplier, maxDelayMs)
    }
  }

  return { error: lastError || createAppError('UNKNOWN_ERROR'), attempts: maxRetries }
}

/**
 * Get data with fallback strategy
 */
export async function getDataWithFallback<T>(
  fetchFn: () => Promise<T>,
  options: FallbackOptions<T> = {}
): Promise<{ data: T; source: 'fresh' | 'cache' | 'fallback' | 'offline'; error?: AppError }> {
  const { fallbackData, fallbackFn, cacheKey, cacheDurationMs = 5 * 60 * 1000 } = options

  try {
    // Try to fetch fresh data
    const data = await fetchFn()

    // Cache the data if cacheKey is provided
    if (cacheKey) {
      dataCache.set(cacheKey, { data, timestamp: Date.now() })
    }

    return { data, source: 'fresh' }
  } catch (error) {
    const appError = parseError(error)
    logError(error as Error, { action: 'getDataWithFallback' })

    // Try to use cached data
    if (cacheKey) {
      const cached = dataCache.get(cacheKey)
      if (cached) {
        const isStale = Date.now() - cached.timestamp > cacheDurationMs
        if (!isStale) {
          return { data: cached.data as T, source: 'cache', error: appError }
        }
      }
    }

    // Try fallback function
    if (fallbackFn) {
      try {
        const data = await Promise.resolve(fallbackFn())
        return { data, source: 'fallback', error: appError }
      } catch (fallbackError) {
        logError(fallbackError as Error, { action: 'fallbackFn' })
      }
    }

    // Use fallback data
    if (fallbackData !== undefined) {
      return { data: fallbackData, source: 'fallback', error: appError }
    }

    throw appError
  }
}

/**
 * Detect error recovery strategy
 */
export function getRecoveryStrategy(error: AppError): ErrorRecoveryStrategy {
  switch (error.code) {
    case 'RATE_LIMIT':
      return {
        canRecover: true,
        suggestedAction: 'retry',
        recoveryMessage: 'Please wait a moment and try again',
      }

    case 'AUTH_ERROR':
    case 'UNAUTHORIZED':
      return {
        canRecover: true,
        suggestedAction: 'retry',
        recoveryMessage: 'Please log in again',
      }

    case 'DATABASE_ERROR':
      return {
        canRecover: true,
        suggestedAction: 'retry',
        recoveryMessage: 'Database temporarily unavailable. Retrying...',
      }

    case 'EXTERNAL_SERVICE_ERROR':
      return {
        canRecover: true,
        suggestedAction: 'retry',
        recoveryMessage: 'External service is temporarily down. Please try again.',
      }

    case 'VALIDATION_ERROR':
      return {
        canRecover: true,
        suggestedAction: 'retry',
        recoveryMessage: 'Please check your input and try again',
      }

    case 'NOT_FOUND':
      return {
        canRecover: false,
        recoveryMessage: 'Resource not found',
      }

    case 'FORBIDDEN':
      return {
        canRecover: false,
        recoveryMessage: 'You do not have permission to access this',
      }

    default:
      return {
        canRecover: true,
        suggestedAction: 'retry',
        recoveryMessage: 'Something went wrong. Please try again.',
      }
  }
}

/**
 * Batch error handling for multiple operations
 */
export async function handleBatchOperations<T>(
  operations: Array<{
    name: string
    fn: () => Promise<T>
    fallback?: T
  }>,
  options?: RetryOptions
): Promise<{
  results: Array<{ name: string; data?: T; error?: AppError; success: boolean }>
  successCount: number
  failureCount: number
}> {
  const results = await Promise.all(
    operations.map(async (op) => {
      const { data, error } = await retryWithBackoff(op.fn, options)

      if (data !== undefined) {
        return { name: op.name, data, success: true }
      }

      if (op.fallback !== undefined) {
        return { name: op.name, data: op.fallback, error, success: false }
      }

      return { name: op.name, error, success: false }
    })
  )

  const successCount = results.filter((r) => r.success).length
  const failureCount = results.filter((r) => !r.success).length

  return { results, successCount, failureCount }
}

/**
 * Network status detection and offline fallback
 */
export function isOnline(): boolean {
  if (typeof window === 'undefined') return true
  return navigator.onLine
}

/**
 * Detect if error is network-related
 */
export function isNetworkError(error: AppError): boolean {
  return (
    error.code === 'API_ERROR' ||
    error.code === 'EXTERNAL_SERVICE_ERROR' ||
    error.statusCode === 503 ||
    error.statusCode === 0
  )
}

/**
 * Clear all cached data
 */
export function clearCache(): void {
  dataCache.clear()
}

/**
 * Clear specific cache entry
 */
export function clearCacheEntry(cacheKey: string): void {
  dataCache.delete(cacheKey)
}

/**
 * Get cache statistics
 */
export function getCacheStats() {
  return {
    size: dataCache.size,
    entries: Array.from(dataCache.entries()).map(([key, { timestamp }]) => ({
      key,
      age: Date.now() - timestamp,
    })),
  }
}

/**
 * Prefetch data with fallback
 */
export async function prefetchData<T>(
  cacheKey: string,
  fetchFn: () => Promise<T>,
  fallbackFn?: () => Promise<T> | T
): Promise<void> {
  try {
    const data = await fetchFn()
    dataCache.set(cacheKey, { data, timestamp: Date.now() })
  } catch (error) {
    logError(error as Error, { action: 'prefetchData', component: cacheKey })

    if (fallbackFn) {
      try {
        const fallbackData = await Promise.resolve(fallbackFn())
        dataCache.set(cacheKey, { data: fallbackData, timestamp: Date.now() })
      } catch (fallbackError) {
        logError(fallbackError as Error, { action: 'prefetchData.fallback', component: cacheKey })
      }
    }
  }
}

/**
 * Error-aware data fetching with comprehensive fallback strategy
 */
export async function fetchWithCompleteStrategy<T>(options: {
  fetchFn: () => Promise<T>
  cacheKey?: string
  fallbackData?: T
  fallbackFn?: () => Promise<T> | T
  retryOptions?: RetryOptions
  context?: { component?: string; action?: string }
}): Promise<{
  data: T
  source: 'fresh' | 'cache' | 'fallback' | 'offline'
  error?: AppError
  recovery?: ErrorRecoveryStrategy
}> {
  const { fetchFn, cacheKey, fallbackData, fallbackFn, retryOptions, context } = options

  try {
    // Attempt with retry
    const { data, error: retryError } = await retryWithBackoff(fetchFn, retryOptions)

    if (data !== undefined) {
      // Cache successful result
      if (cacheKey) {
        dataCache.set(cacheKey, { data, timestamp: Date.now() })
      }
      return { data, source: 'fresh' }
    }

    throw retryError
  } catch (error) {
    const appError = parseError(error)
    logError(error as Error, { ...context, action: context?.action || 'fetchWithCompleteStrategy' })

    // Try cached data
    if (cacheKey) {
      const cached = dataCache.get(cacheKey)
      if (cached) {
        return { data: cached.data as T, source: 'cache', error: appError }
      }
    }

    // Try fallback function
    if (fallbackFn) {
      try {
        const data = await Promise.resolve(fallbackFn())
        return {
          data,
          source: 'fallback',
          error: appError,
          recovery: getRecoveryStrategy(appError),
        }
      } catch (fallbackError) {
        logError(fallbackError as Error, context)
      }
    }

    // Use static fallback data
    if (fallbackData !== undefined) {
      return {
        data: fallbackData,
        source: 'fallback',
        error: appError,
        recovery: getRecoveryStrategy(appError),
      }
    }

    throw appError
  }
}

/**
 * Format recovery suggestion for UI
 */
export function formatRecoverySuggestion(error: AppError): string {
  const recovery = getRecoveryStrategy(error)

  if (!recovery.canRecover) {
    return recovery.recoveryMessage || error.userMessage
  }

  switch (recovery.suggestedAction) {
    case 'retry':
      return `${recovery.recoveryMessage} (Automatic retry in progress...)`
    case 'clearCache':
      return `${recovery.recoveryMessage} Please refresh the page.`
    case 'refreshData':
      return `${recovery.recoveryMessage} Please refresh your data.`
    case 'offline':
      return 'You appear to be offline. Some features may be limited.'
    case 'reportIssue':
      return `${recovery.recoveryMessage} If this persists, please contact support.`
    default:
      return recovery.recoveryMessage || error.userMessage
  }
}
