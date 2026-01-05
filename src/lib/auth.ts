import { NextRequest } from 'next/server'
import jwt from 'jsonwebtoken'
import { prisma } from './prisma'

// JWT Secret - must match the one in login route and middleware
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key'

// User type from token
export interface TokenUser {
  userId: string
  email: string
  role: 'ADMIN' | 'MANAGER' | 'USER' | 'VIEWER'
}

// Full user type from database
export interface AuthUser {
  id: string
  email: string
  name: string
  role: 'ADMIN' | 'MANAGER' | 'USER' | 'VIEWER'
  isActive: boolean
}

/**
 * Get the current authenticated user from request headers
 * Headers are set by middleware after token verification
 */
export function getCurrentUserFromHeaders(request: NextRequest): TokenUser | null {
  const userId = request.headers.get('x-user-id')
  const email = request.headers.get('x-user-email')
  const role = request.headers.get('x-user-role') as TokenUser['role']

  if (!userId || !email || !role) {
    return null
  }

  return { userId, email, role }
}

/**
 * Get the current authenticated user from token (cookie or header)
 * Use this when middleware headers are not available
 */
export function getCurrentUserFromToken(request: NextRequest): TokenUser | null {
  try {
    const token = request.cookies.get('pareto-token')?.value ||
                  request.headers.get('Authorization')?.replace('Bearer ', '')

    if (!token) {
      return null
    }

    const decoded = jwt.verify(token, JWT_SECRET) as TokenUser & { exp: number }

    // Check if token is expired
    if (decoded.exp && decoded.exp * 1000 < Date.now()) {
      return null
    }

    return {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role
    }
  } catch (error) {
    console.error('Token verification failed:', error)
    return null
  }
}

/**
 * Get full user data from database
 */
export async function getFullUser(userId: string): Promise<AuthUser | null> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId, isActive: true },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true
      }
    })

    if (!user) {
      return null
    }

    return user as AuthUser
  } catch (error) {
    console.error('Failed to get user from database:', error)
    return null
  }
}

/**
 * Check if user has required role(s)
 */
export function hasRole(user: TokenUser | null, roles: string | string[]): boolean {
  if (!user) return false
  
  const roleArray = Array.isArray(roles) ? roles : [roles]
  return roleArray.includes(user.role)
}

/**
 * Check if user is admin
 */
export function isAdmin(user: TokenUser | null): boolean {
  return hasRole(user, 'ADMIN')
}

/**
 * Check if user is manager or admin
 */
export function isManagerOrAdmin(user: TokenUser | null): boolean {
  return hasRole(user, ['ADMIN', 'MANAGER'])
}

/**
 * Require authentication - throws error if not authenticated
 */
export function requireAuth(request: NextRequest): TokenUser {
  const user = getCurrentUserFromHeaders(request) || getCurrentUserFromToken(request)
  
  if (!user) {
    throw new AuthError('Kimlik doğrulama gerekli', 401)
  }
  
  return user
}

/**
 * Require specific role(s) - throws error if not authorized
 */
export function requireRole(request: NextRequest, roles: string | string[]): TokenUser {
  const user = requireAuth(request)
  
  if (!hasRole(user, roles)) {
    throw new AuthError('Bu işlem için yetkiniz bulunmamaktadır', 403)
  }
  
  return user
}

/**
 * Custom error class for authentication errors
 */
export class AuthError extends Error {
  statusCode: number
  code: string

  constructor(message: string, statusCode: number = 401) {
    super(message)
    this.name = 'AuthError'
    this.statusCode = statusCode
    this.code = statusCode === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN'
  }
}

/**
 * Helper to create unauthorized response
 */
export function unauthorizedResponse(message: string = 'Kimlik doğrulama gerekli') {
  return {
    success: false,
    error: message,
    code: 'UNAUTHORIZED'
  }
}

/**
 * Helper to create forbidden response
 */
export function forbiddenResponse(message: string = 'Bu işlem için yetkiniz bulunmamaktadır') {
  return {
    success: false,
    error: message,
    code: 'FORBIDDEN'
  }
}
