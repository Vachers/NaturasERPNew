"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  Users,
  UserPlus,
  Calendar,
  Clock,
  TrendingUp,
  Award,
  AlertTriangle,
  CheckCircle,
  Phone,
  Mail,
  MapPin,
  Briefcase,
  GraduationCap,
  DollarSign,
  Star,
  FileText,
  Download,
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  MoreHorizontal,
  Building2,
  Shield
} from "lucide-react"
import Link from "next/link"

interface Employee {
  id: string
  employeeNumber: string
  firstName: string
  lastName: string
  email: string
  phone: string
  department: "production" | "qa" | "rd" | "hr" | "finance" | "sales" | "logistics" | "it" | "management"
  position: string
  level: "junior" | "mid" | "senior" | "lead" | "manager" | "director"
  status: "active" | "inactive" | "on_leave" | "terminated"
  hireDate: string
  salary: number
  location: string
  supervisor?: string
  directReports?: number
  skills: string[]
  certifications: string[]
  performanceRating: number // 1-5
  lastEvaluation: string
  vacationDaysUsed: number
  vacationDaysTotal: number
  avatar?: string
}

const mockEmployees: Employee[] = [
  {
    id: "EMP-001",
    employeeNumber: "001",
    firstName: "Mehmet",
    lastName: "Yılmaz",
    email: "mehmet.yilmaz@company.com",
    phone: "+90 532 123 45 67",
    department: "production",
    position: "Üretim Müdürü",
    level: "manager",
    status: "active",
    hireDate: "2020-03-15",
    salary: 25000,
    location: "İstanbul Fabrika",
    directReports: 8,
    skills: ["Üretim Yönetimi", "Lean Manufacturing", "ISO 9001"],
    certifications: ["PMP", "Six Sigma Green Belt"],
    performanceRating: 4.5,
    lastEvaluation: "2024-01-15",
    vacationDaysUsed: 12,
    vacationDaysTotal: 30,
    avatar: "/avatars/01.png"
  },
  {
    id: "EMP-002",
    employeeNumber: "002",
    firstName: "Fatma",
    lastName: "Kaya",
    email: "fatma.kaya@company.com",
    phone: "+90 532 234 56 78",
    department: "qa",
    position: "Kalite Kontrol Uzmanı",
    level: "senior",
    status: "active",
    hireDate: "2019-07-10",
    salary: 18000,
    location: "İstanbul Fabrika",
    supervisor: "EMP-001",
    skills: ["Analitik Kimya", "HPLC", "GC-MS", "Kalite Sistemleri"],
    certifications: ["ISO 17025", "FDA cGMP"],
    performanceRating: 4.8,
    lastEvaluation: "2024-01-20",
    vacationDaysUsed: 8,
    vacationDaysTotal: 28
  },
  {
    id: "EMP-003",
    employeeNumber: "003",
    firstName: "Ali",
    lastName: "Demir",
    email: "ali.demir@company.com",
    phone: "+90 532 345 67 89",
    department: "rd",
    position: "Ar-Ge Mühendisi",
    level: "mid",
    status: "active",
    hireDate: "2021-09-01",
    salary: 16000,
    location: "İstanbul Ar-Ge",
    supervisor: "EMP-015",
    skills: ["Polimer Kimyası", "Materyal Bilimi", "Spektroskopi"],
    certifications: ["PhD Kimya Mühendisliği"],
    performanceRating: 4.2,
    lastEvaluation: "2023-12-15",
    vacationDaysUsed: 15,
    vacationDaysTotal: 25
  },
  {
    id: "EMP-004",
    employeeNumber: "004",
    firstName: "Ayşe",
    lastName: "Özkan",
    email: "ayse.ozkan@company.com",
    phone: "+90 532 456 78 90",
    department: "hr",
    position: "İnsan Kaynakları Uzmanı",
    level: "mid",
    status: "active",
    hireDate: "2022-02-14",
    salary: 14000,
    location: "İstanbul Merkez",
    supervisor: "EMP-020",
    skills: ["İnsan Kaynakları", "İşe Alım", "Performans Değerlendirme"],
    certifications: ["SHRM-CP", "PHR"],
    performanceRating: 4.0,
    lastEvaluation: "2024-01-10",
    vacationDaysUsed: 10,
    vacationDaysTotal: 25
  },
  {
    id: "EMP-005",
    employeeNumber: "005",
    firstName: "Emre",
    lastName: "Şahin",
    email: "emre.sahin@company.com",
    phone: "+90 532 567 89 01",
    department: "sales",
    position: "Satış Temsilcisi",
    level: "junior",
    status: "on_leave",
    hireDate: "2023-06-01",
    salary: 12000,
    location: "Ankara Bölge",
    supervisor: "EMP-018",
    skills: ["CRM", "B2B Satış", "Müşteri İlişkileri"],
    certifications: ["Satış Teknikleri Sertifikası"],
    performanceRating: 3.8,
    lastEvaluation: "2024-01-05",
    vacationDaysUsed: 20,
    vacationDaysTotal: 22
  },
  {
    id: "EMP-006",
    employeeNumber: "006",
    firstName: "Zeynep",
    lastName: "Arslan",
    email: "zeynep.arslan@company.com",
    phone: "+90 532 678 90 12",
    department: "finance",
    position: "Mali İşler Uzmanı",
    level: "senior",
    status: "active",
    hireDate: "2018-11-20",
    salary: 20000,
    location: "İstanbul Merkez",
    supervisor: "EMP-019",
    skills: ["Muhasebe", "Mali Analiz", "SAP", "IFRS"],
    certifications: ["CPA", "ACCA"],
    performanceRating: 4.6,
    lastEvaluation: "2024-01-25",
    vacationDaysUsed: 5,
    vacationDaysTotal: 28
  }
]

