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
  Coffee,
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
  CheckCircle,
  Clock,
  XCircle,
  AlertTriangle,
  User,
  Building2,
  FileText,
  Heart,
  Baby,
  Plane,
  Home,
  GraduationCap,
  Stethoscope,
  PlusCircle,
  MinusCircle,
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  Activity,
  Timer
} from "lucide-react"
import Link from "next/link"

interface LeaveRequest {
  id: string
  employeeId: string
  employeeName: string
  employeeNumber: string
  department: string
  position: string
  leaveType: "annual" | "sick" | "maternity" | "paternity" | "personal" | "emergency" | "education" | "bereavement"
  startDate: string
  endDate: string
  totalDays: number
  reason: string
  status: "pending" | "approved" | "rejected" | "cancelled"
  appliedDate: string
  approvedBy?: string
  approvedDate?: string
  rejectionReason?: string
  emergencyContact?: string
  medicalCertificate?: boolean
  attachments?: string[]
  coveringEmployee?: string
  handoverNotes?: string
  returnDate?: string
  actualReturnDate?: string
}

interface LeaveBalance {
  employeeId: string
  employeeName: string
  annualLeave: {
    total: number
    used: number
    remaining: number
    expires: string
  }
  sickLeave: {
    total: number
    used: number
    remaining: number
  }
  personalLeave: {
    total: number
    used: number
    remaining: number
  }
  maternityLeave?: {
    total: number
    used: number
    remaining: number
  }
}

// Şu an için mock data'yı tutuyoruz, ancak API'den veriyi çekeceğiz
const mockLeaveRequests: LeaveRequest[] = [
  {
    id: "LR-001",
    employeeId: "EMP-001",
    employeeName: "Ahmet Yılmaz",
    employeeNumber: "2024001",
    department: "Mühendislik",
    position: "Yazılım Geliştirici",
    leaveType: "annual",
    startDate: "2024-02-15",
    endDate: "2024-02-20",
    totalDays: 4,
    reason: "Aile ziyareti ve dinlenme",
    status: "approved",
    appliedDate: "2024-01-20",
    approvedBy: "İK Müdürü",
    approvedDate: "2024-01-22",
    coveringEmployee: "Mehmet Özkan",
    handoverNotes: "Proje taskları teslim edildi"
  },
  {
    id: "LR-002",
    employeeId: "EMP-002",
    employeeName: "Ayşe Kaya",
    employeeNumber: "2024002",
    department: "İnsan Kaynakları",
    position: "İK Uzmanı",
    leaveType: "sick",
    startDate: "2024-01-22",
    endDate: "2024-01-24",
    totalDays: 3,
    reason: "Grip nedeniyle istirahat",
    status: "approved",
    appliedDate: "2024-01-21",
    approvedBy: "İK Müdürü",
    approvedDate: "2024-01-21",
    medicalCertificate: true,
    actualReturnDate: "2024-01-25"
  },
  {
    id: "LR-003",
    employeeId: "EMP-003",
    employeeName: "Mehmet Özkan",
    employeeNumber: "2024003",
    department: "Mühendislik",
    position: "Kıdemli Yazılım Geliştirici",
    leaveType: "education",
    startDate: "2024-02-10",
    endDate: "2024-02-12",
    totalDays: 3,
    reason: "AWS Sertifikasyon eğitimi",
    status: "pending",
    appliedDate: "2024-01-25",
    coveringEmployee: "Ahmet Yılmaz"
  },
  {
    id: "LR-004",
    employeeId: "EMP-004",
    employeeName: "Fatma Demir",
    employeeNumber: "2024004",
    department: "Pazarlama",
    position: "Dijital Pazarlama Uzmanı",
    leaveType: "personal",
    startDate: "2024-01-30",
    endDate: "2024-01-30",
    totalDays: 1,
    reason: "Kişisel işler",
    status: "rejected",
    appliedDate: "2024-01-28",
    rejectionReason: "Kampanya dönemi nedeniyle uygun değil",
    approvedBy: "Pazarlama Müdürü",
    approvedDate: "2024-01-29"
  },
  {
    id: "LR-005",
    employeeId: "EMP-005",
    employeeName: "Can Öztürk",
    employeeNumber: "2024005",
    department: "Finans",
    position: "Mali İşler Uzmanı",
    leaveType: "emergency",
    startDate: "2024-01-26",
    endDate: "2024-01-26",
    totalDays: 1,
    reason: "Acil aile durumu",
    status: "approved",
    appliedDate: "2024-01-26",
    approvedBy: "İK Müdürü",
    approvedDate: "2024-01-26",
    emergencyContact: "555-123-4567"
  },
  {
    id: "LR-006",
    employeeId: "EMP-006",
    employeeName: "Zeynep Arslan",
    employeeNumber: "2024006",
    department: "Satış",
    position: "Satış Temsilcisi",
    leaveType: "maternity",
    startDate: "2024-03-01",
    endDate: "2024-09-01",
    totalDays: 126,
    reason: "Doğum izni",
    status: "approved",
    appliedDate: "2024-01-15",
    approvedBy: "İK Müdürü",
    approvedDate: "2024-01-16",
    coveringEmployee: "Satış Ekibi",
    handoverNotes: "Müşteri portföyü paylaşıldı"
  }
]

