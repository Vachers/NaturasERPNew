"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  Settings,
  Database,
  Shield,
  Users,
  Activity,
  Server,
  HardDrive,
  Cpu,
  MemoryStick,
  Network,
  Lock,
  Key,
  FileText,
  Bell,
  Monitor,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  Download,
  RefreshCw,
  Power,
  Zap,
  Globe,
  Archive
} from "lucide-react"
import Link from "next/link"

interface SystemMetric {
  name: string
  value: number
  unit: string
  status: "good" | "warning" | "critical"
  threshold: number
}

interface SystemService {
  name: string
  status: "running" | "stopped" | "error" | "maintenance"
  uptime: string
  cpu: number
  memory: number
  description: string
}

const mockSystemMetrics: SystemMetric[] = [
  { name: "CPU Kullanımı", value: 45, unit: "%", status: "good", threshold: 80 },
  { name: "Bellek Kullanımı", value: 62, unit: "%", status: "good", threshold: 85 },
  { name: "Disk Kullanımı", value: 78, unit: "%", status: "warning", threshold: 85 },
  { name: "Ağ Trafiği", value: 234, unit: "MB/s", status: "good", threshold: 500 },
  { name: "Aktif Bağlantılar", value: 847, unit: "", status: "good", threshold: 1000 },
  { name: "Veritabanı Boyutu", value: 15.7, unit: "GB", status: "good", threshold: 50 }
]

const mockSystemServices: SystemService[] = [
  {
    name: "Web Server (Nginx)",
    status: "running",
    uptime: "15 gün 8 saat",
    cpu: 12,
    memory: 8,
    description: "Ana web sunucusu ve yük dengeleyici"
  },
  {
    name: "Uygulama Sunucusu (Node.js)",
    status: "running",
    uptime: "15 gün 8 saat",
    cpu: 28,
    memory: 45,
    description: "ERP uygulama backend servisi"
  },
  {
    name: "Veritabanı (PostgreSQL)",
    status: "running",
    uptime: "30 gün 12 saat",
    cpu: 35,
    memory: 62,
    description: "Ana veritabanı sunucusu"
  },
  {
    name: "Redis Cache",
    status: "running",
    uptime: "20 gün 5 saat",
    cpu: 5,
    memory: 12,
    description: "Önbellek ve oturum yönetimi"
  },
  {
    name: "Backup Service",
    status: "running",
    uptime: "25 gün 2 saat",
    cpu: 3,
    memory: 8,
    description: "Otomatik yedekleme servisi"
  },
  {
    name: "Monitoring Agent",
    status: "error",
    uptime: "0 gün 0 saat",
    cpu: 0,
    memory: 0,
    description: "Sistem izleme aracı - Yeniden başlatılması gerekiyor"
  }
]

interface SecurityEvent {
  id: string
  type: "login" | "failed_login" | "permission_change" | "data_access" | "system_change"
  severity: "low" | "medium" | "high" | "critical"
  user: string
  action: string
  timestamp: string
  ip: string
  status: "resolved" | "investigating" | "open"
}

const mockSecurityEvents: SecurityEvent[] = [
  {
    id: "SEC-001",
    type: "failed_login",
    severity: "medium",
    user: "admin@company.com",
    action: "Başarısız giriş denemesi - 5 kez art arda",
    timestamp: "2024-01-21T14:30:00Z",
    ip: "192.168.1.100",
    status: "investigating"
  },
  {
    id: "SEC-002",
    type: "permission_change",
    severity: "high",
    user: "system.admin",
    action: "Kullanıcı yetkilerinde değişiklik yapıldı",
    timestamp: "2024-01-21T13:15:00Z",
    ip: "10.0.0.50",
    status: "resolved"
  },
  {
    id: "SEC-003",
    type: "data_access",
    severity: "low",
    user: "user@company.com",
    action: "Finansal rapor indirildi",
    timestamp: "2024-01-21T12:45:00Z",
    ip: "192.168.1.75",
    status: "resolved"
  }
]

