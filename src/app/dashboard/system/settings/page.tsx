"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Progress } from "@/components/ui/progress"
import { 
  Settings,
  Save,
  RefreshCw,
  Shield,
  Database,
  Mail,
  Bell,
  Key,
  Users,
  Server,
  Globe,
  Smartphone,
  Palette,
  Clock,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Download,
  Upload,
  FileText,
  Folder,
  HardDrive,
  Wifi,
  Bluetooth,
  Zap,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Info,
  Plus,
  Minus,
  Edit,
  Trash2,
  Copy,
  Search,
  Filter,
  MoreVertical,
  ExternalLink,
  Link,
  Unlink,
  PlayCircle,
  PauseCircle,
  StopCircle,
  RotateCcw,
  Activity,
  BarChart,
  PieChart,
  TrendingUp,
  Calendar,
  MapPin,
  Phone,
  Building,
  CreditCard,
  DollarSign,
  Percent,
  Hash,
  Tag,
  Star,
  Heart,
  Flag,
  Archive,
  BookOpen,
  Briefcase,
  Camera,
  Cloud,
  Code,
  Cpu,
  Monitor,
  Printer,
  Scan,
  Volume2,
  VolumeX,
  Image,
  Video,
  Music,
  FileImage,
  FileVideo,
  FileAudio,
  Network,
  Router,
  Webhook,
  GitBranch,
  Terminal,
  Command,
  Navigation,
  Layers,
  Grid,
  List,
  Table,
  BarChart2,
  LineChart,
  Target,
  Award,
  Trophy,
  Medal,
  Crown,
  Gem,
  Diamond,
  Coins,
  Receipt,
  Calculator,
  Scale,
  Gauge,
  Thermometer,
  Battery,
  BatteryCharging,
  BatteryLow,
  Lightbulb,
  Sun,
  Moon,
  CloudRain,
  CloudSnow,
  Umbrella,
  Compass,
  Navigation2,
  Map,
  Route,
  Car,
  Plane,
  Train,
  Bus,
  Bike,
  Ship,
  Rocket,
  Home,
  Store,
  Factory,
  School,
  Hospital,
  Hotel,
  Church,
  Library,
  Theater,
  Tv,
  Radio,
  Headphones,
  Speaker,
  Webcam,
  MousePointer,
  Keyboard,
  Mouse,
  GamepadIcon as Gamepad,
  Joystick,
} from "lucide-react"

interface SystemSetting {
  id: string
  category: string
  name: string
  description: string
  value: any
  type: "string" | "number" | "boolean" | "select" | "color" | "time" | "date" | "password" | "url" | "email" | "json"
  options?: string[]
  required: boolean
  sensitive?: boolean
  restart_required?: boolean
  validation?: {
    min?: number
    max?: number
    pattern?: string
    message?: string
  }
  group: string
  order: number
  editable: boolean
  visible: boolean
  default_value: any
  updated_at?: string
  updated_by?: string
}

interface SecurityPolicy {
  id: string
  name: string
  description: string
  enabled: boolean
  severity: "low" | "medium" | "high" | "critical"
  rules: {
    rule_id: string
    name: string
    description: string
    enabled: boolean
    parameters: Record<string, any>
  }[]
  last_updated: string
  created_by: string
}

interface Integration {
  id: string
  name: string
  type: "api" | "webhook" | "database" | "email" | "sms" | "payment" | "analytics" | "backup" | "monitoring"
  status: "active" | "inactive" | "error" | "configuring"
  description: string
  config: Record<string, any>
  last_sync?: string
  error_message?: string
  usage_count: number
  created_at: string
  updated_at: string
}

