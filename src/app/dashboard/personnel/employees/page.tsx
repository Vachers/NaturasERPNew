"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Users,
  UserPlus,
  Search,
  Filter,
  Download,
  Upload,
  Edit,
  Eye,
  Trash2,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Clock,
  DollarSign,
  Briefcase,
  GraduationCap,
  Award,
  Building2,
  User,
  UserCheck,
  UserX,
  AlertTriangle,
  CheckCircle,
  Star
} from "lucide-react"
import Link from "next/link"

interface Employee {
  id: string
  employeeNumber: string
  firstName: string
  lastName: string
  email: string
  phone: string
  department: string
  position: string
  manager: string
  startDate: string
  employmentType: "full_time" | "part_time" | "contract" | "intern"
  status: "active" | "inactive" | "suspended" | "terminated"
  salary: number
  currency: string
  address: string
  city: string
  birthDate: string
  nationalId: string
  emergencyContact: string
  emergencyPhone: string
  skills: string[]
  education: string
  experience: number
  performanceRating: number
  lastReview: string
  notes?: string
  avatar?: string
}

const mockEmployees: Employee[] = [
  {
    id: "EMP-001",
    employeeNumber: "2024001",
    firstName: "Ahmet",
    lastName: "Yılmaz",
    email: "ahmet.yilmaz@company.com",
    phone: "+90 555 123 4567",
    department: "Mühendislik",
    position: "Yazılım Geliştirici",
    manager: "Mehmet Özkan",
    startDate: "2023-03-15",
    employmentType: "full_time",
    status: "active",
    salary: 45000,
    currency: "TRY",
    address: "Atatürk Mah. Cumhuriyet Cad. No:123",
    city: "İstanbul",
    birthDate: "1992-08-20",
    nationalId: "12345678901",
    emergencyContact: "Fatma Yılmaz",
    emergencyPhone: "+90 555 234 5678",
    skills: ["JavaScript", "React", "Node.js", "TypeScript", "PostgreSQL"],
    education: "Bilgisayar Mühendisliği - İTÜ",
    experience: 4,
    performanceRating: 4.5,
    lastReview: "2024-01-15",
    notes: "Proaktif ve başarılı geliştirici"
  },
  {
    id: "EMP-002", 
    employeeNumber: "2024002",
    firstName: "Ayşe",
    lastName: "Kaya",
    email: "ayse.kaya@company.com",
    phone: "+90 555 234 5678",
    department: "İnsan Kaynakları",
    position: "İK Uzmanı",
    manager: "Zeynep Demir",
    startDate: "2022-11-01",
    employmentType: "full_time",
    status: "active",
    salary: 35000,
    currency: "TRY",
    address: "Beşiktaş Mah. Barbaros Bulvarı No:456",
    city: "İstanbul",
    birthDate: "1989-12-10",
    nationalId: "98765432109",
    emergencyContact: "Ali Kaya",
    emergencyPhone: "+90 555 345 6789",
    skills: ["Recruitment", "Performance Management", "Training", "HRIS"],
    education: "İşletme - Boğaziçi Üniversitesi",
    experience: 6,
    performanceRating: 4.2,
    lastReview: "2024-01-20",
    notes: "Takım çalışmasında çok başarılı"
  },
  {
    id: "EMP-003",
    employeeNumber: "2024003", 
    firstName: "Mehmet",
    lastName: "Özkan",
    email: "mehmet.ozkan@company.com",
    phone: "+90 555 345 6789",
    department: "Mühendislik",
    position: "Kıdemli Yazılım Geliştirici",
    manager: "Ahmet Şahin",
    startDate: "2020-07-20",
    employmentType: "full_time",
    status: "active",
    salary: 65000,
    currency: "TRY",
    address: "Kadıköy Mah. Bağdat Cad. No:789",
    city: "İstanbul",
    birthDate: "1985-05-15",
    nationalId: "11223344556",
    emergencyContact: "Elif Özkan",
    emergencyPhone: "+90 555 456 7890",
    skills: ["Java", "Spring Boot", "Microservices", "Docker", "Kubernetes"],
    education: "Bilgisayar Mühendisliği - ODTÜ",
    experience: 8,
    performanceRating: 4.8,
    lastReview: "2023-12-15",
    notes: "Teknik lider, mentorluk yapıyor"
  },
  {
    id: "EMP-004",
    employeeNumber: "2024004",
    firstName: "Fatma",
    lastName: "Demir",
    email: "fatma.demir@company.com", 
    phone: "+90 555 456 7890",
    department: "Pazarlama",
    position: "Dijital Pazarlama Uzmanı",
    manager: "Kemal Yıldız",
    startDate: "2023-09-01",
    employmentType: "full_time",
    status: "active",
    salary: 38000,
    currency: "TRY",
    address: "Şişli Mah. Nişantaşı Cad. No:321",
    city: "İstanbul",
    birthDate: "1994-03-25",
    nationalId: "33445566778",
    emergencyContact: "Hasan Demir",
    emergencyPhone: "+90 555 567 8901",
    skills: ["Google Ads", "Facebook Ads", "SEO", "Content Marketing", "Analytics"],
    education: "İletişim - Galatasaray Üniversitesi",
    experience: 3,
    performanceRating: 4.0,
    lastReview: "2024-01-10",
    notes: "Yaratıcı kampanyalar geliştiriyor"
  },
  {
    id: "EMP-005",
    employeeNumber: "2024005",
    firstName: "Can",
    lastName: "Öztürk",
    email: "can.ozturk@company.com",
    phone: "+90 555 567 8901", 
    department: "Finans",
    position: "Mali İşler Uzmanı",
    manager: "Sibel Korkmaz",
    startDate: "2022-01-15",
    employmentType: "part_time",
    status: "active",
    salary: 28000,
    currency: "TRY",
    address: "Levent Mah. Büyükdere Cad. No:654",
    city: "İstanbul",
    birthDate: "1991-11-08",
    nationalId: "55667788990",
    emergencyContact: "Meryem Öztürk",
    emergencyPhone: "+90 555 678 9012",
    skills: ["Excel", "SAP", "Financial Analysis", "Reporting", "Budget Planning"],
    education: "İktisat - İstanbul Üniversitesi",
    experience: 5,
    performanceRating: 3.8,
    lastReview: "2023-12-20",
    notes: "Part-time çalışan, güvenilir"
  },
  {
    id: "EMP-006",
    employeeNumber: "2024006",
    firstName: "Zeynep",
    lastName: "Arslan",
    email: "zeynep.arslan@company.com",
    phone: "+90 555 678 9012",
    department: "Satış",
    position: "Satış Temsilcisi", 
    manager: "Erhan Kılıç",
    startDate: "2023-05-10",
    employmentType: "contract",
    status: "inactive",
    salary: 32000,
    currency: "TRY", 
    address: "Etiler Mah. Nispetiye Cad. No:987",
    city: "İstanbul",
    birthDate: "1993-07-18",
    nationalId: "77889900112",
    emergencyContact: "Oğuz Arslan",
    emergencyPhone: "+90 555 789 0123",
    skills: ["B2B Sales", "CRM", "Negotiation", "Presentation", "Customer Relations"],
    education: "İşletme - Marmara Üniversitesi",
    experience: 2,
    performanceRating: 3.5,
    lastReview: "2023-11-30",
    notes: "Geçici olarak izinli"
  }
]