const getMetricStatusColor = (status: string) => {
  switch (status) {
    case "good": return "text-green-600"
    case "warning": return "text-yellow-600"
    case "critical": return "text-red-600"
    default: return "text-gray-600"
  }
}

const getMetricBadge = (status: string) => {
  switch (status) {
    case "good": return <Badge variant="default">Normal</Badge>
    case "warning": return <Badge variant="secondary">Uyarı</Badge>
    case "critical": return <Badge variant="destructive">Kritik</Badge>
    default: return <Badge variant="outline">Bilinmeyor</Badge>
  }
}

const getServiceStatusIcon = (status: string) => {
  switch (status) {
    case "running": return <CheckCircle className="h-4 w-4 text-green-600" />
    case "stopped": return <XCircle className="h-4 w-4 text-gray-600" />
    case "error": return <XCircle className="h-4 w-4 text-red-600" />
    case "maintenance": return <Clock className="h-4 w-4 text-yellow-600" />
    default: return <Clock className="h-4 w-4 text-gray-600" />
  }
}

const getServiceStatusBadge = (status: string) => {
  switch (status) {
    case "running": return <Badge variant="default">Çalışıyor</Badge>
    case "stopped": return <Badge variant="secondary">Durduruldu</Badge>
    case "error": return <Badge variant="destructive">Hata</Badge>
    case "maintenance": return <Badge variant="outline">Bakımda</Badge>
    default: return <Badge variant="outline">Bilinmeyor</Badge>
  }
}

const getSeverityBadge = (severity: string) => {
  switch (severity) {
    case "low": return <Badge variant="outline">Düşük</Badge>
    case "medium": return <Badge variant="secondary">Orta</Badge>
    case "high": return <Badge variant="secondary">Yüksek</Badge>
    case "critical": return <Badge variant="destructive">Kritik</Badge>
    default: return <Badge variant="outline">Bilinmeyor</Badge>
  }
}