const mockSettings: SystemSetting[] = [
  // General Settings
  {
    id: "sys_name",
    category: "general",
    name: "Sistem Adı",
    description: "Sistem genelinde görüntülenecek uygulama adı",
    value: "ParetoERP",
    type: "string",
    required: true,
    group: "Genel Ayarlar",
    order: 1,
    editable: true,
    visible: true,
    default_value: "ParetoERP",
    updated_at: "2024-01-15T10:30:00Z",
    updated_by: "Sistem Yöneticisi"
  },
  {
    id: "sys_description",
    category: "general",
    name: "Sistem Açıklaması",
    description: "Sistemin kısa açıklaması",
    value: "Kurumsal Kaynak Planlama Sistemi",
    type: "string",
    required: false,
    group: "Genel Ayarlar",
    order: 2,
    editable: true,
    visible: true,
    default_value: ""
  },
  {
    id: "sys_logo_url",
    category: "general",
    name: "Logo URL",
    description: "Sistem logosu için URL veya dosya yolu",
    value: "/logo.svg",
    type: "url",
    required: false,
    group: "Genel Ayarlar",
    order: 3,
    editable: true,
    visible: true,
    default_value: "/logo.svg"
  },
  {
    id: "sys_timezone",
    category: "general",
    name: "Sistem Saat Dilimi",
    description: "Varsayılan sistem saat dilimi",
    value: "Europe/Istanbul",
    type: "select",
    options: ["Europe/Istanbul", "UTC", "Europe/London", "America/New_York", "Asia/Tokyo"],
    required: true,
    restart_required: true,
    group: "Genel Ayarlar",
    order: 4,
    editable: true,
    visible: true,
    default_value: "Europe/Istanbul"
  },
  {
    id: "sys_language",
    category: "general",
    name: "Varsayılan Dil",
    description: "Sistem varsayılan arayüz dili",
    value: "tr-TR",
    type: "select",
    options: ["tr-TR", "en-US", "de-DE", "fr-FR", "es-ES"],
    required: true,
    group: "Genel Ayarlar",
    order: 5,
    editable: true,
    visible: true,
    default_value: "tr-TR"
  },
  {
    id: "sys_date_format",
    category: "general",
    name: "Tarih Formatı",
    description: "Sistem genelinde kullanılacak tarih formatı",
    value: "DD/MM/YYYY",
    type: "select",
    options: ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD", "DD.MM.YYYY"],
    required: true,
    group: "Genel Ayarlar",
    order: 6,
    editable: true,
    visible: true,
    default_value: "DD/MM/YYYY"
  },
  {
    id: "sys_currency",
    category: "general",
    name: "Para Birimi",
    description: "Sistem varsayılan para birimi",
    value: "TRY",
    type: "select",
    options: ["TRY", "USD", "EUR", "GBP"],
    required: true,
    group: "Genel Ayarlar",
    order: 7,
    editable: true,
    visible: true,
    default_value: "TRY"
  },

  // Security Settings
  {
    id: "sec_password_min_length",
    category: "security",
    name: "Minimum Şifre Uzunluğu",
    description: "Kullanıcı şifrelerinin minimum karakter sayısı",
    value: 8,
    type: "number",
    validation: { min: 4, max: 50 },
    required: true,
    group: "Güvenlik Ayarları",
    order: 1,
    editable: true,
    visible: true,
    default_value: 8
  },
  {
    id: "sec_password_complexity",
    category: "security",
    name: "Şifre Karmaşıklığı Zorunluluğu",
    description: "Şifrelerde büyük/küçük harf, sayı ve özel karakter zorunluluğu",
    value: true,
    type: "boolean",
    required: true,
    group: "Güvenlik Ayarları",
    order: 2,
    editable: true,
    visible: true,
    default_value: true
  },
  {
    id: "sec_session_timeout",
    category: "security",
    name: "Oturum Zaman Aşımı (dakika)",
    description: "İnaktivite sonrası otomatik oturum kapatma süresi",
    value: 60,
    type: "number",
    validation: { min: 5, max: 480 },
    required: true,
    group: "Güvenlik Ayarları",
    order: 3,
    editable: true,
    visible: true,
    default_value: 60
  },
  {
    id: "sec_max_login_attempts",
    category: "security",
    name: "Maksimum Giriş Denemesi",
    description: "Hesap kilitleme öncesi maksimum başarısız giriş denemesi",
    value: 5,
    type: "number",
    validation: { min: 1, max: 20 },
    required: true,
    group: "Güvenlik Ayarları",
    order: 4,
    editable: true,
    visible: true,
    default_value: 5
  },
  {
    id: "sec_lockout_duration",
    category: "security",
    name: "Hesap Kilitleme Süresi (dakika)",
    description: "Başarısız giriş denemeleri sonrası hesap kilitleme süresi",
    value: 15,
    type: "number",
    validation: { min: 1, max: 1440 },
    required: true,
    group: "Güvenlik Ayarları",
    order: 5,
    editable: true,
    visible: true,
    default_value: 15
  },
  {
    id: "sec_two_factor_auth",
    category: "security",
    name: "İki Faktörlü Kimlik Doğrulama",
    description: "Sistem genelinde 2FA zorunluluğu",
    value: false,
    type: "boolean",
    required: true,
    restart_required: true,
    group: "Güvenlik Ayarları",
    order: 6,
    editable: true,
    visible: true,
    default_value: false
  },

  // Email Settings
  {
    id: "email_smtp_server",
    category: "email",
    name: "SMTP Sunucu",
    description: "E-posta gönderimi için SMTP sunucu adresi",
    value: "smtp.gmail.com",
    type: "string",
    required: true,
    group: "E-posta Ayarları",
    order: 1,
    editable: true,
    visible: true,
    default_value: ""
  },
  {
    id: "email_smtp_port",
    category: "email",
    name: "SMTP Port",
    description: "SMTP bağlantı portu",
    value: 587,
    type: "number",
    validation: { min: 1, max: 65535 },
    required: true,
    group: "E-posta Ayarları",
    order: 2,
    editable: true,
    visible: true,
    default_value: 587
  },
  {
    id: "email_username",
    category: "email",
    name: "E-posta Kullanıcı Adı",
    description: "SMTP kimlik doğrulaması için kullanıcı adı",
    value: "noreply@paretoerp.com",
    type: "email",
    required: true,
    group: "E-posta Ayarları",
    order: 3,
    editable: true,
    visible: true,
    default_value: ""
  },
  {
    id: "email_password",
    category: "email",
    name: "E-posta Şifresi",
    description: "SMTP kimlik doğrulaması için şifre",
    value: "********",
    type: "password",
    required: true,
    sensitive: true,
    group: "E-posta Ayarları",
    order: 4,
    editable: true,
    visible: true,
    default_value: ""
  },
  {
    id: "email_use_ssl",
    category: "email",
    name: "SSL/TLS Kullan",
    description: "E-posta bağlantısında SSL/TLS şifreleme",
    value: true,
    type: "boolean",
    required: true,
    group: "E-posta Ayarları",
    order: 5,
    editable: true,
    visible: true,
    default_value: true
  },
  {
    id: "email_from_name",
    category: "email",
    name: "Gönderici Adı",
    description: "E-postalarda görünecek gönderici adı",
    value: "ParetoERP Sistem",
    type: "string",
    required: true,
    group: "E-posta Ayarları",
    order: 6,
    editable: true,
    visible: true,
    default_value: "ParetoERP Sistem"
  },

  // Database Settings
  {
    id: "db_backup_enabled",
    category: "database",
    name: "Otomatik Yedekleme",
    description: "Veritabanının otomatik yedeklenmesi",
    value: true,
    type: "boolean",
    required: true,
    group: "Veritabanı Ayarları",
    order: 1,
    editable: true,
    visible: true,
    default_value: true
  },
  {
    id: "db_backup_frequency",
    category: "database",
    name: "Yedekleme Sıklığı",
    description: "Otomatik yedekleme aralığı",
    value: "daily",
    type: "select",
    options: ["hourly", "daily", "weekly", "monthly"],
    required: true,
    group: "Veritabanı Ayarları",
    order: 2,
    editable: true,
    visible: true,
    default_value: "daily"
  },
  {
    id: "db_backup_retention",
    category: "database",
    name: "Yedek Saklama Süresi (gün)",
    description: "Yedek dosyalarının saklanma süresi",
    value: 30,
    type: "number",
    validation: { min: 1, max: 365 },
    required: true,
    group: "Veritabanı Ayarları",
    order: 3,
    editable: true,
    visible: true,
    default_value: 30
  },
  {
    id: "db_query_timeout",
    category: "database",
    name: "Sorgu Zaman Aşımı (saniye)",
    description: "Veritabanı sorgularının maksimum çalışma süresi",
    value: 30,
    type: "number",
    validation: { min: 5, max: 300 },
    required: true,
    restart_required: true,
    group: "Veritabanı Ayarları",
    order: 4,
    editable: true,
    visible: true,
    default_value: 30
  },
  {
    id: "db_connection_pool_size",
    category: "database",
    name: "Bağlantı Havuzu Boyutu",
    description: "Maksimum eşzamanlı veritabanı bağlantısı",
    value: 10,
    type: "number",
    validation: { min: 1, max: 100 },
    required: true,
    restart_required: true,
    group: "Veritabanı Ayarları",
    order: 5,
    editable: true,
    visible: true,
    default_value: 10
  },

  // Performance Settings
  {
    id: "perf_cache_enabled",
    category: "performance",
    name: "Önbellek Sistemi",
    description: "Sistem performansı için önbellek kullanımı",
    value: true,
    type: "boolean",
    required: true,
    restart_required: true,
    group: "Performans Ayarları",
    order: 1,
    editable: true,
    visible: true,
    default_value: true
  },
  {
    id: "perf_cache_ttl",
    category: "performance",
    name: "Önbellek TTL (saniye)",
    description: "Önbellek verilerinin yaşam süresi",
    value: 3600,
    type: "number",
    validation: { min: 60, max: 86400 },
    required: true,
    group: "Performans Ayarları",
    order: 2,
    editable: true,
    visible: true,
    default_value: 3600
  },
  {
    id: "perf_max_file_size",
    category: "performance",
    name: "Maksimum Dosya Boyutu (MB)",
    description: "Yüklenebilecek maksimum dosya boyutu",
    value: 50,
    type: "number",
    validation: { min: 1, max: 1000 },
    required: true,
    group: "Performans Ayarları",
    order: 3,
    editable: true,
    visible: true,
    default_value: 50
  },
  {
    id: "perf_pagination_size",
    category: "performance",
    name: "Sayfalama Boyutu",
    description: "Listeleme sayfalarında gösterilecek kayıt sayısı",
    value: 25,
    type: "number",
    validation: { min: 10, max: 100 },
    required: true,
    group: "Performans Ayarları",
    order: 4,
    editable: true,
    visible: true,
    default_value: 25
  }
]

