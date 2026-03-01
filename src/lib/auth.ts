import { NextRequest } from 'next/server'
import jwt from 'jsonwebtoken'
import { getDbClient } from '@/lib/db-direct'

const JWT_SECRET = process.env.JWT_SECRET || 'naturas-feed-erp-jwt-secret-2026-secure'

export interface TokenPayload {
  userId: string
  email: string
  role: string
  iat?: number
  exp?: number
}

export interface AuthUser {
  id: string
  email: string
  name: string
  role: string
  department: string | null
  avatar: string | null
  isActive: boolean
  lastLogin: string | null
}

// Generate JWT token
export function generateToken(payload: Omit<TokenPayload, 'iat' | 'exp'>, expiresIn: string = '7d'): string {
  return jwt.sign(payload, JWT_SECRET as string, { expiresIn } as jwt.SignOptions)
}

// Verify JWT token
export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload
  } catch {
    return null
  }
}

// Extract token from request (cookie or header)
export function getTokenFromRequest(req: NextRequest): string | null {
  return req.cookies.get('pareto-token')?.value ||
    req.headers.get('Authorization')?.replace('Bearer ', '') ||
    null
}

// Get authenticated user from request
export async function getAuthUser(req: NextRequest): Promise<AuthUser | null> {
  const token = getTokenFromRequest(req)
  if (!token) return null

  const decoded = verifyToken(token)
  if (!decoded) return null

  const client = await getDbClient()
  try {
    const result = await client.query(
      'SELECT id, email, name, role, department, avatar, "isActive", "lastLogin" FROM users WHERE id = $1 AND "isActive" = true',
      [decoded.userId]
    )
    await client.end()
    return result.rows[0] || null
  } catch {
    try { await client.end() } catch {}
    return null
  }
}

// Simple rate limiter (in-memory, per-process)
const loginAttempts = new Map<string, { count: number; firstAttempt: number }>()
const RATE_LIMIT_WINDOW = 15 * 60 * 1000 // 15 minutes
const MAX_ATTEMPTS = 10

export function checkRateLimit(ip: string): { allowed: boolean; remaining: number; resetIn: number } {
  const now = Date.now()
  const record = loginAttempts.get(ip)

  if (!record || (now - record.firstAttempt) > RATE_LIMIT_WINDOW) {
    loginAttempts.set(ip, { count: 1, firstAttempt: now })
    return { allowed: true, remaining: MAX_ATTEMPTS - 1, resetIn: RATE_LIMIT_WINDOW }
  }

  record.count++
  const remaining = Math.max(0, MAX_ATTEMPTS - record.count)
  const resetIn = RATE_LIMIT_WINDOW - (now - record.firstAttempt)

  if (record.count > MAX_ATTEMPTS) {
    return { allowed: false, remaining: 0, resetIn }
  }

  return { allowed: true, remaining, resetIn }
}

// Clean up old rate limit entries periodically
setInterval(() => {
  const now = Date.now()
  for (const [key, val] of loginAttempts.entries()) {
    if (now - val.firstAttempt > RATE_LIMIT_WINDOW) loginAttempts.delete(key)
  }
}, 60 * 1000)