const mockLeaveBalances: LeaveBalance[] = [
  {
    employeeId: "EMP-001",
    employeeName: "Ahmet Yılmaz",
    annualLeave: {
      total: 20,
      used: 4,
      remaining: 16,
      expires: "2024-12-31"
    },
    sickLeave: {
      total: 12,
      used: 0,
      remaining: 12
    },
    personalLeave: {
      total: 5,
      used: 1,
      remaining: 4
    }
  },
  {
    employeeId: "EMP-002",
    employeeName: "Ayşe Kaya",
    annualLeave: {
      total: 22,
      used: 2,
      remaining: 20,
      expires: "2024-12-31"
    },
    sickLeave: {
      total: 12,
      used: 3,
      remaining: 9
    },
    personalLeave: {
      total: 5,
      used: 0,
      remaining: 5
    }
  },
  {
    employeeId: "EMP-003",
    employeeName: "Mehmet Özkan",
    annualLeave: {
      total: 25,
      used: 5,
      remaining: 20,
      expires: "2024-12-31"
    },
    sickLeave: {
      total: 12,
      used: 1,
      remaining: 11
    },
    personalLeave: {
      total: 5,
      used: 2,
      remaining: 3
    }
  }
]

const getLeaveTypeIcon = (type: string) => {
  switch (type) {
    case "annual": return <Plane className="h-4 w-4 text-blue-600" />
    case "sick": return <Stethoscope className="h-4 w-4 text-red-600" />
    case "maternity": return <Baby className="h-4 w-4 text-pink-600" />
    case "paternity": return <Heart className="h-4 w-4 text-purple-600" />
    case "personal": return <User className="h-4 w-4 text-gray-600" />
    case "emergency": return <AlertTriangle className="h-4 w-4 text-orange-600" />
    case "education": return <GraduationCap className="h-4 w-4 text-green-600" />
    case "bereavement": return <Home className="h-4 w-4 text-black" />
    default: return <Coffee className="h-4 w-4" />
  }
}

const getLeaveTypeName = (type: string) => {
  const names = {
    annual: "Yıllık İzin",
    sick: "Hastalık İzni",
    maternity: "Doğum İzni",
    paternity: "Babalık İzni",
    personal: "Kişisel İzin",
    emergency: "Acil İzin",
    education: "Eğitim İzni",
    bereavement: "Yas İzni"
  }
  return names[type as keyof typeof names] || type
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case "approved": return <CheckCircle className="h-4 w-4 text-green-600" />
    case "pending": return <Clock className="h-4 w-4 text-orange-600" />
    case "rejected": return <XCircle className="h-4 w-4 text-red-600" />
    case "cancelled": return <MinusCircle className="h-4 w-4 text-gray-600" />
    default: return <Clock className="h-4 w-4" />
  }
}

const getStatusBadge = (status: string) => {
  const variants = {
    approved: "default",
    pending: "secondary",
    rejected: "destructive",
    cancelled: "outline"
  } as const
  
  const labels = {
    approved: "Onaylandı",
    pending: "Beklemede",
    rejected: "Reddedildi",
    cancelled: "İptal Edildi"
  }
  
  return (
    <Badge variant={variants[status as keyof typeof variants] || "outline"}>
      {labels[status as keyof typeof labels] || status}
    </Badge>
  )
}