export default function SystemPage() {
  const systemStats = {
    totalServices: mockSystemServices.length,
    runningServices: mockSystemServices.filter(s => s.status === "running").length,
    errorServices: mockSystemServices.filter(s => s.status === "error").length,
    uptime: "99.8%",
    lastBackup: "2024-01-21T02:00:00Z",
    securityEvents: mockSecurityEvents.length,
    criticalEvents: mockSecurityEvents.filter(e => e.severity === "critical").length,
    openEvents: mockSecurityEvents.filter(e => e.status === "open").length,
    avgResponseTime: 145, // ms
    dailyUsers: 1247
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Sistem Yönetimi</h1>
          <p className="text-gray-600 mt-1">
            Sistem durumunu izleyin ve yönetim işlemlerini gerçekleştirin
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Sistem Raporu
          </Button>
          <Button variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Yenile
          </Button>
        </div>
      </div>

      {/* System Health Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Sistem Durumu</p>
                <p className="text-2xl font-bold text-green-600">{systemStats.uptime}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Çalışma süresi
                </p>
              </div>
              <Activity className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Aktif Servisler</p>
                <p className="text-2xl font-bold text-blue-600">
                  {systemStats.runningServices}/{systemStats.totalServices}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {systemStats.errorServices} hata
                </p>
              </div>
              <Server className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Güvenlik</p>
                <p className="text-2xl font-bold text-orange-600">{systemStats.securityEvents}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {systemStats.openEvents} açık olay
                </p>
              </div>
              <Shield className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Kullanıcılar</p>
                <p className="text-2xl font-bold text-purple-600">{systemStats.dailyUsers}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Bugün aktif
                </p>
              </div>
              <Users className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Access */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/dashboard/sistem/izleme">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <Monitor className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Sistem İzleme</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Performans metrikleri ve kaynak kullanımı
                </p>
                <Badge variant="outline">
                  Real-time
                </Badge>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/sistem/guvenlik">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <Shield className="h-12 w-12 text-red-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Güvenlik</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Güvenlik olayları ve log analizi
                </p>
                <Badge variant="outline">
                  {systemStats.securityEvents} Olay
                </Badge>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/sistem/yedekleme">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <Archive className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Yedekleme</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Otomatik yedekleme ve geri yükleme
                </p>
                <Badge variant="outline">
                  Son: Bugün 02:00
                </Badge>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Metrics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Cpu className="h-5 w-5" />
              Sistem Metrikleri
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockSystemMetrics.map((metric, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">{metric.name}</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-bold ${getMetricStatusColor(metric.status)}`}>
                        {metric.value} {metric.unit}
                      </span>
                      {getMetricBadge(metric.status)}
                    </div>
                  </div>
                  <Progress 
                    value={metric.name === "Ağ Trafiği" || metric.name === "Aktif Bağlantılar" || metric.name === "Veritabanı Boyutu" ? 
                      Math.min((metric.value / metric.threshold) * 100, 100) : 
                      metric.value
                    } 
                    className={`h-2 ${
                      metric.status === "critical" ? "[&>div]:bg-red-600" :
                      metric.status === "warning" ? "[&>div]:bg-yellow-600" : 
                      "[&>div]:bg-green-600"
                    }`}
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* System Services */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Server className="h-5 w-5" />
              Sistem Servisleri
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockSystemServices.map((service, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {getServiceStatusIcon(service.status)}
                    <div>
                      <h4 className="font-medium text-sm">{service.name}</h4>
                      <p className="text-xs text-gray-600">{service.description}</p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                        <span>Uptime: {service.uptime}</span>
                        <span>CPU: {service.cpu}%</span>
                        <span>RAM: {service.memory}%</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    {getServiceStatusBadge(service.status)}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional System Modules */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/dashboard/sistem/kullanicilar">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <Users className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Kullanıcı Yönetimi</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Kullanıcı hesapları ve yetki yönetimi
                </p>
                <Badge variant="outline">
                  {systemStats.dailyUsers} Kullanıcı
                </Badge>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/sistem/ayarlar">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <Settings className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Sistem Ayarları</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Uygulama konfigürasyonu ve parametreler
                </p>
                <Badge variant="outline">
                  Yapılandırma
                </Badge>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/sistem/loglar">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <FileText className="h-12 w-12 text-orange-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Sistem Logları</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Detaylı sistem ve uygulama logları
                </p>
                <Badge variant="outline">
                  Real-time
                </Badge>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Recent Security Events */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Son Güvenlik Olayları
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mockSecurityEvents.slice(0, 5).map((event) => (
              <div key={event.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="h-4 w-4 text-orange-600" />
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">{event.action}</span>
                      {getSeverityBadge(event.severity)}
                    </div>
                    <div className="text-xs text-gray-600 space-x-4">
                      <span>Kullanıcı: {event.user}</span>
                      <span>IP: {event.ip}</span>
                      <span>{new Date(event.timestamp).toLocaleString('tr-TR')}</span>
                    </div>
                  </div>
                </div>
                <Badge variant={event.status === "resolved" ? "default" : event.status === "investigating" ? "secondary" : "outline"}>
                  {event.status === "resolved" ? "Çözümlendi" : event.status === "investigating" ? "İnceleniyor" : "Açık"}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* System Alerts */}
      {systemStats.errorServices > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-800">
              <AlertTriangle className="h-5 w-5" />
              Sistem Uyarıları
            </CardTitle>
            <CardDescription className="text-red-700">
              Dikkat gereken sistem durumları
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {mockSystemServices
                .filter(service => service.status === "error")
                .map((service, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-white rounded border">
                    <div className="flex items-center gap-3">
                      <XCircle className="h-4 w-4 text-red-600" />
                      <div>
                        <p className="font-medium">{service.name}</p>
                        <p className="text-sm text-gray-600">{service.description}</p>
                      </div>
                    </div>
                    <Button size="sm" variant="outline">
                      Düzelt
                    </Button>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}