const getDepartmentInfo = (department: string) => {
  const departments = {
    production: { name: "Üretim", color: "bg-blue-100 text-blue-800", icon: <Building2 className="h-3 w-3" /> },
    qa: { name: "Kalite Güvence", color: "bg-green-100 text-green-800", icon: <Shield className="h-3 w-3" /> },
    rd: { name: "Ar-Ge", color: "bg-purple-100 text-purple-800", icon: <GraduationCap className="h-3 w-3" /> },
    hr: { name: "İK", color: "bg-pink-100 text-pink-800", icon: <Users className="h-3 w-3" /> },
    finance: { name: "Mali İşler", color: "bg-yellow-100 text-yellow-800", icon: <DollarSign className="h-3 w-3" /> },
    sales: { name: "Satış", color: "bg-orange-100 text-orange-800", icon: <TrendingUp className="h-3 w-3" /> },
    logistics: { name: "Lojistik", color: "bg-cyan-100 text-cyan-800", icon: <MapPin className="h-3 w-3" /> },
    it: { name: "Bilgi İşlem", color: "bg-gray-100 text-gray-800", icon: <Award className="h-3 w-3" /> },
    management: { name: "Yönetim", color: "bg-red-100 text-red-800", icon: <Star className="h-3 w-3" /> }
  }
  
  return departments[department as keyof typeof departments] || departments.production
}

const getStatusBadge = (status: string) => {
  switch (status) {
    case "active": return <Badge variant="default">Aktif</Badge>
    case "inactive": return <Badge variant="secondary">Pasif</Badge>
    case "on_leave": return <Badge variant="outline">İzinli</Badge>
    case "terminated": return <Badge variant="destructive">Ayrılmış</Badge>
    default: return <Badge variant="outline">Bilinmeyor</Badge>
  }
}

const getLevelBadge = (level: string) => {
  const levels = {
    junior: { label: "Junior", variant: "outline" as const },
    mid: { label: "Mid", variant: "secondary" as const },
    senior: { label: "Senior", variant: "default" as const },
    lead: { label: "Lead", variant: "default" as const },
    manager: { label: "Müdür", variant: "default" as const },
    director: { label: "Direktör", variant: "default" as const }
  }
  
  const levelInfo = levels[level as keyof typeof levels] || levels.junior
  return <Badge variant={levelInfo.variant}>{levelInfo.label}</Badge>
}

const getPerformanceColor = (rating: number) => {
  if (rating >= 4.5) return "text-green-600"
  if (rating >= 4.0) return "text-blue-600"
  if (rating >= 3.5) return "text-yellow-600"
  return "text-red-600"
}

