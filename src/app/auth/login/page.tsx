"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { 
  Building2, 
  Eye, 
  EyeOff, 
  Shield, 
  Lock, 
  User, 
  Mail,
  AlertCircle,
  CheckCircle2,
  TrendingUp,
  Users,
  Package,
  BarChart3,
  Fingerprint,
  ArrowRight,
  Sparkles
} from "lucide-react"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      // Simulate authentication
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      // Demo users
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
        },
        {
          id: "4",
          email: "ornek@pareto.com",
          password: "test123",
          name: "Test Kullanıcısı",
          role: "USER"
        }
      ]

      const user = demoUsers.find(u => u.email === email && u.password === password)
      
      if (user) {
        setSuccess(true)
        
        // Store auth token and user data
        localStorage.setItem("authToken", "demo-token-123")
        localStorage.setItem("pareto-user", JSON.stringify({
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role
        }))
        if (rememberMe) {
          localStorage.setItem("rememberMe", "true")
        }
        
        // Redirect after success animation
        setTimeout(() => {
          router.push("/dashboard")
        }, 1000)
      } else {
        setError("E-posta veya şifre hatalı. Demo bilgileri: ornek@pareto.com / test123 veya admin@pareto.com / 123456")
      }
    } catch (err) {
      setError("Giriş sırasında bir hata oluştu. Lütfen tekrar deneyin.")
    } finally {
      if (!success) {
        setIsLoading(false)
      }
    }
  }

  const features = [
    { icon: TrendingUp, text: "Gelişmiş Raporlama" },
    { icon: Users, text: "Çoklu Kullanıcı Desteği" },
    { icon: Package, text: "Stok Yönetimi" },
    { icon: BarChart3, text: "Canlı Dashboard" }
  ]

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Login Form */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-50 via-white to-gray-50">
        <div className="max-w-md w-full space-y-8">
          {/* Logo */}
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl shadow-xl shadow-blue-600/20 mb-6">
              <Building2 className="h-10 w-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">
              Hoş Geldiniz
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Pareto Global Trading ERP Sistemine giriş yapın
            </p>
          </div>

          {/* Form */}
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            {/* Success Message */}
            {success && (
              <Alert className="bg-green-50 border-green-200">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  Giriş başarılı! Yönlendiriliyorsunuz...
                </AlertDescription>
              </Alert>
            )}

            {/* Error Message */}
            {error && (
              <Alert variant="destructive" className="bg-red-50 border-red-200">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-5">
              {/* Email Input */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                  E-posta Adresi
                </Label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500 transition-colors"
                    placeholder="ornek@pareto.com"
                    disabled={isLoading || success}
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                  Şifre
                </Label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-12 h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500 transition-colors"
                    placeholder="••••••••"
                    disabled={isLoading || success}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    disabled={isLoading || success}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                    ) : (
                      <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Checkbox 
                    id="remember-me"
                    checked={rememberMe}
                    onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                    disabled={isLoading || success}
                  />
                  <Label 
                    htmlFor="remember-me" 
                    className="ml-2 text-sm text-gray-600 cursor-pointer"
                  >
                    Beni hatırla
                  </Label>
                </div>
                <Link 
                  href="/auth/forgot-password" 
                  className="text-sm text-blue-600 hover:text-blue-500 transition-colors"
                >
                  Şifremi unuttum
                </Link>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full h-12 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium rounded-lg transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              disabled={isLoading || success}
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Giriş yapılıyor...
                </div>
              ) : success ? (
                <div className="flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 mr-2" />
                  Başarılı!
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  <span>Giriş Yap</span>
                  <ArrowRight className="w-5 h-5 ml-2" />
                </div>
              )}
            </Button>

            {/* Demo Info */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <Separator className="w-full" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500">Demo Bilgileri</span>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Shield className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1 text-sm">
                  <p className="font-semibold text-blue-900">Test Hesabları</p>
                  <p className="text-blue-700 mt-1">
                    E-posta: <code className="bg-blue-100 px-1 py-0.5 rounded">ornek@pareto.com</code>
                  </p>
                  <p className="text-blue-700">
                    Şifre: <code className="bg-blue-100 px-1 py-0.5 rounded">test123</code>
                  </p>
                  <p className="text-blue-700 text-xs mt-2 opacity-75">
                    Diğer: admin@pareto.com / 123456
                  </p>
                </div>
              </div>
            </div>
          </form>

          {/* Footer */}
          <div className="text-center text-xs text-gray-500">
            <p>© 2024 Pareto Global Trading. Tüm hakları saklıdır.</p>
            <p className="mt-1">v1.0.0 | Güvenli Bağlantı</p>
          </div>
        </div>
      </div>

      {/* Right Side - Feature Showcase */}
      <div className="hidden lg:flex lg:flex-1 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-grid-white/10 bg-grid-16 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]" />
        
        <div className="relative flex-1 flex items-center justify-center p-12">
          <div className="max-w-lg">
            {/* Title */}
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-white mb-4">
                Pareto Global Trading
                <span className="block text-2xl font-normal text-blue-100 mt-2">
                  ERP Yönetim Sistemi
                </span>
              </h1>
              <p className="text-blue-100 leading-relaxed">
                İşletmenizin tüm süreçlerini tek bir platformdan yönetin. 
                Güçlü raporlama, gerçek zamanlı takip ve gelişmiş analitik araçlarıyla 
                verimliliğinizi artırın.
              </p>
            </div>

            {/* Features */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              {features.map((feature, index) => (
                <div 
                  key={index} 
                  className="flex items-center space-x-3 bg-white/10 backdrop-blur-sm rounded-lg p-3 border border-white/20"
                >
                  <feature.icon className="h-5 w-5 text-blue-200" />
                  <span className="text-white text-sm font-medium">{feature.text}</span>
                </div>
              ))}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 pt-8 border-t border-white/20">
              <div className="text-center">
                <div className="text-3xl font-bold text-white">15+</div>
                <div className="text-sm text-blue-200">Modül</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white">100%</div>
                <div className="text-sm text-blue-200">Güvenli</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white">7/24</div>
                <div className="text-sm text-blue-200">Destek</div>
              </div>
            </div>

            {/* Security Badge */}
            <div className="mt-8 flex items-center justify-center">
              <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 border border-white/20">
                <Fingerprint className="h-4 w-4 text-green-300" />
                <span className="text-sm text-white">256-bit SSL Şifreleme</span>
              </div>
            </div>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-blue-400/20 to-transparent rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-indigo-400/20 to-transparent rounded-full blur-3xl" />
      </div>
    </div>
  )
}
