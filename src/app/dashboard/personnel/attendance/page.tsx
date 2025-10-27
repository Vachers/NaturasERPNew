"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar } from "@/components/ui/calendar"
import { 
  Clock,
  Plus,
  Search,
  Filter,
  Download,
  Upload,
  Edit,
  Eye,
  Trash2,
  Calendar as CalendarIcon,
  Users,
  TrendingUp,
  TrendingDown,
  User,
  Building2,
  Timer,
  PlayCircle,
  PauseCircle,
  StopCircle,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Coffee,
  Home,
  MapPin,
  Smartphone,
  Wifi,
  Activity,
  BarChart3,
  PieChart
} from "lucide-react"
import Link from "next/link"

interface AttendanceRecord {
  id: string
  employeeId: string
  employeeName: string
  employeeNumber: string
  department: string
  position: string
  date: string
  checkInTime?: string
  checkOutTime?: string
  breakStart?: string
  breakEnd?: string
  workingHours: number
  overtimeHours: number
  lateMinutes: number
  earlyLeaveMinutes: number
  status: "present" | "absent" | "late" | "half_day" | "overtime" | "leave"
  locationCheckIn?: string
  locationCheckOut?: string
  deviceType?: "mobile" | "desktop" | "biometric" | "manual"
  notes?: string
  shift: "morning" | "afternoon" | "night"
  expectedStart: string
  expectedEnd: string
  breaks: number
}

// Şu an için mock data'yı tutuyoruz, ancak API'den veriyi çekeceğiz
const mockAttendanceRecords: AttendanceRecord[] = [
  {
    id: "ATT-001",
    employeeId: "EMP-001",
    employeeName: "Ahmet Yılmaz",
    employeeNumber: "2024001",
    department: "Mühendislik",
    position: "Yazılım Geliştirici",
    date: "2024-01-15",
    checkInTime: "08:45",
    checkOutTime: "18:30",
    breakStart: "12:00",
    breakEnd: "13:00",
    workingHours: 8.75,
    overtimeHours: 0.75,
    lateMinutes: 15,
    earlyLeaveMinutes: 0,
    status: "overtime",
    locationCheckIn: "İstanbul Ofis",
    locationCheckOut: "İstanbul Ofis",
    deviceType: "mobile",
    notes: "Proje teslimi nedeniyle fazla mesai",
    shift: "morning",
    expectedStart: "09:00",
    expectedEnd: "18:00",
    breaks: 1
  },
  {
    id: "ATT-002",
    employeeId: "EMP-002",
    employeeName: "Ayşe Kaya",
    employeeNumber: "2024002",
    department: "İnsan Kaynakları",
    position: "İK Uzmanı",
    date: "2024-01-15",
    checkInTime: "09:00",
    checkOutTime: "18:00",
    breakStart: "12:30",
    breakEnd: "13:30",
    workingHours: 8,
    overtimeHours: 0,
    lateMinutes: 0,
    earlyLeaveMinutes: 0,
    status: "present",
    locationCheckIn: "İstanbul Ofis",
    locationCheckOut: "İstanbul Ofis",
    deviceType: "biometric",
    shift: "morning",
    expectedStart: "09:00",
    expectedEnd: "18:00",
    breaks: 1
  },
  {
    id: "ATT-003",
    employeeId: "EMP-003",
    employeeName: "Mehmet Özkan",
    employeeNumber: "2024003",
    department: "Mühendislik",
    position: "Kıdemli Yazılım Geliştirici",
    date: "2024-01-15",
    checkInTime: "09:30",
    checkOutTime: "17:45",
    breakStart: "12:15",
    breakEnd: "13:00",
    workingHours: 7.5,
    overtimeHours: 0,
    lateMinutes: 30,
    earlyLeaveMinutes: 15,
    status: "late",
    locationCheckIn: "Uzaktan",
    locationCheckOut: "Uzaktan",
    deviceType: "desktop",
    notes: "Evden çalışma günü",
    shift: "morning",
    expectedStart: "09:00",
    expectedEnd: "18:00",
    breaks: 1
  },
  {
    id: "ATT-004",
    employeeId: "EMP-004",
    employeeName: "Fatma Demir",
    employeeNumber: "2024004",
    department: "Pazarlama",
    position: "Dijital Pazarlama Uzmanı",
    date: "2024-01-15",
    status: "absent",
    shift: "morning",
    expectedStart: "09:00",
    expectedEnd: "18:00",
    workingHours: 0,
    overtimeHours: 0,
    lateMinutes: 0,
    earlyLeaveMinutes: 0,
    breaks: 0,
    notes: "Hastalık izni"
  },
  {
    id: "ATT-005",
    employeeId: "EMP-005",
    employeeName: "Can Öztürk",
    employeeNumber: "2024005",
    department: "Finans",
    position: "Mali İşler Uzmanı",
    date: "2024-01-15",
    checkInTime: "09:15",
    checkOutTime: "13:30",
    breakStart: "11:30",
    breakEnd: "12:00",
    workingHours: 4,
    overtimeHours: 0,
    lateMinutes: 15,
    earlyLeaveMinutes: 0,
    status: "half_day",
    locationCheckIn: "İstanbul Ofis",
    locationCheckOut: "İstanbul Ofis",
    deviceType: "biometric",
    notes: "Doktor randevusu",
    shift: "morning",
    expectedStart: "09:00",
    expectedEnd: "18:00",
    breaks: 1
  },
  {
    id: "ATT-006",
    employeeId: "EMP-006",
    employeeName: "Zeynep Arslan",
    employeeNumber: "2024006",
    department: "Satış",
    position: "Satış Temsilcisi",
    date: "2024-01-15",
    status: "leave",
    shift: "morning",
    expectedStart: "09:00",
    expectedEnd: "18:00",
    workingHours: 0,
    overtimeHours: 0,
    lateMinutes: 0,
    earlyLeaveMinutes: 0,
    breaks: 0,
    notes: "Yıllık izin"
  }
]

