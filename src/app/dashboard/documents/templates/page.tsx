"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { 
  FileText,
  Upload,
  Download,
  Eye,
  Edit,
  Copy,
  Trash2,
  Plus,
  Search,
  Filter,
  RefreshCw,
  Settings,
  Star,
  StarOff,
  Clock,
  User,
  Building,
  Tag,
  Calendar,
  MoreVertical,
  Grid,
  List,
  SortAsc,
  SortDesc,
  Save,
  Share2,
  Lock,
  Unlock,
  History,
  BookOpen,
  Layout,
  FileCheck,
  FileX,
  FilePlus,
  Layers,
  Palette,
  Type,
  Image,
  Table,
  BarChart,
  Code,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  Receipt,
  FileSpreadsheet,
  Presentation,
  Users,
  Briefcase,
  Award,
  Shield,
  CheckCircle,
  AlertTriangle,
  Info,
  XCircle,
  ArrowUp,
  ArrowDown,
  Zap
} from "lucide-react"

interface DocumentTemplate {
  id: string
  name: string
  description: string
  category: "contract" | "invoice" | "report" | "letter" | "form" | "presentation" | "spreadsheet" | "legal" | "hr" | "sales"
  type: "word" | "excel" | "powerpoint" | "pdf" | "html" | "custom"
  version: string
  status: "active" | "draft" | "archived" | "deprecated"
  isDefault: boolean
  createdBy: string
  createdAt: string
  updatedBy: string
  updatedAt: string
  usageCount: number
  lastUsed?: string
  tags: string[]
  department: string
  language: "tr" | "en"
  fields: TemplateField[]
  layout: {
    orientation: "portrait" | "landscape"
    size: "A4" | "A3" | "Letter"
    margins: string
    header?: boolean
    footer?: boolean
  }
  permissions: {
    canView: string[]
    canEdit: string[]
    canUse: string[]
  }
  preview?: string
  fileSize: string
  downloadCount: number
  isFavorite: boolean
}

interface TemplateField {
  id: string
  name: string
  label: string
  type: "text" | "number" | "date" | "dropdown" | "checkbox" | "table" | "image" | "signature"
  required: boolean
  placeholder?: string
  defaultValue?: string
  options?: string[]
  validation?: {
    min?: number
    max?: number
    pattern?: string
  }
  position: {
    x: number
    y: number
    width: number
    height: number
  }
}

