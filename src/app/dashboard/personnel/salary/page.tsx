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
import { 
  DollarSign,
  Plus,
  Search,
  Filter,
  Download,
  Upload,
  Edit,
  Eye,
  Trash2,
  Calendar,
  Clock,
  TrendingUp,
  TrendingDown,
  User,
  Building2,
  CreditCard,
  Banknote,
  Calculator,
  FileText,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Percent,
  PieChart,
  BarChart3
} from "lucide-react"
import Link from "next/link"

interface SalaryRecord {
  id: string
  employeeId: string
  employeeName: string
  employeeNumber: string
  department: string
  position: string
  salaryMonth: string
  baseSalary: number
  overtime: number
  bonus: number
  commission: number
  allowances: number
  deductions: number
  taxes: number
  socialSecurity: number
  netSalary: number
  currency: string
  paymentDate: string
  paymentStatus: "pending" | "paid" | "delayed" | "cancelled"
  paymentMethod: "bank_transfer" | "cash" | "check"
  bankAccount: string
  notes?: string
  approvedBy: string
  approvedDate: string
  workingDays: number
  workingHours: number
  overtimeHours: number
}

// Şu an için mock data'yı tutuyoruz, ancak API'den veriyi çekeceğiz
const mockSalaryRecords: SalaryRecord[] = [
  {
    id: "SAL-001",
    employeeId: "EMP-001",
    employeeName: "Ahmet Yılmaz",
    employeeNumber: "2024001",
    department: "Mühendislik",
    position: "Yazılım Geliştirici",
    salaryMonth: "2024-01",
    baseSalary: 45000,
    overtime: 2500,
    bonus: 5000,
    commission: 0,
    allowances: 1200,
    deductions: 800,
    taxes: 9240,
    socialSecurity: 6525,
    netSalary: 37135,
    currency: "TRY",
    paymentDate: "2024-02-01",
    paymentStatus: "paid",
    paymentMethod: "bank_transfer",
    bankAccount: "TR12 3456 7890 1234 5678 9012",
    notes: "Performans bonusu dahil",
    approvedBy: "İK Müdürü",
    approvedDate: "2024-01-28",
    workingDays: 22,
    workingHours: 176,
    overtimeHours: 10
  },
  {
    id: "SAL-002",
    employeeId: "EMP-002",
    employeeName: "Ayşe Kaya",
    employeeNumber: "2024002",
    department: "İnsan Kaynakları",
    position: "İK Uzmanı",
    salaryMonth: "2024-01",
    baseSalary: 35000,
    overtime: 1200,
    bonus: 2000,
    commission: 0,
    allowances: 800,
    deductions: 500,
    taxes: 6840,
    socialSecurity: 4725,
    netSalary: 26935,
    currency: "TRY",
    paymentDate: "2024-02-01",
    paymentStatus: "paid",
    paymentMethod: "bank_transfer",
    bankAccount: "TR34 5678 9012 3456 7890 1234",
    notes: "Normal bordro",
    approvedBy: "İK Müdürü",
    approvedDate: "2024-01-28",
    workingDays: 22,
    workingHours: 176,
    overtimeHours: 5
  },
  {
    id: "SAL-003",
    employeeId: "EMP-003",
    employeeName: "Mehmet Özkan",
    employeeNumber: "2024003",
    department: "Mühendislik",
    position: "Kıdemli Yazılım Geliştirici",
    salaryMonth: "2024-01",
    baseSalary: 65000,
    overtime: 3200,
    bonus: 8000,
    commission: 0,
    allowances: 1500,
    deductions: 1000,
    taxes: 14040,
    socialSecurity: 9975,
    netSalary: 52685,
    currency: "TRY",
    paymentDate: "2024-02-01",
    paymentStatus: "paid",
    paymentMethod: "bank_transfer",
    bankAccount: "TR56 7890 1234 5678 9012 3456",
    notes: "Kıdem tazminatı dahil",
    approvedBy: "İK Müdürü", 
    approvedDate: "2024-01-28",
    workingDays: 22,
    workingHours: 176,
    overtimeHours: 12
  },
  {
    id: "SAL-004",
    employeeId: "EMP-004",
    employeeName: "Fatma Demir",
    employeeNumber: "2024004",
    department: "Pazarlama",
    position: "Dijital Pazarlama Uzmanı",
    salaryMonth: "2024-01",
    baseSalary: 38000,
    overtime: 800,
    bonus: 3000,
    commission: 2500,
    allowances: 600,
    deductions: 400,
    taxes: 8100,
    socialSecurity: 5775,
    netSalary: 30625,
    currency: "TRY",
    paymentDate: "2024-02-01",
    paymentStatus: "pending",
    paymentMethod: "bank_transfer",
    bankAccount: "TR78 9012 3456 7890 1234 5678",
    notes: "Satış komisyonu var",
    approvedBy: "İK Müdürü",
    approvedDate: "2024-01-30",
    workingDays: 22,
    workingHours: 176,
    overtimeHours: 3
  },
  {
    id: "SAL-005",
    employeeId: "EMP-005",
    employeeName: "Can Öztürk",
    employeeNumber: "2024005",
    department: "Finans",
    position: "Mali İşler Uzmanı",
    salaryMonth: "2024-01",
    baseSalary: 28000,
    overtime: 500,
    bonus: 1000,
    commission: 0,
    allowances: 400,
    deductions: 200,
    taxes: 5265,
    socialSecurity: 3525,
    netSalary: 20910,
    currency: "TRY",
    paymentDate: "2024-02-01",
    paymentStatus: "delayed",
    paymentMethod: "bank_transfer",
    bankAccount: "TR90 1234 5678 9012 3456 7890",
    notes: "Yarı zamanlı çalışan",
    approvedBy: "İK Müdürü",
    approvedDate: "2024-01-29",
    workingDays: 15,
    workingHours: 120,
    overtimeHours: 2
  },
  {
    id: "SAL-006",
    employeeId: "EMP-006",
    employeeName: "Zeynep Arslan",
    employeeNumber: "2024006",
    department: "Satış",
    position: "Satış Temsilcisi",
    salaryMonth: "2024-01",
    baseSalary: 32000,
    overtime: 600,
    bonus: 1500,
    commission: 4000,
    allowances: 500,
    deductions: 300,
    taxes: 6960,
    socialSecurity: 4800,
    netSalary: 26540,
    currency: "TRY",
    paymentDate: "2024-02-01",
    paymentStatus: "cancelled",
    paymentMethod: "bank_transfer",
    bankAccount: "TR12 3456 7890 1234 5678 9012",
    notes: "Sözleşme feshi nedeniyle iptal",
    approvedBy: "İK Müdürü",
    approvedDate: "2024-01-25",
    workingDays: 20,
    workingHours: 160,
    overtimeHours: 2
  }
]

