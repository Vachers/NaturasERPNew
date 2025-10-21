"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  Activity,
  Thermometer,
  Droplets,
  Zap,
  Gauge,
  Radio,
  Wifi,
  WifiOff,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Settings,
  Filter,
  Download,
  Bell,
  BellOff
} from "lucide-react"

interface SensorData {
  id: string
  name: string
  type: "temperature" | "pressure" | "flow" | "level" | "ph" | "vibration" | "humidity" | "voltage"
  status: "online" | "offline" | "warning" | "error"
  value: number
  unit: string
  minValue: number
  maxValue: number
  warningMin: number
  warningMax: number
  location: string
  zone: string
  lastUpdate: string
  batteryLevel?: number
  signalStrength: number
  alertsEnabled: boolean
}

const mockSensorData: SensorData[] = [
  {
    id: "TEMP-001",
    name: "Reaktör A Sıcaklık",
    type: "temperature", 
    status: "online",
    value: 78.5,
    unit: "°C",
    minValue: 20,
    maxValue: 100,
    warningMin: 70,
    warningMax: 90,
    location: "Reaktör A",
    zone: "Üretim Hattı 1",
    lastUpdate: "2024-01-21T14:30:25Z",
    batteryLevel: 87,
    signalStrength: 95,
    alertsEnabled: true
  },
  {
    id: "PRES-001", 
    name: "Ana Hat Basınç",
    type: "pressure",
    status: "warning",
    value: 2.8,
    unit: "Bar",
    minValue: 0,
    maxValue: 5,
    warningMin: 2.5,
    warningMax: 4.5,
    location: "Ana Boru Hattı",
    zone: "Dağıtım Sistemi",
    lastUpdate: "2024-01-21T14:30:20Z",
    batteryLevel: 92,
    signalStrength: 88,
    alertsEnabled: true
  },
  {
    id: "FLOW-001",
    name: "Giriş Debisi",
    type: "flow",
    status: "online", 
    value: 125.8,
    unit: "L/min",
    minValue: 0,
    maxValue: 200,
    warningMin: 100,
    warningMax: 180,
    location: "Ana Giriş",
    zone: "Giriş Sistemi",
    lastUpdate: "2024-01-21T14:30:15Z",
    signalStrength: 75,
    alertsEnabled: true
  },
  {
    id: "LEVEL-001",
    name: "Tank 1 Seviye",
    type: "level",
    status: "online",
    value: 68.2,
    unit: "%",
    minValue: 0,
    maxValue: 100,
    warningMin: 20,
    warningMax: 90,
    location: "Depolama Tank 1", 
    zone: "Depolama Alanı",
    lastUpdate: "2024-01-21T14:30:18Z",
    batteryLevel: 78,
    signalStrength: 82,
    alertsEnabled: true
  },
  {
    id: "PH-001",
    name: "Kalite Kontrol pH",
    type: "ph",
    status: "online",
    value: 7.35,
    unit: "pH",
    minValue: 0,
    maxValue: 14,
    warningMin: 6.5,
    warningMax: 8.5,
    location: "QC Laboraturvası",
    zone: "Kalite Kontrol",
    lastUpdate: "2024-01-21T14:30:22Z",
    batteryLevel: 94,
    signalStrength: 91,
    alertsEnabled: true
  },
  {
    id: "VIB-001",
    name: "Ana Motor Titreşim",
    type: "vibration", 
    status: "error",
    value: 8.2,
    unit: "mm/s",
    minValue: 0,
    maxValue: 10,
    warningMin: 0,
    warningMax: 6,
    location: "Ana Motor",
    zone: "Motor Odası",
    lastUpdate: "2024-01-21T14:25:12Z",
    batteryLevel: 45,
    signalStrength: 65,
    alertsEnabled: true
  },
  {
    id: "HUM-001",
    name: "Depo Nem",
    type: "humidity",
    status: "online",
    value: 45.8,
    unit: "%RH",
    minValue: 0,
    maxValue: 100,
    warningMin: 40,
    warningMax: 70,
    location: "Ana Depo",
    zone: "Depolama",
    lastUpdate: "2024-01-21T14:30:10Z",
    signalStrength: 88,
    alertsEnabled: false
  },
  {
    id: "VOLT-001",
    name: "Elektrik Paneli Voltaj",
    type: "voltage",
    status: "offline",
    value: 0,
    unit: "V",
    minValue: 0,
    maxValue: 400,
    warningMin: 200,
    warningMax: 380,
    location: "Ana Elektrik Paneli",
    zone: "Elektrik Odası",
    lastUpdate: "2024-01-21T14:20:05Z",
    batteryLevel: 12,
    signalStrength: 0,
    alertsEnabled: true
  }
]