const mockSecurityPolicies: SecurityPolicy[] = [
  {
    id: "pol_password",
    name: "Şifre Güvenlik Politikası",
    description: "Kullanıcı şifrelerinin güvenlik kuralları",
    enabled: true,
    severity: "high",
    rules: [
      {
        rule_id: "pwd_length",
        name: "Minimum Uzunluk",
        description: "Şifre en az 8 karakter olmalı",
        enabled: true,
        parameters: { min_length: 8 }
      },
      {
        rule_id: "pwd_complexity",
        name: "Karmaşıklık Zorunluluğu",
        description: "Büyük/küçük harf, sayı ve özel karakter içermeli",
        enabled: true,
        parameters: { require_uppercase: true, require_lowercase: true, require_numbers: true, require_symbols: true }
      },
      {
        rule_id: "pwd_history",
        name: "Şifre Geçmişi",
        description: "Son 5 şifreyi tekrar kullanamaz",
        enabled: true,
        parameters: { history_count: 5 }
      }
    ],
    last_updated: "2024-01-20T14:30:00Z",
    created_by: "Güvenlik Uzmanı"
  },
  {
    id: "pol_access",
    name: "Erişim Kontrol Politikası",
    description: "Kullanıcı erişim hakları ve kısıtlamaları",
    enabled: true,
    severity: "critical",
    rules: [
      {
        rule_id: "acc_login_attempts",
        name: "Giriş Denemeleri",
        description: "5 başarısız deneme sonrası hesap kilitleme",
        enabled: true,
        parameters: { max_attempts: 5, lockout_duration: 15 }
      },
      {
        rule_id: "acc_session_timeout",
        name: "Oturum Zaman Aşımı",
        description: "60 dakika inaktivite sonrası otomatik çıkış",
        enabled: true,
        parameters: { timeout_minutes: 60 }
      },
      {
        rule_id: "acc_ip_whitelist",
        name: "IP Beyaz Lista",
        description: "Sadece belirtilen IP adreslerinden erişim",
        enabled: false,
        parameters: { allowed_ips: [] }
      }
    ],
    last_updated: "2024-01-18T09:15:00Z",
    created_by: "Sistem Yöneticisi"
  },
  {
    id: "pol_data",
    name: "Veri Koruma Politikası",
    description: "Hassas verilerin korunması ve işlenmesi",
    enabled: true,
    severity: "high",
    rules: [
      {
        rule_id: "data_encryption",
        name: "Veri Şifreleme",
        description: "Hassas veriler şifrelenmiş olarak saklanır",
        enabled: true,
        parameters: { encryption_algorithm: "AES-256", fields: ["password", "ssn", "phone"] }
      },
      {
        rule_id: "data_audit",
        name: "Denetim Kayıtları",
        description: "Veri erişim ve değişiklikleri loglanır",
        enabled: true,
        parameters: { log_access: true, log_changes: true, retention_days: 90 }
      },
      {
        rule_id: "data_backup",
        name: "Veri Yedekleme",
        description: "Düzenli veri yedekleme ve kurtarma",
        enabled: true,
        parameters: { frequency: "daily", retention_days: 30, encryption: true }
      }
    ],
    last_updated: "2024-01-22T11:45:00Z",
    created_by: "Veri Koruma Sorumlusu"
  }
]

