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
import { 
  Activity,
  Search,
  Filter,
  Download,
  Upload,
  Eye,
  Calendar,
  Clock,
  User,
  Users,
  Shield,
  Lock,
  Unlock,
  LogIn,
  LogOut,
  Edit,
  Trash2,
  Settings,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Info,
  FileText,
  Database,
  Globe,
  Smartphone,
  Monitor,
  MapPin,
  Wifi,
  Server,
  HardDrive,
  RefreshCw,
  Archive,
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart
} from "lucide-react"
import Link from "next/link"

interface ActivityLog {
  id: string
  timestamp: string
  userId?: string
  username?: string
  userFullName?: string
  action: string
  category: "authentication" | "user_management" | "data_access" | "system" | "security" | "permissions"
  severity: "info" | "warning" | "error" | "critical"
  description: string
  details?: Record<string, any>
  ipAddress: string
  userAgent?: string
  deviceType?: "desktop" | "mobile" | "tablet"
  location?: string
  sessionId?: string
  targetResource?: string
  targetId?: string
  success: boolean
  duration?: number
  metadata?: Record<string, any>
}

const mockActivityLogs: ActivityLog[] = [
  {
    id: "LOG-001",
    timestamp: "2024-01-22T10:30:00Z",
    userId: "USR-001",
    username: "admin",
    userFullName: "Sistem Yöneticisi",
    action: "user.login",
    category: "authentication",
    severity: "info",
    description: "Kullanıcı sisteme başarıyla giriş yaptı",
    details: { loginMethod: "password", rememberMe: true },
    ipAddress: "192.168.1.100",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    deviceType: "desktop",
    location: "İstanbul, Türkiye",
    sessionId: "sess_123456",
    success: true,
    duration: 1200
  },
  {
    id: "LOG-002",
    timestamp: "2024-01-22T10:25:00Z",
    userId: "USR-002",
    username: "ahmet.yilmaz",
    userFullName: "Ahmet Yılmaz",
    action: "current_accounts.create",
    category: "data_access",
    severity: "info",
    description: "Yeni cari hesap kaydı oluşturuldu",
    details: { 
      accountCode: "CH-2024-001", 
      accountName: "ABC Şirketi",
      accountType: "customer"
    },
    ipAddress: "192.168.1.105",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    deviceType: "desktop",
    location: "İstanbul, Türkiye",
    sessionId: "sess_789012",
    targetResource: "current_accounts",
    targetId: "CA-001",
    success: true,
    duration: 2500
  },
  {
    id: "LOG-003",
    timestamp: "2024-01-22T10:20:00Z",
    userId: "USR-004",
    username: "mehmet.ozkan",
    userFullName: "Mehmet Özkan",
    action: "user.failed_login",
    category: "authentication",
    severity: "warning",
    description: "Başarısız giriş denemesi - yanlış şifre",
    details: { attemptCount: 2, lockoutRemaining: 3 },
    ipAddress: "192.168.1.115",
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)",
    deviceType: "mobile",
    location: "Ankara, Türkiye",
    success: false,
    duration: 500
  },
  {
    id: "LOG-004",
    timestamp: "2024-01-22T10:15:00Z",
    userId: "USR-001",
    username: "admin",
    userFullName: "Sistem Yöneticisi",
    action: "user.role_assigned",
    category: "user_management",
    severity: "info",
    description: "Kullanıcıya yeni rol atandı",
    details: { 
      targetUser: "fatma.demir",
      oldRole: "employee", 
      newRole: "manager",
      reason: "Terfi"
    },
    ipAddress: "192.168.1.100",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    deviceType: "desktop",
    location: "İstanbul, Türkiye",
    sessionId: "sess_123456",
    targetResource: "users",
    targetId: "USR-004",
    success: true,
    duration: 1800
  },
  {
    id: "LOG-005",
    timestamp: "2024-01-22T10:10:00Z",
    userId: "USR-003",
    username: "ayse.kaya",
    userFullName: "Ayşe Kaya",
    action: "personnel.export",
    category: "data_access",
    severity: "info",
    description: "Personel verileri dışa aktarıldı",
    details: { 
      format: "excel", 
      recordCount: 25,
      filters: { department: "Mühendislik" }
    },
    ipAddress: "192.168.1.110",
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
    deviceType: "desktop",
    location: "İstanbul, Türkiye",
    sessionId: "sess_345678",
    targetResource: "personnel",
    success: true,
    duration: 5200
  },
  {
    id: "LOG-006",
    timestamp: "2024-01-22T10:05:00Z",
    action: "system.backup_failed",
    category: "system",
    severity: "error",
    description: "Sistem yedekleme işlemi başarısız oldu",
    details: { 
      backupType: "full",
      error: "Disk alanı yetersiz",
      failedFiles: 3
    },
    ipAddress: "127.0.0.1",
    targetResource: "system",
    success: false,
    duration: 30000
  },
  {
    id: "LOG-007",
    timestamp: "2024-01-22T10:00:00Z",
    userId: "USR-005",
    username: "fatma.demir",
    userFullName: "Fatma Demir",
    action: "user.account_locked",
    category: "security",
    severity: "critical",
    description: "Çok fazla başarısız giriş nedeniyle hesap kilitlendi",
    details: { 
      failedAttempts: 5,
      lockDuration: 3600,
      lastFailedIP: "192.168.1.120"
    },
    ipAddress: "192.168.1.120",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    deviceType: "desktop",
    location: "İzmir, Türkiye",
    targetResource: "users",
    targetId: "USR-005",
    success: false,
    duration: 0
  },
  {
    id: "LOG-008",
    timestamp: "2024-01-22T09:55:00Z",
    userId: "USR-002",
    username: "ahmet.yilmaz",
    userFullName: "Ahmet Yılmaz",
    action: "laboratory.result_approved",
    category: "data_access",
    severity: "info",
    description: "Laboratuvar sonucu onaylandı",
    details: { 
      sampleId: "LAB-2024-001",
      testType: "Kalite Kontrolü",
      result: "Uygun"
    },
    ipAddress: "192.168.1.105",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    deviceType: "desktop",
    location: "İstanbul, Türkiye",
    sessionId: "sess_789012",
    targetResource: "laboratory",
    targetId: "LAB-001",
    success: true,
    duration: 3200
  },
  {
    id: "LOG-009",
    timestamp: "2024-01-22T09:50:00Z",
    userId: "USR-001",
    username: "admin",
    userFullName: "Sistem Yöneticisi",
    action: "system.settings_changed",
    category: "system",
    severity: "warning",
    description: "Sistem ayarları değiştirildi",
    details: { 
      setting: "session_timeout",
      oldValue: 3600,
      newValue: 7200,
      reason: "Kullanıcı talebi"
    },
    ipAddress: "192.168.1.100",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    deviceType: "desktop",
    location: "İstanbul, Türkiye",
    sessionId: "sess_123456",
    targetResource: "system",
    success: true,
    duration: 1500
  },
  {
    id: "LOG-010",
    timestamp: "2024-01-22T09:45:00Z",
    userId: "USR-006",
    username: "can.ozturk",
    userFullName: "Can Öztürk",
    action: "user.logout",
    category: "authentication",
    severity: "info",
    description: "Kullanıcı sistemden çıkış yaptı",
    details: { logoutType: "manual", sessionDuration: 7200 },
    ipAddress: "192.168.1.125",
    userAgent: "Mozilla/5.0 (iPad; CPU OS 15_0 like Mac OS X) AppleWebKit/605.1.15",
    deviceType: "tablet",
    location: "Bursa, Türkiye",
    sessionId: "sess_901234",
    success: true,
    duration: 200
  }
]

