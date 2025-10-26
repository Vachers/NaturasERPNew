"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Cpu,
  Activity,
  Zap,
  Thermometer,
  Gauge,
  Factory,
  Settings,
  Boxes,
  Wifi,
  WifiOff,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Plus,
  Eye,
  BarChart3,
  Wrench,
  Bell,
  Target,
  Play,
  Pause,
  Calendar
} from "lucide-react"
import Link from "next/link"

interface SystemStatus {
  production: {
    activeLines: number
    totalLines: number
    efficiency: number
    currentOutput: number
    plannedOutput: number
  }
  sensors: {
    online: number
    total: number
    warnings: number
    errors: number
  }
  devices: {
    online: number
    total: number
    maintenance: number
    offline: number
  }
  alerts: {
    critical: number
    warnings: number
    info: number
  }
}

interface RecentActivity {
  id: string
  type: "production" | "sensor" | "device" | "alert"
  message: string
  timestamp: string
  severity: "info" | "warning" | "error" | "success"
}

const mockSystemStatus: SystemStatus = {
  production: {
    activeLines: 3,
    totalLines: 4,
    efficiency: 87.5,
    currentOutput: 1250,
    plannedOutput: 1500
  },
  sensors: {
    online: 24,
    total: 28,
    warnings: 2,
    errors: 1
  },
  devices: {
    online: 45,
    total: 52,
    maintenance: 3,
    offline: 4
  },
  alerts: {
    critical: 1,
    warnings: 3,
    info: 8
  }
}

const mockRecentActivity: RecentActivity[] = [
  {
    id: "1",
    type: "alert",
    message: "Reaktör A sıcaklık uyarısı - 85°C",
    timestamp: "2024-01-21T14:30:00Z",
    severity: "warning"
  },
  {
    id: "2",
    type: "production",
    message: "Üretim Hattı 2 - Yeni batch başlatıldı (BTH-2024-025)",
    timestamp: "2024-01-21T14:25:00Z",
    severity: "success"
  },
  {
    id: "3",
    type: "sensor",
    message: "Flow Meter FT-101 bağlantı problemi",
    timestamp: "2024-01-21T14:20:00Z",
    severity: "error"
  },
  {
    id: "4",
    type: "device",
    message: "Pompaj Motoru M-202 bakım tamamlandı",
    timestamp: "2024-01-21T14:15:00Z",
    severity: "success"
  },
  {
    id: "5",
    type: "production",
    message: "Günlük üretim hedefinin %87'si tamamlandı",
    timestamp: "2024-01-21T14:10:00Z",
    severity: "info"
  }
]

const getActivityIcon = (type: string) => {
  switch (type) {
    case "production": return <Factory className="h-4 w-4 text-blue-600" />
    case "sensor": return <Activity className="h-4 w-4 text-green-600" />
    case "device": return <Settings className="h-4 w-4 text-purple-600" />
    case "alert": return <Bell className="h-4 w-4 text-orange-600" />
    default: return <Clock className="h-4 w-4 text-gray-600" />
  }
}

const getActivityBadge = (severity: string) => {
  switch (severity) {
    case "success": return <Badge variant="default" className="bg-green-100 text-green-800">Başarılı</Badge>
    case "warning": return <Badge variant="secondary" className="bg-orange-100 text-orange-800">Uyarı</Badge>
    case "error": return <Badge variant="destructive">Hata</Badge>
    case "info": return <Badge variant="outline">Bilgi</Badge>
    default: return <Badge variant="outline">Bilinmeyen</Badge>
  }
}