const getStatusIcon = (status: string) => {
  switch (status) {
    case "present": return <CheckCircle className="h-4 w-4 text-green-600" />
    case "absent": return <XCircle className="h-4 w-4 text-red-600" />
    case "late": return <AlertTriangle className="h-4 w-4 text-orange-600" />
    case "half_day": return <Clock className="h-4 w-4 text-blue-600" />
    case "overtime": return <TrendingUp className="h-4 w-4 text-purple-600" />
    case "leave": return <Coffee className="h-4 w-4 text-gray-600" />
    default: return <Clock className="h-4 w-4" />
  }
}

const getStatusBadge = (status: string) => {
  const variants = {
    present: "default",
    absent: "destructive",
    late: "secondary",
    half_day: "secondary",
    overtime: "secondary",
    leave: "outline"
  } as const
  
  const labels = {
    present: "Mevcut",
    absent: "Yok",
    late: "Geç",
    half_day: "Yarım Gün",
    overtime: "Fazla Mesai",
    leave: "İzinli"
  }
  
  return (
    <Badge variant={variants[status as keyof typeof variants] || "outline"}>
      {labels[status as keyof typeof labels] || status}
    </Badge>
  )
}

const getDeviceIcon = (deviceType?: string) => {
  switch (deviceType) {
    case "mobile": return <Smartphone className="h-3 w-3" />
    case "desktop": return <Wifi className="h-3 w-3" />
    case "biometric": return <Activity className="h-3 w-3" />
    case "manual": return <Edit className="h-3 w-3" />
    default: return <Clock className="h-3 w-3" />
  }
}

