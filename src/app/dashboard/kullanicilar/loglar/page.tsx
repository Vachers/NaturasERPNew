"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { 
  Activity,
  Shield,
  Eye,
  Edit,
  Trash2,
  LogIn,
  LogOut,
  Key,
  Lock,
  Unlock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  User,
  Globe,
  Smartphone,
  Monitor,
  Server,
  Database,
  Settings,
  FileText,
  Download,
  Filter,
  Search,
  Calendar as CalendarIcon,
  TrendingUp,
  Users,
  BarChart3
} from "lucide-react"
import { format } from "date-fns"
import { tr } from "date-fns/locale"

interface ActivityLog {
  id: string
  userId: string
  userName: string
  userEmail: string
  action: string
  category: "auth" | "data" | "system" | "security" | "user_management" | "access"
  resource?: string
  details: string
  ipAddress: string
  userAgent: string
  deviceType: "desktop" | "mobile" | "tablet" | "api"
  timestamp: string
  status: "success" | "failed" | "warning" | "info"
  severity: "low" | "medium" | "high" | "critical"
  sessionId?: string
  location?: string
  riskScore: number
}

const mockActivityLogs: ActivityLog[] = [
  {
    id: "LOG-001",
    userId: "USR-001",
    userName: "Sistem Yöneticisi",
    userEmail: "admin@company.com",
    action: "Kullanıcı Oluşturdu",
    category: "user_management",
    resource: "User: mehmet.yilmaz",
    details: "Yeni kullanıcı hesabı oluşturuldu - Mehmet Yılmaz",
    ipAddress: "192.168.1.100",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    deviceType: "desktop",
    timestamp: "2024-01-21T14:30:00Z",
    status: "success",
    severity: "medium",
    sessionId: "sess_abc123",
    location: "İstanbul, TR",
    riskScore: 2
  },
  {
    id: "LOG-002",
    userId: "USR-003",
    userName: "Fatma Kaya",
    userEmail: "fatma.kaya@company.com",
    action: "Başarısız Giriş",
    category: "auth",
    details: "Yanlış şifre - 3. deneme",
    ipAddress: "192.168.1.110",
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
    deviceType: "desktop",
    timestamp: "2024-01-21T13:45:00Z",
    status: "failed",
    severity: "high",
    sessionId: "sess_def456",
    location: "İstanbul, TR",
    riskScore: 7
  },
  {
    id: "LOG-003",
    userId: "USR-002",
    userName: "Mehmet Yılmaz",
    userEmail: "mehmet.yilmaz@company.com",
    action: "Rapor İndirdi",
    category: "data",
    resource: "Production Report - January 2024",
    details: "Aylık üretim raporu indirildi (PDF, 2.3MB)",
    ipAddress: "192.168.1.105",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    deviceType: "desktop",
    timestamp: "2024-01-21T12:20:00Z",
    status: "success",
    severity: "low",
    sessionId: "sess_ghi789",
    location: "İstanbul, TR",
    riskScore: 1
  },
  {
    id: "LOG-004",
    userId: "USR-004",
    userName: "Ali Demir",
    userEmail: "ali.demir@company.com",
    action: "Hesap Kilitlendi",
    category: "security",
    details: "Çok fazla başarısız giriş denemesi nedeniyle hesap otomatik kilitlendi",
    ipAddress: "192.168.1.115",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    deviceType: "desktop",
    timestamp: "2024-01-21T11:15:00Z",
    status: "warning",
    severity: "critical",
    sessionId: "sess_jkl012",
    location: "İstanbul, TR",
    riskScore: 9
  },
  {
    id: "LOG-005",
    userId: "USR-007",
    userName: "Cem Yurt",
    userEmail: "cem.yurt@company.com",
    action: "Stok Güncelledi",
    category: "data",
    resource: "Inventory Item: ITM-5467",
    details: "Polimer Hammadde A stok miktarı güncellendi: 150 → 120 kg",
    ipAddress: "192.168.1.120",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    deviceType: "desktop",
    timestamp: "2024-01-21T10:30:00Z",
    status: "success",
    severity: "medium",
    sessionId: "sess_mno345",
    location: "İstanbul, TR",
    riskScore: 3
  },
  {
    id: "LOG-006",
    userId: "USR-005",
    userName: "Ayşe Özkan",
    userEmail: "ayse.ozkan@company.com",
    action: "İlk Giriş",
    category: "auth",
    details: "E-posta doğrulanarak ilk kez sisteme giriş yapıldı",
    ipAddress: "192.168.1.130",
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15",
    deviceType: "mobile",
    timestamp: "2024-01-21T09:45:00Z",
    status: "success",
    severity: "low",
    sessionId: "sess_pqr678",
    location: "İstanbul, TR",
    riskScore: 2
  },
  {
    id: "LOG-007",
    userId: "USR-001",
    userName: "Sistem Yöneticisi",
    userEmail: "admin@company.com",
    action: "Sistem Ayarları Değişti",
    category: "system",
    resource: "System Configuration",
    details: "Otomatik yedekleme zamanı güncellendi: 02:00 → 03:00",
    ipAddress: "192.168.1.100",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    deviceType: "desktop",
    timestamp: "2024-01-21T08:15:00Z",
    status: "success",
    severity: "high",
    sessionId: "sess_stu901",
    location: "İstanbul, TR",
    riskScore: 5
  },
  {
    id: "LOG-008",
    userId: "USR-008",
    userName: "Seda Koç",
    userEmail: "seda.koc@company.com",
    action: "API Erişimi",
    category: "access",
    resource: "Shipment API v1/shipments",
    details: "REST API üzerinden sevkiyat listesi alındı",
    ipAddress: "192.168.1.125",
    userAgent: "PostmanRuntime/7.29.2",
    deviceType: "api",
    timestamp: "2024-01-21T07:30:00Z",
    status: "success",
    severity: "low",
    sessionId: "api_vwx234",
    location: "İstanbul, TR",
    riskScore: 1
  }
]