const mockIntegrations: Integration[] = [
  {
    id: "int_email_smtp",
    name: "SMTP E-posta Servisi",
    type: "email",
    status: "active",
    description: "Sistem e-posta gönderim entegrasyonu",
    config: {
      host: "smtp.gmail.com",
      port: 587,
      secure: true,
      auth: {
        user: "noreply@paretoerp.com",
        pass: "********"
      }
    },
    last_sync: "2024-01-31T08:30:00Z",
    usage_count: 1250,
    created_at: "2024-01-01T10:00:00Z",
    updated_at: "2024-01-30T15:20:00Z"
  },
  {
    id: "int_payment_stripe",
    name: "Stripe Ödeme Sistemi",
    type: "payment",
    status: "inactive",
    description: "Online ödeme işlemleri entegrasyonu",
    config: {
      api_key: "pk_test_...",
      webhook_secret: "whsec_...",
      currency: "TRY"
    },
    usage_count: 0,
    created_at: "2024-01-15T14:00:00Z",
    updated_at: "2024-01-20T09:30:00Z"
  },
  {
    id: "int_sms_twilio",
    name: "Twilio SMS Servisi",
    type: "sms",
    status: "configuring",
    description: "SMS bildirimleri ve doğrulama kodları",
    config: {
      account_sid: "AC...",
      auth_token: "********",
      phone_number: "+1234567890"
    },
    usage_count: 45,
    created_at: "2024-01-25T16:30:00Z",
    updated_at: "2024-01-31T12:15:00Z"
  },
  {
    id: "int_analytics_ga",
    name: "Google Analytics",
    type: "analytics",
    status: "error",
    description: "Web analitik ve kullanıcı takibi",
    config: {
      tracking_id: "GA-XXXXXXXXX-X",
      measurement_id: "G-XXXXXXXXXX"
    },
    error_message: "API anahtarı geçersiz",
    usage_count: 0,
    created_at: "2024-01-10T12:00:00Z",
    updated_at: "2024-01-31T10:45:00Z"
  },
  {
    id: "int_backup_aws",
    name: "AWS S3 Yedekleme",
    type: "backup",
    status: "active",
    description: "Bulut tabanlı veri yedekleme",
    config: {
      bucket_name: "paretoerp-backups",
      region: "eu-west-1",
      access_key: "AKIA...",
      secret_key: "********"
    },
    last_sync: "2024-01-31T02:00:00Z",
    usage_count: 31,
    created_at: "2024-01-05T09:00:00Z",
    updated_at: "2024-01-28T18:00:00Z"
  }
]

