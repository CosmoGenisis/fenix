import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse, type NextRequest } from 'next/server'
import { isClerkServerConfigured } from '@/lib/config'

const isPublicRoute = createRouteMatcher([
  '/',
  '/demo',
  '/signin(.*)',
  '/signup(.*)',
  // The cron handler validates CRON_SECRET itself.
  '/api/cron(.*)',
])

const clerkProxy = clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req)) {
    await auth.protect()
  }
})

export default function proxy(req: NextRequest) {
  if (isClerkServerConfigured) {
    return clerkProxy(req, {} as never)
  }

  const { pathname } = req.nextUrl
  const isDemoOnlyPublicRoute =
    pathname === '/' ||
    pathname === '/demo' ||
    pathname.startsWith('/signin') ||
    pathname.startsWith('/signup')

  if (isDemoOnlyPublicRoute) return NextResponse.next()

  if (pathname.startsWith('/api/')) {
    return NextResponse.json(
      {
        error:
          'Account-backed Fenix services are not configured. Use /demo for the sample-data experience.',
      },
      { status: 503 },
    )
  }

  const demoUrl = req.nextUrl.clone()
  demoUrl.pathname = '/demo'
  demoUrl.search = ''
  return NextResponse.redirect(demoUrl)
}

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}