export default function AttendancePage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [isNewRecordOpen, setIsNewRecordOpen] = useState(false)
  const [selectedView, setSelectedView] = useState<"daily" | "weekly" | "monthly">("daily")
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // API'den attendance verilerini çek
  useEffect(() => {
    const fetchAttendanceData = async () => {
      try {
        setLoading(true)
        const response = await fetch('/api/personnel/attendance')
        if (!response.ok) {
          throw new Error('Devam verileri alınamadı')
        }
        const data = await response.json()
        if (data.success) {
          // API'den gelen veriyi UI formatına dönüştür
          const transformedData = data.data.map((attendance: any) => ({
            id: attendance.id,
            employeeId: attendance.employeeId,
            employeeName: attendance.employee.fullName,
            employeeNumber: attendance.employee.code,
            department: attendance.employee.departmentId ? "Departman " + attendance.employee.departmentId : "Bilinmiyor",
            position: "Pozisyon",
            date: new Date(attendance.date).toISOString().split('T')[0],
            checkInTime: attendance.checkIn ? new Date(attendance.checkIn).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : undefined,
            checkOutTime: attendance.checkOut ? new Date(attendance.checkOut).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : undefined,
            breakStart: "12:00", // Mock data
            breakEnd: "13:00", // Mock data
            workingHours: calculateWorkingHours(attendance.checkIn, attendance.checkOut),
            overtimeHours: attendance.overtime || 0,
            lateMinutes: 0, // Mock hesaplama
            earlyLeaveMinutes: 0, // Mock hesaplama
            status: determineAttendanceStatus(attendance.checkIn, attendance.checkOut, attendance.overtime),
            locationCheckIn: "İstanbul Ofis", // Mock data
            locationCheckOut: "İstanbul Ofis", // Mock data
            deviceType: "biometric" as const,
            notes: attendance.notes || "",
            shift: "morning" as const,
            expectedStart: "09:00",
            expectedEnd: "18:00",
            breaks: attendance.breakTime ? Math.round(attendance.breakTime) : 1
          }))
          setAttendanceRecords(transformedData)
        } else {
          setError('Veri alınamadı')
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Bilinmeyen hata')
        console.error('Attendance data fetch error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchAttendanceData()
  }, [])

  // Yardımcı fonksiyonlar
  const calculateWorkingHours = (checkIn: string | null, checkOut: string | null): number => {
    if (!checkIn || !checkOut) return 0
    const start = new Date(checkIn)
    const end = new Date(checkOut)
    const diffMs = end.getTime() - start.getTime()
    return Math.round((diffMs / (1000 * 60 * 60)) * 10) / 10 // Saat cinsinden, 1 ondalık
  }

  const determineAttendanceStatus = (checkIn: string | null, checkOut: string | null, overtime: number): AttendanceRecord['status'] => {
    if (!checkIn) return "absent"
    if (overtime && overtime > 0) return "overtime"
    if (!checkOut) return "present"
    return "present"
  }

  const filteredAttendance = attendanceRecords.filter(record => {
    const matchesSearch = record.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         record.employeeNumber.includes(searchQuery) ||
                         record.position.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesDepartment = selectedDepartment === "all" || record.department === selectedDepartment
    const matchesStatus = selectedStatus === "all" || record.status === selectedStatus
    
    return matchesSearch && matchesDepartment && matchesStatus
  })

  const departments = Array.from(new Set(attendanceRecords.map(r => r.department))).sort()

  const attendanceStats = {
    totalPresent: attendanceRecords.filter(r => r.status === "present" || r.status === "overtime" || r.status === "late").length,
    totalAbsent: attendanceRecords.filter(r => r.status === "absent").length,
    totalLate: attendanceRecords.filter(r => r.status === "late").length,
    totalLeave: attendanceRecords.filter(r => r.status === "leave").length,
    avgWorkingHours: attendanceRecords.length > 0 ? Math.round((attendanceRecords.reduce((acc, r) => acc + r.workingHours, 0) / attendanceRecords.length) * 10) / 10 : 0,
    totalOvertimeHours: attendanceRecords.reduce((acc, r) => acc + r.overtimeHours, 0),
    avgLateMinutes: attendanceRecords.length > 0 ? Math.round(attendanceRecords.reduce((acc, r) => acc + r.lateMinutes, 0) / attendanceRecords.length) : 0,
    attendanceRate: attendanceRecords.length > 0 ? Math.round((attendanceRecords.filter(r => r.status !== "absent" && r.status !== "leave").length / attendanceRecords.length) * 100) : 0
  }

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">Devam verileri yükleniyor...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-8">
        <div className="text-center py-8">
          <p className="text-red-600 mb-2">Hata: {error}</p>
          <p className="text-gray-600">Devam verileri yüklenirken bir hata oluştu.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Devam Takibi</h1>
          <p className="text-gray-600 mt-1">
            Personel giriş-çıkış saatleri ve çalışma sürelerini takip edin
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            İçe Aktar
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Rapor İndir
          </Button>
          <Dialog open={isNewRecordOpen} onOpenChange={setIsNewRecordOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Manuel Kayıt
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Manuel Devam Kaydı</DialogTitle>
                <DialogDescription>
                  Personel için manuel giriş-çıkış kaydı oluşturun.
                </DialogDescription>
              </DialogHeader>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="employee">Personel</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Personel seçin..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="emp-001">Ahmet Yılmaz - 2024001</SelectItem>
                      <SelectItem value="emp-002">Ayşe Kaya - 2024002</SelectItem>
                      <SelectItem value="emp-003">Mehmet Özkan - 2024003</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="date">Tarih</Label>
                  <Input id="date" type="date" />
                </div>
                <div>
                  <Label htmlFor="checkIn">Giriş Saati</Label>
                  <Input id="checkIn" type="time" />
                </div>
                <div>
                  <Label htmlFor="checkOut">Çıkış Saati</Label>
                  <Input id="checkOut" type="time" />
                </div>
                <div>
                  <Label htmlFor="breakStart">Mola Başlangıç</Label>
                  <Input id="breakStart" type="time" />
                </div>
                <div>
                  <Label htmlFor="breakEnd">Mola Bitiş</Label>
                  <Input id="breakEnd" type="time" />
                </div>
                <div>
                  <Label htmlFor="location">Lokasyon</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Çalışma lokasyonu..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="office">İstanbul Ofis</SelectItem>
                      <SelectItem value="remote">Uzaktan</SelectItem>
                      <SelectItem value="field">Saha</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="status">Durum</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Devam durumu..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="present">Mevcut</SelectItem>
                      <SelectItem value="late">Geç</SelectItem>
                      <SelectItem value="half_day">Yarım Gün</SelectItem>
                      <SelectItem value="absent">Yok</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2">
                  <Label htmlFor="notes">Notlar</Label>
                  <Textarea id="notes" placeholder="Ek açıklamalar..." />
                </div>
              </div>
              
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsNewRecordOpen(false)}>
                  İptal
                </Button>
                <Button onClick={() => setIsNewRecordOpen(false)}>
                  Kaydet
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* View Toggle */}
      <div className="flex justify-center">
        <Tabs value={selectedView} onValueChange={(v) => setSelectedView(v as "daily" | "weekly" | "monthly")}>
          <TabsList>
            <TabsTrigger value="daily">Günlük</TabsTrigger>
            <TabsTrigger value="weekly">Haftalık</TabsTrigger>
            <TabsTrigger value="monthly">Aylık</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Katılım Oranı</p>
                <p className="text-2xl font-bold text-green-600">%{attendanceStats.attendanceRate}</p>
                <p className="text-xs text-gray-500 mt-1">{attendanceStats.totalPresent} kişi mevcut</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Ortalama Çalışma</p>
                <p className="text-2xl font-bold text-blue-600">{attendanceStats.avgWorkingHours}h</p>
                <p className="text-xs text-gray-500 mt-1">Günlük ortalama</p>
              </div>
              <Clock className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Fazla Mesai</p>
                <p className="text-2xl font-bold text-purple-600">{attendanceStats.totalOvertimeHours}h</p>
                <p className="text-xs text-gray-500 mt-1">Bu dönem</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Geç Kalma</p>
                <p className="text-2xl font-bold text-orange-600">{attendanceStats.totalLate}</p>
                <p className="text-xs text-gray-500 mt-1">{attendanceStats.avgLateMinutes} dk ortalama</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-600" />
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
                <p className="text-sm font-medium text-gray-600">Devamsızlık</p>
                <p className="text-2xl font-bold text-red-600">{attendanceStats.totalAbsent}</p>
                <p className="text-xs text-gray-500 mt-1">Mazeretli/Mazeretsiz</p>
              </div>
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">İzinli Personel</p>
                <p className="text-2xl font-bold text-gray-600">{attendanceStats.totalLeave}</p>
                <p className="text-xs text-gray-500 mt-1">Yıllık/Hastalık</p>
              </div>
              <Coffee className="h-8 w-8 text-gray-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Aktif Personel</p>
                <p className="text-2xl font-bold text-blue-600">{attendanceRecords.length}</p>
                <p className="text-xs text-gray-500 mt-1">Toplam kayıt</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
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
                placeholder="Personel, pozisyon ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64"
              />
            </div>
            
            <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Departman" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Departmanlar</SelectItem>
                {departments.map(department => (
                  <SelectItem key={department} value={department}>{department}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Devam Durumu" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                <SelectItem value="present">Mevcut</SelectItem>
                <SelectItem value="absent">Yok</SelectItem>
                <SelectItem value="late">Geç</SelectItem>
                <SelectItem value="half_day">Yarım Gün</SelectItem>
                <SelectItem value="overtime">Fazla Mesai</SelectItem>
                <SelectItem value="leave">İzinli</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" size="sm">
              <CalendarIcon className="h-4 w-4 mr-2" />
              {selectedDate.toLocaleDateString('tr-TR')}
            </Button>

            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filtrele
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Attendance Records List */}
      <div className="space-y-4">
        {filteredAttendance.map((record) => (
          <Card key={record.id} className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-green-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                    {record.employeeName.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg text-gray-900">{record.employeeName}</h3>
                      {getStatusBadge(record.status)}
                      <Badge variant="outline" className="text-xs">
                        {record.date}
                      </Badge>
                      <Badge variant="outline" className="text-xs capitalize">
                        {record.shift === "morning" ? "Sabah" : record.shift === "afternoon" ? "Öğleden Sonra" : "Gece"} Vardiyası
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {record.employeeNumber}
                      </div>
                      <div className="flex items-center gap-1">
                        <Building2 className="h-3 w-3" />
                        {record.department}
                      </div>
                      <div className="flex items-center gap-1">
                        <Timer className="h-3 w-3" />
                        {record.position}
                      </div>
                      <div className="flex items-center gap-1">
                        {record.deviceType && getDeviceIcon(record.deviceType)}
                        {record.deviceType === "mobile" ? "Mobil" : 
                         record.deviceType === "desktop" ? "Masaüstü" :
                         record.deviceType === "biometric" ? "Parmak İzi" : "Manuel"}
                      </div>
                    </div>

                    {/* Time Details */}
                    {record.status !== "absent" && record.status !== "leave" && (
                      <div className="grid grid-cols-2 md:grid-cols-6 gap-4 text-sm mb-3">
                        <div className="text-center p-2 bg-green-50 rounded">
                          <p className="text-xs text-gray-500">Giriş</p>
                          <p className="font-semibold text-green-700">{record.checkInTime || "-"}</p>
                        </div>
                        <div className="text-center p-2 bg-blue-50 rounded">
                          <p className="text-xs text-gray-500">Çıkış</p>
                          <p className="font-semibold text-blue-700">{record.checkOutTime || "-"}</p>
                        </div>
                        <div className="text-center p-2 bg-orange-50 rounded">
                          <p className="text-xs text-gray-500">Mola</p>
                          <p className="font-semibold text-orange-700">
                            {record.breakStart && record.breakEnd ? 
                              `${record.breakStart}-${record.breakEnd}` : "-"}
                          </p>
                        </div>
                        <div className="text-center p-2 bg-purple-50 rounded">
                          <p className="text-xs text-gray-500">Çalışma</p>
                          <p className="font-semibold text-purple-700">{record.workingHours}h</p>
                        </div>
                        <div className="text-center p-2 bg-yellow-50 rounded">
                          <p className="text-xs text-gray-500">Fazla Mesai</p>
                          <p className="font-semibold text-yellow-700">{record.overtimeHours}h</p>
                        </div>
                        <div className="text-center p-2 bg-red-50 rounded">
                          <p className="text-xs text-gray-500">Geç Kalma</p>
                          <p className="font-semibold text-red-700">{record.lateMinutes}dk</p>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Beklenen Saat:</span> {record.expectedStart} - {record.expectedEnd}
                      </div>
                      {record.locationCheckIn && (
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          <span className="font-medium">Lokasyon:</span> {record.locationCheckIn}
                        </div>
                      )}
                      <div>
                        <span className="font-medium">Mola Sayısı:</span> {record.breaks}
                      </div>
                      {record.earlyLeaveMinutes > 0 && (
                        <div>
                          <span className="font-medium">Erken Çıkış:</span> {record.earlyLeaveMinutes}dk
                        </div>
                      )}
                    </div>

                    {record.notes && (
                      <div className="text-sm text-gray-600 mt-2">
                        <span className="font-medium">Notlar:</span> {record.notes}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-2" />
                    Detay
                  </Button>
                  <Button variant="outline" size="sm">
                    <Edit className="h-4 w-4 mr-2" />
                    Düzenle
                  </Button>
                  {record.status === "present" && !record.checkOutTime && (
                    <Button variant="outline" size="sm">
                      <StopCircle className="h-4 w-4 mr-2" />
                      Çıkış Yap
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredAttendance.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">Devam kaydı bulunamadı</p>
              <p className="text-gray-600">
                Arama kriterlerinizi değiştirin veya yeni kayıt oluşturun.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Hızlı İşlemler
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-24 flex-col gap-2">
              <PlayCircle className="h-8 w-8 text-green-600" />
              <span className="text-sm">Vardiya Başlat</span>
            </Button>
            <Button variant="outline" className="h-24 flex-col gap-2">
              <PauseCircle className="h-8 w-8 text-orange-600" />
              <span className="text-sm">Mola Ver</span>
            </Button>
            <Button variant="outline" className="h-24 flex-col gap-2">
              <StopCircle className="h-8 w-8 text-red-600" />
              <span className="text-sm">Vardiya Bitir</span>
            </Button>
            <Button variant="outline" className="h-24 flex-col gap-2">
              <BarChart3 className="h-8 w-8 text-blue-600" />
              <span className="text-sm">Rapor Görüntüle</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}