const getCategoryIcon = (category: string) => {
  switch (category) {
    case "auth": return <LogIn className="h-4 w-4 text-blue-600" />
    case "data": return <Database className="h-4 w-4 text-green-600" />
    case "system": return <Settings className="h-4 w-4 text-purple-600" />
    case "security": return <Shield className="h-4 w-4 text-red-600" />
    case "user_management": return <Users className="h-4 w-4 text-orange-600" />
    case "access": return <Key className="h-4 w-4 text-gray-600" />
    default: return <Activity className="h-4 w-4 text-gray-600" />
  }
}

const getCategoryBadge = (category: string) => {
  const variants = {
    auth: "default",
    data: "secondary",
    system: "outline",
    security: "destructive",
    user_management: "secondary",
    access: "outline"
  } as const
  
  const labels = {
    auth: "Kimlik Doğrulama",
    data: "Veri İşlem",
    system: "Sistem",
    security: "Güvenlik",
    user_management: "Kullanıcı Yönetimi",
    access: "Erişim"
  }
  
  return (
    <Badge variant={variants[category as keyof typeof variants] || "outline"}>
      {labels[category as keyof typeof labels] || category}
    </Badge>
  )
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case "success": return <CheckCircle className="h-4 w-4 text-green-600" />
    case "failed": return <XCircle className="h-4 w-4 text-red-600" />
    case "warning": return <AlertTriangle className="h-4 w-4 text-yellow-600" />
    case "info": return <Clock className="h-4 w-4 text-blue-600" />
    default: return <Clock className="h-4 w-4 text-gray-600" />
  }
}

const getStatusBadge = (status: string) => {
  switch (status) {
    case "success": return <Badge variant="default">Başarılı</Badge>
    case "failed": return <Badge variant="destructive">Başarısız</Badge>
    case "warning": return <Badge variant="secondary">Uyarı</Badge>
    case "info": return <Badge variant="outline">Bilgi</Badge>
    default: return <Badge variant="outline">Bilinmeyen</Badge>
  }
}

const getSeverityBadge = (severity: string) => {
  switch (severity) {
    case "low": return <Badge variant="outline">Düşük</Badge>
    case "medium": return <Badge variant="secondary">Orta</Badge>
    case "high": return <Badge variant="secondary">Yüksek</Badge>
    case "critical": return <Badge variant="destructive">Kritik</Badge>
    default: return <Badge variant="outline">Bilinmeyen</Badge>
  }
}