export default function LeavePage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedLeaveType, setSelectedLeaveType] = useState<string>("all")
  const [isNewLeaveOpen, setIsNewLeaveOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<"requests" | "balances" | "calendar">("requests")
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([])
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // API'den leave verilerini çek
  useEffect(() => {
    const fetchLeaveData = async () => {
      try {
        setLoading(true)
        const response = await fetch('/api/personnel/leaves')
        if (!response.ok) {
          throw new Error('İzin verileri alınamadı')
        }
        const data = await response.json()
        if (data.success) {
          // API'den gelen veriyi UI formatına dönüştür
          const transformedRequests = data.data.map((leave: any) => ({
            id: leave.id,
            employeeId: leave.employeeId,
            employeeName: leave.employee.fullName,
            employeeNumber: leave.employee.code,
            department: leave.employee.department?.name || "Bilinmiyor",
            position: leave.employee.position?.title || "Bilinmiyor",
            leaveType: leave.leaveType.toLowerCase(),
            startDate: new Date(leave.startDate).toISOString().split('T')[0],
            endDate: new Date(leave.endDate).toISOString().split('T')[0],
            totalDays: leave.totalDays,
            reason: leave.reason,
            status: leave.status.toLowerCase(),
            appliedDate: new Date(leave.createdAt).toISOString().split('T')[0],
            approvedBy: leave.approver?.fullName || undefined,
            approvedDate: leave.approvedAt ? new Date(leave.approvedAt).toISOString().split('T')[0] : undefined,
            rejectionReason: leave.rejectionReason || undefined,
            emergencyContact: leave.emergencyContact || undefined,
            medicalCertificate: false, // API'de bu field yok
            attachments: leave.attachments || [],
            coveringEmployee: undefined, // API'de bu field yok
            handoverNotes: undefined, // API'de bu field yok
            returnDate: undefined, // API'de bu field yok
            actualReturnDate: undefined // API'de bu field yok
          }))
          setLeaveRequests(transformedRequests)

          // Mock leave balances - gerçek API'de bu veriler farklı endpoint'ten gelecek
          setLeaveBalances(mockLeaveBalances)
        } else {
          setError('Veri alınamadı')
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Bilinmeyen hata')
        console.error('Leave data fetch error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchLeaveData()
  }, [])

  const filteredLeaveRequests = leaveRequests.filter(request => {
    const matchesSearch = request.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         request.employeeNumber.includes(searchQuery) ||
                         request.reason.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesDepartment = selectedDepartment === "all" || request.department === selectedDepartment
    const matchesStatus = selectedStatus === "all" || request.status === selectedStatus
    const matchesLeaveType = selectedLeaveType === "all" || request.leaveType === selectedLeaveType
    
    return matchesSearch && matchesDepartment && matchesStatus && matchesLeaveType
  })

  const departments = Array.from(new Set(leaveRequests.map(r => r.department))).sort()
  const leaveTypes = Array.from(new Set(leaveRequests.map(r => r.leaveType))).sort()

  const leaveStats = {
    totalRequests: leaveRequests.length,
    pendingRequests: leaveRequests.filter(r => r.status === "pending").length,
    approvedRequests: leaveRequests.filter(r => r.status === "approved").length,
    rejectedRequests: leaveRequests.filter(r => r.status === "rejected").length,
    totalDaysRequested: leaveRequests.reduce((acc, r) => acc + r.totalDays, 0),
    avgRequestDays: leaveRequests.length > 0 ? Math.round(leaveRequests.reduce((acc, r) => acc + r.totalDays, 0) / leaveRequests.length) : 0,
    mostCommonType: "annual",
    urgentRequests: leaveRequests.filter(r => r.leaveType === "emergency" || r.leaveType === "sick").length
  }

  const balanceStats = {
    totalAnnualLeave: leaveBalances.reduce((acc, b) => acc + b.annualLeave.remaining, 0),
    totalSickLeave: leaveBalances.reduce((acc, b) => acc + b.sickLeave.remaining, 0),
    totalPersonalLeave: leaveBalances.reduce((acc, b) => acc + b.personalLeave.remaining, 0),
    employeesWithLowBalance: leaveBalances.filter(b => b.annualLeave.remaining < 5).length
  }

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">İzin verileri yükleniyor...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-8">
        <div className="text-center py-8">
          <p className="text-red-600 mb-2">Hata: {error}</p>
          <p className="text-gray-600">İzin verileri yüklenirken bir hata oluştu.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">İzin Yönetimi</h1>
          <p className="text-gray-600 mt-1">
            Personel izin taleplerini yönetin ve izin bakiyelerini takip edin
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
          <Dialog open={isNewLeaveOpen} onOpenChange={setIsNewLeaveOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Yeni İzin Talebi
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Yeni İzin Talebi</DialogTitle>
                <DialogDescription>
                  Personel için yeni izin talebi oluşturun.
                </DialogDescription>
              </DialogHeader>
              
              <Tabs defaultValue="basic" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="basic">Temel Bilgiler</TabsTrigger>
                  <TabsTrigger value="details">Detaylar</TabsTrigger>
                  <TabsTrigger value="handover">Devir</TabsTrigger>
                </TabsList>
                
                <TabsContent value="basic" className="space-y-4">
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
                      <Label htmlFor="leaveType">İzin Türü</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="İzin türü seçin..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="annual">Yıllık İzin</SelectItem>
                          <SelectItem value="sick">Hastalık İzni</SelectItem>
                          <SelectItem value="personal">Kişisel İzin</SelectItem>
                          <SelectItem value="emergency">Acil İzin</SelectItem>
                          <SelectItem value="education">Eğitim İzni</SelectItem>
                          <SelectItem value="maternity">Doğum İzni</SelectItem>
                          <SelectItem value="paternity">Babalık İzni</SelectItem>
                          <SelectItem value="bereavement">Yas İzni</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="startDate">Başlangıç Tarihi</Label>
                      <Input id="startDate" type="date" />
                    </div>
                    <div>
                      <Label htmlFor="endDate">Bitiş Tarihi</Label>
                      <Input id="endDate" type="date" />
                    </div>
                    <div className="col-span-2">
                      <Label htmlFor="reason">İzin Nedeni</Label>
                      <Textarea id="reason" placeholder="İzin nedenini açıklayın..." />
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="details" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="emergencyContact">Acil Durum İletişim</Label>
                      <Input id="emergencyContact" placeholder="Telefon numarası..." />
                    </div>
                    <div>
                      <Label htmlFor="returnDate">Dönüş Tarihi</Label>
                      <Input id="returnDate" type="date" />
                    </div>
                    <div className="col-span-2">
                      <Label htmlFor="medicalCertificate">Tıbbi Rapor</Label>
                      <div className="flex items-center space-x-2">
                        <input type="checkbox" id="medicalCertificate" className="rounded border border-gray-300" />
                        <label htmlFor="medicalCertificate" className="text-sm">Tıbbi rapor mevcut</label>
                      </div>
                    </div>
                    <div className="col-span-2">
                      <Label htmlFor="attachments">Ekler</Label>
                      <Input id="attachments" type="file" multiple />
                      <p className="text-xs text-gray-500 mt-1">
                        Tıbbi rapor, onay belgesi vb. dosyaları ekleyebilirsiniz.
                      </p>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="handover" className="space-y-4">
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <Label htmlFor="coveringEmployee">Vekalet Eden Personel</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Vekalet edecek personel..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="emp-001">Ahmet Yılmaz</SelectItem>
                          <SelectItem value="emp-002">Ayşe Kaya</SelectItem>
                          <SelectItem value="emp-003">Mehmet Özkan</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="handoverNotes">Devir Notları</Label>
                      <Textarea 
                        id="handoverNotes" 
                        placeholder="Devredilecek işler, önemli notlar, iletişim bilgileri..."
                        rows={4}
                      />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
              
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsNewLeaveOpen(false)}>
                  İptal
                </Button>
                <Button onClick={() => setIsNewLeaveOpen(false)}>
                  İzin Talebini Gönder
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "requests" | "balances" | "calendar")}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="requests">İzin Talepleri</TabsTrigger>
          <TabsTrigger value="balances">İzin Bakiyeleri</TabsTrigger>
          <TabsTrigger value="calendar">İzin Takvimi</TabsTrigger>
        </TabsList>
        
        <TabsContent value="requests" className="space-y-6">
          {/* Request Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Toplam Talep</p>
                    <p className="text-2xl font-bold text-blue-600">{leaveStats.totalRequests}</p>
                    <p className="text-xs text-gray-500 mt-1">{leaveStats.totalDaysRequested} gün</p>
                  </div>
                  <FileText className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Beklemede</p>
                    <p className="text-2xl font-bold text-orange-600">{leaveStats.pendingRequests}</p>
                    <p className="text-xs text-gray-500 mt-1">Onay bekliyor</p>
                  </div>
                  <Clock className="h-8 w-8 text-orange-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Onaylandı</p>
                    <p className="text-2xl font-bold text-green-600">{leaveStats.approvedRequests}</p>
                    <p className="text-xs text-gray-500 mt-1">Bu dönem</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Acil Talepler</p>
                    <p className="text-2xl font-bold text-red-600">{leaveStats.urgentRequests}</p>
                    <p className="text-xs text-gray-500 mt-1">Hızlı işlem gerekli</p>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-red-600" />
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
                    placeholder="Personel, neden ara..."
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

                <Select value={selectedLeaveType} onValueChange={setSelectedLeaveType}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="İzin Türü" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tüm İzin Türleri</SelectItem>
                    {leaveTypes.map(type => (
                      <SelectItem key={type} value={type}>{getLeaveTypeName(type)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Durum" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tüm Durumlar</SelectItem>
                    <SelectItem value="pending">Beklemede</SelectItem>
                    <SelectItem value="approved">Onaylandı</SelectItem>
                    <SelectItem value="rejected">Reddedildi</SelectItem>
                    <SelectItem value="cancelled">İptal Edildi</SelectItem>
                  </SelectContent>
                </Select>

                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-2" />
                  Filtrele
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Leave Requests List */}
          <div className="space-y-4">
            {filteredLeaveRequests.map((request) => (
              <Card key={request.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                        {request.employeeName.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg text-gray-900">{request.employeeName}</h3>
                          {getStatusBadge(request.status)}
                          <div className="flex items-center gap-1 text-sm">
                            {getLeaveTypeIcon(request.leaveType)}
                            <span>{getLeaveTypeName(request.leaveType)}</span>
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {request.totalDays} gün
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                          <div className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {request.employeeNumber}
                          </div>
                          <div className="flex items-center gap-1">
                            <Building2 className="h-3 w-3" />
                            {request.department}
                          </div>
                          <div className="flex items-center gap-1">
                            <CalendarIcon className="h-3 w-3" />
                            {new Date(request.startDate).toLocaleDateString('tr-TR')} - {new Date(request.endDate).toLocaleDateString('tr-TR')}
                          </div>
                          <div className="flex items-center gap-1">
                            <Timer className="h-3 w-3" />
                            {new Date(request.appliedDate).toLocaleDateString('tr-TR')}
                          </div>
                        </div>

                        <div className="mb-3">
                          <span className="font-medium text-sm">Neden:</span>
                          <p className="text-sm text-gray-600 mt-1">{request.reason}</p>
                        </div>

                        {request.status === "approved" && request.approvedBy && (
                          <div className="text-sm text-green-700 mb-2">
                            <span className="font-medium">Onaylayan:</span> {request.approvedBy} 
                            {request.approvedDate && ` (${new Date(request.approvedDate).toLocaleDateString('tr-TR')})`}
                          </div>
                        )}

                        {request.status === "rejected" && request.rejectionReason && (
                          <div className="text-sm text-red-700 mb-2">
                            <span className="font-medium">Red Nedeni:</span> {request.rejectionReason}
                          </div>
                        )}

                        {request.coveringEmployee && (
                          <div className="text-sm text-blue-700 mb-2">
                            <span className="font-medium">Vekalet Eden:</span> {request.coveringEmployee}
                          </div>
                        )}

                        {request.emergencyContact && (
                          <div className="text-sm text-orange-700 mb-2">
                            <span className="font-medium">Acil İletişim:</span> {request.emergencyContact}
                          </div>
                        )}

                        {request.medicalCertificate && (
                          <div className="text-sm text-purple-700 mb-2">
                            <span className="font-medium">Tıbbi Rapor:</span> Mevcut
                          </div>
                        )}

                        {request.handoverNotes && (
                          <div className="text-sm text-gray-600">
                            <span className="font-medium">Devir Notları:</span> {request.handoverNotes}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-2" />
                        Detay
                      </Button>
                      {request.status === "pending" && (
                        <>
                          <Button variant="default" size="sm">
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Onayla
                          </Button>
                          <Button variant="destructive" size="sm">
                            <XCircle className="h-4 w-4 mr-2" />
                            Reddet
                          </Button>
                        </>
                      )}
                      {request.status !== "pending" && (
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4 mr-2" />
                          Düzenle
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredLeaveRequests.length === 0 && (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <Coffee className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg font-medium text-gray-900 mb-2">İzin talebi bulunamadı</p>
                  <p className="text-gray-600">
                    Arama kriterlerinizi değiştirin veya yeni izin talebi oluşturun.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
        
        <TabsContent value="balances" className="space-y-6">
          {/* Balance Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Kalan Yıllık İzin</p>
                    <p className="text-2xl font-bold text-blue-600">{balanceStats.totalAnnualLeave}</p>
                    <p className="text-xs text-gray-500 mt-1">Toplam gün</p>
                  </div>
                  <Plane className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Kalan Hastalık İzni</p>
                    <p className="text-2xl font-bold text-red-600">{balanceStats.totalSickLeave}</p>
                    <p className="text-xs text-gray-500 mt-1">Toplam gün</p>
                  </div>
                  <Stethoscope className="h-8 w-8 text-red-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Kalan Kişisel İzin</p>
                    <p className="text-2xl font-bold text-purple-600">{balanceStats.totalPersonalLeave}</p>
                    <p className="text-xs text-gray-500 mt-1">Toplam gün</p>
                  </div>
                  <User className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Düşük Bakiye</p>
                    <p className="text-2xl font-bold text-orange-600">{balanceStats.employeesWithLowBalance}</p>
                    <p className="text-xs text-gray-500 mt-1">Personel sayısı</p>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-orange-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Leave Balances List */}
          <div className="space-y-4">
            {leaveBalances.map((balance) => (
              <Card key={balance.employeeId} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                        {balance.employeeName.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-4">
                          <h3 className="font-semibold text-lg text-gray-900">{balance.employeeName}</h3>
                          {balance.annualLeave.remaining < 5 && (
                            <Badge variant="secondary">
                              <AlertTriangle className="h-3 w-3 mr-1" />
                              Düşük Bakiye
                            </Badge>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {/* Annual Leave */}
                          <div className="p-4 bg-blue-50 rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                              <Plane className="h-4 w-4 text-blue-600" />
                              <span className="font-medium text-blue-900">Yıllık İzin</span>
                            </div>
                            <div className="space-y-1">
                              <div className="flex justify-between text-sm">
                                <span>Toplam:</span>
                                <span className="font-medium">{balance.annualLeave.total} gün</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span>Kullanılan:</span>
                                <span className="font-medium text-red-600">{balance.annualLeave.used} gün</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span>Kalan:</span>
                                <span className="font-medium text-blue-600">{balance.annualLeave.remaining} gün</span>
                              </div>
                              <div className="text-xs text-gray-500 mt-2">
                                Son kullanım: {balance.annualLeave.expires}
                              </div>
                            </div>
                          </div>

                          {/* Sick Leave */}
                          <div className="p-4 bg-red-50 rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                              <Stethoscope className="h-4 w-4 text-red-600" />
                              <span className="font-medium text-red-900">Hastalık İzni</span>
                            </div>
                            <div className="space-y-1">
                              <div className="flex justify-between text-sm">
                                <span>Toplam:</span>
                                <span className="font-medium">{balance.sickLeave.total} gün</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span>Kullanılan:</span>
                                <span className="font-medium text-red-600">{balance.sickLeave.used} gün</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span>Kalan:</span>
                                <span className="font-medium text-red-600">{balance.sickLeave.remaining} gün</span>
                              </div>
                            </div>
                          </div>

                          {/* Personal Leave */}
                          <div className="p-4 bg-purple-50 rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                              <User className="h-4 w-4 text-purple-600" />
                              <span className="font-medium text-purple-900">Kişisel İzin</span>
                            </div>
                            <div className="space-y-1">
                              <div className="flex justify-between text-sm">
                                <span>Toplam:</span>
                                <span className="font-medium">{balance.personalLeave.total} gün</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span>Kullanılan:</span>
                                <span className="font-medium text-red-600">{balance.personalLeave.used} gün</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span>Kalan:</span>
                                <span className="font-medium text-purple-600">{balance.personalLeave.remaining} gün</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4 mr-2" />
                        Bakiye Düzenle
                      </Button>
                      <Button variant="outline" size="sm">
                        <FileText className="h-4 w-4 mr-2" />
                        Rapor
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
        
        <TabsContent value="calendar" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarIcon className="h-5 w-5" />
                İzin Takvimi
              </CardTitle>
              <CardDescription>
                Personel izinlerini takvim görünümünde takip edin
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex justify-center">
                <Calendar
                  mode="single"
                  className="rounded-md border"
                />
              </div>
              <div className="mt-6 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-blue-500 rounded"></div>
                  <span className="text-sm">Yıllık İzin</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-red-500 rounded"></div>
                  <span className="text-sm">Hastalık İzni</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-pink-500 rounded"></div>
                  <span className="text-sm">Doğum İzni</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-purple-500 rounded"></div>
                  <span className="text-sm">Kişisel İzin</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}