const mockTemplates: DocumentTemplate[] = [
  {
    id: "TPL-001",
    name: "İş Sözleşmesi Şablonu",
    description: "Standart personel iş sözleşmesi için kapsamlı şablon",
    category: "contract",
    type: "word",
    version: "2.1",
    status: "active",
    isDefault: true,
    createdBy: "Hukuk Departmanı",
    createdAt: "2023-10-15T09:00:00Z",
    updatedBy: "Fatma Özkan",
    updatedAt: "2024-01-20T14:30:00Z",
    usageCount: 156,
    lastUsed: "2024-01-31T16:45:00Z",
    tags: ["sözleşme", "personel", "hukuk", "standart"],
    department: "İnsan Kaynakları",
    language: "tr",
    fields: [
      {
        id: "f1",
        name: "employee_name",
        label: "Çalışan Adı",
        type: "text",
        required: true,
        placeholder: "Ad Soyad",
        position: { x: 100, y: 200, width: 300, height: 30 }
      },
      {
        id: "f2",
        name: "position",
        label: "Pozisyon",
        type: "dropdown",
        required: true,
        options: ["Yazılım Geliştirici", "Proje Yöneticisi", "Analist", "Destek Uzmanı"],
        position: { x: 100, y: 250, width: 300, height: 30 }
      },
      {
        id: "f3",
        name: "start_date",
        label: "İşe Başlama Tarihi",
        type: "date",
        required: true,
        position: { x: 100, y: 300, width: 200, height: 30 }
      },
      {
        id: "f4",
        name: "salary",
        label: "Maaş",
        type: "number",
        required: true,
        validation: { min: 0 },
        position: { x: 100, y: 350, width: 200, height: 30 }
      }
    ],
    layout: {
      orientation: "portrait",
      size: "A4",
      margins: "2.5cm",
      header: true,
      footer: true
    },
    permissions: {
      canView: ["hr_team", "management"],
      canEdit: ["hr_manager"],
      canUse: ["hr_team"]
    },
    fileSize: "245 KB",
    downloadCount: 89,
    isFavorite: true
  },
  {
    id: "TPL-002",
    name: "Fatura Şablonu",
    description: "Standart satış faturası şablonu",
    category: "invoice",
    type: "excel",
    version: "1.5",
    status: "active",
    isDefault: false,
    createdBy: "Muhasebe",
    createdAt: "2023-12-01T10:00:00Z",
    updatedBy: "Ali Kara",
    updatedAt: "2024-01-15T11:20:00Z",
    usageCount: 234,
    lastUsed: "2024-01-31T09:15:00Z",
    tags: ["fatura", "satış", "muhasebe"],
    department: "Satış",
    language: "tr",
    fields: [
      {
        id: "f5",
        name: "invoice_number",
        label: "Fatura No",
        type: "text",
        required: true,
        position: { x: 400, y: 100, width: 150, height: 25 }
      },
      {
        id: "f6",
        name: "invoice_date",
        label: "Fatura Tarihi",
        type: "date",
        required: true,
        position: { x: 400, y: 130, width: 150, height: 25 }
      },
      {
        id: "f7",
        name: "customer_info",
        label: "Müşteri Bilgileri",
        type: "text",
        required: true,
        position: { x: 50, y: 180, width: 300, height: 80 }
      },
      {
        id: "f8",
        name: "items_table",
        label: "Ürün Listesi",
        type: "table",
        required: true,
        position: { x: 50, y: 300, width: 500, height: 200 }
      }
    ],
    layout: {
      orientation: "portrait",
      size: "A4",
      margins: "1.5cm",
      header: true,
      footer: true
    },
    permissions: {
      canView: ["sales_team", "accounting_team"],
      canEdit: ["accounting_manager"],
      canUse: ["sales_team", "accounting_team"]
    },
    fileSize: "187 KB",
    downloadCount: 145,
    isFavorite: false
  },
  {
    id: "TPL-003",
    name: "Aylık Rapor Şablonu",
    description: "Departman aylık performans raporu şablonu",
    category: "report",
    type: "powerpoint",
    version: "1.0",
    status: "active",
    isDefault: false,
    createdBy: "Planlama",
    createdAt: "2024-01-01T08:00:00Z",
    updatedBy: "Mehmet Demir",
    updatedAt: "2024-01-25T16:00:00Z",
    usageCount: 67,
    lastUsed: "2024-01-30T14:20:00Z",
    tags: ["rapor", "aylık", "performans", "sunum"],
    department: "Yönetim",
    language: "tr",
    fields: [
      {
        id: "f9",
        name: "report_month",
        label: "Rapor Dönemi",
        type: "text",
        required: true,
        placeholder: "Ocak 2024",
        position: { x: 100, y: 150, width: 200, height: 30 }
      },
      {
        id: "f10",
        name: "department_name",
        label: "Departman",
        type: "dropdown",
        required: true,
        options: ["Satış", "Pazarlama", "İnsan Kaynakları", "Finans", "IT"],
        position: { x: 350, y: 150, width: 200, height: 30 }
      },
      {
        id: "f11",
        name: "kpi_data",
        label: "KPI Verileri",
        type: "table",
        required: true,
        position: { x: 50, y: 250, width: 600, height: 150 }
      }
    ],
    layout: {
      orientation: "landscape",
      size: "A4",
      margins: "2cm",
      header: true,
      footer: false
    },
    permissions: {
      canView: ["all_employees"],
      canEdit: ["management"],
      canUse: ["department_managers"]
    },
    fileSize: "1.2 MB",
    downloadCount: 43,
    isFavorite: true
  },
  {
    id: "TPL-004",
    name: "Resmi Yazışma Şablonu",
    description: "Kurumsal resmi yazışma için standart şablon",
    category: "letter",
    type: "word",
    version: "1.8",
    status: "active",
    isDefault: true,
    createdBy: "Sekreterlik",
    createdAt: "2023-08-20T13:00:00Z",
    updatedBy: "Zeynep Şahin",
    updatedAt: "2024-01-18T10:45:00Z",
    usageCount: 198,
    lastUsed: "2024-01-31T15:30:00Z",
    tags: ["yazışma", "resmi", "kurumsal"],
    department: "Genel",
    language: "tr",
    fields: [
      {
        id: "f12",
        name: "recipient_name",
        label: "Alıcı",
        type: "text",
        required: true,
        position: { x: 100, y: 200, width: 400, height: 30 }
      },
      {
        id: "f13",
        name: "subject",
        label: "Konu",
        type: "text",
        required: true,
        position: { x: 100, y: 250, width: 400, height: 30 }
      },
      {
        id: "f14",
        name: "letter_date",
        label: "Tarih",
        type: "date",
        required: true,
        position: { x: 400, y: 150, width: 150, height: 25 }
      }
    ],
    layout: {
      orientation: "portrait",
      size: "A4",
      margins: "3cm",
      header: true,
      footer: true
    },
    permissions: {
      canView: ["all_employees"],
      canEdit: ["secretary", "management"],
      canUse: ["all_employees"]
    },
    fileSize: "156 KB",
    downloadCount: 123,
    isFavorite: false
  },
  {
    id: "TPL-005",
    name: "Müşteri Başvuru Formu",
    description: "Yeni müşteri kaydı için başvuru formu şablonu",
    category: "form",
    type: "pdf",
    version: "2.3",
    status: "active",
    isDefault: false,
    createdBy: "Satış",
    createdAt: "2023-11-10T11:30:00Z",
    updatedBy: "Can Aksoy",
    updatedAt: "2024-01-22T13:15:00Z",
    usageCount: 89,
    lastUsed: "2024-01-29T17:00:00Z",
    tags: ["müşteri", "başvuru", "form", "kayıt"],
    department: "Satış",
    language: "tr",
    fields: [
      {
        id: "f15",
        name: "company_name",
        label: "Şirket Adı",
        type: "text",
        required: true,
        position: { x: 100, y: 150, width: 300, height: 30 }
      },
      {
        id: "f16",
        name: "contact_person",
        label: "İletişim Kişisi",
        type: "text",
        required: true,
        position: { x: 100, y: 200, width: 300, height: 30 }
      },
      {
        id: "f17",
        name: "email",
        label: "E-posta",
        type: "text",
        required: true,
        validation: { pattern: "email" },
        position: { x: 100, y: 250, width: 300, height: 30 }
      },
      {
        id: "f18",
        name: "services_needed",
        label: "Gerekli Hizmetler",
        type: "checkbox",
        required: false,
        options: ["Yazılım Geliştirme", "Danışmanlık", "Destek", "Eğitim"],
        position: { x: 100, y: 320, width: 400, height: 100 }
      }
    ],
    layout: {
      orientation: "portrait",
      size: "A4",
      margins: "2cm",
      header: true,
      footer: false
    },
    permissions: {
      canView: ["sales_team", "management"],
      canEdit: ["sales_manager"],
      canUse: ["sales_team"]
    },
    fileSize: "298 KB",
    downloadCount: 67,
    isFavorite: true
  },
  {
    id: "TPL-006",
    name: "İzin Başvuru Formu",
    description: "Personel izin başvuruları için standart form",
    category: "hr",
    type: "word",
    version: "1.2",
    status: "draft",
    isDefault: false,
    createdBy: "İK",
    createdAt: "2024-01-10T09:30:00Z",
    updatedBy: "İK",
    updatedAt: "2024-01-28T11:00:00Z",
    usageCount: 23,
    tags: ["izin", "başvuru", "personel", "form"],
    department: "İnsan Kaynakları",
    language: "tr",
    fields: [
      {
        id: "f19",
        name: "employee_id",
        label: "Personel Numarası",
        type: "text",
        required: true,
        position: { x: 100, y: 180, width: 150, height: 25 }
      },
      {
        id: "f20",
        name: "leave_type",
        label: "İzin Türü",
        type: "dropdown",
        required: true,
        options: ["Yıllık İzin", "Hastalık İzni", "Mazeret İzni", "Doğum İzni"],
        position: { x: 300, y: 180, width: 200, height: 25 }
      },
      {
        id: "f21",
        name: "start_date",
        label: "Başlangıç Tarihi",
        type: "date",
        required: true,
        position: { x: 100, y: 230, width: 150, height: 25 }
      },
      {
        id: "f22",
        name: "end_date",
        label: "Bitiş Tarihi",
        type: "date",
        required: true,
        position: { x: 300, y: 230, width: 150, height: 25 }
      }
    ],
    layout: {
      orientation: "portrait",
      size: "A4",
      margins: "2.5cm",
      header: true,
      footer: true
    },
    permissions: {
      canView: ["hr_team"],
      canEdit: ["hr_team"],
      canUse: ["all_employees"]
    },
    fileSize: "134 KB",
    downloadCount: 12,
    isFavorite: false
  }
]