const getDeviceIcon = (deviceType: string) => {
  switch (deviceType) {
    case "desktop": return <Monitor className="h-4 w-4" />
    case "mobile": return <Smartphone className="h-4 w-4" />
    case "tablet": return <Smartphone className="h-4 w-4" />
    case "api": return <Server className="h-4 w-4" />
    default: return <Monitor className="h-4 w-4" />
  }
}

const getRiskColor = (riskScore: number) => {
  if (riskScore <= 3) return "text-green-600"
  if (riskScore <= 6) return "text-yellow-600"
  if (riskScore <= 8) return "text-orange-600"
  return "text-red-600"
}

export default function ActivityLogsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedSeverity, setSelectedSeverity] = useState<string>("all")
  const [selectedUser, setSelectedUser] = useState<string>("all")
  const [dateFrom, setDateFrom] = useState<Date>()
  const [dateTo, setDateTo] = useState<Date>()
  const [sortBy, setSortBy] = useState("timestamp")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")

  const filteredLogs = mockActivityLogs.filter(log => {
    const matchesSearch = log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         log.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         log.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         log.userEmail.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === "all" || log.category === selectedCategory
    const matchesStatus = selectedStatus === "all" || log.status === selectedStatus
    const matchesSeverity = selectedSeverity === "all" || log.severity === selectedSeverity
    const matchesUser = selectedUser === "all" || log.userId === selectedUser
    
    let matchesDateRange = true
    if (dateFrom) {
      matchesDateRange = new Date(log.timestamp) >= dateFrom
    }
    if (dateTo && matchesDateRange) {
      matchesDateRange = new Date(log.timestamp) <= dateTo
    }
    
    return matchesSearch && matchesCategory && matchesStatus && matchesSeverity && matchesUser && matchesDateRange
  })

  const sortedLogs = [...filteredLogs].sort((a, b) => {
    let comparison = 0
    
    switch (sortBy) {
      case "timestamp":
        comparison = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        break
      case "user":
        comparison = a.userName.localeCompare(b.userName, 'tr')
        break
      case "action":
        comparison = a.action.localeCompare(b.action, 'tr')
        break
      case "severity":
        const severityOrder = { low: 1, medium: 2, high: 3, critical: 4 }
        comparison = severityOrder[a.severity as keyof typeof severityOrder] - severityOrder[b.severity as keyof typeof severityOrder]
        break
      case "riskScore":
        comparison = a.riskScore - b.riskScore
        break
      default:
        comparison = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    }
    
    return sortOrder === "desc" ? -comparison : comparison
  })

  const uniqueUsers = Array.from(new Set(mockActivityLogs.map(log => log.userId)))
    .map(userId => {
      const log = mockActivityLogs.find(l => l.userId === userId)
      return log ? { id: userId, name: log.userName, email: log.userEmail } : null
    })
    .filter(Boolean)

  const logStats = {
    totalLogs: mockActivityLogs.length,
    successLogs: mockActivityLogs.filter(l => l.status === "success").length,
    failedLogs: mockActivityLogs.filter(l => l.status === "failed").length,
    warningLogs: mockActivityLogs.filter(l => l.status === "warning").length,
    criticalLogs: mockActivityLogs.filter(l => l.severity === "critical").length,
    highRiskLogs: mockActivityLogs.filter(l => l.riskScore >= 7).length,
    uniqueUsers: uniqueUsers.length,
    avgRiskScore: Math.round(mockActivityLogs.reduce((sum, log) => sum + log.riskScore, 0) / mockActivityLogs.length * 10) / 10
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Aktivite Logları</h1>
          <p className="text-gray-600 mt-1">
            Kullanıcı aktiviteleri ve sistem olaylarını izleyin
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Logs
          </Button>
          <Button variant="outline">
            <BarChart3 className="h-4 w-4 mr-2" />
            Analiz Raporu
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Log</p>
                <p className="text-2xl font-bold text-gray-900">{logStats.totalLogs}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {logStats.successLogs} başarılı
                </p>
              </div>
              <Activity className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Güvenlik Olayları</p>
                <p className="text-2xl font-bold text-red-600">{logStats.criticalLogs}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Kritik seviye
                </p>
              </div>
              <Shield className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Risk Skoru</p>
                <p className={`text-2xl font-bold ${getRiskColor(logStats.avgRiskScore)}`}>
                  {logStats.avgRiskScore}/10
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Ortalama risk
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Aktif Kullanıcı</p>
                <p className="text-2xl font-bold text-purple-600">{logStats.uniqueUsers}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Son 24 saat
                </p>
              </div>
              <Users className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            <div className="col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Eylem, kullanıcı, detay ara..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger>
                <SelectValue placeholder="Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Kategoriler</SelectItem>
                <SelectItem value="auth">Kimlik Doğrulama</SelectItem>
                <SelectItem value="data">Veri İşlem</SelectItem>
                <SelectItem value="system">Sistem</SelectItem>
                <SelectItem value="security">Güvenlik</SelectItem>
                <SelectItem value="user_management">Kullanıcı Yönetimi</SelectItem>
                <SelectItem value="access">Erişim</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Durum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                <SelectItem value="success">Başarılı</SelectItem>
                <SelectItem value="failed">Başarısız</SelectItem>
                <SelectItem value="warning">Uyarı</SelectItem>
                <SelectItem value="info">Bilgi</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedSeverity} onValueChange={setSelectedSeverity}>
              <SelectTrigger>
                <SelectValue placeholder="Önem" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Seviyeler</SelectItem>
                <SelectItem value="critical">Kritik</SelectItem>
                <SelectItem value="high">Yüksek</SelectItem>
                <SelectItem value="medium">Orta</SelectItem>
                <SelectItem value="low">Düşük</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedUser} onValueChange={setSelectedUser}>
              <SelectTrigger>
                <SelectValue placeholder="Kullanıcı" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Kullanıcılar</SelectItem>
                {uniqueUsers.map(user => user && (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-4 mt-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Tarih Aralığı:</span>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateFrom ? format(dateFrom, "dd.MM.yyyy", { locale: tr }) : "Başlangıç"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={dateFrom}
                    onSelect={setDateFrom}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <span>-</span>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateTo ? format(dateTo, "dd.MM.yyyy", { locale: tr }) : "Bitiş"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={dateTo}
                    onSelect={setDateTo}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Sıralama" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="timestamp">Tarih/Saat</SelectItem>
                <SelectItem value="user">Kullanıcı</SelectItem>
                <SelectItem value="action">Eylem</SelectItem>
                <SelectItem value="severity">Önem Seviyesi</SelectItem>
                <SelectItem value="riskScore">Risk Skoru</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
            >
              {sortOrder === "desc" ? "↓ Azalan" : "↑ Artan"}
            </Button>

            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filtrele ({filteredLogs.length})
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Activity Logs Table */}
      <Card>
        <CardHeader>
          <CardTitle>Aktivite Logları ({sortedLogs.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Zaman</TableHead>
                <TableHead>Kullanıcı</TableHead>
                <TableHead>Eylem</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>Durum</TableHead>
                <TableHead>Risk</TableHead>
                <TableHead>Cihaz</TableHead>
                <TableHead>İşlemler</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedLogs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell>
                    <div className="text-sm">
                      <div className="font-medium">
                        {format(new Date(log.timestamp), "dd.MM.yyyy", { locale: tr })}
                      </div>
                      <div className="text-gray-600">
                        {format(new Date(log.timestamp), "HH:mm:ss", { locale: tr })}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">
                          {log.userName.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium text-sm">{log.userName}</div>
                        <div className="text-xs text-gray-600">{log.userEmail}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium text-sm">{log.action}</div>
                      <div className="text-xs text-gray-600 max-w-48 truncate">
                        {log.details}
                      </div>
                      {log.resource && (
                        <div className="text-xs text-blue-600 mt-1">
                          {log.resource}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getCategoryIcon(log.category)}
                      {getCategoryBadge(log.category)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(log.status)}
                      {getStatusBadge(log.status)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className={`font-bold ${getRiskColor(log.riskScore)}`}>
                        {log.riskScore}/10
                      </span>
                      {getSeverityBadge(log.severity)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getDeviceIcon(log.deviceType)}
                      <div className="text-sm">
                        <div>{log.deviceType}</div>
                        <div className="text-xs text-gray-600">{log.location}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {sortedLogs.length === 0 && (
            <div className="text-center py-8">
              <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">Log bulunamadı</p>
              <p className="text-gray-600">
                Arama kriterlerinizi değiştirin veya tarih aralığını genişletin.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}