const getStatusIcon = (status: string) => {
  switch (status) {
    case "active": return <UserCheck className="h-4 w-4 text-green-600" />
    case "inactive": return <UserX className="h-4 w-4 text-gray-600" />
    case "suspended": return <AlertTriangle className="h-4 w-4 text-yellow-600" />
    case "terminated": return <UserX className="h-4 w-4 text-red-600" />
    default: return <User className="h-4 w-4" />
  }
}

const getStatusBadge = (status: string) => {
  const variants = {
    active: "default",
    inactive: "secondary",
    suspended: "secondary",
    terminated: "destructive"
  } as const
  
  const labels = {
    active: "Aktif",
    inactive: "Pasif", 
    suspended: "Askıda",
    terminated: "Ayrılmış"
  }
  
  return (
    <Badge variant={variants[status as keyof typeof variants] || "outline"}>
      {labels[status as keyof typeof labels] || status}
    </Badge>
  )
}

const getEmploymentTypeBadge = (type: string) => {
  const labels = {
    full_time: "Tam Zamanlı",
    part_time: "Yarı Zamanlı", 
    contract: "Sözleşmeli",
    intern: "Stajyer"
  }
  
  const colors = {
    full_time: "bg-green-100 text-green-800",
    part_time: "bg-blue-100 text-blue-800",
    contract: "bg-orange-100 text-orange-800",
    intern: "bg-purple-100 text-purple-800"
  }
  
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[type as keyof typeof colors]}`}>
      {labels[type as keyof typeof labels] || type}
    </span>
  )
}

const getPerformanceStars = (rating: number) => {
  const stars: React.ReactElement[] = []
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <Star
        key={i}
        className={`h-3 w-3 ${i <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
      />
    )
  }
  return <div className="flex">{stars}</div>
}

