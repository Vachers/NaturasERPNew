import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import jwt from 'jsonwebtoken'

// JWT Secret - must match the one in login route
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key'

// Public routes that don't require authentication
const publicRoutes = [
  '/auth/login',
  '/auth/register',
  '/auth/forgot-password',
  '/api/auth/login',
  '/api/auth/logout',
  '/api/auth/register',
  '/api/health',
  '/api/health/database',
  '/api/debug-connection',
  '/api/test-db',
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

  // Verify token
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as {
      userId: string
      email: string
      role: string
      exp: number
    }

    // Check if token is expired
    if (decoded.exp && decoded.exp * 1000 < Date.now()) {
      throw new Error('Token expired')
    }

    // Add user info to request headers for API routes
    const requestHeaders = new Headers(request.headers)
    requestHeaders.set('x-user-id', decoded.userId)
    requestHeaders.set('x-user-email', decoded.email)
    requestHeaders.set('x-user-role', decoded.role)

    // Continue with the request
    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    })

  } catch (error) {
    console.error('Token verification failed:', error)

    // Clear invalid token
    const response = isApiRoute
      ? NextResponse.json(
          { 
            success: false, 
            error: 'Geçersiz veya süresi dolmuş token',
            code: 'INVALID_TOKEN'
          },
          { status: 401 }
        )
      : NextResponse.redirect(new URL('/auth/login', request.url))

    response.cookies.set('pareto-token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
      path: '/',
    })

    return response
  }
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
