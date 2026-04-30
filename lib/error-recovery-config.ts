/**
 * Error Recovery Configuration Templates
 * Copy and customize these configurations for your specific use cases
 */

import type { AppError } from '@/lib/error-handler'

/**
 * Configuration for Critical Data (Balance, Authentication)
 * - More aggressive retry
 * - Longer cache duration
 * - Strict fallback strategy
 */
export const CRITICAL_DATA_CONFIG = {
  retryOptions: {
    maxRetries: 5,
    initialDelayMs: 500,
    maxDelayMs: 5000,
    backoffMultiplier: 1.5,
    shouldRetry: (error: AppError, attempt: number) => {
      return attempt <= 3 || error.statusCode >= 500 || error.code === 'RATE_LIMIT'
    },
  },
  cacheDurationMs: 10 * 60 * 1000, // 10 minutes
  autoFetch: true,
  shouldRetry: true,
} as const

/**
 * Configuration for Regular Data (Transactions, Categories)
 * - Standard retry strategy
 * - Medium cache duration
 * - Reasonable fallback
 */
export const REGULAR_DATA_CONFIG = {
  retryOptions: {
    maxRetries: 3,
    initialDelayMs: 1000,
    maxDelayMs: 10000,
    backoffMultiplier: 2,
    shouldRetry: (error: AppError) => error.statusCode >= 500 || error.code === 'RATE_LIMIT',
  },
  cacheDurationMs: 5 * 60 * 1000, // 5 minutes
  autoFetch: true,
  shouldRetry: true,
} as const

/**
 * Configuration for Fast-Changing Data (Real-time quotes, Rates)
 * - Short cache
 * - Few retries (if data is outdated, new attempt is better)
 * - Minimal fallback
 */
export const FAST_CHANGING_DATA_CONFIG = {
  retryOptions: {
    maxRetries: 1,
    initialDelayMs: 500,
    maxDelayMs: 2000,
    backoffMultiplier: 1,
  },
  cacheDurationMs: 30 * 1000, // 30 seconds
  autoFetch: true,
  shouldRetry: true,
} as const

/**
 * Configuration for User Actions (Form submission, Mutations)
 * - Aggressive retry (user wants action to succeed)
 * - No cache
 * - Optimistic fallback (temporary ID)
 */
export const USER_ACTION_CONFIG = {
  retryOptions: {
    maxRetries: 2,
    initialDelayMs: 1000,
    maxDelayMs: 5000,
    backoffMultiplier: 2,
    shouldRetry: (error: AppError) => {
      // Don't retry validation errors
      if (error.code === 'VALIDATION_ERROR') return false
      // Don't retry authorization errors
      if (error.code === 'UNAUTHORIZED') return false
      // Retry everything else
      return true
    },
  },
  autoFetch: false, // Manual trigger
  shouldRetry: false,
} as const

/**
 * Configuration for Background Tasks (Syncing, Analytics)
 * - Long retry period
 * - Exponential backoff
 * - Silent failures OK
 */
export const BACKGROUND_TASK_CONFIG = {
  retryOptions: {
    maxRetries: 5,
    initialDelayMs: 2000,
    maxDelayMs: 30000,
    backoffMultiplier: 2.5,
    shouldRetry: () => true, // Retry everything for background
  },
  cacheDurationMs: 0, // No cache for background
  autoFetch: false, // Manual trigger
} as const

/**
 * Configuration for Optional Data (Recommendations, Suggestions)
 * - Low retry count
 * - Short cache
 * - Graceful failure OK
 */
export const OPTIONAL_DATA_CONFIG = {
  retryOptions: {
    maxRetries: 1,
    initialDelayMs: 1000,
    maxDelayMs: 5000,
    shouldRetry: (error: AppError) => error.statusCode >= 500,
  },
  cacheDurationMs: 1 * 60 * 1000, // 1 minute
  autoFetch: true,
  shouldRetry: false,
} as const

/**
 * Fallback Data Templates
 */

export const FALLBACK_DATA = {
  /**
   * Empty list fallback for lists/arrays
   */
  emptyList: () => [] as const,

  /**
   * Zero amount fallback for financial data
   */
  zeroAmount: () => ({
    amount: 0,
    currency: 'USD',
    formatted: '$0.00',
  } as const),

  /**
   * Default user fallback
   */
  defaultUser: () => ({
    id: 'unknown',
    name: 'User',
    email: 'unknown@example.com',
    baseCurrency: 'USD',
  } as const),

  /**
   * Empty dashboard fallback
   */
  emptyDashboard: () => ({
    balance: 0,
    income: 0,
    expense: 0,
    savings: 0,
    investments: 0,
  } as const),

  /**
   * Empty transactions fallback
   */
  emptyTransactions: () => [] as const,

  /**
   * Default exchange rates
   */
  exchangeRates: () => ({
    USD: 1,
    EUR: 0.92,
    GBP: 0.79,
    JPY: 149.5,
    CAD: 1.36,
    AUD: 1.52,
  } as const),
} as const

