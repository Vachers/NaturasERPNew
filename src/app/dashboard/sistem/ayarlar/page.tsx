"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  Settings,
  Database,
  Globe,
  Mail,
  Bell,
  Shield,
  Clock,
  Palette,
  Save,
  RefreshCw,
  Download,
  Upload,
  Key,
  Lock,
  Server,
  Monitor,
  HardDrive,
  Cpu,
  Network,
  AlertTriangle,
  CheckCircle,
  Info,
  Zap,
  FileText,
  Users,
  Calendar,
  BarChart3
} from "lucide-react"

interface SystemSetting {
  id: string
  category: string
  name: string
  description: string
  value: string | number | boolean
  type: "text" | "number" | "boolean" | "select" | "textarea" | "password"
  options?: string[]
  unit?: string
  required?: boolean
  sensitive?: boolean
}

const mockSystemSettings: SystemSetting[] = [
  // General Settings
  {
    id: "system.name",
    category: "general",
    name: "Sistem Adı",
    description: "ERP sisteminin görünen adı",
    value: "ParetoERP",
    type: "text",
    required: true
  },
  {
    id: "system.timezone",
    category: "general",
    name: "Zaman Dilimi",
    description: "Sistem zaman dilimi ayarı",
    value: "Europe/Istanbul",
    type: "select",
    options: ["Europe/Istanbul", "UTC", "Europe/London", "America/New_York"],
    required: true
  },
  {
    id: "system.language",
    category: "general", 
    name: "Varsayılan Dil",
    description: "Sistem varsayılan dil ayarı",
    value: "tr",
    type: "select",
    options: ["tr", "en", "de", "fr"],
    required: true
  },
  {
    id: "system.theme",
    category: "general",
    name: "Tema",
    description: "Sistem arayüz teması",
    value: "light",
    type: "select",
    options: ["light", "dark", "auto"],
    required: true
  },

  // Database Settings
  {
    id: "database.host",
    category: "database",
    name: "Veritabanı Host",
    description: "PostgreSQL sunucu adresi",
    value: "localhost",
    type: "text",
    required: true,
    sensitive: true
  },
  {
    id: "database.port",
    category: "database",
    name: "Veritabanı Port",
    description: "PostgreSQL bağlantı portu",
    value: 5432,
    type: "number",
    required: true
  },
  {
    id: "database.name",
    category: "database",
    name: "Veritabanı Adı",
    description: "Kullanılan veritabanı adı",
    value: "paretoerp",
    type: "text",
    required: true
  },
  {
    id: "database.pool_size",
    category: "database",
    name: "Bağlantı Havuzu",
    description: "Maksimum bağlantı sayısı",
    value: 20,
    type: "number",
    unit: "bağlantı"
  },

  // Security Settings
  {
    id: "security.session_timeout",
    category: "security",
    name: "Oturum Zaman Aşımı",
    description: "Kullanıcı oturum zaman aşımı süresi",
    value: 30,
    type: "number",
    unit: "dakika",
    required: true
  },
  {
    id: "security.password_min_length",
    category: "security",
    name: "Minimum Şifre Uzunluğu",
    description: "Kullanıcı şifreleri için minimum karakter sayısı",
    value: 8,
    type: "number",
    unit: "karakter",
    required: true
  },
  {
    id: "security.max_login_attempts",
    category: "security",
    name: "Maksimum Giriş Denemesi",
    description: "Hesap kilitlenmeden önceki deneme sayısı",
    value: 5,
    type: "number",
    unit: "deneme",
    required: true
  },
  {
    id: "security.two_factor_required",
    category: "security",
    name: "Zorunlu 2FA",
    description: "Tüm kullanıcılar için iki faktörlü doğrulama zorunlu",
    value: false,
    type: "boolean"
  },

  // Email Settings
  {
    id: "email.smtp_host",
    category: "email",
    name: "SMTP Sunucu",
    description: "E-posta gönderim sunucu adresi",
    value: "smtp.gmail.com",
    type: "text",
    sensitive: true
  },
  {
    id: "email.smtp_port",
    category: "email",
    name: "SMTP Port",
    description: "SMTP bağlantı portu",
    value: 587,
    type: "number"
  },
  {
    id: "email.from_address",
    category: "email",
    name: "Gönderen Adresi",
    description: "Sistem e-postalarının gönderildiği adres",
    value: "system@paretoerp.com",
    type: "text"
  },
  {
    id: "email.notifications_enabled",
    category: "email",
    name: "E-posta Bildirimleri",
    description: "Sistem bildirimlerinin e-posta ile gönderilmesi",
    value: true,
    type: "boolean"
  },

  // Backup Settings
  {
    id: "backup.auto_backup",
    category: "backup",
    name: "Otomatik Yedekleme",
    description: "Veritabanının otomatik yedeklenmesi",
    value: true,
    type: "boolean"
  },
  {
    id: "backup.schedule",
    category: "backup",
    name: "Yedekleme Zamanı",
    description: "Günlük yedekleme saati",
    value: "03:00",
    type: "text"
  },
  {
    id: "backup.retention_days",
    category: "backup",
    name: "Saklama Süresi",
    description: "Yedeklerin saklanma gün sayısı",
    value: 30,
    type: "number",
    unit: "gün"
  },

  // Performance Settings
  {
    id: "performance.cache_ttl",
    category: "performance",
    name: "Cache TTL",
    description: "Önbellek yaşam süresi",
    value: 300,
    type: "number",
    unit: "saniye"
  },
  {
    id: "performance.max_file_size",
    category: "performance",
    name: "Maksimum Dosya Boyutu",
    description: "Yüklenebilir maksimum dosya boyutu",
    value: 10,
    type: "number",
    unit: "MB"
  }
]

