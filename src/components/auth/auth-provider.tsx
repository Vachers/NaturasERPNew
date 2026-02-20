"use client"

import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react"
import { useRouter, usePathname } from "next/navigation"

// User interface matching the database schema
interface User {
  id: string
  email: string
  name: string
  role: 'ADMIN' | 'MANAGER' | 'USER' | 'VIEWER'
  department?: string | null
  avatar?: string | null
  isActive: boolean
  lastLogin?: string
}

// Auth context type
interface AuthContextType {
  user: User | null
  login: (email: string, password: string, rememberMe?: boolean) => Promise<{ success: boolean; error?: string }>
  logout: () => Promise<void>
  isLoading: boolean
  isAuthenticated: boolean
  refreshUser: () => Promise<void>
  hasRole: (roles: string | string[]) => boolean
}

// Create context with undefined default
const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Public routes that don't require authentication
const publicRoutes = ['/auth/login', '/auth/register', '/auth/forgot-password']

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()
  const pathname = usePathname()

  // Check if current route is public
  const isPublicRoute = publicRoutes.some(route => pathname?.startsWith(route))

  // Fetch current user from API
  const fetchCurrentUser = useCallback(async (): Promise<User | null> => {
    try {
      const response = await fetch('/api/auth/me', {
        method: 'GET',
        credentials: 'include', // Include cookies
      })

      if (response.ok) {
        const result = await response.json()
        if (result.success && result.user) {
          return result.user as User
        }
      }
      return null
    } catch (error) {
      console.error('Failed to fetch current user:', error)
      return null
    }
  }, [])

  // Initialize auth state on mount
  useEffect(() => {
    const initAuth = async () => {
      setIsLoading(true)
      
      // Try to get user from localStorage first (for faster initial load)
      const cachedUser = localStorage.getItem('pareto-user')
      if (cachedUser) {
        try {
          const parsed = JSON.parse(cachedUser)
          setUser(parsed)
        } catch (e) {
          localStorage.removeItem('pareto-user')
        }
      }

      // Verify with server
      const currentUser = await fetchCurrentUser()
      
      if (currentUser) {
        setUser(currentUser)
        localStorage.setItem('pareto-user', JSON.stringify(currentUser))
      } else {
        setUser(null)
        localStorage.removeItem('pareto-user')
        
        // Redirect to login if not on public route
        if (!isPublicRoute && pathname !== '/') {
          router.push('/auth/login')
        }
      }

      setIsLoading(false)
    }

    initAuth()
  }, [fetchCurrentUser, isPublicRoute, pathname, router])

  // Login function
  const login = async (
    email: string, 
    password: string, 
    rememberMe: boolean = false
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email, password, rememberMe }),
      })

      const result = await response.json()

      if (result.success && result.user) {
        const userData = result.user as User
        setUser(userData)
        localStorage.setItem('pareto-user', JSON.stringify(userData))
        
        // Redirect to dashboard or callback URL
        const callbackUrl = new URLSearchParams(window.location.search).get('callbackUrl')
        router.push(callbackUrl || '/dashboard')
        
        return { success: true }
      }

      return { 
        success: false, 
        error: result.error || 'Giriş başarısız' 
      }
    } catch (error) {
      console.error('Login error:', error)
      return { 
        success: false, 
        error: 'Bağlantı hatası. Lütfen tekrar deneyin.' 
      }
    }
  }

  // Logout function
  const logout = async (): Promise<void> => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      })
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      setUser(null)
      localStorage.removeItem('pareto-user')
      router.push('/auth/login')
    }
  }

  // Refresh user data
  const refreshUser = async (): Promise<void> => {
    const currentUser = await fetchCurrentUser()
    if (currentUser) {
      setUser(currentUser)
      localStorage.setItem('pareto-user', JSON.stringify(currentUser))
    }
  }

  // Check if user has required role(s)
  const hasRole = (roles: string | string[]): boolean => {
    if (!user) return false
    
    const roleArray = Array.isArray(roles) ? roles : [roles]
    return roleArray.includes(user.role)
  }

  // Computed property for authentication status
  const isAuthenticated = !!user

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        login, 
        logout, 
        isLoading, 
        isAuthenticated,
        refreshUser,
        hasRole
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// Custom hook to use auth context
export function useAuth() {
  const context = useContext(AuthContext)
  
  // During SSR/SSG, return default values
  if (context === undefined) {
    return {
      user: null,
      login: async () => ({ success: false, error: 'Auth not initialized' }),
      logout: async () => {},
      isLoading: true,
      isAuthenticated: false,
      refreshUser: async () => {},
      hasRole: () => false
    }
  }
  
  return context
}

// Higher-order component for role-based access
export function withAuth<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  requiredRoles?: string[]
) {
  return function AuthenticatedComponent(props: P) {
    const { user, isLoading, hasRole } = useAuth()
    const router = useRouter()

    useEffect(() => {
      if (!isLoading && !user) {
        router.push('/auth/login')
      }
    }, [user, isLoading, router])

    if (isLoading) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      )
    }

    if (!user) {
      return null
    }

    if (requiredRoles && !hasRole(requiredRoles)) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Yetkisiz Erişim</h1>
            <p className="text-muted-foreground">Bu sayfaya erişim yetkiniz bulunmamaktadır.</p>
          </div>
        </div>
      )
    }

    return <WrappedComponent {...props} />
  }
}