const getPaymentStatusIcon = (status: string) => {
  switch (status) {
    case "paid": return <CheckCircle className="h-4 w-4 text-green-600" />
    case "pending": return <Clock className="h-4 w-4 text-orange-600" />
    case "delayed": return <AlertTriangle className="h-4 w-4 text-yellow-600" />
    case "cancelled": return <XCircle className="h-4 w-4 text-red-600" />
    default: return <Clock className="h-4 w-4" />
  }
}

const getPaymentStatusBadge = (status: string) => {
  const variants = {
    paid: "default",
    pending: "secondary",
    delayed: "secondary",
    cancelled: "destructive"
  } as const
  
  const labels = {
    paid: "Ödendi",
    pending: "Beklemede",
    delayed: "Gecikmiş",
    cancelled: "İptal Edildi"
  }
  
  return (
    <Badge variant={variants[status as keyof typeof variants] || "outline"}>
      {labels[status as keyof typeof labels] || status}
    </Badge>
  )
}

const getPaymentMethodBadge = (method: string) => {
  const labels = {
    bank_transfer: "Havale",
    cash: "Nakit",
    check: "Çek"
  }
  
  const colors = {
    bank_transfer: "bg-blue-100 text-blue-800",
    cash: "bg-green-100 text-green-800",
    check: "bg-orange-100 text-orange-800"
  }
  
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[method as keyof typeof colors]}`}>
      {labels[method as keyof typeof labels] || method}
    </span>
  )
}

export default function SalaryPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedMonth, setSelectedMonth] = useState<string>("all")
  const [isNewSalaryOpen, setIsNewSalaryOpen] = useState(false)
  const [salaryRecords, setSalaryRecords] = useState<SalaryRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // API'den salary verilerini çek
  useEffect(() => {
    const fetchSalaryData = async () => {
      try {
        setLoading(true)
        const response = await fetch('/api/personnel/salary')
        if (!response.ok) {
          throw new Error('Salary verileri alınamadı')
        }
        const data = await response.json()
        if (data.success) {
          // API'den gelen veriyi UI formatına dönüştür
          const transformedData = data.data.map((salary: any) => ({
            id: salary.id,
            employeeId: salary.employeeId,
            employeeName: salary.employee.fullName,
            employeeNumber: salary.employee.code,
            department: salary.employee.departmentId ? "Departman " + salary.employee.departmentId : "Bilinmiyor",
            position: salary.employee.positionId ? "Pozisyon " + salary.employee.positionId : "Bilinmiyor",
            salaryMonth: `${salary.year}-${String(salary.month).padStart(2, '0')}`,
            baseSalary: salary.grossSalary || 0,
            overtime: 0, // API'de bu field yok, 0 olarak ayarla
            bonus: salary.bonuses || 0,
            commission: 0, // API'de bu field yok
            allowances: 0, // API'de bu field yok
            deductions: salary.deductions || 0,
            taxes: Math.round((salary.grossSalary || 0) * 0.15), // %15 vergi hesapla
            socialSecurity: Math.round((salary.grossSalary || 0) * 0.14), // %14 SGK hesapla
            netSalary: salary.netSalary || 0,
            currency: "TRY",
            paymentDate: salary.paymentDate ? new Date(salary.paymentDate).toISOString().split('T')[0] : "",
            paymentStatus: salary.status === 'PAID' ? 'paid' : salary.status === 'PENDING' ? 'pending' : 'delayed',
            paymentMethod: "bank_transfer",
            bankAccount: "TR12 3456 7890 1234 5678 9012", // Mock data
            notes: salary.notes || "",
            approvedBy: "İK Müdürü",
            approvedDate: salary.createdAt ? new Date(salary.createdAt).toISOString().split('T')[0] : "",
            workingDays: 22,
            workingHours: 176,
            overtimeHours: 0
          }))
          setSalaryRecords(transformedData)
        } else {
          setError('Veri alınamadı')
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Bilinmeyen hata')
        console.error('Salary data fetch error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchSalaryData()
  }, [])

  const filteredSalaries = salaryRecords.filter(salary => {
    const matchesSearch = salary.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         salary.employeeNumber.includes(searchQuery) ||
                         salary.position.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesDepartment = selectedDepartment === "all" || salary.department === selectedDepartment
    const matchesStatus = selectedStatus === "all" || salary.paymentStatus === selectedStatus
    const matchesMonth = selectedMonth === "all" || salary.salaryMonth === selectedMonth
    
    return matchesSearch && matchesDepartment && matchesStatus && matchesMonth
  })

  const departments = Array.from(new Set(salaryRecords.map(s => s.department))).sort()
  const months = Array.from(new Set(salaryRecords.map(s => s.salaryMonth))).sort()

  const salaryStats = {
    totalPayroll: salaryRecords.reduce((acc, s) => acc + s.netSalary, 0),
    avgSalary: salaryRecords.length > 0 ? Math.round(salaryRecords.reduce((acc, s) => acc + s.netSalary, 0) / salaryRecords.length) : 0,
    totalEmployees: salaryRecords.length,
    paidCount: salaryRecords.filter(s => s.paymentStatus === "paid").length,
    pendingCount: salaryRecords.filter(s => s.paymentStatus === "pending").length,
    delayedCount: salaryRecords.filter(s => s.paymentStatus === "delayed").length,
    totalOvertimePay: salaryRecords.reduce((acc, s) => acc + s.overtime, 0),
    totalBonuses: salaryRecords.reduce((acc, s) => acc + s.bonus, 0),
    totalTaxes: salaryRecords.reduce((acc, s) => acc + s.taxes, 0),
    totalDeductions: salaryRecords.reduce((acc, s) => acc + s.deductions, 0)
  }

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">Maaş verileri yükleniyor...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-8">
        <div className="text-center py-8">
          <p className="text-red-600 mb-2">Hata: {error}</p>
          <p className="text-gray-600">Maaş verileri yüklenirken bir hata oluştu.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Maaş Yönetimi</h1>
          <p className="text-gray-600 mt-1">
            Personel maaşlarını yönetin ve bordroları takip edin
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            Bordro Yükle
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Bordro İndir
          </Button>
          <Dialog open={isNewSalaryOpen} onOpenChange={setIsNewSalaryOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Yeni Bordro
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Yeni Bordro Kaydı</DialogTitle>
                <DialogDescription>
                  Personel maaş bilgilerini girin ve bordro oluşturun.
                </DialogDescription>
              </DialogHeader>
              
              <Tabs defaultValue="basic" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="basic">Temel Bilgiler</TabsTrigger>
                  <TabsTrigger value="earnings">Kazançlar</TabsTrigger>
                  <TabsTrigger value="deductions">Kesintiler</TabsTrigger>
                  <TabsTrigger value="payment">Ödeme</TabsTrigger>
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
                      <Label htmlFor="salaryMonth">Maaş Dönemi</Label>
                      <Input id="salaryMonth" type="month" />
                    </div>
                    <div>
                      <Label htmlFor="workingDays">Çalışılan Gün</Label>
                      <Input id="workingDays" type="number" placeholder="Çalışılan gün sayısı..." />
                    </div>
                    <div>
                      <Label htmlFor="workingHours">Çalışılan Saat</Label>
                      <Input id="workingHours" type="number" placeholder="Çalışılan saat..." />
                    </div>
                    <div>
                      <Label htmlFor="overtimeHours">Fazla Mesai Saati</Label>
                      <Input id="overtimeHours" type="number" placeholder="Fazla mesai saati..." />
                    </div>
                    <div>
                      <Label htmlFor="currency">Para Birimi</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Para birimi..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="TRY">Türk Lirası (TRY)</SelectItem>
                          <SelectItem value="USD">Amerikan Doları (USD)</SelectItem>
                          <SelectItem value="EUR">Euro (EUR)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="earnings" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="baseSalary">Ana Maaş</Label>
                      <Input id="baseSalary" type="number" placeholder="Ana maaş..." />
                    </div>
                    <div>
                      <Label htmlFor="overtime">Fazla Mesai</Label>
                      <Input id="overtime" type="number" placeholder="Fazla mesai ücreti..." />
                    </div>
                    <div>
                      <Label htmlFor="bonus">Bonus</Label>
                      <Input id="bonus" type="number" placeholder="Bonus..." />
                    </div>
                    <div>
                      <Label htmlFor="commission">Komisyon</Label>
                      <Input id="commission" type="number" placeholder="Komisyon..." />
                    </div>
                    <div>
                      <Label htmlFor="allowances">Yardımlar/Ödenekler</Label>
                      <Input id="allowances" type="number" placeholder="Yardımlar..." />
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="deductions" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="taxes">Vergi</Label>
                      <Input id="taxes" type="number" placeholder="Gelir vergisi..." />
                    </div>
                    <div>
                      <Label htmlFor="socialSecurity">SGK</Label>
                      <Input id="socialSecurity" type="number" placeholder="SGK kesintisi..." />
                    </div>
                    <div>
                      <Label htmlFor="deductions">Diğer Kesintiler</Label>
                      <Input id="deductions" type="number" placeholder="Diğer kesintiler..." />
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="payment" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="paymentDate">Ödeme Tarihi</Label>
                      <Input id="paymentDate" type="date" />
                    </div>
                    <div>
                      <Label htmlFor="paymentMethod">Ödeme Yöntemi</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Ödeme yöntemi..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="bank_transfer">Havale</SelectItem>
                          <SelectItem value="cash">Nakit</SelectItem>
                          <SelectItem value="check">Çek</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-2">
                      <Label htmlFor="bankAccount">Banka Hesabı</Label>
                      <Input id="bankAccount" placeholder="IBAN numarası..." />
                    </div>
                    <div className="col-span-2">
                      <Label htmlFor="notes">Notlar</Label>
                      <Textarea id="notes" placeholder="Ek notlar..." />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
              
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsNewSalaryOpen(false)}>
                  İptal
                </Button>
                <Button onClick={() => setIsNewSalaryOpen(false)}>
                  Bordro Kaydet
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Bordro</p>
                <p className="text-2xl font-bold text-gray-900">{salaryStats.totalPayroll.toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-1">TRY</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Ortalama Maaş</p>
                <p className="text-2xl font-bold text-blue-600">{salaryStats.avgSalary.toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-1">TRY</p>
              </div>
              <Calculator className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Ödendi</p>
                <p className="text-2xl font-bold text-green-600">{salaryStats.paidCount}</p>
                <p className="text-xs text-gray-500 mt-1">{salaryStats.pendingCount} beklemede</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Vergi</p>
                <p className="text-2xl font-bold text-red-600">{salaryStats.totalTaxes.toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-1">TRY</p>
              </div>
              <Percent className="h-8 w-8 text-red-600" />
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
                <p className="text-sm font-medium text-gray-600">Toplam Fazla Mesai</p>
                <p className="text-2xl font-bold text-orange-600">{salaryStats.totalOvertimePay.toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-1">TRY</p>
              </div>
              <Clock className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Bonus</p>
                <p className="text-2xl font-bold text-purple-600">{salaryStats.totalBonuses.toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-1">TRY</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Kesintiler</p>
                <p className="text-2xl font-bold text-gray-600">{salaryStats.totalDeductions.toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-1">TRY</p>
              </div>
              <TrendingDown className="h-8 w-8 text-gray-600" />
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

            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Dönem" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Dönemler</SelectItem>
                {months.map(month => (
                  <SelectItem key={month} value={month}>{month}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Ödeme Durumu" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                <SelectItem value="paid">Ödendi</SelectItem>
                <SelectItem value="pending">Beklemede</SelectItem>
                <SelectItem value="delayed">Gecikmiş</SelectItem>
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

      {/* Salary Records List */}
      <div className="space-y-4">
        {filteredSalaries.map((salary) => (
          <Card key={salary.id} className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                    {salary.employeeName.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg text-gray-900">{salary.employeeName}</h3>
                      {getPaymentStatusBadge(salary.paymentStatus)}
                      {getPaymentMethodBadge(salary.paymentMethod)}
                      <Badge variant="outline" className="text-xs">
                        {salary.salaryMonth}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {salary.employeeNumber}
                      </div>
                      <div className="flex items-center gap-1">
                        <Building2 className="h-3 w-3" />
                        {salary.department}
                      </div>
                      <div className="flex items-center gap-1">
                        <Banknote className="h-3 w-3" />
                        {salary.position}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(salary.paymentDate).toLocaleDateString('tr-TR')}
                      </div>
                    </div>

                    {/* Salary Breakdown */}
                    <div className="grid grid-cols-2 md:grid-cols-6 gap-4 text-sm mb-3">
                      <div className="text-center p-2 bg-gray-50 rounded">
                        <p className="text-xs text-gray-500">Ana Maaş</p>
                        <p className="font-semibold text-gray-900">{salary.baseSalary.toLocaleString()}</p>
                      </div>
                      <div className="text-center p-2 bg-green-50 rounded">
                        <p className="text-xs text-gray-500">Fazla Mesai</p>
                        <p className="font-semibold text-green-700">+{salary.overtime.toLocaleString()}</p>
                      </div>
                      <div className="text-center p-2 bg-blue-50 rounded">
                        <p className="text-xs text-gray-500">Bonus</p>
                        <p className="font-semibold text-blue-700">+{salary.bonus.toLocaleString()}</p>
                      </div>
                      <div className="text-center p-2 bg-red-50 rounded">
                        <p className="text-xs text-gray-500">Vergi</p>
                        <p className="font-semibold text-red-700">-{salary.taxes.toLocaleString()}</p>
                      </div>
                      <div className="text-center p-2 bg-yellow-50 rounded">
                        <p className="text-xs text-gray-500">SGK</p>
                        <p className="font-semibold text-yellow-700">-{salary.socialSecurity.toLocaleString()}</p>
                      </div>
                      <div className="text-center p-2 bg-green-100 rounded">
                        <p className="text-xs text-gray-500">Net Maaş</p>
                        <p className="font-bold text-green-800">{salary.netSalary.toLocaleString()}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Çalışılan:</span> {salary.workingDays} gün
                      </div>
                      <div>
                        <span className="font-medium">Fazla mesai:</span> {salary.overtimeHours} saat
                      </div>
                      <div>
                        <span className="font-medium">Banka:</span> {salary.bankAccount}
                      </div>
                      <div>
                        <span className="font-medium">Onaylayan:</span> {salary.approvedBy}
                      </div>
                    </div>

                    {salary.notes && (
                      <div className="text-sm text-gray-600 mt-2">
                        <span className="font-medium">Notlar:</span> {salary.notes}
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
                    <FileText className="h-4 w-4 mr-2" />
                    Bordro
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredSalaries.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">Maaş kaydı bulunamadı</p>
              <p className="text-gray-600">
                Arama kriterlerinizi değiştirin veya yeni bordro oluşturun.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}