const getSensorIcon = (type: string) => {
  switch (type) {
    case "temperature": return <Thermometer className="h-5 w-5 text-red-600" />
    case "pressure": return <Gauge className="h-5 w-5 text-blue-600" />
    case "flow": return <Droplets className="h-5 w-5 text-cyan-600" />
    case "level": return <Activity className="h-5 w-5 text-green-600" />
    case "ph": return <Zap className="h-5 w-5 text-purple-600" />
    case "vibration": return <Radio className="h-5 w-5 text-orange-600" />
    case "humidity": return <Droplets className="h-5 w-5 text-teal-600" />
    case "voltage": return <Zap className="h-5 w-5 text-yellow-600" />
    default: return <Activity className="h-5 w-5 text-gray-600" />
  }
}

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

const getSignalBars = (strength: number) => {
  const bars = Math.ceil((strength / 100) * 4)
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4].map((bar) => (
        <div
          key={bar}
          className={`w-1 h-3 rounded-sm ${
            bar <= bars 
              ? strength > 75 ? 'bg-green-500' : strength > 50 ? 'bg-yellow-500' : 'bg-red-500'
              : 'bg-gray-300'
          }`}
        />
      ))}
    </div>
  )
}

export default function AutomationSensorsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedZone, setSelectedZone] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedType, setSelectedType] = useState<string>("all")
  const [autoRefresh, setAutoRefresh] = useState(true)
  
  // Simulate real-time updates
  useEffect(() => {
    if (!autoRefresh) return
    
    const interval = setInterval(() => {
      // This would typically update sensor data from API
      console.log("Refreshing sensor data...")
    }, 5000)
    
    return () => clearInterval(interval)
  }, [autoRefresh])

  const filteredSensors = mockSensorData.filter(sensor => {
    const matchesSearch = sensor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         sensor.location.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesZone = selectedZone === "all" || sensor.zone === selectedZone
    const matchesStatus = selectedStatus === "all" || sensor.status === selectedStatus
    const matchesType = selectedType === "all" || sensor.type === selectedType
    
    return matchesSearch && matchesZone && matchesStatus && matchesType
  })

  const sensorStats = {
    total: mockSensorData.length,
    online: mockSensorData.filter(s => s.status === "online").length,
    warning: mockSensorData.filter(s => s.status === "warning").length,
    error: mockSensorData.filter(s => s.status === "error").length,
    offline: mockSensorData.filter(s => s.status === "offline").length
  }

  const zones = Array.from(new Set(mockSensorData.map(s => s.zone)))
  const types = Array.from(new Set(mockSensorData.map(s => s.type)))

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Sensör Verileri</h1>
          <p className="text-gray-600 mt-1">
            Tüm sensörlerin gerçek zamanlı durumu ve ölçüm değerleri
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant={autoRefresh ? "default" : "outline"}
            size="sm"
            onClick={() => setAutoRefresh(!autoRefresh)}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${autoRefresh ? 'animate-spin' : ''}`} />
            {autoRefresh ? "Otomatik Yenileme Açık" : "Otomatik Yenileme Kapalı"}
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Verileri Dışa Aktar
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Sensör</p>
                <p className="text-2xl font-bold text-gray-900">{sensorStats.total}</p>
              </div>
              <Activity className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Çevrimiçi</p>
                <p className="text-2xl font-bold text-green-600">{sensorStats.online}</p>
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
                <p className="text-2xl font-bold text-orange-600">{sensorStats.warning}</p>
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
                <p className="text-2xl font-bold text-red-600">{sensorStats.error}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Çevrimdışı</p>
                <p className="text-2xl font-bold text-gray-600">{sensorStats.offline}</p>
              </div>
              <WifiOff className="h-8 w-8 text-gray-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Input
                placeholder="Sensör ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64"
              />
            </div>
            
            <Select value={selectedZone} onValueChange={setSelectedZone}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Bölge" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Bölgeler</SelectItem>
                {zones.map(zone => (
                  <SelectItem key={zone} value={zone}>{zone}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Tip" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Tipler</SelectItem>
                {types.map(type => (
                  <SelectItem key={type} value={type}>
                    {type === "temperature" ? "Sıcaklık" : 
                     type === "pressure" ? "Basınç" :
                     type === "flow" ? "Debi" :
                     type === "level" ? "Seviye" :
                     type === "ph" ? "pH" :
                     type === "vibration" ? "Titreşim" :
                     type === "humidity" ? "Nem" :
                     type === "voltage" ? "Voltaj" : type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Durum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                <SelectItem value="online">Çevrimiçi</SelectItem>
                <SelectItem value="warning">Uyarı</SelectItem>
                <SelectItem value="error">Hata</SelectItem>
                <SelectItem value="offline">Çevrimdışı</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filtreleri Temizle
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Sensor Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredSensors.map((sensor) => (
          <Card key={sensor.id} className="relative">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getSensorIcon(sensor.type)}
                  <Badge variant="outline" className="text-xs">
                    {sensor.id}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  {getSignalBars(sensor.signalStrength)}
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    {sensor.alertsEnabled ? <Bell className="h-3 w-3" /> : <BellOff className="h-3 w-3" />}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <h3 className="font-medium text-gray-900 text-sm mb-1">{sensor.name}</h3>
                  <div className="flex items-center gap-2 mb-2">
                    {getStatusBadge(sensor.status)}
                    {sensor.batteryLevel && (
                      <Badge variant="outline" className="text-xs">
                        🔋 {sensor.batteryLevel}%
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="text-center py-4">
                  <div className="text-3xl font-bold text-gray-900 mb-1">
                    {sensor.value}
                    <span className="text-lg font-normal text-gray-600 ml-1">
                      {sensor.unit}
                    </span>
                  </div>
                  
                  {/* Warning Range Indicator */}
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div
                      className={`h-2 rounded-full ${
                        sensor.value < sensor.warningMin || sensor.value > sensor.warningMax
                          ? 'bg-red-500'
                          : 'bg-green-500'
                      }`}
                      style={{ 
                        width: `${Math.min(100, Math.max(0, ((sensor.value - sensor.minValue) / (sensor.maxValue - sensor.minValue)) * 100))}%` 
                      }}
                    />
                  </div>
                </div>

                <div className="space-y-1 text-xs text-gray-600">
                  <div className="flex justify-between">
                    <span>Konum:</span>
                    <span>{sensor.location}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Bölge:</span>
                    <span>{sensor.zone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Son Güncelleme:</span>
                    <span>{new Date(sensor.lastUpdate).toLocaleTimeString('tr-TR')}</span>
                  </div>
                </div>

                {(sensor.status === "warning" || sensor.status === "error") && (
                  <div className={`p-2 rounded text-xs ${
                    sensor.status === "error" 
                      ? "bg-red-50 text-red-800 border border-red-200" 
                      : "bg-orange-50 text-orange-800 border border-orange-200"
                  }`}>
                    {sensor.status === "error" 
                      ? "Acil müdahale gerekiyor!" 
                      : "Değer normal aralığın dışında"}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredSensors.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Sensör bulunamadı</h3>
              <p className="text-gray-600 mb-4">
                Arama kriterlerinize uygun sensör bulunmuyor.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}