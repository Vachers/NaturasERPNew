"use client"

import { MainLayout } from "@/components/layout/main-layout"
import { AuthProvider } from "@/components/auth/auth-provider"
import { Toaster } from "@/components/ui/toaster"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Building2 } from "lucide-react"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    // Check authentication status
    const checkAuth = async () => {
      try {
        const authToken = localStorage.getItem("authToken")
        const paretoUser = localStorage.getItem("pareto-user")
        
        if (!authToken || !paretoUser) {
          router.push("/auth/login")
          return
        }
        
        // Validate user data
        try {
          const user = JSON.parse(paretoUser)
          if (!user.id || !user.email || !user.name) {
            throw new Error("Invalid user data")
          }
        } catch (err) {
          // Clear invalid data and redirect
          localStorage.removeItem("authToken")
          localStorage.removeItem("pareto-user")
          router.push("/auth/login")
          return
        }
        
        setIsAuthenticated(true)
        setIsLoading(false)
      } catch (error) {
        console.error("Authentication check failed:", error)
        router.push("/auth/login")
      }
    }
    
    checkAuth()
  }, [router, pathname])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-white to-gray-50">
        <div className="text-center">
          {/* Logo */}
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl shadow-xl shadow-blue-600/20 mb-6 animate-pulse">
            <Building2 className="h-10 w-10 text-white" />
          </div>
          
          {/* Loading Spinner */}
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          
          {/* Loading Text */}
          <div className="space-y-2">
            <p className="text-lg font-semibold text-gray-900">Pareto ERP</p>
            <p className="text-sm text-gray-600">Kimlik doğrulanıyor...</p>
          </div>
          
          {/* Gradient Background Effects */}
          <div className="fixed inset-0 -z-10 overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-blue-400/10 to-transparent rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-indigo-400/10 to-transparent rounded-full blur-3xl animate-pulse" />
          </div>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null // Will redirect to login
  }

  return (
    <AuthProvider>
      <MainLayout>
        {children}
      </MainLayout>
      <Toaster />
    </AuthProvider>
  )
}