const getStatusBadge = (status: string) => {
  switch (status) {
    case "active":
      return <Badge className="bg-green-100 text-green-800">Aktif</Badge>
    case "inactive":
      return <Badge className="bg-gray-100 text-gray-800">Pasif</Badge>
    case "error":
      return <Badge variant="destructive">Hata</Badge>
    case "configuring":
      return <Badge className="bg-yellow-100 text-yellow-800">Yapılandırılıyor</Badge>
    default:
      return <Badge variant="outline">Bilinmiyor</Badge>
  }
}

const getSeverityBadge = (severity: string) => {
  switch (severity) {
    case "critical":
      return <Badge variant="destructive">Kritik</Badge>
    case "high":
      return <Badge className="bg-red-100 text-red-800">Yüksek</Badge>
    case "medium":
      return <Badge className="bg-yellow-100 text-yellow-800">Orta</Badge>
    case "low":
      return <Badge className="bg-blue-100 text-blue-800">Düşük</Badge>
    default:
      return <Badge variant="outline">-</Badge>
  }
}

const getIntegrationIcon = (type: string) => {
  switch (type) {
    case "email":
      return <Mail className="h-5 w-5" />
    case "sms":
      return <Smartphone className="h-5 w-5" />
    case "payment":
      return <CreditCard className="h-5 w-5" />
    case "analytics":
      return <BarChart className="h-5 w-5" />
    case "backup":
      return <HardDrive className="h-5 w-5" />
    case "api":
      return <Code className="h-5 w-5" />
    case "webhook":
      return <Webhook className="h-5 w-5" />
    case "database":
      return <Database className="h-5 w-5" />
    case "monitoring":
      return <Activity className="h-5 w-5" />
    default:
      return <Settings className="h-5 w-5" />
  }
}