const getActionIcon = (action: string) => {
  if (action.includes('login')) return <LogIn className="h-4 w-4 text-green-600" />
  if (action.includes('logout')) return <LogOut className="h-4 w-4 text-blue-600" />
  if (action.includes('create')) return <FileText className="h-4 w-4 text-green-600" />
  if (action.includes('edit') || action.includes('update')) return <Edit className="h-4 w-4 text-orange-600" />
  if (action.includes('delete')) return <Trash2 className="h-4 w-4 text-red-600" />
  if (action.includes('export')) return <Download className="h-4 w-4 text-blue-600" />
  if (action.includes('import')) return <Upload className="h-4 w-4 text-purple-600" />
  if (action.includes('locked')) return <Lock className="h-4 w-4 text-red-600" />
  if (action.includes('unlocked')) return <Unlock className="h-4 w-4 text-green-600" />
  if (action.includes('role') || action.includes('permission')) return <Shield className="h-4 w-4 text-purple-600" />
  if (action.includes('system') || action.includes('settings')) return <Settings className="h-4 w-4 text-gray-600" />
  if (action.includes('backup')) return <Archive className="h-4 w-4 text-blue-600" />
  return <Activity className="h-4 w-4 text-gray-600" />
}

const getCategoryIcon = (category: string) => {
  switch (category) {
    case "authentication": return <LogIn className="h-4 w-4 text-green-600" />
    case "user_management": return <Users className="h-4 w-4 text-blue-600" />
    case "data_access": return <Database className="h-4 w-4 text-purple-600" />
    case "system": return <Server className="h-4 w-4 text-gray-600" />
    case "security": return <Shield className="h-4 w-4 text-red-600" />
    case "permissions": return <Lock className="h-4 w-4 text-orange-600" />
    default: return <Activity className="h-4 w-4" />
  }
}