/**
 * Configuration for Different Error Scenarios
 */

export const ERROR_SCENARIO_CONFIG = {
  /**
   * When server is temporarily down (503)
   */
  serverDown: {
    maxRetries: 5,
    initialDelayMs: 3000,
    maxDelayMs: 30000,
    backoffMultiplier: 2,
  },

  /**
   * When hitting rate limits (429)
   */
  rateLimited: {
    maxRetries: 3,
    initialDelayMs: 5000,
    maxDelayMs: 60000,
    backoffMultiplier: 2,
  },

  /**
   * When network is unstable
   */
  unstableNetwork: {
    maxRetries: 4,
    initialDelayMs: 1000,
    maxDelayMs: 15000,
    backoffMultiplier: 1.5,
  },

  /**
   * When using cellular data (slow)
   */
  slowNetwork: {
    maxRetries: 3,
    initialDelayMs: 2000,
    maxDelayMs: 10000,
    backoffMultiplier: 2,
  },

  /**
   * For offline-first apps
   */
  offline: {
    maxRetries: 0,
    useCache: true,
    useLocalStorage: true,
  },
} as const

/**
 * Cache Strategy Presets
 */

export const CACHE_STRATEGIES = {
  /**
   * Aggressive caching - Use for stable data
   */
  aggressive: {
    cacheDurationMs: 30 * 60 * 1000, // 30 minutes
    prefetch: true,
  },

  /**
   * Moderate caching - Default for most data
   */
  moderate: {
    cacheDurationMs: 5 * 60 * 1000, // 5 minutes
    prefetch: false,
  },

  /**
   * Conservative caching - For changing data
   */
  conservative: {
    cacheDurationMs: 1 * 60 * 1000, // 1 minute
    prefetch: false,
  },

  /**
   * No caching - For real-time data
   */
  noCache: {
    cacheDurationMs: 0,
    prefetch: false,
  },
} as const

/**
 * Recommended Configurations by Feature
 */

export const FEATURE_CONFIGS = {
  DASHBOARD: {
    ...CRITICAL_DATA_CONFIG,
    cacheKey: 'dashboard-data',
    cacheDurationMs: 5 * 60 * 1000,
  },

  TRANSACTIONS: {
    ...REGULAR_DATA_CONFIG,
    cacheKey: 'transactions-list',
    cacheDurationMs: 3 * 60 * 1000,
  },

  ACCOUNTS: {
    ...CRITICAL_DATA_CONFIG,
    cacheKey: 'user-accounts',
    cacheDurationMs: 10 * 60 * 1000,
  },

  CATEGORIES: {
    ...REGULAR_DATA_CONFIG,
    cacheKey: 'transaction-categories',
    cacheDurationMs: 60 * 60 * 1000, // 1 hour - stable data
  },

  CURRENCY_RATES: {
    ...FAST_CHANGING_DATA_CONFIG,
    cacheKey: 'exchange-rates',
    cacheDurationMs: 15 * 60 * 1000,
  },

  BUDGET: {
    ...CRITICAL_DATA_CONFIG,
    cacheKey: 'budget-data',
    cacheDurationMs: 12 * 60 * 1000,
  },

  INVESTMENTS: {
    ...REGULAR_DATA_CONFIG,
    cacheKey: 'investment-portfolio',
    cacheDurationMs: 10 * 60 * 1000,
  },

  GOALS: {
    ...REGULAR_DATA_CONFIG,
    cacheKey: 'financial-goals',
    cacheDurationMs: 60 * 60 * 1000, // 1 hour
  },

  USER_SETTINGS: {
    ...CRITICAL_DATA_CONFIG,
    cacheKey: 'user-settings',
    cacheDurationMs: 24 * 60 * 60 * 1000, // 1 day
  },

  REPORTS: {
    ...OPTIONAL_DATA_CONFIG,
    cacheKey: 'reports-data',
    cacheDurationMs: 1 * 60 * 60 * 1000, // 1 hour
  },
} as const