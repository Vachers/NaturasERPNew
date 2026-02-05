import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Public routes that don't require authentication
const publicRoutes = [
  '/auth/login',
  '/auth/register',
  '/auth/forgot-password',
  '/api/auth/login',
  '/api/auth/logout',
  '/api/auth/register',
  '/api/auth/me',
  '/api/health',
  '/api/health/database',
  '/api/debug-connection',
  '/api/test-db',
  '/api/direct-db-test', // Direct PostgreSQL test
  '/api/check-users', // Check users in database
  '/api/debug-login', // Debug login issues
  '/api/seed', // Database seeding endpoint
]

// API routes that require authentication
const protectedApiRoutes = [
  '/api/current-accounts',
  '/api/shipments',
  '/api/inventory',
  '/api/production',
  '/api/personnel',
  '/api/dosage',
  '/api/worksheets',
  '/api/documents',
  '/api/tasks',
  '/api/vehicles',
  '/api/drivers',
  '/api/logistics',
  '/api/laboratory',
  '/api/automation',
  '/api/stock',
]

// Check if path matches any pattern in the list
function matchesPath(pathname: string, patterns: string[]): boolean {
  return patterns.some(pattern => {
    if (pattern.endsWith('*')) {
      return pathname.startsWith(pattern.slice(0, -1))
    }
    return pathname === pattern || pathname.startsWith(pattern + '/')
  })
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Allow public routes
  if (matchesPath(pathname, publicRoutes)) {
    return NextResponse.next()
  }

  // Allow static files and Next.js internals
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname.includes('.') // files with extensions
  ) {
    return NextResponse.next()
  }

  // Get token from cookie or Authorization header
  const token = request.cookies.get('pareto-token')?.value ||
                request.headers.get('Authorization')?.replace('Bearer ', '')

  // Check if this is an API route
  const isApiRoute = pathname.startsWith('/api/')

  // If no token, redirect to login (for pages) or return 401 (for API)
  if (!token) {
    if (isApiRoute) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Kimlik doğrulama gerekli',
          code: 'UNAUTHORIZED'
        },
        { status: 401 }
      )
    }
    
    // Redirect to login page
    const loginUrl = new URL('/auth/login', request.url)
    loginUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Token exists, allow the request to continue
  // Token verification will be done in API routes if needed
  return NextResponse.next()
}

// Configure which routes the middleware should run on
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
}
