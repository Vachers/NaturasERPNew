"use client"

import { createContext, useContext, useEffect, useState, ReactNode } from "react"

interface User {
  id: string
  email: string
  name: string
  role: string
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Demo kullanıcıları localStorage'dan kontrol et
    const checkAuth = async () => {
      try {
        const savedUser = localStorage.getItem("pareto-user")
        if (savedUser) {
          setUser(JSON.parse(savedUser))
        }
      } catch (error) {
        console.error("Auth check failed:", error)
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      // Demo kullanıcıları
      const demoUsers = [
        {
          id: "1",
          email: "admin@pareto.com",
          password: "123456",
          name: "Sistem Yöneticisi",
          role: "ADMIN"
        },
        {
          id: "2",
          email: "mudur@pareto.com",
          password: "123456",
          name: "Müdür",
          role: "MANAGER"
        },
        {
          id: "3",
          email: "kullanici@pareto.com",
          password: "123456",
          name: "Kullanıcı",
          role: "USER"
        }
      ]

      const user = demoUsers.find(u => u.email === email && u.password === password)
      
      if (user) {
        const userData: User = {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role
        }
        setUser(userData)
        localStorage.setItem("pareto-user", JSON.stringify(userData))
        return true
      }
      return false
    } catch (error) {
      console.error("Login failed:", error)
      return false
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("pareto-user")
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}