export default function EmployeesPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedType, setSelectedType] = useState<string>("all")
  const [isNewEmployeeOpen, setIsNewEmployeeOpen] = useState(false)

  const filteredEmployees = mockEmployees.filter(employee => {
    const matchesSearch = employee.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         employee.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         employee.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         employee.employeeNumber.includes(searchQuery) ||
                         employee.position.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesDepartment = selectedDepartment === "all" || employee.department === selectedDepartment
    const matchesStatus = selectedStatus === "all" || employee.status === selectedStatus
    const matchesType = selectedType === "all" || employee.employmentType === selectedType
    
    return matchesSearch && matchesDepartment && matchesStatus && matchesType
  })

  const departments = Array.from(new Set(mockEmployees.map(e => e.department))).sort()

  const employeeStats = {
    total: mockEmployees.length,
    active: mockEmployees.filter(e => e.status === "active").length,
    inactive: mockEmployees.filter(e => e.status === "inactive").length,
    newHires: mockEmployees.filter(e => {
      const startDate = new Date(e.startDate)
      const threeMonthsAgo = new Date()
      threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3)
      return startDate > threeMonthsAgo
    }).length,
    avgSalary: Math.round(mockEmployees.reduce((acc, e) => acc + e.salary, 0) / mockEmployees.length),
    avgPerformance: (mockEmployees.reduce((acc, e) => acc + e.performanceRating, 0) / mockEmployees.length).toFixed(1)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Personel</h1>
          <p className="text-gray-600 mt-1">
            Çalışan bilgilerini yönetin ve takip edin
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            İçe Aktar
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Dışa Aktar
          </Button>
          <Dialog open={isNewEmployeeOpen} onOpenChange={setIsNewEmployeeOpen}>
            <DialogTrigger asChild>
              <Button>
                <UserPlus className="h-4 w-4 mr-2" />
                Yeni Personel
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Yeni Personel Kaydı</DialogTitle>
                <DialogDescription>
                  Yeni çalışan bilgilerini girin ve personel kaydını oluşturun.
                </DialogDescription>
              </DialogHeader>
              
              <Tabs defaultValue="basic" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="basic">Temel Bilgiler</TabsTrigger>
                  <TabsTrigger value="contact">İletişim</TabsTrigger>
                  <TabsTrigger value="employment">İş Bilgileri</TabsTrigger>
                  <TabsTrigger value="other">Diğer</TabsTrigger>
                </TabsList>
                
                <TabsContent value="basic" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstName">Ad</Label>
                      <Input id="firstName" placeholder="Ad..." />
                    </div>
                    <div>
                      <Label htmlFor="lastName">Soyad</Label>
                      <Input id="lastName" placeholder="Soyad..." />
                    </div>
                    <div>
                      <Label htmlFor="employeeNumber">Personel Numarası</Label>
                      <Input id="employeeNumber" placeholder="Personel numarası..." />
                    </div>
                    <div>
                      <Label htmlFor="nationalId">TC Kimlik No</Label>
                      <Input id="nationalId" placeholder="TC Kimlik No..." />
                    </div>
                    <div>
                      <Label htmlFor="birthDate">Doğum Tarihi</Label>
                      <Input id="birthDate" type="date" />
                    </div>
                    <div>
                      <Label htmlFor="education">Eğitim</Label>
                      <Input id="education" placeholder="Eğitim durumu..." />
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="contact" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="email">E-posta</Label>
                      <Input id="email" type="email" placeholder="E-posta adresi..." />
                    </div>
                    <div>
                      <Label htmlFor="phone">Telefon</Label>
                      <Input id="phone" placeholder="Telefon numarası..." />
                    </div>
                    <div className="col-span-2">
                      <Label htmlFor="address">Adres</Label>
                      <Input id="address" placeholder="Ev adresi..." />
                    </div>
                    <div>
                      <Label htmlFor="city">Şehir</Label>
                      <Input id="city" placeholder="Şehir..." />
                    </div>
                    <div>
                      <Label htmlFor="emergencyContact">Acil Durum İletişim</Label>
                      <Input id="emergencyContact" placeholder="Acil durum kişisi..." />
                    </div>
                    <div>
                      <Label htmlFor="emergencyPhone">Acil Durum Telefon</Label>
                      <Input id="emergencyPhone" placeholder="Acil durum telefonu..." />
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="employment" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="department">Departman</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Departman seçin..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="muhendislik">Mühendislik</SelectItem>
                          <SelectItem value="insan_kaynaklari">İnsan Kaynakları</SelectItem>
                          <SelectItem value="pazarlama">Pazarlama</SelectItem>
                          <SelectItem value="satis">Satış</SelectItem>
                          <SelectItem value="finans">Finans</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="position">Pozisyon</Label>
                      <Input id="position" placeholder="Pozisyon..." />
                    </div>
                    <div>
                      <Label htmlFor="manager">Yönetici</Label>
                      <Input id="manager" placeholder="Yönetici adı..." />
                    </div>
                    <div>
                      <Label htmlFor="startDate">İşe Başlama Tarihi</Label>
                      <Input id="startDate" type="date" />
                    </div>
                    <div>
                      <Label htmlFor="employmentType">İstihdam Türü</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="İstihdam türü..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="full_time">Tam Zamanlı</SelectItem>
                          <SelectItem value="part_time">Yarı Zamanlı</SelectItem>
                          <SelectItem value="contract">Sözleşmeli</SelectItem>
                          <SelectItem value="intern">Stajyer</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="salary">Maaş</Label>
                      <Input id="salary" type="number" placeholder="Maaş..." />
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="other" className="space-y-4">
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <Label htmlFor="skills">Yetenekler</Label>
                      <Input id="skills" placeholder="Yetenekler (virgül ile ayırın)..." />
                    </div>
                    <div>
                      <Label htmlFor="experience">Deneyim (yıl)</Label>
                      <Input id="experience" type="number" placeholder="Deneyim yılı..." />
                    </div>
                    <div>
                      <Label htmlFor="notes">Notlar</Label>
                      <Textarea id="notes" placeholder="Ek notlar..." />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
              
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsNewEmployeeOpen(false)}>
                  İptal
                </Button>
                <Button onClick={() => setIsNewEmployeeOpen(false)}>
                  Personel Kaydet
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam</p>
                <p className="text-2xl font-bold text-gray-900">{employeeStats.total}</p>
                <p className="text-xs text-gray-500 mt-1">Personel</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Aktif</p>
                <p className="text-2xl font-bold text-green-600">{employeeStats.active}</p>
                <p className="text-xs text-gray-500 mt-1">Çalışan</p>
              </div>
              <UserCheck className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pasif</p>
                <p className="text-2xl font-bold text-gray-600">{employeeStats.inactive}</p>
                <p className="text-xs text-gray-500 mt-1">Personel</p>
              </div>
              <UserX className="h-8 w-8 text-gray-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Yeni İşe Alım</p>
                <p className="text-2xl font-bold text-purple-600">{employeeStats.newHires}</p>
                <p className="text-xs text-gray-500 mt-1">Son 3 ay</p>
              </div>
              <UserPlus className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Ort. Maaş</p>
                <p className="text-2xl font-bold text-orange-600">{employeeStats.avgSalary.toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-1">TRY</p>
              </div>
              <DollarSign className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Ort. Performans</p>
                <p className="text-2xl font-bold text-yellow-600">{employeeStats.avgPerformance}</p>
                <p className="text-xs text-gray-500 mt-1">5 üzerinden</p>
              </div>
              <Award className="h-8 w-8 text-yellow-600" />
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
                placeholder="İsim, e-posta, pozisyon ara..."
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
                <SelectValue placeholder="Durum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                <SelectItem value="active">Aktif</SelectItem>
                <SelectItem value="inactive">Pasif</SelectItem>
                <SelectItem value="suspended">Askıda</SelectItem>
                <SelectItem value="terminated">Ayrılmış</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="İstihdam Türü" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Türler</SelectItem>
                <SelectItem value="full_time">Tam Zamanlı</SelectItem>
                <SelectItem value="part_time">Yarı Zamanlı</SelectItem>
                <SelectItem value="contract">Sözleşmeli</SelectItem>
                <SelectItem value="intern">Stajyer</SelectItem>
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
        {filteredEmployees.map((employee) => (
          <Card key={employee.id} className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                    {employee.firstName[0]}{employee.lastName[0]}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg text-gray-900">
                        {employee.firstName} {employee.lastName}
                      </h3>
                      {getStatusBadge(employee.status)}
                      {getEmploymentTypeBadge(employee.employmentType)}
                      <div className="flex items-center gap-1">
                        {getPerformanceStars(employee.performanceRating)}
                        <span className="text-sm text-gray-500 ml-1">{employee.performanceRating}</span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {employee.employeeNumber}
                      </div>
                      <div className="flex items-center gap-1">
                        <Briefcase className="h-3 w-3" />
                        {employee.position}
                      </div>
                      <div className="flex items-center gap-1">
                        <Building2 className="h-3 w-3" />
                        {employee.department}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(employee.startDate).toLocaleDateString('tr-TR')}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                      <div className="flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {employee.email}
                      </div>
                      <div className="flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {employee.phone}
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {employee.city}
                      </div>
                      <div className="flex items-center gap-1">
                        <DollarSign className="h-3 w-3" />
                        {employee.salary.toLocaleString()} {employee.currency}
                      </div>
                    </div>

                    <div className="text-sm text-gray-600 mb-3">
                      <span className="font-medium">Yetenekler:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {employee.skills.slice(0, 5).map((skill, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                        {employee.skills.length > 5 && (
                          <Badge variant="outline" className="text-xs">
                            +{employee.skills.length - 5} daha
                          </Badge>
                        )}
                      </div>
                    </div>

                    {employee.notes && (
                      <div className="text-sm text-gray-600">
                        <span className="font-medium">Notlar:</span> {employee.notes}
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
                  <Button variant="outline" size="sm">
                    <Mail className="h-4 w-4 mr-2" />
                    İletişim
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredEmployees.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">Personel bulunamadı</p>
              <p className="text-gray-600">
                Arama kriterlerinizi değiştirin veya yeni personel kaydedin.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}