const getCategoryIcon = (category: string) => {
  switch (category) {
    case "general": return <Settings className="h-5 w-5" />
    case "database": return <Database className="h-5 w-5" />
    case "security": return <Shield className="h-5 w-5" />
    case "email": return <Mail className="h-5 w-5" />
    case "backup": return <HardDrive className="h-5 w-5" />
    case "performance": return <Zap className="h-5 w-5" />
    default: return <Settings className="h-5 w-5" />
  }
}

const getCategoryName = (category: string) => {
  const names = {
    general: "Genel Ayarlar",
    database: "Veritabanı",
    security: "Güvenlik", 
    email: "E-posta",
    backup: "Yedekleme",
    performance: "Performans"
  }
  return names[category as keyof typeof names] || category
}

const getCategoryDescription = (category: string) => {
  const descriptions = {
    general: "Temel sistem ayarları ve konfigürasyon",
    database: "Veritabanı bağlantı ve yapılandırma ayarları",
    security: "Güvenlik politikaları ve erişim kontrolleri",
    email: "E-posta sunucu ve bildirim ayarları",
    backup: "Otomatik yedekleme ve geri yükleme ayarları",
    performance: "Sistem performans ve optimizasyon ayarları"
  }
  return descriptions[category as keyof typeof descriptions] || ""
}

