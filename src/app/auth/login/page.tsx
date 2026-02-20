"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense } from "react"
import { useAuth } from "@/components/auth/auth-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Checkbox } from "@/components/ui/checkbox"
import { Loader2, Eye, EyeOff, AlertCircle, Lock, Mail, Wheat, BarChart3, Shield, Zap } from "lucide-react"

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
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-green-50">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    )
  }

  if (isAuthenticated) return null

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left Panel - Branding (hidden on mobile, shown on lg+) */}
      <div className="hidden lg:flex lg:w-[45%] xl:w-[50%] bg-gradient-to-br from-green-800 via-green-900 to-emerald-950 relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-green-600/20 rounded-full blur-3xl" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-emerald-500/15 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40%] h-[40%] bg-green-400/10 rounded-full blur-2xl" />
        </div>

        <div className="relative z-10 flex flex-col justify-between w-full p-8 xl:p-12">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-white/15 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/20">
              <Wheat className="h-5 w-5 text-green-300" />
            </div>
            <div>
              <span className="text-lg font-bold text-white tracking-wide">NATURAS FEED</span>
              <p className="text-green-400 text-[11px] -mt-0.5">Enterprise Resource Planning</p>
            </div>
          </div>

          {/* Center content */}
          <div className="flex-1 flex flex-col justify-center max-w-md">
            <h2 className="text-3xl xl:text-4xl font-bold text-white leading-tight mb-4">
              Yem Üretim ve<br />Yönetim Sistemi
            </h2>
            <p className="text-green-300/80 text-sm leading-relaxed mb-10">
              Üretimden sevkiyata, stoktan laboratuvara tüm süreçlerinizi tek platformda yönetin.
            </p>

            <div className="space-y-5">
              <div className="flex items-center gap-3.5">
                <div className="h-9 w-9 rounded-lg bg-white/10 border border-white/10 flex items-center justify-center flex-shrink-0">
                  <BarChart3 className="h-4 w-4 text-green-300" />
                </div>
                <div>
                  <h3 className="text-white font-medium text-sm">Gerçek Zamanlı Analitik</h3>
                  <p className="text-green-400/70 text-xs mt-0.5">Anlık KPI takibi ve raporlama</p>
                </div>
              </div>
              <div className="flex items-center gap-3.5">
                <div className="h-9 w-9 rounded-lg bg-white/10 border border-white/10 flex items-center justify-center flex-shrink-0">
                  <Shield className="h-4 w-4 text-green-300" />
                </div>
                <div>
                  <h3 className="text-white font-medium text-sm">Güvenli Altyapı</h3>
                  <p className="text-green-400/70 text-xs mt-0.5">Rol tabanlı erişim ve şifreli oturum</p>
                </div>
              </div>
              <div className="flex items-center gap-3.5">
                <div className="h-9 w-9 rounded-lg bg-white/10 border border-white/10 flex items-center justify-center flex-shrink-0">
                  <Zap className="h-4 w-4 text-green-300" />
                </div>
                <div>
                  <h3 className="text-white font-medium text-sm">15+ Entegre Modül</h3>
                  <p className="text-green-400/70 text-xs mt-0.5">Cari, stok, üretim, laboratuvar ve daha fazlası</p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <p className="text-green-500/50 text-xs">&copy; 2026 Naturas Feed. Tüm hakları saklıdır.</p>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex flex-col min-h-screen lg:min-h-0">
        {/* Mobile header */}
        <div className="lg:hidden flex items-center justify-center pt-8 pb-4 px-6">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 bg-gradient-to-br from-green-600 to-green-700 rounded-xl flex items-center justify-center shadow-lg shadow-green-600/20">
              <Wheat className="h-4.5 w-4.5 text-white" />
            </div>
            <div>
              <span className="text-base font-bold text-gray-900 tracking-wide">NATURAS FEED</span>
              <p className="text-[10px] text-gray-400 -mt-0.5">Yem Üretim ve Yönetim Sistemi</p>
            </div>
          </div>
        </div>

        {/* Form area */}
        <div className="flex-1 flex items-center justify-center px-5 sm:px-8 py-8">
          <div className="w-full max-w-[400px]">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-900">Giriş Yap</h1>
              <p className="text-sm text-gray-500 mt-1.5">Hesabınıza giriş yaparak devam edin</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <Alert variant="destructive" className="py-2.5">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription className="text-sm">{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-sm font-medium text-gray-700">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="email@sirket.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    disabled={isSubmitting}
                    className="h-11 pl-10 bg-gray-50/50 border-gray-200 focus:bg-white focus:border-green-500 focus:ring-green-500/20 transition-colors"
                    autoComplete="email"
                    autoFocus
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-sm font-medium text-gray-700">Şifre</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Şifrenizi girin"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    disabled={isSubmitting}
                    className="h-11 pl-10 pr-10 bg-gray-50/50 border-gray-200 focus:bg-white focus:border-green-500 focus:ring-green-500/20 transition-colors"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    tabIndex={-1}
                    aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="rememberMe"
                    checked={rememberMe}
                    onCheckedChange={v => setRememberMe(v as boolean)}
                    disabled={isSubmitting}
                  />
                  <Label htmlFor="rememberMe" className="text-sm font-normal cursor-pointer text-gray-500">
                    Beni hatırla
                  </Label>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-11 bg-green-700 hover:bg-green-800 text-white font-medium shadow-sm transition-colors"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Giriş yapılıyor...</>
                ) : "Giriş Yap"}
              </Button>
            </form>

            {/* Mobile footer */}
            <p className="text-center text-xs text-gray-400 mt-8 lg:hidden">
              &copy; 2026 Naturas Feed
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-green-50">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    }>
      <LoginPageContent />
    </Suspense>
  )
}
