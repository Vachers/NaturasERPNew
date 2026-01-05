"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuth } from "@/components/auth/auth-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Checkbox } from "@/components/ui/checkbox"
import { Loader2, Eye, EyeOff, AlertCircle, Building2 } from "lucide-react"
import { z } from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

// Login form validation schema
const loginSchema = z.object({
  email: z.string().email("Geçerli bir email adresi giriniz"),
  password: z.string().min(1, "Şifre gereklidir"),
  rememberMe: z.boolean().default(false)
})

type LoginFormData = z.infer<typeof loginSchema>

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { login, user, isLoading: authLoading, isAuthenticated } = useAuth()
  const [error, setError] = React.useState<string>("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false
    }
  })

  // Redirect if already logged in
  React.useEffect(() => {
    if (!authLoading && isAuthenticated) {
      const callbackUrl = searchParams?.get('callbackUrl') || '/dashboard'
      router.push(callbackUrl)
    }
  }, [isAuthenticated, authLoading, router, searchParams])

  const handleLogin = async (data: LoginFormData) => {
    setError("")
    setIsSubmitting(true)

    try {
      const result = await login(data.email, data.password, data.rememberMe)

      if (!result.success) {
        setError(result.error || "Giriş başarısız")
      }
      // If successful, the auth provider will handle redirect
    } catch (err) {
      setError("Bağlantı hatası. Lütfen tekrar deneyin.")
      console.error("Login error:", err)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Show loading while checking auth state
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-600" />
          <p className="mt-2 text-sm text-gray-600">Yükleniyor...</p>
        </div>
      </div>
    )
  }

  // Don't render if already authenticated (will redirect)
  if (isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center mb-4 shadow-lg">
            <Building2 className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900">
            Pareto ERP
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Global Trading - Kurumsal Kaynak Planlama
          </p>
        </div>

        {/* Login Form */}
        <Card className="mt-8 shadow-xl border-0">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center">Giriş Yap</CardTitle>
            <CardDescription className="text-center">
              Email ve şifrenizi girerek sisteme giriş yapın
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={form.handleSubmit(handleLogin)} className="space-y-5">
              {/* Error Alert */}
              {error && (
                <Alert variant="destructive" className="animate-in fade-in-50">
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
                  className="h-11"
                  {...form.register("email")}
                />
                {form.formState.errors.email && (
                  <p className="text-sm text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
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
                    className="h-11 pr-10"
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
                      <EyeOff className="h-4 w-4 text-gray-400" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-400" />
                    )}
                  </Button>
                </div>
                {form.formState.errors.password && (
                  <p className="text-sm text-destructive flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {form.formState.errors.password.message}
                  </p>
                )}
              </div>

              {/* Remember Me */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="rememberMe"
                    disabled={isSubmitting}
                    checked={form.watch("rememberMe")}
                    onCheckedChange={(checked) => form.setValue("rememberMe", checked as boolean)}
                  />
                  <Label htmlFor="rememberMe" className="text-sm font-normal cursor-pointer">
                    Beni hatırla
                  </Label>
                </div>
                <Button
                  type="button"
                  variant="link"
                  className="px-0 text-sm text-blue-600 hover:text-blue-700"
                  onClick={() => router.push('/auth/forgot-password')}
                >
                  Şifremi unuttum
                </Button>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full h-11 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Giriş yapılıyor...
                  </>
                ) : (
                  "Giriş Yap"
                )}
              </Button>
            </form>
          </CardContent>

          <CardFooter className="flex flex-col space-y-4 border-t pt-6">
            <div className="w-full">
              <p className="text-xs text-center text-gray-500 mb-3">Demo Kullanıcıları</p>
              <div className="grid grid-cols-1 gap-2 text-xs">
                <div className="flex justify-between items-center p-2 bg-gray-50 rounded-md">
                  <span className="font-medium text-gray-700">Admin</span>
                  <code className="text-gray-500">admin@pareto.com / 123456</code>
                </div>
                <div className="flex justify-between items-center p-2 bg-gray-50 rounded-md">
                  <span className="font-medium text-gray-700">Müdür</span>
                  <code className="text-gray-500">mudur@pareto.com / 123456</code>
                </div>
                <div className="flex justify-between items-center p-2 bg-gray-50 rounded-md">
                  <span className="font-medium text-gray-700">Kullanıcı</span>
                  <code className="text-gray-500">kullanici@pareto.com / 123456</code>
                </div>
              </div>
            </div>
          </CardFooter>
        </Card>

        {/* Footer Features */}
        <div className="mt-8">
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="mx-auto h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-blue-600 text-lg">🔒</span>
              </div>
              <p className="mt-2 text-xs text-gray-600">Güvenli Giriş</p>
            </div>
            <div className="text-center">
              <div className="mx-auto h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-green-600 text-lg">⚡</span>
              </div>
              <p className="mt-2 text-xs text-gray-600">Hızlı Erişim</p>
            </div>
            <div className="text-center">
              <div className="mx-auto h-10 w-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <span className="text-purple-600 text-lg">📊</span>
              </div>
              <p className="mt-2 text-xs text-gray-600">Gelişmiş ERP</p>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <p className="text-center text-xs text-gray-400">
          © 2025 Pareto Global Trading. Tüm hakları saklıdır.
        </p>
      </div>
    </div>
  )
}