const getTemplateIcon = (type: string, category: string) => {
  switch (type) {
    case 'word':
      return <FileText className="h-8 w-8 text-blue-600" />
    case 'excel':
      return <FileSpreadsheet className="h-8 w-8 text-green-600" />
    case 'powerpoint':
      return <Presentation className="h-8 w-8 text-orange-600" />
    case 'pdf':
      return <FileText className="h-8 w-8 text-red-600" />
    case 'html':
      return <Code className="h-8 w-8 text-purple-600" />
    default:
      return <FileText className="h-8 w-8 text-gray-600" />
  }
}

const getCategoryBadge = (category: string) => {
  const colors = {
    contract: "bg-blue-100 text-blue-800",
    invoice: "bg-green-100 text-green-800", 
    report: "bg-purple-100 text-purple-800",
    letter: "bg-orange-100 text-orange-800",
    form: "bg-indigo-100 text-indigo-800",
    presentation: "bg-pink-100 text-pink-800",
    spreadsheet: "bg-emerald-100 text-emerald-800",
    legal: "bg-red-100 text-red-800",
    hr: "bg-yellow-100 text-yellow-800",
    sales: "bg-cyan-100 text-cyan-800"
  }
  
  const categoryNames = {
    contract: "Sözleşme",
    invoice: "Fatura",
    report: "Rapor", 
    letter: "Yazışma",
    form: "Form",
    presentation: "Sunum",
    spreadsheet: "Tablo",
    legal: "Hukuki",
    hr: "İK",
    sales: "Satış"
  }
  
  return (
    <Badge className={`${colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800'}`}>
      {categoryNames[category as keyof typeof categoryNames] || category}
    </Badge>
  )
}

