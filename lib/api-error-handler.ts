/**
 * API Error Handling Middleware and Utilities
 * Used in API routes for consistent error handling
 */

import { NextRequest, NextResponse } from 'next/server'
import { AppError, parseError, createAppError, formatErrorResponse, logError } from '@/lib/error-handler'

/**
 * Wrap API route handlers with error handling
 */
export async function withErrorHandling(
  handler: (req: NextRequest) => Promise<NextResponse>,
  context?: { route?: string }
) {
  return async (req: NextRequest) => {
    try {
      return await handler(req)
    } catch (error) {
      const appError = parseError(error)
      logError(error instanceof Error ? error : new Error(String(error)), {
        action: context?.route,
      })
      return NextResponse.json(formatErrorResponse(appError), {
        status: appError.statusCode,
      })
    }
  }
}

/**
 * Create API error response
 */
export function apiError(error: AppError | unknown) {
  const appError = error instanceof Object && 'code' in error ? (error as AppError) : parseError(error)
  return NextResponse.json(formatErrorResponse(appError), {
    status: appError.statusCode,
  })
}

/**
 * Create API success response
 */
export function apiSuccess<T>(data: T, statusCode: number = 200) {
  return NextResponse.json({ data }, { status: statusCode })
}

/**
 * Validate request body
 */
export async function validateRequestBody<T = unknown>(
  req: NextRequest,
  schema?: (body: unknown) => boolean
): Promise<{ data?: T; error?: AppError }> {
  try {
    const body = await req.json()

    if (schema && !schema(body)) {
      return {
        error: createAppError('VALIDATION_ERROR', {
          userMessage: 'Invalid request body',
        }),
      }
    }

    return { data: body as T }
  } catch {
    return {
      error: createAppError('VALIDATION_ERROR', {
        message: 'Failed to parse request body',
        userMessage: 'Invalid request format',
      }),
    }
  }
}

/**
 * Check authentication header
 */
export function extractAuthToken(req: NextRequest): string | AppError {
  const authHeader = req.headers.get('authorization')

  if (!authHeader?.startsWith('Bearer ')) {
    return createAppError('UNAUTHORIZED', {
      statusCode: 401,
    })
  }

  return authHeader.slice(7)
}

/**
 * Rate limit helper
 */
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()

export function checkRateLimit(identifier: string, limit: number = 60, windowMs: number = 60000): boolean {
  const now = Date.now()
  const record = rateLimitStore.get(identifier)

  if (!record || record.resetTime < now) {
    rateLimitStore.set(identifier, { count: 1, resetTime: now + windowMs })
    return true
  }

  if (record.count >= limit) {
    return false
  }

  record.count++
  return true
}

/**
 * Rate limit middleware response
 */
export function rateLimitError() {
  return NextResponse.json(
    formatErrorResponse(
      createAppError('RATE_LIMIT', {
        statusCode: 429,
      })
    ),
    { status: 429 }
  )
}
