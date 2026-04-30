/**
 * Centralized Error Handling Module
 * Provides utilities for error handling, logging, and user-friendly error messages
 */

export type ErrorCode =
  | 'AUTH_ERROR'
  | 'API_ERROR'
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'RATE_LIMIT'
  | 'DATABASE_ERROR'
  | 'EXTERNAL_SERVICE_ERROR'
  | 'UNKNOWN_ERROR'

export interface AppError {
  code: ErrorCode
  message: string
  userMessage: string
  statusCode: number
  details?: Record<string, unknown>
  timestamp: string
}

/**
 * Error messages mapping for user-friendly display
 */
const ERROR_MESSAGES: Record<ErrorCode, { message: string; userMessage: string }> = {
  AUTH_ERROR: {
    message: 'Authentication failed',
    userMessage: 'Please log in again to continue',
  },
  API_ERROR: {
    message: 'API request failed',
    userMessage: 'Something went wrong. Please try again later',
  },
  VALIDATION_ERROR: {
    message: 'Validation failed',
    userMessage: 'Please check your input and try again',
  },
  NOT_FOUND: {
    message: 'Resource not found',
    userMessage: 'The resource you are looking for does not exist',
  },
  UNAUTHORIZED: {
    message: 'Unauthorized access',
    userMessage: 'You do not have permission to access this resource',
  },
  FORBIDDEN: {
    message: 'Access forbidden',
    userMessage: 'You do not have permission to perform this action',
  },
  RATE_LIMIT: {
    message: 'Rate limit exceeded',
    userMessage: 'You are making too many requests. Please try again later',
  },
  DATABASE_ERROR: {
    message: 'Database operation failed',
    userMessage: 'A database error occurred. Please try again later',
  },
  EXTERNAL_SERVICE_ERROR: {
    message: 'External service error',
    userMessage: 'An external service is temporarily unavailable. Please try again later',
  },
  UNKNOWN_ERROR: {
    message: 'An unknown error occurred',
    userMessage: 'An unexpected error occurred. Please try again',
  },
}

/**
 * Create a standardized application error
 */
export function createAppError(
  code: ErrorCode,
  options?: {
    message?: string
    userMessage?: string
    statusCode?: number
    details?: Record<string, unknown>
  }
): AppError {
  const errorInfo = ERROR_MESSAGES[code]

  return {
    code,
    message: options?.message || errorInfo.message,
    userMessage: options?.userMessage || errorInfo.userMessage,
    statusCode: options?.statusCode || getStatusCodeForError(code),
    details: options?.details,
    timestamp: new Date().toISOString(),
  }
}

/**
 * Get HTTP status code for error code
 */
function getStatusCodeForError(code: ErrorCode): number {
  const statusCodes: Record<ErrorCode, number> = {
    AUTH_ERROR: 401,
    API_ERROR: 500,
    VALIDATION_ERROR: 400,
    NOT_FOUND: 404,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    RATE_LIMIT: 429,
    DATABASE_ERROR: 500,
    EXTERNAL_SERVICE_ERROR: 503,
    UNKNOWN_ERROR: 500,
  }
  return statusCodes[code]
}

/**
 * Parse error and convert to AppError
 */
export function parseError(error: unknown): AppError {
  if (error instanceof Error) {
    // Check if it's already an AppError
    if ('code' in error && typeof error.code === 'string') {
      return error as unknown as AppError
    }

    // Handle common error patterns
    const message = error.message.toLowerCase()

    if (message.includes('auth') || message.includes('unauthorized')) {
      return createAppError('AUTH_ERROR', { message: error.message })
    }
    if (message.includes('validation')) {
      return createAppError('VALIDATION_ERROR', { message: error.message })
    }
    if (message.includes('not found')) {
      return createAppError('NOT_FOUND', { message: error.message })
    }
    if (message.includes('database') || message.includes('prisma')) {
      return createAppError('DATABASE_ERROR', { message: error.message })
    }
  }

  if (typeof error === 'object' && error !== null) {
    // Handle API responses
    if ('status' in error && 'message' in error) {
      const status = error.status as number
      const message = error.message as string

      if (status === 401 || status === 403) {
        return createAppError('UNAUTHORIZED', { message, statusCode: status })
      }
      if (status === 404) {
        return createAppError('NOT_FOUND', { message, statusCode: status })
      }
      if (status === 429) {
        return createAppError('RATE_LIMIT', { message, statusCode: status })
      }
      if (status >= 500) {
        return createAppError('API_ERROR', { message, statusCode: status })
      }
    }
  }

  return createAppError('UNKNOWN_ERROR', {
    message: typeof error === 'string' ? error : 'An unknown error occurred',
  })
}

/**
 * Log error with context
 */
export function logError(
  error: Error | AppError,
  context?: {
    userId?: string
    action?: string
    component?: string
    additionalInfo?: Record<string, unknown>
  }
): void {
  const isAppError = 'code' in error

  const errorLog = {
    timestamp: new Date().toISOString(),
    ...(isAppError && {
      code: (error as AppError).code,
      statusCode: (error as AppError).statusCode,
    }),
    message: error.message,
    ...(context?.userId && { userId: context.userId }),
    ...(context?.action && { action: context.action }),
    ...(context?.component && { component: context.component }),
    ...(context?.additionalInfo && { additionalInfo: context.additionalInfo }),
  }

  // Log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.error('🚨 Error:', JSON.stringify(errorLog, null, 2))
  }

  // TODO: Send to error tracking service (e.g., Sentry, LogRocket)
  // if (process.env.NODE_ENV === 'production') {
  //   errorTrackingService.captureException(error, errorLog)
  // }
}

/**
 * Async error handler wrapper for server actions and API routes
 */
export async function handleAsyncError<T>(
  fn: () => Promise<T>,
  context?: {
    userId?: string
    action?: string
    component?: string
  }
): Promise<{ data?: T; error?: AppError }> {
  try {
    const data = await fn()
    return { data }
  } catch (error) {
    const appError = parseError(error)
    logError(error as Error | AppError, context)
    return { error: appError }
  }
}

/**
 * Validate required fields
 */
export function validateRequired(data: Record<string, unknown>, requiredFields: string[]): AppError | null {
  const missingFields = requiredFields.filter((field) => !data[field])

  if (missingFields.length > 0) {
    return createAppError('VALIDATION_ERROR', {
      message: `Missing required fields: ${missingFields.join(', ')}`,
      userMessage: `Please provide: ${missingFields.join(', ')}`,
      details: { missingFields },
    })
  }

  return null
}

/**
 * Format error for API response
 */
export function formatErrorResponse(error: AppError) {
  return {
    error: {
      code: error.code,
      message: error.userMessage,
      ...(process.env.NODE_ENV === 'development' && {
        details: error.details,
        internalMessage: error.message,
      }),
    },
  }
}