export default function AutomationDashboardPage() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [systemStatus, setSystemStatus] = useState<SystemStatus>(mockSystemStatus)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const systemHealth = Math.round(
    ((systemStatus.sensors.online + systemStatus.devices.online) / 
     (systemStatus.sensors.total + systemStatus.devices.total)) * 100
  )

  const productionEfficiency = systemStatus.production.efficiency

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Otomasyon Kontrol Merkezi</h1>
          <p className="text-gray-600 mt-1">
            Gerçek zamanlı sistem durumu ve kontrol paneli
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Son güncelleme: {currentTime.toLocaleString('tr-TR')}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Yenile
          </Button>
          <Link href="/dashboard/automation/production/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Yeni Üretim
            </Button>
          </Link>
        </div>
      </div>

      {/* System Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="md:col-span-2">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Sistem Sağlığı</p>
                <p className="text-3xl font-bold text-green-600">{systemHealth}%</p>
                <p className="text-sm text-gray-500">
                  {systemStatus.sensors.online + systemStatus.devices.online}/
                  {systemStatus.sensors.total + systemStatus.devices.total} cihaz çevrimiçi
                </p>
              </div>
              <div className="relative">
                <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="stroke-current text-gray-200"
                    strokeWidth="3"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="stroke-current text-green-500"
                    strokeWidth="3"
                    strokeDasharray={`${systemHealth}, 100`}
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <Cpu className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-8 w-8 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Üretim Verimliliği</p>
                <p className="text-2xl font-bold text-blue-600">{productionEfficiency}%</p>
                <p className="text-xs text-gray-500 mt-1">
                  {systemStatus.production.activeLines}/{systemStatus.production.totalLines} hat aktif
                </p>
              </div>
              <Factory className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Kritik Uyarılar</p>
                <p className="text-2xl font-bold text-red-600">{systemStatus.alerts.critical}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {systemStatus.alerts.warnings} uyarı beklemede
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Access Modules */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Link href="/dashboard/automation/production">
          <Card className="hover:shadow-md transition-shadow cursor-pointer border-l-4 border-l-blue-500">
            <CardContent className="pt-6">
              <div className="text-center">
                <Boxes className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Üretim Yönetimi</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Otomasyon üretim süreçleri ve batch takibi
                </p>
                <div className="flex justify-center gap-2">
                  <Badge variant="outline">
                    {systemStatus.production.activeLines} Aktif Hat
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/automation/sensors">
          <Card className="hover:shadow-md transition-shadow cursor-pointer border-l-4 border-l-green-500">
            <CardContent className="pt-6">
              <div className="text-center">
                <Activity className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Sensör İzleme</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Gerçek zamanlı sensör verileri ve durumu
                </p>
                <div className="flex justify-center gap-2">
                  <Badge variant="outline" className="bg-green-50 text-green-700">
                    {systemStatus.sensors.online}/{systemStatus.sensors.total} Aktif
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/automation/data">
          <Card className="hover:shadow-md transition-shadow cursor-pointer border-l-4 border-l-purple-500">
            <CardContent className="pt-6">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Sistem Verileri</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Cihaz verileri ve performans metrikleri
                </p>
                <div className="flex justify-center gap-2">
                  <Badge variant="outline" className="bg-purple-50 text-purple-700">
                    {systemStatus.devices.online} Cihaz Online
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/automation/mixing">
          <Card className="hover:shadow-md transition-shadow cursor-pointer border-l-4 border-l-orange-500">
            <CardContent className="pt-6">
              <div className="text-center">
                <Wrench className="h-12 w-12 text-orange-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Karışım Reçeteleri</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Otomasyon karışım formülleri ve ayarları
                </p>
                <div className="flex justify-center gap-2">
                  <Badge variant="outline" className="bg-orange-50 text-orange-700">
                    12 Reçete
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Production Status & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Production Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Günlük Üretim Durumu
            </CardTitle>
            <CardDescription>
              Mevcut üretim hedefleri ve gerçekleşme oranları
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="font-medium">Günlük Hedef</span>
                  <span>{systemStatus.production.currentOutput}/{systemStatus.production.plannedOutput} kg</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                    style={{ width: `${(systemStatus.production.currentOutput / systemStatus.production.plannedOutput) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-gray-600 mt-1">
                  <span>Başlangıç</span>
                  <span className="font-medium">
                    %{Math.round((systemStatus.production.currentOutput / systemStatus.production.plannedOutput) * 100)}
                  </span>
                  <span>Hedef</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-3 border-t">
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">{productionEfficiency}%</p>
                  <p className="text-xs text-gray-600">Verimlilik</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">{systemStatus.production.activeLines}</p>
                  <p className="text-xs text-gray-600">Aktif Hat</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Son Aktiviteler
            </CardTitle>
            <CardDescription>
              Sistem olayları ve güncel durumlar
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mockRecentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="mt-0.5">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 mb-1">
                      {activity.message}
                    </p>
                    <div className="flex items-center gap-2">
                      <p className="text-xs text-gray-500">
                        {new Date(activity.timestamp).toLocaleString('tr-TR')}
                      </p>
                      {getActivityBadge(activity.severity)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-3 border-t">
              <Link href="/dashboard/automation/data">
                <Button variant="outline" size="sm" className="w-full">
                  <Eye className="h-4 w-4 mr-2" />
                  Tüm Aktiviteleri Görüntüle
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* System Status Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cpu className="h-5 w-5" />
            Sistem Durumu Detayları
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="sensors" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="sensors">Sensörler</TabsTrigger>
              <TabsTrigger value="devices">Cihazlar</TabsTrigger>
              <TabsTrigger value="alerts">Uyarılar</TabsTrigger>
            </TabsList>

            <TabsContent value="sensors" className="mt-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-green-900">{systemStatus.sensors.online}</p>
                  <p className="text-sm text-green-700">Çevrimiçi</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <WifiOff className="h-8 w-8 text-gray-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-900">
                    {systemStatus.sensors.total - systemStatus.sensors.online}
                  </p>
                  <p className="text-sm text-gray-700">Çevrimdışı</p>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <AlertTriangle className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-orange-900">{systemStatus.sensors.warnings}</p>
                  <p className="text-sm text-orange-700">Uyarı</p>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <AlertTriangle className="h-8 w-8 text-red-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-red-900">{systemStatus.sensors.errors}</p>
                  <p className="text-sm text-red-700">Hata</p>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="devices" className="mt-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <Wifi className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-green-900">{systemStatus.devices.online}</p>
                  <p className="text-sm text-green-700">Aktif</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <WifiOff className="h-8 w-8 text-gray-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-900">{systemStatus.devices.offline}</p>
                  <p className="text-sm text-gray-700">Çevrimdışı</p>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <Settings className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-yellow-900">{systemStatus.devices.maintenance}</p>
                  <p className="text-sm text-yellow-700">Bakımda</p>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <Activity className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-blue-900">{systemStatus.devices.total}</p>
                  <p className="text-sm text-blue-700">Toplam</p>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="alerts" className="mt-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <AlertTriangle className="h-8 w-8 text-red-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-red-900">{systemStatus.alerts.critical}</p>
                  <p className="text-sm text-red-700">Kritik</p>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <AlertTriangle className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-orange-900">{systemStatus.alerts.warnings}</p>
                  <p className="text-sm text-orange-700">Uyarı</p>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <Bell className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-blue-900">{systemStatus.alerts.info}</p>
                  <p className="text-sm text-blue-700">Bilgi</p>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Critical Alerts */}
      {systemStatus.alerts.critical > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-800">
              <AlertTriangle className="h-5 w-5" />
              Kritik Uyarılar - Acil Müdahale Gerekli
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-white rounded border border-red-200">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                  <div>
                    <p className="font-medium text-red-900">Ana Motor Titreşim Seviyesi Yüksek</p>
                    <p className="text-sm text-red-700">Vibrasyon sensörü: 8.2 mm/s (Normal: &lt;6 mm/s)</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">
                    <Settings className="h-4 w-4 mr-2" />
                    Müdahale Et
                  </Button>
                  <Link href="/dashboard/automation/sensors">
                    <Button size="sm">
                      <Eye className="h-4 w-4 mr-2" />
                      Detay
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
