"use client"

// Disable static generation for this page to prevent SSG errors with AuthProvider
export const dynamic = 'force-dynamic'

import * as React from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth/auth-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Checkbox } from "@/components/ui/checkbox"
import { Loader2, Eye, EyeOff, AlertCircle } from "lucide-react"
import { FormProvider, FormInput, FormSubmitButton, useFormWithValidation } from "@/components/ui/form-validation"
import { z } from "zod"

// Login form validation schema
const loginSchema = z.object({
  email: z.string().email("Geçerli bir email adresi giriniz"),
  password: z.string().min(1, "Şifre gereklidir"),
  rememberMe: z.boolean().optional()
})

type LoginFormData = z.infer<typeof loginSchema>

export default function LoginPage() {
  const router = useRouter()
  const { login, user, isLoading } = useAuth()
  const [error, setError] = React.useState<string>("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const form = useFormWithValidation(loginSchema, {
    email: "",
    password: "",
    rememberMe: false
  })

  // Redirect if already logged in
  React.useEffect(() => {
    if (!isLoading && user) {
      router.push("/dashboard")
    }
  }, [user, isLoading, router])

  const handleLogin = async (data: any) => {
    // Type cast to ensure type safety
    const loginData = data as LoginFormData
    setError("")
    setIsSubmitting(true)

    try {
      // Call API directly for more control
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(loginData),
      })

      const result = await response.json()

      if (result.success) {
        // Login successful, redirect to dashboard
        router.push("/dashboard")
      } else {
        setError(result.error || "Giriş başarısız")
      }
    } catch (err) {
      setError("Bağlantı hatası. Lütfen tekrar deneyin.")
      console.error("Login error:", err)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (user) {
    return null // Will redirect in useEffect
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto h-12 w-12 bg-primary rounded-lg flex items-center justify-center mb-4">
            <span className="text-white font-bold text-xl">P</span>
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900">
            Pareto ERP'ye Giriş
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Hesabınızla devam edin
          </p>
        </div>

        {/* Login Form */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Giriş Yap</CardTitle>
            <CardDescription>
              Email ve şifrenizi girerek sisteme giriş yapın
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={form.handleSubmit(handleLogin)} className="space-y-6">
              <div className="space-y-4">
                {/* Error Alert */}
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {/* Email Field */}
                <div className="space-y-2">
                  <Label htmlFor="email">
                    Email Adresi <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="ornek@pareto.com"
                    disabled={isSubmitting}
                    {...form.register("email")}
                  />
                  {form.formState.errors.email && (
                    <p className="text-sm text-destructive flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {form.formState.errors.email.message}
                    </p>
                  )}
                </div>

                {/* Password Field */}
                <div className="space-y-2">
                  <Label htmlFor="password">
                    Şifre <span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Şifrenizi girin"
                      disabled={isSubmitting}
                      {...form.register("password")}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                      disabled={isSubmitting}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  {form.formState.errors.password && (
                    <p className="text-sm text-destructive flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {form.formState.errors.password.message}
                    </p>
                  )}
                </div>

                {/* Remember Me */}
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="rememberMe"
                    disabled={isSubmitting}
                    {...form.register("rememberMe")}
                  />
                  <Label htmlFor="rememberMe" className="text-sm font-normal">
                    Beni hatırla
                  </Label>
                </div>
              </div>

              <div className="mt-6">
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Giriş Yap
                </Button>
              </div>
            </form>
          </CardContent>

          <CardFooter className="flex flex-col space-y-4">
            <div className="text-sm text-gray-600">
              <p className="text-center">Demo Kullanıcıları:</p>
              <div className="mt-2 space-y-1 text-xs">
                <p><strong>Admin:</strong> admin@pareto.com / 123456</p>
                <p><strong>Müdür:</strong> mudur@pareto.com / 123456</p>
                <p><strong>Kullanıcı:</strong> kullanici@pareto.com / 123456</p>
              </div>
            </div>
          </CardFooter>
        </Card>

        {/* Features */}
        <div className="mt-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="text-center">
              <div className="mx-auto h-8 w-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-blue-600 text-sm">🔒</span>
              </div>
              <p className="mt-2 text-xs text-gray-600">Güvenli Giriş</p>
            </div>
            <div className="text-center">
              <div className="mx-auto h-8 w-8 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-green-600 text-sm">⚡</span>
              </div>
              <p className="mt-2 text-xs text-gray-600">Hızlı Erişim</p>
            </div>
            <div className="text-center">
              <div className="mx-auto h-8 w-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <span className="text-purple-600 text-sm">📊</span>
              </div>
              <p className="mt-2 text-xs text-gray-600">Gelişmiş ERP</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
