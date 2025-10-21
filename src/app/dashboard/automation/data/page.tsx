"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Cpu, 
  Activity, 
  Zap, 
  Thermometer,
  Gauge,
  Wifi,
  WifiOff,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  Download,
  RefreshCw,
  Settings
} from "lucide-react"

interface AutomationData {
  id: string
  deviceName: string
  deviceType: "sensor" | "actuator" | "controller" | "motor" | "valve"
  status: "online" | "offline" | "warning" | "error"
  value: number
  unit: string
  lastUpdate: string
  location: string
  category: string
}

const mockAutomationData: AutomationData[] = [
  {
    id: "DEV-001",
    deviceName: "Ana Karıştırıcı Sensörü",
    deviceType: "sensor",
    status: "online",
    value: 73.5,
    unit: "°C",
    lastUpdate: "2024-01-21T14:30:25Z",
    location: "Üretim Hattı 1",
    category: "Sıcaklık"
  },
  {
    id: "DEV-002", 
    deviceName: "Basınç Transmitteri",
    deviceType: "sensor",
    status: "online",
    value: 2.45,
    unit: "Bar",
    lastUpdate: "2024-01-21T14:30:20Z",
    location: "Reaktör A",
    category: "Basınç"
  },
  {
    id: "DEV-003",
    deviceName: "Flow Meter FT-101",
    deviceType: "sensor", 
    status: "warning",
    value: 125.8,
    unit: "L/min",
    lastUpdate: "2024-01-21T14:29:45Z",
    location: "Ana Hat",
    category: "Debi"
  },
  {
    id: "DEV-004",
    deviceName: "Pompaj Motoru M-202",
    deviceType: "motor",
    status: "online",
    value: 87.3,
    unit: "RPM",
    lastUpdate: "2024-01-21T14:30:15Z",
    location: "Pompaj İstasyonu",
    category: "Motor"
  },
  {
    id: "DEV-005",
    deviceName: "Kontrol Valfi CV-301",
    deviceType: "valve",
    status: "error",
    value: 0,
    unit: "%",
    lastUpdate: "2024-01-21T14:25:12Z",
    location: "Reaktör B",
    category: "Kontrol"
  },
  {
    id: "DEV-006",
    deviceName: "Seviye Sensörü LT-401",
    deviceType: "sensor",
    status: "online", 
    value: 68.2,
    unit: "%",
    lastUpdate: "2024-01-21T14:30:22Z",
    location: "Tank 1",
    category: "Seviye"
  },
  {
    id: "DEV-007",
    deviceName: "PH Ölçüm Sensörü",
    deviceType: "sensor",
    status: "online",
    value: 7.35,
    unit: "pH",
    lastUpdate: "2024-01-21T14:30:18Z",
    location: "Kalite Kontrol",
    category: "Kimyasal"
  },
  {
    id: "DEV-008",
    deviceName: "Vibrasyon Sensörü",
    deviceType: "sensor",
    status: "warning",
    value: 4.8,
    unit: "mm/s",
    lastUpdate: "2024-01-21T14:28:55Z",
    location: "Ana Motor",
    category: "Titreşim"
  }
]

const getStatusIcon = (status: string) => {
  switch (status) {
    case "online": return <CheckCircle className="h-4 w-4 text-green-600" />
    case "offline": return <WifiOff className="h-4 w-4 text-gray-600" />
    case "warning": return <AlertTriangle className="h-4 w-4 text-orange-600" />
    case "error": return <AlertTriangle className="h-4 w-4 text-red-600" />
    default: return <Clock className="h-4 w-4" />
  }
}

const getStatusBadge = (status: string) => {
  const variants = {
    online: "default",
    offline: "secondary", 
    warning: "secondary",
    error: "destructive"
  } as const
  
  const labels = {
    online: "Çevrimiçi",
    offline: "Çevrimdışı",
    warning: "Uyarı", 
    error: "Hata"
  }
  
  return (
    <Badge variant={variants[status as keyof typeof variants] || "outline"}>
      {labels[status as keyof typeof labels]}
    </Badge>
  )
}

const getDeviceTypeIcon = (type: string) => {
  switch (type) {
    case "sensor": return <Activity className="h-5 w-5 text-blue-600" />
    case "actuator": return <Zap className="h-5 w-5 text-purple-600" />
    case "controller": return <Cpu className="h-5 w-5 text-green-600" />
    case "motor": return <RefreshCw className="h-5 w-5 text-orange-600" />
    case "valve": return <Gauge className="h-5 w-5 text-red-600" />
    default: return <Settings className="h-5 w-5 text-gray-600" />
  }
}