export default function SystemSettingsPage() {
  const [activeTab, setActiveTab] = useState<"general" | "security" | "integrations" | "advanced" | "audit">("general")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [selectedSetting, setSelectedSetting] = useState<SystemSetting | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editValue, setEditValue] = useState<any>(null)
  const [showSensitive, setShowSensitive] = useState<Record<string, boolean>>({})
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [isTestDialogOpen, setIsTestDialogOpen] = useState(false)
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null)

  const categories = Array.from(new Set(mockSettings.map(s => s.category)))
  const groups = Array.from(new Set(mockSettings.map(s => s.group)))

  const filteredSettings = mockSettings.filter(setting => {
    const matchesSearch = setting.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         setting.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === "all" || setting.category === selectedCategory
    return matchesSearch && matchesCategory && setting.visible
  })

  const groupedSettings = groups.reduce((acc, group) => {
    acc[group] = filteredSettings.filter(s => s.group === group).sort((a, b) => a.order - b.order)
    return acc
  }, {} as Record<string, SystemSetting[]>)

  const handleEditSetting = (setting: SystemSetting) => {
    setSelectedSetting(setting)
    setEditValue(setting.value)
    setIsEditDialogOpen(true)
  }

  const handleSaveSetting = () => {
    if (!selectedSetting) return
    
    console.log("Saving setting:", selectedSetting.id, "with value:", editValue)
    setIsEditDialogOpen(false)
    setSelectedSetting(null)
    setEditValue(null)
    setHasUnsavedChanges(true)
  }

  const handleSaveAllSettings = () => {
    console.log("Saving all settings...")
    setHasUnsavedChanges(false)
  }

  const toggleSensitiveVisibility = (settingId: string) => {
    setShowSensitive(prev => ({
      ...prev,
      [settingId]: !prev[settingId]
    }))
  }

  const handleTestIntegration = (integration: Integration) => {
    setSelectedIntegration(integration)
    setIsTestDialogOpen(true)
  }

  const renderSettingInput = (setting: SystemSetting, value: any, onChange: (value: any) => void) => {
    switch (setting.type) {
      case "boolean":
        return (
          <Switch
            checked={value}
            onCheckedChange={onChange}
          />
        )
      case "select":
        return (
          <Select value={value} onValueChange={onChange}>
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
      case "number":
        return (
          <Input
            type="number"
            value={value}
            onChange={(e) => onChange(parseInt(e.target.value))}
            min={setting.validation?.min}
            max={setting.validation?.max}
          />
        )
      case "password":
        return (
          <div className="flex items-center gap-2">
            <Input
              type={showSensitive[setting.id] ? "text" : "password"}
              value={value}
              onChange={(e) => onChange(e.target.value)}
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => toggleSensitiveVisibility(setting.id)}
            >
              {showSensitive[setting.id] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
          </div>
        )
      case "color":
        return (
          <Input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
        )
      case "date":
        return (
          <Input
            type="date"
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
        )
      case "time":
        return (
          <Input
            type="time"
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
        )
      case "email":
        return (
          <Input
            type="email"
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
        )
      case "url":
        return (
          <Input
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
        )
      default:
        return (
          <Input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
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
            Sistem konfigürasyonu, güvenlik ayarları ve entegrasyonları
          </p>
        </div>
        <div className="flex items-center gap-3">
          {hasUnsavedChanges && (
            <Badge variant="outline" className="text-yellow-600 border-yellow-600">
              <AlertTriangle className="h-3 w-3 mr-1" />
              Kaydedilmemiş Değişiklikler
            </Badge>
          )}
          <Button variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Yenile
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Ayarları Dışa Aktar
          </Button>
          <Button 
            onClick={handleSaveAllSettings}
            disabled={!hasUnsavedChanges}
          >
            <Save className="h-4 w-4 mr-2" />
            Kaydet
          </Button>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="general">Genel Ayarlar</TabsTrigger>
          <TabsTrigger value="security">Güvenlik</TabsTrigger>
          <TabsTrigger value="integrations">Entegrasyonlar</TabsTrigger>
          <TabsTrigger value="advanced">Gelişmiş</TabsTrigger>
          <TabsTrigger value="audit">Denetim</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <Search className="h-4 w-4 text-gray-500" />
                  <Input
                    placeholder="Ayar ara..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-64"
                  />
                </div>
                
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tüm Kategoriler</SelectItem>
                    {categories.map(category => (
                      <SelectItem key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Settings Groups */}
          <div className="space-y-6">
            {Object.entries(groupedSettings).map(([group, settings]) => (
              settings.length > 0 && (
                <Card key={group}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Settings className="h-5 w-5" />
                      {group}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {settings.map(setting => (
                        <div key={setting.id} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-medium">{setting.name}</h4>
                              {setting.required && (
                                <Badge variant="outline" className="text-xs">Zorunlu</Badge>
                              )}
                              {setting.restart_required && (
                                <Badge variant="outline" className="text-xs text-orange-600 border-orange-600">
                                  Yeniden Başlatma Gerekli
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{setting.description}</p>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gray-500">Değer:</span>
                              <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                                {setting.sensitive ? "••••••••" : 
                                 typeof setting.value === 'boolean' ? (setting.value ? 'Aktif' : 'Pasif') :
                                 String(setting.value)}
                              </code>
                              {setting.updated_at && (
                                <>
                                  <span className="text-xs text-gray-500">•</span>
                                  <span className="text-xs text-gray-500">
                                    {new Date(setting.updated_at).toLocaleDateString('tr-TR')} - {setting.updated_by}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 ml-4">
                            {!setting.editable && (
                              <Lock className="h-4 w-4 text-gray-400" />
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEditSetting(setting)}
                              disabled={!setting.editable}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )
            ))}
          </div>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Security Policies */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Güvenlik Politikaları
                </CardTitle>
                <CardDescription>
                  Sistem güvenlik kuralları ve politikaları
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockSecurityPolicies.map(policy => (
                    <div key={policy.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">{policy.name}</h4>
                            <Switch checked={policy.enabled} />
                          </div>
                          {getSeverityBadge(policy.severity)}
                        </div>
                        <Button size="sm" variant="outline">
                          <Edit className="h-3 w-3" />
                        </Button>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{policy.description}</p>
                      <div className="space-y-2">
                        <Label className="text-xs font-medium text-gray-600">Kurallar:</Label>
                        {policy.rules.map(rule => (
                          <div key={rule.rule_id} className="flex items-center justify-between text-xs bg-gray-50 p-2 rounded">
                            <div className="flex items-center gap-2">
                              <Switch checked={rule.enabled} />
                              <span className="font-medium">{rule.name}</span>
                            </div>
                            <span className="text-gray-500">{rule.description}</span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-2 text-xs text-gray-500">
                        Son güncelleme: {new Date(policy.last_updated).toLocaleDateString('tr-TR')} - {policy.created_by}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Security Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Güvenlik Durumu
                </CardTitle>
                <CardDescription>
                  Sistem güvenlik durumu ve öneriler
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="font-medium text-green-900">Şifre Güvenliği</p>
                      <p className="text-sm text-green-700">Güçlü şifre politikası aktif</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="font-medium text-green-900">Oturum Güvenliği</p>
                      <p className="text-sm text-green-700">Otomatik oturum kapatma aktif</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded">
                    <AlertTriangle className="h-5 w-5 text-yellow-600" />
                    <div>
                      <p className="font-medium text-yellow-900">İki Faktörlü Doğrulama</p>
                      <p className="text-sm text-yellow-700">Önerilen: 2FA'yı etkinleştirin</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 p-3 bg-red-50 border border-red-200 rounded">
                    <XCircle className="h-5 w-5 text-red-600" />
                    <div>
                      <p className="font-medium text-red-900">IP Kısıtlaması</p>
                      <p className="text-sm text-red-700">Uyarı: IP beyaz listesi pasif</p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t">
                  <h5 className="font-medium mb-3">Güvenlik İstatistikleri</h5>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Aktif Oturumlar</p>
                      <p className="font-bold text-lg">23</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Başarısız Girişler (24s)</p>
                      <p className="font-bold text-lg text-red-600">7</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Kilitli Hesaplar</p>
                      <p className="font-bold text-lg text-yellow-600">2</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Son Güvenlik Taraması</p>
                      <p className="font-bold text-lg text-green-600">Bugün</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="integrations" className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            {/* Integration Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mockIntegrations.map(integration => (
                <Card key={integration.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                          {getIntegrationIcon(integration.type)}
                        </div>
                        <div>
                          <CardTitle className="text-base">{integration.name}</CardTitle>
                          <p className="text-xs text-gray-500 capitalize">{integration.type}</p>
                        </div>
                      </div>
                      {getStatusBadge(integration.status)}
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-sm text-gray-600 mb-4">{integration.description}</p>
                    
                    {integration.error_message && (
                      <div className="bg-red-50 border border-red-200 rounded p-2 mb-4">
                        <p className="text-xs text-red-700">{integration.error_message}</p>
                      </div>
                    )}
                    
                    <div className="space-y-2 text-xs text-gray-500">
                      <div className="flex justify-between">
                        <span>Kullanım:</span>
                        <span>{integration.usage_count.toLocaleString()}</span>
                      </div>
                      {integration.last_sync && (
                        <div className="flex justify-between">
                          <span>Son Senkronizasyon:</span>
                          <span>{new Date(integration.last_sync).toLocaleDateString('tr-TR')}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span>Oluşturulma:</span>
                        <span>{new Date(integration.created_at).toLocaleDateString('tr-TR')}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 mt-4 pt-3 border-t">
                      <Button size="sm" className="flex-1">
                        <Settings className="h-3 w-3 mr-1" />
                        Yapılandır
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleTestIntegration(integration)}
                      >
                        <PlayCircle className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <MoreVertical className="h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {/* Add Integration Card */}
              <Card className="border-2 border-dashed border-gray-300 hover:border-gray-400 transition-colors cursor-pointer">
                <CardContent className="flex flex-col items-center justify-center h-48 text-gray-500">
                  <Plus className="h-8 w-8 mb-2" />
                  <p className="font-medium">Yeni Entegrasyon</p>
                  <p className="text-sm text-center">Sistem entegrasyonu ekleyin</p>
                </CardContent>
              </Card>
            </div>

            {/* Integration Categories */}
            <Card>
              <CardHeader>
                <CardTitle>Mevcut Entegrasyon Türleri</CardTitle>
                <CardDescription>
                  Sistem ile entegre edilebilecek servis türleri
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
                  {[
                    { type: "email", name: "E-posta", icon: Mail },
                    { type: "sms", name: "SMS", icon: Smartphone },
                    { type: "payment", name: "Ödeme", icon: CreditCard },
                    { type: "analytics", name: "Analitik", icon: BarChart },
                    { type: "backup", name: "Yedekleme", icon: HardDrive },
                    { type: "api", name: "API", icon: Code },
                    { type: "webhook", name: "Webhook", icon: Webhook },
                    { type: "monitoring", name: "İzleme", icon: Activity }
                  ].map(({ type, name, icon: IconComponent }) => (
                    <div key={type} className="text-center p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                        <IconComponent className="h-4 w-4 text-blue-600" />
                      </div>
                      <p className="text-xs font-medium">{name}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="advanced" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* System Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Server className="h-5 w-5" />
                  Sistem Bilgileri
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Uygulama Sürümü:</span>
                    <span className="font-medium">v2.1.4</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Veritabanı Sürümü:</span>
                    <span className="font-medium">PostgreSQL 14.2</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Node.js Sürümü:</span>
                    <span className="font-medium">18.17.0</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">İşletim Sistemi:</span>
                    <span className="font-medium">Ubuntu 20.04 LTS</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Uptime:</span>
                    <span className="font-medium">15 gün 3 saat</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Son Yeniden Başlatma:</span>
                    <span className="font-medium">16 Ocak 2024, 09:30</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Performance Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Performans Metrikleri
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-gray-600">CPU Kullanımı</span>
                      <span className="text-sm font-medium">24%</span>
                    </div>
                    <Progress value={24} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-gray-600">RAM Kullanımı</span>
                      <span className="text-sm font-medium">67%</span>
                    </div>
                    <Progress value={67} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-gray-600">Disk Kullanımı</span>
                      <span className="text-sm font-medium">43%</span>
                    </div>
                    <Progress value={43} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-gray-600">Ağ Trafiği</span>
                      <span className="text-sm font-medium">12%</span>
                    </div>
                    <Progress value={12} className="h-2" />
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t">
                  <div className="grid grid-cols-2 gap-4 text-xs text-gray-600">
                    <div>Ortalama Yanıt Süresi: <span className="font-medium">120ms</span></div>
                    <div>Aktif Bağlantılar: <span className="font-medium">47</span></div>
                    <div>Günlük İstekler: <span className="font-medium">2.4K</span></div>
                    <div>Hata Oranı: <span className="font-medium text-green-600">0.02%</span></div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Maintenance */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Sistem Bakımı
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Button className="w-full justify-start" variant="outline">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Önbellek Temizle
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <Database className="h-4 w-4 mr-2" />
                    Veritabanı Optimizasyonu
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <FileText className="h-4 w-4 mr-2" />
                    Log Dosyalarını Temizle
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <HardDrive className="h-4 w-4 mr-2" />
                    Manuel Yedek Oluştur
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <Activity className="h-4 w-4 mr-2" />
                    Sistem Sağlık Kontrolü
                  </Button>
                  <Button className="w-full justify-start" variant="destructive">
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Sistemi Yeniden Başlat
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Environment Variables */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Terminal className="h-5 w-5" />
                  Ortam Değişkenleri
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-gray-600">NODE_ENV:</span>
                    <span>production</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">PORT:</span>
                    <span>3000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">DATABASE_URL:</span>
                    <span>postgresql://***</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">REDIS_URL:</span>
                    <span>redis://***</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">JWT_SECRET:</span>
                    <span>***</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">SMTP_HOST:</span>
                    <span>smtp.gmail.com</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="audit" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Sistem Denetim Kayıtları
              </CardTitle>
              <CardDescription>
                Sistem ayarları değişiklik geçmişi ve denetim logları
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  {
                    timestamp: "2024-01-31T14:30:00Z",
                    user: "Sistem Yöneticisi",
                    action: "SMTP ayarları güncellendi",
                    details: "E-posta sunucu konfigürasyonu değiştirildi",
                    severity: "medium"
                  },
                  {
                    timestamp: "2024-01-30T09:15:00Z",
                    user: "Güvenlik Uzmanı",
                    action: "Şifre politikası güncellendi",
                    details: "Minimum şifre uzunluğu 6'dan 8'e çıkarıldı",
                    severity: "high"
                  },
                  {
                    timestamp: "2024-01-29T16:45:00Z",
                    user: "DevOps Engineer",
                    action: "Yedekleme sıklığı değiştirildi",
                    details: "Günlük yedekleme haftalık olarak değiştirildi",
                    severity: "low"
                  },
                  {
                    timestamp: "2024-01-28T11:20:00Z",
                    user: "Sistem Yöneticisi",
                    action: "Yeni entegrasyon eklendi",
                    details: "Twilio SMS servisi entegrasyonu kuruldu",
                    severity: "medium"
                  },
                  {
                    timestamp: "2024-01-27T13:00:00Z",
                    user: "Güvenlik Uzmanı",
                    action: "2FA zorunluluğu devre dışı bırakıldı",
                    details: "İki faktörlü kimlik doğrulama geçici olarak kapatıldı",
                    severity: "critical"
                  }
                ].map((log, index) => (
                  <div key={index} className="flex items-start gap-4 p-3 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm">{log.action}</span>
                        {getSeverityBadge(log.severity)}
                      </div>
                      <p className="text-sm text-gray-600">{log.details}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        <span>{log.user}</span>
                        <span>•</span>
                        <span>{new Date(log.timestamp).toLocaleString('tr-TR')}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Setting Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ayarı Düzenle</DialogTitle>
            <DialogDescription>
              {selectedSetting?.name} ayarını güncelleyin
            </DialogDescription>
          </DialogHeader>
          
          {selectedSetting && (
            <div className="space-y-4">
              <div>
                <Label className="text-sm text-gray-600">{selectedSetting.description}</Label>
                <div className="mt-2">
                  {renderSettingInput(selectedSetting, editValue, setEditValue)}
                </div>
                {selectedSetting.validation && (
                  <p className="text-xs text-gray-500 mt-1">
                    {selectedSetting.validation.message || 
                     `Min: ${selectedSetting.validation.min}, Max: ${selectedSetting.validation.max}`}
                  </p>
                )}
              </div>
              
              {selectedSetting.restart_required && (
                <div className="bg-orange-50 border border-orange-200 rounded p-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-orange-600" />
                    <span className="text-sm font-medium text-orange-900">Uyarı</span>
                  </div>
                  <p className="text-sm text-orange-700 mt-1">
                    Bu ayar değişikliği sistemin yeniden başlatılmasını gerektirir.
                  </p>
                </div>
              )}
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              İptal
            </Button>
            <Button onClick={handleSaveSetting}>
              <Save className="h-4 w-4 mr-2" />
              Kaydet
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Test Integration Dialog */}
      <Dialog open={isTestDialogOpen} onOpenChange={setIsTestDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Entegrasyon Testi</DialogTitle>
            <DialogDescription>
              {selectedIntegration?.name} entegrasyonunu test edin
            </DialogDescription>
          </DialogHeader>
          
          {selectedIntegration && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded p-3">
                <div className="flex items-center gap-2">
                  <Info className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-900">Test Bilgisi</span>
                </div>
                <p className="text-sm text-blue-700 mt-1">
                  Bu işlem {selectedIntegration.name} servisine test isteği gönderecektir.
                </p>
              </div>
              
              <div className="space-y-2">
                <Label>Test Mesajı (Opsiyonel)</Label>
                <Textarea placeholder="Test için özel mesaj girin..." rows={3} />
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsTestDialogOpen(false)}>
              İptal
            </Button>
            <Button>
              <PlayCircle className="h-4 w-4 mr-2" />
              Testi Çalıştır
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}