const getStatusBadge = (status: string) => {
  switch (status) {
    case "active":
      return <Badge variant="default" className="bg-green-100 text-green-800">Aktif</Badge>
    case "draft":
      return <Badge variant="outline" className="bg-yellow-100 text-yellow-800">Taslak</Badge>
    case "archived":
      return <Badge variant="secondary" className="bg-gray-100 text-gray-800">Arşivlendi</Badge>
    case "deprecated":
      return <Badge variant="destructive">Kullanım Dışı</Badge>
    default:
      return <Badge variant="outline">Bilinmiyor</Badge>
  }
}

export default function DocumentTemplatesPage() {
  const [activeTab, setActiveTab] = useState<"templates" | "builder" | "library" | "analytics">("templates")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [selectedTemplate, setSelectedTemplate] = useState<DocumentTemplate | null>(null)
  const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false)
  const [isBuilderDialogOpen, setIsBuilderDialogOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all")
  const [selectedType, setSelectedType] = useState<string>("all")
  const [sortBy, setSortBy] = useState<string>("usage")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")

  const filteredTemplates = mockTemplates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesCategory = selectedCategory === "all" || template.category === selectedCategory
    const matchesStatus = selectedStatus === "all" || template.status === selectedStatus
    const matchesDepartment = selectedDepartment === "all" || template.department === selectedDepartment
    const matchesType = selectedType === "all" || template.type === selectedType
    return matchesSearch && matchesCategory && matchesStatus && matchesDepartment && matchesType
  }).sort((a, b) => {
    let aValue: any = ""
    let bValue: any = ""
    
    switch (sortBy) {
      case "name":
        aValue = a.name.toLowerCase()
        bValue = b.name.toLowerCase()
        break
      case "usage":
        aValue = a.usageCount
        bValue = b.usageCount
        break
      case "created":
        aValue = new Date(a.createdAt).getTime()
        bValue = new Date(b.createdAt).getTime()
        break
      case "updated":
        aValue = new Date(a.updatedAt).getTime()
        bValue = new Date(b.updatedAt).getTime()
        break
      default:
        aValue = a.usageCount
        bValue = b.usageCount
    }
    
    if (sortOrder === "asc") {
      return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
    } else {
      return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
    }
  })

  const defaultTemplates = mockTemplates.filter(t => t.isDefault)
  const favoriteTemplates = mockTemplates.filter(t => t.isFavorite)
  const recentTemplates = mockTemplates.filter(t => t.lastUsed).sort((a, b) => 
    new Date(b.lastUsed!).getTime() - new Date(a.lastUsed!).getTime()
  ).slice(0, 6)

  const departments = Array.from(new Set(mockTemplates.map(t => t.department))).sort()
  const categories = Array.from(new Set(mockTemplates.map(t => t.category))).sort()
  const types = Array.from(new Set(mockTemplates.map(t => t.type))).sort()

  const handleTemplateView = (template: DocumentTemplate) => {
    setSelectedTemplate(template)
    setIsTemplateDialogOpen(true)
  }

  const toggleFavorite = (templateId: string) => {
    console.log("Toggle favorite for template:", templateId)
  }

  const handleUseTemplate = (template: DocumentTemplate) => {
    console.log("Using template:", template.name)
  }

  const handleCreateTemplate = () => {
    setIsBuilderDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Doküman Şablonları</h1>
          <p className="text-gray-600 mt-1">
            Hazır şablonlar, özel şablon oluşturma ve şablon yönetimi
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Yenile
          </Button>
          <Button variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            Şablon İçe Aktar
          </Button>
          <Button onClick={handleCreateTemplate}>
            <Plus className="h-4 w-4 mr-2" />
            Yeni Şablon
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Layout className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{mockTemplates.length}</p>
                <p className="text-sm text-gray-600">Toplam Şablon</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{mockTemplates.filter(t => t.status === 'active').length}</p>
                <p className="text-sm text-gray-600">Aktif Şablon</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Star className="h-6 w-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{favoriteTemplates.length}</p>
                <p className="text-sm text-gray-600">Favori Şablon</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <BarChart className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {mockTemplates.reduce((sum, t) => sum + t.usageCount, 0)}
                </p>
                <p className="text-sm text-gray-600">Toplam Kullanım</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-center gap-4 mb-4">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-gray-500" />
              <Input
                placeholder="Şablon ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64"
              />
            </div>
            
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Kategoriler</SelectItem>
                {categories.map(category => (
                  <SelectItem key={category} value={category}>
                    {category === 'contract' ? 'Sözleşme' :
                     category === 'invoice' ? 'Fatura' :
                     category === 'report' ? 'Rapor' :
                     category === 'letter' ? 'Yazışma' :
                     category === 'form' ? 'Form' :
                     category === 'presentation' ? 'Sunum' :
                     category === 'hr' ? 'İK' :
                     category === 'sales' ? 'Satış' : category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Dosya Türü" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Türler</SelectItem>
                <SelectItem value="word">Word</SelectItem>
                <SelectItem value="excel">Excel</SelectItem>
                <SelectItem value="powerpoint">PowerPoint</SelectItem>
                <SelectItem value="pdf">PDF</SelectItem>
                <SelectItem value="html">HTML</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Durum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                <SelectItem value="active">Aktif</SelectItem>
                <SelectItem value="draft">Taslak</SelectItem>
                <SelectItem value="archived">Arşivlendi</SelectItem>
                <SelectItem value="deprecated">Kullanım Dışı</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Departman" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Departmanlar</SelectItem>
                {departments.map(dept => (
                  <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Sırala" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="name">İsim</SelectItem>
                  <SelectItem value="usage">Kullanım</SelectItem>
                  <SelectItem value="created">Oluşturma</SelectItem>
                  <SelectItem value="updated">Güncelleme</SelectItem>
                </SelectContent>
              </Select>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
              >
                {sortOrder === "asc" ? <SortAsc className="h-4 w-4" /> : <SortDesc className="h-4 w-4" />}
              </Button>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("grid")}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("list")}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "templates" | "builder" | "library" | "analytics")}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="templates">Şablonlar ({filteredTemplates.length})</TabsTrigger>
          <TabsTrigger value="builder">Şablon Oluşturucu</TabsTrigger>
          <TabsTrigger value="library">Şablon Kütüphanesi</TabsTrigger>
          <TabsTrigger value="analytics">Kullanım Analizi</TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="space-y-6">
          {/* Quick Access */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  Varsayılan Şablonlar
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {defaultTemplates.map(template => (
                    <div key={template.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                      <div className="flex items-center gap-2">
                        {getTemplateIcon(template.type, template.category)}
                        <div>
                          <p className="text-sm font-medium">{template.name}</p>
                          <p className="text-xs text-gray-600">{template.usageCount} kullanım</p>
                        </div>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => handleUseTemplate(template)}>
                        Kullan
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Star className="h-5 w-5 text-yellow-600" />
                  Favori Şablonlar
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {favoriteTemplates.map(template => (
                    <div key={template.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                      <div className="flex items-center gap-2">
                        {getTemplateIcon(template.type, template.category)}
                        <div>
                          <p className="text-sm font-medium">{template.name}</p>
                          <p className="text-xs text-gray-600">{template.department}</p>
                        </div>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => handleUseTemplate(template)}>
                        Kullan
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Clock className="h-5 w-5 text-blue-600" />
                  Son Kullanılanlar
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {recentTemplates.map(template => (
                    <div key={template.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                      <div className="flex items-center gap-2">
                        {getTemplateIcon(template.type, template.category)}
                        <div>
                          <p className="text-sm font-medium">{template.name}</p>
                          <p className="text-xs text-gray-600">
                            {template.lastUsed && new Date(template.lastUsed).toLocaleDateString('tr-TR')}
                          </p>
                        </div>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => handleUseTemplate(template)}>
                        Kullan
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Templates Grid/List */}
          {viewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredTemplates.map((template) => (
                <Card key={template.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        {getTemplateIcon(template.type, template.category)}
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-sm truncate">{template.name}</CardTitle>
                          <CardDescription className="text-xs">
                            v{template.version} • {template.fileSize}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            toggleFavorite(template.id)
                          }}
                        >
                          {template.isFavorite ? 
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" /> :
                            <StarOff className="h-4 w-4 text-gray-400" />
                          }
                        </Button>
                        {template.isDefault && (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        )}
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-1 mt-2">
                      {getCategoryBadge(template.category)}
                      {getStatusBadge(template.status)}
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0" onClick={() => handleTemplateView(template)}>
                    <div className="space-y-2">
                      <p className="text-xs text-gray-600 line-clamp-2">{template.description}</p>
                      
                      <div className="flex flex-wrap gap-1">
                        {template.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {template.tags.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{template.tags.length - 3}
                          </Badge>
                        )}
                      </div>
                      
                      <div className="text-xs text-gray-500 space-y-1">
                        <div className="flex items-center gap-1">
                          <Building className="h-3 w-3" />
                          <span>{template.department}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          <span>{template.createdBy}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          <span>{new Date(template.updatedAt).toLocaleDateString('tr-TR')}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between pt-2 border-t">
                        <div className="text-xs text-gray-500">
                          <span>{template.usageCount} kullanım</span>
                        </div>
                        <div className="text-xs text-gray-500">
                          <span>{template.downloadCount} indirme</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 mt-3">
                      <Button size="sm" className="flex-1" onClick={() => handleUseTemplate(template)}>
                        <FilePlus className="h-3 w-3 mr-1" />
                        Kullan
                      </Button>
                      <Button size="sm" variant="outline">
                        <Eye className="h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-12 gap-4 text-sm font-medium text-gray-600 border-b pb-2">
                <div className="col-span-4">Şablon</div>
                <div className="col-span-2">Kategori</div>
                <div className="col-span-2">Departman</div>
                <div className="col-span-1">Kullanım</div>
                <div className="col-span-2">Son Güncelleme</div>
                <div className="col-span-1">İşlemler</div>
              </div>
              {filteredTemplates.map((template) => (
                <div key={template.id} className="grid grid-cols-12 gap-4 items-center p-3 hover:bg-gray-50 rounded-lg">
                  <div className="col-span-4 flex items-center gap-3">
                    {getTemplateIcon(template.type, template.category)}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{template.name}</p>
                      <p className="text-sm text-gray-600 truncate">{template.description}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      {template.isFavorite && <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />}
                      {template.isDefault && <CheckCircle className="h-4 w-4 text-green-600" />}
                    </div>
                  </div>
                  <div className="col-span-2">{getCategoryBadge(template.category)}</div>
                  <div className="col-span-2 text-sm">{template.department}</div>
                  <div className="col-span-1 text-sm">{template.usageCount}</div>
                  <div className="col-span-2 text-sm text-gray-600">
                    {new Date(template.updatedAt).toLocaleDateString('tr-TR')}
                  </div>
                  <div className="col-span-1 flex items-center gap-1">
                    <Button size="sm" variant="outline" onClick={() => handleUseTemplate(template)}>
                      <FilePlus className="h-3 w-3" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => handleTemplateView(template)}>
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="builder" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Şablon Oluşturucu
              </CardTitle>
              <CardDescription>
                Drag-and-drop ile özel şablon tasarımı
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-16">
                <Layout className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-900 mb-2">Şablon Tasarım Editörü</p>
                <p className="text-gray-600 mb-6">
                  Görsel editör ile özel doküman şablonları oluşturun
                </p>
                <div className="flex items-center justify-center gap-4">
                  <Button size="lg">
                    <Plus className="h-5 w-5 mr-2" />
                    Boş Şablonla Başla
                  </Button>
                  <Button size="lg" variant="outline">
                    <Copy className="h-5 w-5 mr-2" />
                    Mevcut Şablonu Kopyala
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="library" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Şablon Kütüphanesi
              </CardTitle>
              <CardDescription>
                Endüstri standartı hazır şablonlar
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-16">
                <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-900 mb-2">Şablon Marketplaces</p>
                <p className="text-gray-600 mb-6">
                  Hazır endüstri şablonlarını keşfedin ve indirin
                </p>
                <Button size="lg">
                  <Download className="h-5 w-5 mr-2" />
                  Kütüphaneyi Keşfet
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>En Çok Kullanılan Şablonlar</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockTemplates
                    .sort((a, b) => b.usageCount - a.usageCount)
                    .slice(0, 5)
                    .map((template, index) => (
                    <div key={template.id} className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-bold text-blue-600">{index + 1}</span>
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{template.name}</p>
                        <p className="text-sm text-gray-600">{template.usageCount} kullanım</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500">{template.department}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Kategori Dağılımı</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {categories.map(category => {
                    const count = mockTemplates.filter(t => t.category === category).length
                    const percentage = (count / mockTemplates.length) * 100
                    return (
                      <div key={category} className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="capitalize">
                            {category === 'contract' ? 'Sözleşme' :
                             category === 'invoice' ? 'Fatura' :
                             category === 'report' ? 'Rapor' :
                             category === 'letter' ? 'Yazışma' :
                             category === 'form' ? 'Form' :
                             category === 'hr' ? 'İK' :
                             category === 'sales' ? 'Satış' : category}
                          </span>
                          <span>{count} şablon</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Template Detail Dialog */}
      <Dialog open={isTemplateDialogOpen} onOpenChange={setIsTemplateDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedTemplate && getTemplateIcon(selectedTemplate.type, selectedTemplate.category)}
              {selectedTemplate?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedTemplate?.description}
            </DialogDescription>
          </DialogHeader>
          
          {selectedTemplate && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Kategori</Label>
                    <div className="mt-1">{getCategoryBadge(selectedTemplate.category)}</div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Dosya Türü</Label>
                    <p className="text-sm capitalize">{selectedTemplate.type}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Departman</Label>
                    <p className="text-sm">{selectedTemplate.department}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Versiyon</Label>
                    <p className="text-sm">v{selectedTemplate.version}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Boyut</Label>
                    <p className="text-sm">{selectedTemplate.fileSize}</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Durum</Label>
                    <div className="mt-1">{getStatusBadge(selectedTemplate.status)}</div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Dil</Label>
                    <p className="text-sm uppercase">{selectedTemplate.language}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Kullanım</Label>
                    <p className="text-sm">{selectedTemplate.usageCount} kez</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">İndirme</Label>
                    <p className="text-sm">{selectedTemplate.downloadCount} kez</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Varsayılan</Label>
                    <div className="flex items-center gap-2 mt-1">
                      {selectedTemplate.isDefault ? (
                        <>
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span className="text-sm">Evet</span>
                        </>
                      ) : (
                        <span className="text-sm">Hayır</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              
              <div>
                <Label className="text-sm font-medium text-gray-600">Etiketler</Label>
                <div className="flex flex-wrap gap-1 mt-1">
                  {selectedTemplate.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
              
              <div>
                <Label className="text-sm font-medium text-gray-600">Şablon Alanları</Label>
                <div className="mt-2 border rounded-lg p-4 bg-gray-50">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedTemplate.fields.map((field) => (
                      <div key={field.id} className="flex items-center gap-3 p-2 bg-white rounded border">
                        <div className="flex items-center gap-2">
                          {field.type === 'text' && <Type className="h-4 w-4 text-blue-600" />}
                          {field.type === 'number' && <BarChart className="h-4 w-4 text-green-600" />}
                          {field.type === 'date' && <Calendar className="h-4 w-4 text-purple-600" />}
                          {field.type === 'dropdown' && <List className="h-4 w-4 text-orange-600" />}
                          {field.type === 'checkbox' && <CheckCircle className="h-4 w-4 text-red-600" />}
                          {field.type === 'table' && <Table className="h-4 w-4 text-indigo-600" />}
                          {field.type === 'image' && <Image className="h-4 w-4 text-pink-600" />}
                          <div>
                            <p className="text-sm font-medium">{field.label}</p>
                            <p className="text-xs text-gray-500 capitalize">
                              {field.type} {field.required && '(zorunlu)'}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label className="text-sm font-medium text-gray-600">Oluşturan</Label>
                  <p className="text-sm">{selectedTemplate.createdBy}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(selectedTemplate.createdAt).toLocaleString('tr-TR')}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600">Son Güncelleyen</Label>
                  <p className="text-sm">{selectedTemplate.updatedBy}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(selectedTemplate.updatedAt).toLocaleString('tr-TR')}
                  </p>
                </div>
              </div>
              
              {selectedTemplate.lastUsed && (
                <div>
                  <Label className="text-sm font-medium text-gray-600">Son Kullanım</Label>
                  <p className="text-sm">
                    {new Date(selectedTemplate.lastUsed).toLocaleString('tr-TR')}
                  </p>
                </div>
              )}
              
              <div className="border rounded-lg p-6 bg-gray-50">
                <p className="text-center text-gray-500 py-8">
                  Şablon önizlemesi burada gösterilecek
                </p>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsTemplateDialogOpen(false)}>
              Kapat
            </Button>
            <Button variant="outline">
              <Copy className="h-4 w-4 mr-2" />
              Kopyala
            </Button>
            <Button variant="outline">
              <Edit className="h-4 w-4 mr-2" />
              Düzenle
            </Button>
            <Button onClick={() => selectedTemplate && handleUseTemplate(selectedTemplate)}>
              <FilePlus className="h-4 w-4 mr-2" />
              Şablonu Kullan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Template Builder Dialog */}
      <Dialog open={isBuilderDialogOpen} onOpenChange={setIsBuilderDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Yeni Şablon Oluştur</DialogTitle>
            <DialogDescription>
              Özel doküman şablonu tasarlayın
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Şablon Adı</Label>
                <Input placeholder="Şablon adını girin..." />
              </div>
              
              <div className="space-y-2">
                <Label>Kategori</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Kategori seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="contract">Sözleşme</SelectItem>
                    <SelectItem value="invoice">Fatura</SelectItem>
                    <SelectItem value="report">Rapor</SelectItem>
                    <SelectItem value="letter">Yazışma</SelectItem>
                    <SelectItem value="form">Form</SelectItem>
                    <SelectItem value="hr">İK</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Dosya Türü</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Tür seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="word">Word Belgesi</SelectItem>
                    <SelectItem value="excel">Excel Tablosu</SelectItem>
                    <SelectItem value="powerpoint">PowerPoint Sunumu</SelectItem>
                    <SelectItem value="pdf">PDF Belgesi</SelectItem>
                    <SelectItem value="html">HTML Sayfası</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Departman</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Departman seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map(dept => (
                      <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Açıklama</Label>
              <Textarea placeholder="Şablon açıklaması..." />
            </div>
            
            <div className="space-y-2">
              <Label>Etiketler</Label>
              <Input placeholder="Etiketleri virgülle ayırın..." />
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch id="default-template" />
              <Label htmlFor="default-template">Varsayılan şablon yap</Label>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsBuilderDialogOpen(false)}>
              İptal
            </Button>
            <Button>
              <Save className="h-4 w-4 mr-2" />
              Şablonu Oluştur
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}