export default function AutomationDataPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")

  const filteredData = mockAutomationData.filter(device => {
    const matchesSearch = device.deviceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         device.location.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = selectedStatus === "all" || device.status === selectedStatus
    const matchesCategory = selectedCategory === "all" || device.category === selectedCategory
    
    return matchesSearch && matchesStatus && matchesCategory
  })

  const deviceStats = {
    total: mockAutomationData.length,
    online: mockAutomationData.filter(d => d.status === "online").length,
    warning: mockAutomationData.filter(d => d.status === "warning").length,
    error: mockAutomationData.filter(d => d.status === "error").length,
    offline: mockAutomationData.filter(d => d.status === "offline").length
  }

  const systemHealth = Math.round((deviceStats.online / deviceStats.total) * 100)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Otomasyon Verileri</h1>
          <p className="text-gray-600 mt-1">
            Gerçek zamanlı sistem durumu ve cihaz verileri
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Verileri Dışa Aktar
          </Button>
          <Button size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Yenile
          </Button>
        </div>
      </div>

      {/* System Health Overview */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="md:col-span-2">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Sistem Sağlığı</p>
                <p className="text-3xl font-bold text-green-600">{systemHealth}%</p>
                <p className="text-sm text-gray-500">
                  {deviceStats.online}/{deviceStats.total} cihaz çevrimiçi
                </p>
              </div>
              <div className="relative">
                <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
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
                <Activity className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Çevrimiçi</p>
                <p className="text-2xl font-bold text-green-600">{deviceStats.online}</p>
              </div>
              <Wifi className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Uyarı</p>
                <p className="text-2xl font-bold text-orange-600">{deviceStats.warning}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Hata</p>
                <p className="text-2xl font-bold text-red-600">{deviceStats.error}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Device Categories */}
      <Tabs defaultValue="all" className="w-full">
        <div className="flex items-center justify-between mb-4">
          <TabsList>
            <TabsTrigger value="all">Tüm Cihazlar</TabsTrigger>
            <TabsTrigger value="Sıcaklık">Sıcaklık</TabsTrigger>
            <TabsTrigger value="Basınç">Basınç</TabsTrigger>
            <TabsTrigger value="Debi">Debi</TabsTrigger>
            <TabsTrigger value="Motor">Motor</TabsTrigger>
            <TabsTrigger value="Kontrol">Kontrol</TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-3">
            <Input
              placeholder="Cihaz ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-64"
            />
          </div>
        </div>

        <TabsContent value="all" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Cihaz Listesi ({filteredData.length})
              </CardTitle>
              <CardDescription>
                Tüm otomasyon cihazlarının gerçek zamanlı durumu
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredData.map((device) => (
                  <div key={device.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-4">
                      {getDeviceTypeIcon(device.deviceType)}
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="font-medium text-gray-900">{device.deviceName}</h3>
                          <Badge variant="outline" className="text-xs">
                            {device.id}
                          </Badge>
                          {getStatusBadge(device.status)}
                        </div>
                        <div className="text-sm text-gray-600 space-y-1">
                          <div className="flex items-center gap-4">
                            <span>{device.location}</span>
                            <span>•</span>
                            <span>{device.category}</span>
                            <span>•</span>
                            <span>Son güncelleme: {new Date(device.lastUpdate).toLocaleString('tr-TR')}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(device.status)}
                        <p className="font-bold text-lg text-gray-900">
                          {device.value} {device.unit}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 mt-1">
                        {Math.random() > 0.5 ? (
                          <>
                            <TrendingUp className="h-3 w-3 text-green-600" />
                            <span className="text-xs text-green-600">+2.3%</span>
                          </>
                        ) : (
                          <>
                            <TrendingDown className="h-3 w-3 text-red-600" />
                            <span className="text-xs text-red-600">-1.1%</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                
                {filteredData.length === 0 && (
                  <div className="text-center py-12">
                    <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Cihaz bulunamadı</h3>
                    <p className="text-gray-600 mb-4">
                      Arama kriterlerinize uygun cihaz bulunmuyor.
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Critical Alerts */}
      {(deviceStats.error > 0 || deviceStats.warning > 0) && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-800">
              <AlertTriangle className="h-5 w-5" />
              Kritik Uyarılar
            </CardTitle>
            <CardDescription className="text-red-700">
              Acil müdahale gerektiren cihazlar
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {mockAutomationData
                .filter(device => device.status === "error" || device.status === "warning")
                .map((device) => (
                  <div key={device.id} className="flex items-center justify-between p-3 bg-white rounded border">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(device.status)}
                      <div>
                        <p className="font-medium">{device.deviceName}</p>
                        <p className="text-sm text-gray-600">{device.location}</p>
                      </div>
                    </div>
                    <Button size="sm" variant="outline">
                      Müdahale Et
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