const getSeverityBadge = (severity: string) => {
  const variants = {
    info: "default",
    warning: "secondary",
    error: "destructive",
    critical: "destructive"
  } as const
  
  const labels = {
    info: "Bilgi",
    warning: "Uyarı",
    error: "Hata",
    critical: "Kritik"
  }
  
  const icons = {
    info: <Info className="h-3 w-3" />,
    warning: <AlertTriangle className="h-3 w-3" />,
    error: <XCircle className="h-3 w-3" />,
    critical: <AlertTriangle className="h-3 w-3" />
  }
  
  return (
    <Badge variant={variants[severity as keyof typeof variants] || "outline"} className="flex items-center gap-1">
      {icons[severity as keyof typeof icons]}
      {labels[severity as keyof typeof labels] || severity}
    </Badge>
  )
}

const getDeviceIcon = (deviceType?: string) => {
  switch (deviceType) {
    case "desktop": return <Monitor className="h-3 w-3" />
    case "mobile": return <Smartphone className="h-3 w-3" />
    case "tablet": return <Smartphone className="h-3 w-3" />
    default: return <Globe className="h-3 w-3" />
  }
}

export default function ActivityLogsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [selectedSeverity, setSelectedSeverity] = useState<string>("all")
  const [selectedUser, setSelectedUser] = useState<string>("all")
  const [dateRange, setDateRange] = useState<string>("today")
  const [selectedLog, setSelectedLog] = useState<ActivityLog | null>(null)
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<"logs" | "stats" | "realtime">("logs")

  const filteredLogs = mockActivityLogs.filter(log => {
    const matchesSearch = log.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         log.username?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === "all" || log.category === selectedCategory
    const matchesSeverity = selectedSeverity === "all" || log.severity === selectedSeverity
    const matchesUser = selectedUser === "all" || log.userId === selectedUser
    
    return matchesSearch && matchesCategory && matchesSeverity && matchesUser
  })

  const categories = Array.from(new Set(mockActivityLogs.map(log => log.category))).sort()
  const users = Array.from(new Set(mockActivityLogs.map(log => log.userId).filter(Boolean))).sort()

  const logStats = {
    totalLogs: mockActivityLogs.length,
    todayLogs: mockActivityLogs.filter(log => {
      const today = new Date().toDateString()
      return new Date(log.timestamp).toDateString() === today
    }).length,
    errorLogs: mockActivityLogs.filter(log => log.severity === "error" || log.severity === "critical").length,
    authenticationLogs: mockActivityLogs.filter(log => log.category === "authentication").length,
    systemLogs: mockActivityLogs.filter(log => log.category === "system").length,
    securityLogs: mockActivityLogs.filter(log => log.category === "security").length,
    uniqueUsers: new Set(mockActivityLogs.map(log => log.userId).filter(Boolean)).size,
    avgDuration: Math.round(mockActivityLogs.filter(log => log.duration).reduce((acc, log) => acc + (log.duration || 0), 0) / mockActivityLogs.filter(log => log.duration).length)
  }

  const handleLogDetail = (log: ActivityLog) => {
    setSelectedLog(log)
    setIsDetailDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Aktivite Logları</h1>
          <p className="text-gray-600 mt-1">
            Sistem aktivitelerini ve kullanıcı işlemlerini takip edin
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Yenile
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Logları İndir
          </Button>
          <Button variant="outline">
            <Archive className="h-4 w-4 mr-2" />
            Arşivle
          </Button>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "logs" | "stats" | "realtime")}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="logs">Aktivite Logları</TabsTrigger>
          <TabsTrigger value="stats">İstatistikler</TabsTrigger>
          <TabsTrigger value="realtime">Canlı İzleme</TabsTrigger>
        </TabsList>
        
        <TabsContent value="logs" className="space-y-6">
          {/* Log Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Toplam Log</p>
                    <p className="text-2xl font-bold text-blue-600">{logStats.totalLogs}</p>
                    <p className="text-xs text-gray-500 mt-1">Tüm aktiviteler</p>
                  </div>
                  <Activity className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Bugün</p>
                    <p className="text-2xl font-bold text-green-600">{logStats.todayLogs}</p>
                    <p className="text-xs text-gray-500 mt-1">Günlük aktivite</p>
                  </div>
                  <Calendar className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Hata/Kritik</p>
                    <p className="text-2xl font-bold text-red-600">{logStats.errorLogs}</p>
                    <p className="text-xs text-gray-500 mt-1">Dikkat gerekli</p>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-red-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Aktif Kullanıcı</p>
                    <p className="text-2xl font-bold text-purple-600">{logStats.uniqueUsers}</p>
                    <p className="text-xs text-gray-500 mt-1">Benzersiz kullanıcı</p>
                  </div>
                  <Users className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Additional Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Kimlik Doğrulama</p>
                    <p className="text-2xl font-bold text-green-600">{logStats.authenticationLogs}</p>
                    <p className="text-xs text-gray-500 mt-1">Giriş/çıkış işlemleri</p>
                  </div>
                  <LogIn className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Sistem Logları</p>
                    <p className="text-2xl font-bold text-gray-600">{logStats.systemLogs}</p>
                    <p className="text-xs text-gray-500 mt-1">Sistem işlemleri</p>
                  </div>
                  <Server className="h-8 w-8 text-gray-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Güvenlik</p>
                    <p className="text-2xl font-bold text-red-600">{logStats.securityLogs}</p>
                    <p className="text-xs text-gray-500 mt-1">Güvenlik olayları</p>
                  </div>
                  <Shield className="h-8 w-8 text-red-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <Search className="h-4 w-4 text-gray-500" />
                  <Input
                    placeholder="Kullanıcı, işlem, açıklama ara..."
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
                      <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={selectedSeverity} onValueChange={setSelectedSeverity}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Önem Seviyesi" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tüm Seviyeler</SelectItem>
                    <SelectItem value="info">Bilgi</SelectItem>
                    <SelectItem value="warning">Uyarı</SelectItem>
                    <SelectItem value="error">Hata</SelectItem>
                    <SelectItem value="critical">Kritik</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={selectedUser} onValueChange={setSelectedUser}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Kullanıcı" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tüm Kullanıcılar</SelectItem>
                    {users.map(userId => (
                      <SelectItem key={userId} value={userId || ''}>{userId}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={dateRange} onValueChange={setDateRange}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Tarih Aralığı" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="today">Bugün</SelectItem>
                    <SelectItem value="week">Bu Hafta</SelectItem>
                    <SelectItem value="month">Bu Ay</SelectItem>
                    <SelectItem value="all">Tüm Zamanlar</SelectItem>
                  </SelectContent>
                </Select>

                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-2" />
                  Filtrele
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Activity Logs List */}
          <div className="space-y-4">
            {filteredLogs.map((log) => (
              <Card key={log.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          log.success ? 'bg-green-100' : 'bg-red-100'
                        }`}>
                          {getActionIcon(log.action)}
                        </div>
                        <div className="flex items-center gap-2">
                          {getCategoryIcon(log.category)}
                          {getSeverityBadge(log.severity)}
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg text-gray-900">{log.description}</h3>
                          <Badge variant="outline" className="text-xs">
                            {log.action}
                          </Badge>
                          {log.success ? (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-600" />
                          )}
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(log.timestamp).toLocaleString('tr-TR')}
                          </div>
                          <div className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {log.userFullName || 'Sistem'}
                          </div>
                          <div className="flex items-center gap-1">
                            <Globe className="h-3 w-3" />
                            {log.ipAddress}
                          </div>
                          <div className="flex items-center gap-1">
                            {getDeviceIcon(log.deviceType)}
                            {log.deviceType || 'Bilinmiyor'}
                          </div>
                        </div>

                        {log.location && (
                          <div className="text-sm text-gray-600 mb-2">
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              <span className="font-medium">Konum:</span> {log.location}
                            </span>
                          </div>
                        )}

                        {log.targetResource && (
                          <div className="text-sm text-gray-600 mb-2">
                            <span className="font-medium">Hedef:</span> {log.targetResource}
                            {log.targetId && ` (${log.targetId})`}
                          </div>
                        )}

                        {log.duration && (
                          <div className="text-sm text-gray-600">
                            <span className="font-medium">Süre:</span> {log.duration}ms
                          </div>
                        )}

                        {log.details && Object.keys(log.details).length > 0 && (
                          <div className="text-sm text-gray-600 mt-2">
                            <span className="font-medium">Detaylar:</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {Object.entries(log.details).slice(0, 3).map(([key, value]) => (
                                <Badge key={key} variant="outline" className="text-xs">
                                  {key}: {String(value)}
                                </Badge>
                              ))}
                              {Object.keys(log.details).length > 3 && (
                                <Badge variant="outline" className="text-xs">
                                  +{Object.keys(log.details).length - 3} daha...
                                </Badge>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleLogDetail(log)}>
                        <Eye className="h-4 w-4 mr-2" />
                        Detay
                      </Button>
                      <Button variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        İndir
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredLogs.length === 0 && (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg font-medium text-gray-900 mb-2">Aktivite logu bulunamadı</p>
                  <p className="text-gray-600">
                    Arama kriterlerinizi değiştirin veya tarih aralığını genişletin.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
        
        <TabsContent value="stats" className="space-y-6">
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Kategori Dağılımı
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {categories.map(category => {
                    const count = mockActivityLogs.filter(log => log.category === category).length
                    const percentage = Math.round((count / mockActivityLogs.length) * 100)
                    return (
                      <div key={category} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {getCategoryIcon(category)}
                          <span className="text-sm capitalize">{category}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full" 
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium w-12">{count}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Günlük Trend
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <p className="text-3xl font-bold text-green-600">{logStats.todayLogs}</p>
                  <p className="text-sm text-gray-500">Bugünkü aktivite</p>
                  <div className="mt-4 flex items-center justify-center gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span>Başarılı</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <span>Başarısız</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Performans
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <p className="text-3xl font-bold text-blue-600">{logStats.avgDuration}</p>
                  <p className="text-sm text-gray-500">Ortalama süre (ms)</p>
                  <div className="mt-4 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>En hızlı:</span>
                      <span className="font-medium">200ms</span>
                    </div>
                    <div className="flex justify-between">
                      <span>En yavaş:</span>
                      <span className="font-medium">30000ms</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="realtime" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Canlı Aktivite İzleme
              </CardTitle>
              <CardDescription>
                Sistem aktivitelerini gerçek zamanlı olarak izleyin
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Activity className="h-16 w-16 text-gray-400 mx-auto mb-4 animate-pulse" />
                <p className="text-lg font-medium text-gray-900 mb-2">Canlı İzleme Aktif</p>
                <p className="text-gray-600">
                  Yeni aktiviteler gerçek zamanlı olarak burada görünecek
                </p>
                <Button className="mt-4">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Bağlantıyı Yenile
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Log Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Aktivite Log Detayı
            </DialogTitle>
          </DialogHeader>
          
          {selectedLog && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Log ID</Label>
                    <p className="text-sm">{selectedLog.id}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Zaman</Label>
                    <p className="text-sm">{new Date(selectedLog.timestamp).toLocaleString('tr-TR')}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Kullanıcı</Label>
                    <p className="text-sm">{selectedLog.userFullName || 'Sistem'}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">İşlem</Label>
                    <p className="text-sm">{selectedLog.action}</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Kategori</Label>
                    <p className="text-sm capitalize">{selectedLog.category}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Önem Seviyesi</Label>
                    <div className="mt-1">
                      {getSeverityBadge(selectedLog.severity)}
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Durum</Label>
                    <div className="flex items-center gap-2 mt-1">
                      {selectedLog.success ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-600" />
                      )}
                      <span className="text-sm">{selectedLog.success ? 'Başarılı' : 'Başarısız'}</span>
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">IP Adresi</Label>
                    <p className="text-sm">{selectedLog.ipAddress}</p>
                  </div>
                </div>
              </div>
              
              <div>
                <Label className="text-sm font-medium text-gray-600">Açıklama</Label>
                <p className="text-sm mt-1">{selectedLog.description}</p>
              </div>
              
              {selectedLog.details && (
                <div>
                  <Label className="text-sm font-medium text-gray-600">Detaylı Bilgiler</Label>
                  <div className="mt-2 bg-gray-50 rounded-lg p-4">
                    <pre className="text-xs text-gray-700 whitespace-pre-wrap">
                      {JSON.stringify(selectedLog.details, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
              
              {selectedLog.userAgent && (
                <div>
                  <Label className="text-sm font-medium text-gray-600">User Agent</Label>
                  <p className="text-xs text-gray-500 mt-1">{selectedLog.userAgent}</p>
                </div>
              )}
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailDialogOpen(false)}>
              Kapat
            </Button>
            <Button>
              <Download className="h-4 w-4 mr-2" />
              JSON İndir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Hızlı İşlemler
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-24 flex-col gap-2">
              <Archive className="h-8 w-8 text-blue-600" />
              <span className="text-sm">Logları Arşivle</span>
            </Button>
            <Button variant="outline" className="h-24 flex-col gap-2">
              <AlertTriangle className="h-8 w-8 text-orange-600" />
              <span className="text-sm">Güvenlik Analizi</span>
            </Button>
            <Button variant="outline" className="h-24 flex-col gap-2">
              <BarChart3 className="h-8 w-8 text-green-600" />
              <span className="text-sm">Detaylı Rapor</span>
            </Button>
            <Button variant="outline" className="h-24 flex-col gap-2">
              <Settings className="h-8 w-8 text-purple-600" />
              <span className="text-sm">Log Ayarları</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}