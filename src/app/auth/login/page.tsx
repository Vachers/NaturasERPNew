"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense } from "react"
import { useAuth } from "@/components/auth/auth-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Checkbox } from "@/components/ui/checkbox"
import { Loader2, Eye, EyeOff, AlertCircle, Building2, Lock, Mail } from "lucide-react"

function LoginPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { login, isLoading: authLoading, isAuthenticated } = useAuth()
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [rememberMe, setRememberMe] = React.useState(false)
  const [error, setError] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  React.useEffect(() => {
    if (!authLoading && isAuthenticated) {
      const callbackUrl = searchParams?.get("callbackUrl") || "/dashboard"
      router.push(callbackUrl)
    }
  }, [isAuthenticated, authLoading, router, searchParams])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!email.trim()) { setError("Email adresi gereklidir"); return }
    if (!password) { setError("Şifre gereklidir"); return }

    setIsSubmitting(true)
    try {
      const result = await login(email.trim(), password, rememberMe)
      if (!result.success) setError(result.error || "Giriş başarısız")
    } catch {
      setError("Bağlantı hatası. Lütfen tekrar deneyin.")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-green-50 to-emerald-50">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    )
  }

  if (isAuthenticated) return null

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-slate-50 via-green-50 to-emerald-50">
      {/* Left - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-green-700 via-green-800 to-emerald-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-emerald-300 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 flex flex-col justify-center px-16 text-white">
          <div className="flex items-center gap-4 mb-8">
            <div className="h-14 w-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/30">
              <Building2 className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">NATURA FEED</h1>
              <p className="text-green-200 text-sm">Yem Üretim ve Yönetim Sistemi</p>
            </div>
          </div>
          <div className="space-y-6 mt-8">
            <div className="flex items-start gap-4">
              <div className="h-10 w-10 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-lg">📊</span>
              </div>
              <div>
                <h3 className="font-semibold text-lg">Gerçek Zamanlı Takip</h3>
                <p className="text-green-200 text-sm mt-1">Üretim, stok ve sevkiyat süreçlerinizi anlık izleyin</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="h-10 w-10 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-lg">🔒</span>
              </div>
              <div>
                <h3 className="font-semibold text-lg">Güvenli Erişim</h3>
                <p className="text-green-200 text-sm mt-1">Rol tabanlı yetkilendirme ve şifreli oturum yönetimi</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="h-10 w-10 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-lg">⚡</span>
              </div>
              <div>
                <h3 className="font-semibold text-lg">15+ Entegre Modül</h3>
                <p className="text-green-200 text-sm mt-1">Cari, stok, üretim, laboratuvar, personel ve daha fazlası</p>
              </div>
            </div>
          </div>
          <div className="mt-16 pt-8 border-t border-white/20">
            <p className="text-green-300 text-xs">© 2026 Natura Feed. Tüm hakları saklıdır.</p>
          </div>
        </div>
      </div>

      {/* Right - Login Form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="inline-flex items-center gap-3">
              <div className="h-11 w-11 bg-gradient-to-br from-green-600 to-green-700 rounded-xl flex items-center justify-center shadow-lg">
                <Building2 className="h-6 w-6 text-white" />
              </div>
              <div className="text-left">
                <h1 className="text-xl font-bold text-gray-900">NATURA FEED</h1>
                <p className="text-xs text-gray-500">Yem Üretim Sistemi</p>
              </div>
            </div>
          </div>

          <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="text-center pb-2 pt-8">
              <h2 className="text-2xl font-bold text-gray-900">Giriş Yap</h2>
              <p className="text-sm text-gray-500 mt-1">Hesabınıza giriş yaparak devam edin</p>
            </CardHeader>

            <CardContent className="px-8 pb-4">
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <Alert variant="destructive" className="py-3">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-sm">{error}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium">Email Adresi</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="ornek@naturafeed.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      disabled={isSubmitting}
                      className="h-11 pl-10"
                      autoComplete="email"
                      autoFocus
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-medium">Şifre</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Şifrenizi girin"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      disabled={isSubmitting}
                      className="h-11 pl-10 pr-10"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="rememberMe"
                      checked={rememberMe}
                      onCheckedChange={v => setRememberMe(v as boolean)}
                      disabled={isSubmitting}
                    />
                    <Label htmlFor="rememberMe" className="text-sm font-normal cursor-pointer text-gray-600">
                      Beni hatırla
                    </Label>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full h-11 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 shadow-lg shadow-green-600/25"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Giriş yapılıyor...</>
                  ) : "Giriş Yap"}
                </Button>
              </form>
            </CardContent>

            <CardFooter className="px-8 pb-8 pt-2">
              <div className="w-full p-3 bg-gray-50 rounded-lg border border-gray-100">
                <p className="text-xs text-gray-500 text-center mb-2">Demo Hesap</p>
                <div className="flex items-center justify-between text-xs">
                  <code className="text-gray-700 bg-white px-2 py-1 rounded border">admin@naturafeed.com</code>
                  <code className="text-gray-700 bg-white px-2 py-1 rounded border">123456</code>
                </div>
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-green-50 to-emerald-50">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    }>
      <LoginPageContent />
    </Suspense>
  )
}