export default function PersonnelPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedLevel, setSelectedLevel] = useState<string>("all")

  const filteredEmployees = mockEmployees.filter(employee => {
    const matchesSearch = `${employee.firstName} ${employee.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         employee.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         employee.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         employee.employeeNumber.includes(searchQuery)
    const matchesDepartment = selectedDepartment === "all" || employee.department === selectedDepartment
    const matchesStatus = selectedStatus === "all" || employee.status === selectedStatus
    const matchesLevel = selectedLevel === "all" || employee.level === selectedLevel
    
    return matchesSearch && matchesDepartment && matchesStatus && matchesLevel
  })

  const departments = Array.from(new Set(mockEmployees.map(e => e.department)))

  const hrStats = {
    totalEmployees: mockEmployees.length,
    activeEmployees: mockEmployees.filter(e => e.status === "active").length,
    onLeave: mockEmployees.filter(e => e.status === "on_leave").length,
    newHires: mockEmployees.filter(e => {
      const hireDate = new Date(e.hireDate)
      const threeMonthsAgo = new Date()
      threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3)
      return hireDate >= threeMonthsAgo
    }).length,
    avgPerformance: Number((mockEmployees.reduce((acc, e) => acc + e.performanceRating, 0) / mockEmployees.length).toFixed(1)),
    turnoverRate: 2.5, // %
    avgSalary: Math.round(mockEmployees.reduce((acc, e) => acc + e.salary, 0) / mockEmployees.length),
    pendingEvaluations: mockEmployees.filter(e => {
      const lastEval = new Date(e.lastEvaluation)
      const oneYearAgo = new Date()
      oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1)
      return lastEval < oneYearAgo
    }).length
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Personel Yönetimi</h1>
          <p className="text-gray-600 mt-1">
            Çalışan bilgilerini yönetin ve performans takibi yapın
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Rapor Al
          </Button>
          <Button>
            <UserPlus className="h-4 w-4 mr-2" />
            Yeni Personel
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Personel</p>
                <p className="text-2xl font-bold text-gray-900">{hrStats.totalEmployees}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {hrStats.activeEmployees} aktif
                </p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Yeni İşe Alım</p>
                <p className="text-2xl font-bold text-green-600">{hrStats.newHires}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Son 3 ayda
                </p>
              </div>
              <UserPlus className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Ortalama Performans</p>
                <p className={`text-2xl font-bold ${getPerformanceColor(hrStats.avgPerformance)}`}>
                  {hrStats.avgPerformance}/5
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Genel değerlendirme
                </p>
              </div>
              <Award className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Devir Oranı</p>
                <p className="text-2xl font-bold text-orange-600">{hrStats.turnoverRate}%</p>
                <p className="text-xs text-gray-500 mt-1">
                  Yıllık turnover
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Access */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Link href="/dashboard/personel/calisan">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <Users className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Çalışan Listesi</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Tüm personel bilgileri ve detayları
                </p>
                <Badge variant="outline">
                  {hrStats.activeEmployees} Aktif
                </Badge>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/personel/performans">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <Award className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Performans</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Değerlendirmeler ve hedef takibi
                </p>
                <Badge variant="outline">
                  {hrStats.pendingEvaluations} Bekleyen
                </Badge>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/personel/izin">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <Calendar className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">İzin Yönetimi</h3>
                <p className="text-sm text-gray-600 mb-3">
                  İzin talepleri ve takibi
                </p>
                <Badge variant="outline">
                  {hrStats.onLeave} İzinli
                </Badge>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/personel/raporlar">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <FileText className="h-12 w-12 text-orange-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">İK Raporları</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Personel raporları ve analizler
                </p>
                <Badge variant="outline">
                  12 Rapor
                </Badge>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-gray-500" />
              <Input
                placeholder="Ad, soyad, pozisyon ara..."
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
                {departments.map(dept => {
                  const deptInfo = getDepartmentInfo(dept)
                  return (
                    <SelectItem key={dept} value={dept}>{deptInfo.name}</SelectItem>
                  )
                })}
              </SelectContent>
            </Select>

            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Durum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                <SelectItem value="active">Aktif</SelectItem>
                <SelectItem value="inactive">Pasif</SelectItem>
                <SelectItem value="on_leave">İzinli</SelectItem>
                <SelectItem value="terminated">Ayrılmış</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedLevel} onValueChange={setSelectedLevel}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Seviye" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Seviyeler</SelectItem>
                <SelectItem value="junior">Junior</SelectItem>
                <SelectItem value="mid">Mid</SelectItem>
                <SelectItem value="senior">Senior</SelectItem>
                <SelectItem value="lead">Lead</SelectItem>
                <SelectItem value="manager">Müdür</SelectItem>
                <SelectItem value="director">Direktör</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filtrele
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Employee List */}
      <div className="space-y-4">
        {filteredEmployees.map((employee) => {
          const deptInfo = getDepartmentInfo(employee.department)
          return (
            <Card key={employee.id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={employee.avatar} alt={`${employee.firstName} ${employee.lastName}`} />
                      <AvatarFallback className="text-lg">
                        {employee.firstName[0]}{employee.lastName[0]}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg text-gray-900">
                          {employee.firstName} {employee.lastName}
                        </h3>
                        {getStatusBadge(employee.status)}
                        {getLevelBadge(employee.level)}
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${deptInfo.color} flex items-center gap-1`}>
                          {deptInfo.icon}
                          {deptInfo.name}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                        <div>
                          <span className="font-medium">Pozisyon:</span> {employee.position}
                        </div>
                        <div>
                          <span className="font-medium">Sicil No:</span> {employee.employeeNumber}
                        </div>
                        <div className="flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {employee.email}
                        </div>
                        <div className="flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {employee.phone}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {employee.location}
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          İşe Giriş: {new Date(employee.hireDate).toLocaleDateString('tr-TR')}
                        </div>
                        <div className="flex items-center gap-1">
                          <DollarSign className="h-3 w-3" />
                          {employee.salary.toLocaleString('tr-TR')} ₺
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3" />
                          <span className={`font-medium ${getPerformanceColor(employee.performanceRating)}`}>
                            {employee.performanceRating}/5
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm text-gray-600 mb-3">
                        {employee.directReports && (
                          <div>
                            <span className="font-medium">Doğrudan Rapor:</span> {employee.directReports} kişi
                          </div>
                        )}
                        <div>
                          <span className="font-medium">İzin Kullanımı:</span> {employee.vacationDaysUsed}/{employee.vacationDaysTotal} gün
                        </div>
                        <div>
                          <span className="font-medium">Son Değerlendirme:</span> {new Date(employee.lastEvaluation).toLocaleDateString('tr-TR')}
                        </div>
                      </div>

                      <div className="text-sm text-gray-600 mb-2">
                        <span className="font-medium">Yetenekler:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {employee.skills.slice(0, 5).map((skill, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                          {employee.skills.length > 5 && (
                            <Badge variant="secondary" className="text-xs">
                              +{employee.skills.length - 5} daha
                            </Badge>
                          )}
                        </div>
                      </div>

                      {employee.certifications.length > 0 && (
                        <div className="text-sm text-gray-600">
                          <span className="font-medium">Sertifikalar:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {employee.certifications.map((cert, index) => (
                              <Badge key={index} variant="default" className="text-xs">
                                {cert}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4 mr-2" />
                      Profil
                    </Button>
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4 mr-2" />
                      Düzenle
                    </Button>
                    <Button variant="outline" size="sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Vacation usage progress */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                    <span>İzin Kullanımı</span>
                    <span>{Math.round((employee.vacationDaysUsed / employee.vacationDaysTotal) * 100)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(employee.vacationDaysUsed / employee.vacationDaysTotal) * 100}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {filteredEmployees.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">Personel bulunamadı</p>
              <p className="text-gray-600">
                Arama kriterlerinizi değiştirin veya yeni personel ekleyin.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Critical Alerts */}
      {hrStats.pendingEvaluations > 0 && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-800">
              <AlertTriangle className="h-5 w-5" />
              Dikkat Gereken Durumlar
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="p-3 bg-white rounded border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Performans Değerlendirmesi Geciken Personel</p>
                    <p className="text-sm text-gray-600">
                      {hrStats.pendingEvaluations} personelin yıllık değerlendirme süresi geçmiş
                    </p>
                  </div>
                  <Button size="sm" variant="outline">
                    İncele
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}