export default function SystemSettingsPage() {
  const [settings, setSettings] = useState<SystemSetting[]>(mockSystemSettings)
  const [hasChanges, setHasChanges] = useState(false)
  const [activeCategory, setActiveCategory] = useState("general")
  const [isLoading, setIsLoading] = useState(false)

  const handleSettingChange = (settingId: string, value: any) => {
    setSettings(prev => prev.map(setting => 
      setting.id === settingId ? { ...setting, value } : setting
    ))
    setHasChanges(true)
  }

  const handleSaveSettings = async () => {
    setIsLoading(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    setIsLoading(false)
    setHasChanges(false)
    // Show success message
  }

  const handleResetSettings = () => {
    setSettings(mockSystemSettings)
    setHasChanges(false)
  }

  const categories = Array.from(new Set(settings.map(s => s.category)))
  const currentCategorySettings = settings.filter(s => s.category === activeCategory)

  const renderSettingInput = (setting: SystemSetting) => {
    switch (setting.type) {
      case "boolean":
        return (
          <Switch
            checked={setting.value as boolean}
            onCheckedChange={(value) => handleSettingChange(setting.id, value)}
          />
        )
      
      case "select":
        return (
          <Select 
            value={setting.value as string}
            onValueChange={(value) => handleSettingChange(setting.id, value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {setting.options?.map(option => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )
      
      case "textarea":
        return (
          <Textarea
            value={setting.value as string}
            onChange={(e) => handleSettingChange(setting.id, e.target.value)}
            placeholder={setting.description}
          />
        )
      
      case "password":
        return (
          <Input
            type="password"
            value={setting.value as string}
            onChange={(e) => handleSettingChange(setting.id, e.target.value)}
            placeholder="••••••••"
          />
        )
      
      case "number":
        return (
          <div className="flex items-center gap-2">
            <Input
              type="number"
              value={setting.value as number}
              onChange={(e) => handleSettingChange(setting.id, parseInt(e.target.value))}
              className="flex-1"
            />
            {setting.unit && (
              <span className="text-sm text-gray-500 min-w-fit">
                {setting.unit}
              </span>
            )}
          </div>
        )
      
      default:
        return (
          <Input
            type="text"
            value={setting.value as string}
            onChange={(e) => handleSettingChange(setting.id, e.target.value)}
            placeholder={setting.description}
          />
        )
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Sistem Ayarları</h1>
          <p className="text-gray-600 mt-1">
            Sistem konfigürasyonunu yönetin ve güncelleyin
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
          <Button variant="outline" onClick={handleResetSettings} disabled={!hasChanges}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Sıfırla
          </Button>
          <Button onClick={handleSaveSettings} disabled={!hasChanges || isLoading}>
            <Save className="h-4 w-4 mr-2" />
            {isLoading ? "Kaydediliyor..." : "Kaydet"}
          </Button>
        </div>
      </div>

      {/* Unsaved Changes Alert */}
      {hasChanges && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Kaydedilmemiş değişiklikleriniz var. Değişiklikleri kaydetmeyi unutmayın.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Categories Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Kategori</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <nav className="space-y-1">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-gray-50 ${
                      activeCategory === category ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700' : 'text-gray-700'
                    }`}
                  >
                    {getCategoryIcon(category)}
                    <div>
                      <div className="font-medium text-sm">
                        {getCategoryName(category)}
                      </div>
                      <div className="text-xs text-gray-500">
                        {settings.filter(s => s.category === category).length} ayar
                      </div>
                    </div>
                  </button>
                ))}
              </nav>
            </CardContent>
          </Card>
        </div>

        {/* Settings Content */}
        <div className="lg:col-span-3 space-y-6">
          {/* Category Header */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                {getCategoryIcon(activeCategory)}
                <div>
                  <CardTitle>{getCategoryName(activeCategory)}</CardTitle>
                  <CardDescription>
                    {getCategoryDescription(activeCategory)}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Settings Form */}
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-6">
                {currentCategorySettings.map((setting) => (
                  <div key={setting.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Label htmlFor={setting.id} className="font-medium">
                            {setting.name}
                          </Label>
                          {setting.required && (
                            <Badge variant="outline" className="text-xs">
                              Zorunlu
                            </Badge>
                          )}
                          {setting.sensitive && (
                            <Badge variant="destructive" className="text-xs">
                              <Lock className="h-3 w-3 mr-1" />
                              Hassas
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">
                          {setting.description}
                        </p>
                      </div>
                    </div>
                    
                    <div className="max-w-md">
                      {renderSettingInput(setting)}
                    </div>
                    
                    {setting !== currentCategorySettings[currentCategorySettings.length - 1] && (
                      <Separator className="mt-4" />
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* System Status */}
          {activeCategory === "general" && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Monitor className="h-5 w-5" />
                  Sistem Durumu
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <div className="font-medium text-green-800">Sistem Sağlıklı</div>
                    <div className="text-sm text-green-600">Tüm servisler çalışıyor</div>
                  </div>
                  
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <Database className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                    <div className="font-medium text-blue-800">Veritabanı Aktif</div>
                    <div className="text-sm text-blue-600">PostgreSQL 15.2</div>
                  </div>
                  
                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <Clock className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                    <div className="font-medium text-orange-800">Çalışma Süresi</div>
                    <div className="text-sm text-orange-600">15 gün 8 saat</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Security Status */}
          {activeCategory === "security" && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Güvenlik Durumu
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <div>
                        <div className="font-medium text-green-800">SSL Sertifikası</div>
                        <div className="text-sm text-green-600">Geçerli ve aktif</div>
                      </div>
                    </div>
                    <Badge variant="default">Aktif</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Shield className="h-5 w-5 text-blue-600" />
                      <div>
                        <div className="font-medium text-blue-800">Güvenlik Duvarı</div>
                        <div className="text-sm text-blue-600">Tüm portlar korumalı</div>
                      </div>
                    </div>
                    <Badge variant="default">Aktif</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <AlertTriangle className="h-5 w-5 text-yellow-600" />
                      <div>
                        <div className="font-medium text-yellow-800">Güvenlik Güncellemeleri</div>
                        <div className="text-sm text-yellow-600">2 güncelleme mevcut</div>
                      </div>
                    </div>
                    <Button size="sm" variant="outline">Güncelle</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}