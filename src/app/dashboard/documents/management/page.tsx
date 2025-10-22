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
  Trash2,
  Share2,
  Lock,
  Unlock,
  Star,
  StarOff,
  Clock,
  User,
  FolderOpen,
  Folder,
  Search,
  Filter,
  RefreshCw,
  Settings,
  Archive,
  Copy,
  Move,
  FileCheck,
  FileX,
  FileImage,
  FileVideo,
  FilePlus,
  MoreVertical,
  Calendar,
  Tag,
  Users,
  Building,
  AlertTriangle,
  CheckCircle,
  Info,
  XCircle,
  ArrowUp,
  ArrowDown,
  Grid,
  List,
  SortAsc,
  SortDesc,
  RotateCcw,
  Printer,
  Mail,
  ExternalLink,
  Shield,
  History,
  Database,
  HardDrive,
  Cloud,
  Activity
} from "lucide-react"

interface Document {
  id: string
  name: string
  description: string
  type: string
  category: "contract" | "invoice" | "report" | "presentation" | "spreadsheet" | "image" | "video" | "other"
  size: string
  version: string
  status: "active" | "archived" | "deleted" | "draft" | "review"
  visibility: "public" | "private" | "restricted" | "confidential"
  createdBy: string
  createdAt: string
  updatedBy: string
  updatedAt: string
  tags: string[]
  department: string
  project?: string
  isFavorite: boolean
  downloadCount: number
  viewCount: number
  lastViewed?: string
  path: string
  parentFolder?: string
  permissions: {
    read: string[]
    write: string[]
    admin: string[]
  }
  checksum: string
  storageLocation: "local" | "cloud" | "archive"
  expiryDate?: string
  isEncrypted: boolean
}

interface Folder {
  id: string
  name: string
  description: string
  path: string
  parentId?: string
  createdBy: string
  createdAt: string
  documentCount: number
  folderCount: number
  permissions: {
    read: string[]
    write: string[]
    admin: string[]
  }
  isShared: boolean
  tags: string[]
}

const mockDocuments: Document[] = [
  {
    id: "DOC-001",
    name: "Q1 2024 Mali Raporu.pdf",
    description: "2024 birinci çeyrek mali durum raporu",
    type: "pdf",
    category: "report",
    size: "2.4 MB",
    version: "1.3",
    status: "active",
    visibility: "confidential",
    createdBy: "Ahmet Yılmaz",
    createdAt: "2024-01-15T10:00:00Z",
    updatedBy: "Mehmet Demir",
    updatedAt: "2024-01-30T16:45:00Z",
    tags: ["mali", "çeyreklik", "rapor", "2024"],
    department: "Finans",
    project: "Q1 Raporlama",
    isFavorite: true,
    downloadCount: 45,
    viewCount: 127,
    lastViewed: "2024-01-31T09:15:00Z",
    path: "/finans/raporlar/2024/q1-mali-raporu.pdf",
    parentFolder: "FLD-003",
    permissions: {
      read: ["finans_team", "management"],
      write: ["finans_manager"],
      admin: ["system_admin"]
    },
    checksum: "a1b2c3d4e5f6",
    storageLocation: "cloud",
    expiryDate: "2027-01-15T00:00:00Z",
    isEncrypted: true
  },
  {
    id: "DOC-002",
    name: "Personel Sözleşme Şablonu.docx",
    description: "Standart personel iş sözleşmesi şablonu",
    type: "docx",
    category: "contract",
    size: "125 KB",
    version: "2.1",
    status: "active",
    visibility: "restricted",
    createdBy: "Fatma Özkan",
    createdAt: "2023-12-01T14:30:00Z",
    updatedBy: "Fatma Özkan",
    updatedAt: "2024-01-20T11:20:00Z",
    tags: ["sözleşme", "personel", "şablon", "hukuki"],
    department: "İnsan Kaynakları",
    isFavorite: false,
    downloadCount: 89,
    viewCount: 234,
    lastViewed: "2024-01-29T15:30:00Z",
    path: "/hr/sablonlar/personel-sozlesme-sablonu.docx",
    parentFolder: "FLD-001",
    permissions: {
      read: ["hr_team", "management"],
      write: ["hr_manager"],
      admin: ["system_admin"]
    },
    checksum: "b2c3d4e5f6a1",
    storageLocation: "local",
    isEncrypted: false
  },
  {
    id: "DOC-003",
    name: "Ürün Katalogu 2024.pdf",
    description: "2024 yılı güncel ürün katalogu ve fiyat listesi",
    type: "pdf",
    category: "presentation",
    size: "8.7 MB",
    version: "1.0",
    status: "active",
    visibility: "public",
    createdBy: "Ali Kara",
    createdAt: "2024-01-10T09:00:00Z",
    updatedBy: "Ali Kara",
    updatedAt: "2024-01-10T09:00:00Z",
    tags: ["ürün", "katalog", "2024", "fiyat", "satış"],
    department: "Satış",
    project: "Katalog Güncelleme",
    isFavorite: true,
    downloadCount: 156,
    viewCount: 423,
    lastViewed: "2024-01-31T17:45:00Z",
    path: "/satis/kataloglar/urun-katalogu-2024.pdf",
    parentFolder: "FLD-002",
    permissions: {
      read: ["all_users"],
      write: ["sales_team"],
      admin: ["sales_manager", "system_admin"]
    },
    checksum: "c3d4e5f6a1b2",
    storageLocation: "cloud",
    isEncrypted: false
  },
  {
    id: "DOC-004",
    name: "Güvenlik Politikası v3.2.pdf",
    description: "Şirket bilgi güvenliği politikaları ve prosedürleri",
    type: "pdf",
    category: "other",
    size: "1.2 MB",
    version: "3.2",
    status: "active",
    visibility: "restricted",
    createdBy: "Can Aksoy",
    createdAt: "2023-11-15T08:00:00Z",
    updatedBy: "Can Aksoy",
    updatedAt: "2024-01-25T10:15:00Z",
    tags: ["güvenlik", "politika", "prosedür", "bilgi"],
    department: "IT",
    isFavorite: false,
    downloadCount: 78,
    viewCount: 189,
    lastViewed: "2024-01-28T14:20:00Z",
    path: "/it/politikalar/guvenlik-politikasi-v3-2.pdf",
    parentFolder: "FLD-004",
    permissions: {
      read: ["all_employees"],
      write: ["it_team"],
      admin: ["it_manager", "system_admin"]
    },
    checksum: "d4e5f6a1b2c3",
    storageLocation: "local",
    expiryDate: "2025-11-15T00:00:00Z",
    isEncrypted: true
  },
  {
    id: "DOC-005",
    name: "Toplantı Notları - Ocak 2024.docx",
    description: "Ocak ayı yönetim kurulu toplantı tutanakları",
    type: "docx",
    category: "other",
    size: "245 KB",
    version: "1.0",
    status: "review",
    visibility: "confidential",
    createdBy: "Zeynep Şahin",
    createdAt: "2024-01-31T16:00:00Z",
    updatedBy: "Zeynep Şahin",
    updatedAt: "2024-01-31T16:00:00Z",
    tags: ["toplantı", "tutanak", "yönetim", "ocak"],
    department: "Yönetim",
    isFavorite: false,
    downloadCount: 12,
    viewCount: 23,
    path: "/yonetim/tutanaklar/toplanti-notlari-ocak-2024.docx",
    parentFolder: "FLD-005",
    permissions: {
      read: ["management"],
      write: ["secretary"],
      admin: ["ceo", "system_admin"]
    },
    checksum: "e5f6a1b2c3d4",
    storageLocation: "local",
    isEncrypted: true
  },
  {
    id: "DOC-006",
    name: "Proje Sunumu - Yeni ERP.pptx",
    description: "Yeni ERP sistemi proje sunumu",
    type: "pptx",
    category: "presentation",
    size: "15.3 MB",
    version: "2.5",
    status: "draft",
    visibility: "private",
    createdBy: "Emre Yıldız",
    createdAt: "2024-01-20T11:30:00Z",
    updatedBy: "Emre Yıldız",
    updatedAt: "2024-01-30T14:45:00Z",
    tags: ["proje", "sunum", "erp", "teknoloji"],
    department: "IT",
    project: "ERP Modernizasyon",
    isFavorite: true,
    downloadCount: 8,
    viewCount: 34,
    lastViewed: "2024-01-30T15:00:00Z",
    path: "/it/projeler/erp/proje-sunumu-yeni-erp.pptx",
    parentFolder: "FLD-006",
    permissions: {
      read: ["it_team", "management"],
      write: ["project_team"],
      admin: ["project_manager", "system_admin"]
    },
    checksum: "f6a1b2c3d4e5",
    storageLocation: "cloud",
    isEncrypted: false
  }
]

const mockFolders: Folder[] = [
  {
    id: "FLD-001",
    name: "İnsan Kaynakları",
    description: "HR dokümanları ve şablonları",
    path: "/hr",
    createdBy: "Admin",
    createdAt: "2023-01-01T00:00:00Z",
    documentCount: 23,
    folderCount: 4,
    permissions: {
      read: ["hr_team", "management"],
      write: ["hr_team"],
      admin: ["hr_manager"]
    },
    isShared: true,
    tags: ["hr", "personel", "bordro"]
  },
  {
    id: "FLD-002",
    name: "Satış ve Pazarlama",
    description: "Satış dokümanları, kataloglar ve pazarlama materyalleri",
    path: "/satis",
    createdBy: "Admin",
    createdAt: "2023-01-01T00:00:00Z",
    documentCount: 45,
    folderCount: 6,
    permissions: {
      read: ["sales_team", "marketing_team"],
      write: ["sales_team", "marketing_team"],
      admin: ["sales_manager"]
    },
    isShared: true,
    tags: ["satış", "pazarlama", "katalog"]
  },
  {
    id: "FLD-003",
    name: "Finans",
    description: "Mali raporlar ve finansal dokümanlar",
    path: "/finans",
    createdBy: "Admin",
    createdAt: "2023-01-01T00:00:00Z",
    documentCount: 67,
    folderCount: 8,
    permissions: {
      read: ["finance_team", "management"],
      write: ["finance_team"],
      admin: ["finance_manager"]
    },
    isShared: false,
    tags: ["finans", "mali", "rapor"]
  },
  {
    id: "FLD-004",
    name: "Bilgi İşlem",
    description: "IT politikaları ve teknik dokümentasyon",
    path: "/it",
    createdBy: "Admin",
    createdAt: "2023-01-01T00:00:00Z",
    documentCount: 89,
    folderCount: 12,
    permissions: {
      read: ["it_team", "all_employees"],
      write: ["it_team"],
      admin: ["it_manager"]
    },
    isShared: true,
    tags: ["it", "güvenlik", "politika"]
  },
  {
    id: "FLD-005",
    name: "Yönetim",
    description: "Yönetim kurulu dokümanları ve stratejik belgeler",
    path: "/yonetim",
    createdBy: "Admin",
    createdAt: "2023-01-01T00:00:00Z",
    documentCount: 34,
    folderCount: 3,
    permissions: {
      read: ["management"],
      write: ["secretary"],
      admin: ["ceo"]
    },
    isShared: false,
    tags: ["yönetim", "strateji", "karar"]
  }
]

const getFileIcon = (type: string) => {
  switch (type.toLowerCase()) {
    case 'pdf':
      return <FileText className="h-8 w-8 text-red-600" />
    case 'doc':
    case 'docx':
      return <FileText className="h-8 w-8 text-blue-600" />
    case 'xls':
    case 'xlsx':
      return <FileText className="h-8 w-8 text-green-600" />
    case 'ppt':
    case 'pptx':
      return <FileText className="h-8 w-8 text-orange-600" />
    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'gif':
      return <FileImage className="h-8 w-8 text-purple-600" />
    case 'mp4':
    case 'avi':
    case 'mov':
      return <FileVideo className="h-8 w-8 text-indigo-600" />
    default:
      return <FileText className="h-8 w-8 text-gray-600" />
  }
}

const getStatusBadge = (status: string) => {
  switch (status) {
    case "active":
      return <Badge variant="default" className="bg-green-100 text-green-800">Aktif</Badge>
    case "archived":
      return <Badge variant="secondary" className="bg-gray-100 text-gray-800">Arşivlendi</Badge>
    case "deleted":
      return <Badge variant="destructive">Silindi</Badge>
    case "draft":
      return <Badge variant="outline" className="bg-yellow-100 text-yellow-800">Taslak</Badge>
    case "review":
      return <Badge variant="secondary" className="bg-blue-100 text-blue-800">İncelemede</Badge>
    default:
      return <Badge variant="outline">Bilinmiyor</Badge>
  }
}

const getVisibilityBadge = (visibility: string) => {
  switch (visibility) {
    case "public":
      return <Badge variant="outline" className="text-green-700">Genel</Badge>
    case "private":
      return <Badge variant="secondary" className="text-blue-700">Özel</Badge>
    case "restricted":
      return <Badge variant="secondary" className="text-orange-700">Kısıtlı</Badge>
    case "confidential":
      return <Badge variant="destructive" className="text-red-700">Gizli</Badge>
    default:
      return <Badge variant="outline">Bilinmiyor</Badge>
  }
}

export default function DocumentManagementPage() {
  const [activeTab, setActiveTab] = useState<"documents" | "folders" | "favorites" | "recent">("documents")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null)
  const [selectedFolder, setSelectedFolder] = useState<Folder | null>(null)
  const [isDocumentDialogOpen, setIsDocumentDialogOpen] = useState(false)
  const [isFolderDialogOpen, setIsFolderDialogOpen] = useState(false)
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all")
  const [selectedVisibility, setSelectedVisibility] = useState<string>("all")
  const [sortBy, setSortBy] = useState<string>("updated")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")

  const filteredDocuments = mockDocuments.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         doc.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         doc.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesCategory = selectedCategory === "all" || doc.category === selectedCategory
    const matchesStatus = selectedStatus === "all" || doc.status === selectedStatus
    const matchesDepartment = selectedDepartment === "all" || doc.department === selectedDepartment
    const matchesVisibility = selectedVisibility === "all" || doc.visibility === selectedVisibility
    return matchesSearch && matchesCategory && matchesStatus && matchesDepartment && matchesVisibility
  }).sort((a, b) => {
    let aValue: any = ""
    let bValue: any = ""
    
    switch (sortBy) {
      case "name":
        aValue = a.name.toLowerCase()
        bValue = b.name.toLowerCase()
        break
      case "size":
        aValue = parseFloat(a.size.replace(/[^0-9.]/g, ''))
        bValue = parseFloat(b.size.replace(/[^0-9.]/g, ''))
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
        aValue = a.name.toLowerCase()
        bValue = b.name.toLowerCase()
    }
    
    if (sortOrder === "asc") {
      return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
    } else {
      return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
    }
  })

  const filteredFolders = mockFolders.filter(folder => {
    const matchesSearch = folder.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         folder.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         folder.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesSearch
  })

  const favoriteDocuments = mockDocuments.filter(doc => doc.isFavorite)
  const recentDocuments = mockDocuments.filter(doc => doc.lastViewed).sort((a, b) => 
    new Date(b.lastViewed!).getTime() - new Date(a.lastViewed!).getTime()
  ).slice(0, 10)

  const departments = Array.from(new Set(mockDocuments.map(d => d.department))).sort()
  const categories = Array.from(new Set(mockDocuments.map(d => d.category))).sort()

  const handleDocumentView = (doc: Document) => {
    setSelectedDocument(doc)
    setIsDocumentDialogOpen(true)
  }

  const handleFolderView = (folder: Folder) => {
    setSelectedFolder(folder)
    setIsFolderDialogOpen(true)
  }

  const toggleFavorite = (docId: string) => {
    console.log("Toggle favorite for document:", docId)
  }

  const handleUpload = () => {
    setIsUploadDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Doküman Yönetimi</h1>
          <p className="text-gray-600 mt-1">
            Dosya yönetimi, versiyonlama ve güvenli belge saklama sistemi
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Yenile
          </Button>
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Ayarlar
          </Button>
          <Button onClick={handleUpload}>
            <Upload className="h-4 w-4 mr-2" />
            Dosya Yükle
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-center gap-4 mb-4">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-gray-500" />
              <Input
                placeholder="Doküman ara..."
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
                  <SelectItem key={category} value={category}>{category}</SelectItem>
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
                <SelectItem value="archived">Arşivlendi</SelectItem>
                <SelectItem value="draft">Taslak</SelectItem>
                <SelectItem value="review">İncelemede</SelectItem>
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

            <Select value={selectedVisibility} onValueChange={setSelectedVisibility}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Görünürlük" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Seviyeler</SelectItem>
                <SelectItem value="public">Genel</SelectItem>
                <SelectItem value="private">Özel</SelectItem>
                <SelectItem value="restricted">Kısıtlı</SelectItem>
                <SelectItem value="confidential">Gizli</SelectItem>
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
                  <SelectItem value="size">Boyut</SelectItem>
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
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "documents" | "folders" | "favorites" | "recent")}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="documents">Dokümanlar ({filteredDocuments.length})</TabsTrigger>
          <TabsTrigger value="folders">Klasörler ({filteredFolders.length})</TabsTrigger>
          <TabsTrigger value="favorites">Favoriler ({favoriteDocuments.length})</TabsTrigger>
          <TabsTrigger value="recent">Son Görüntülenen ({recentDocuments.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="documents" className="space-y-6">
          {viewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredDocuments.map((doc) => (
                <Card key={doc.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        {getFileIcon(doc.type)}
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-sm truncate">{doc.name}</CardTitle>
                          <CardDescription className="text-xs">
                            {doc.size} • v{doc.version}
                          </CardDescription>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          toggleFavorite(doc.id)
                        }}
                      >
                        {doc.isFavorite ? 
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" /> :
                          <StarOff className="h-4 w-4 text-gray-400" />
                        }
                      </Button>
                    </div>
                    
                    <div className="flex flex-wrap gap-1 mt-2">
                      {getStatusBadge(doc.status)}
                      {getVisibilityBadge(doc.visibility)}
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0" onClick={() => handleDocumentView(doc)}>
                    <div className="space-y-2">
                      <p className="text-xs text-gray-600 line-clamp-2">{doc.description}</p>
                      
                      <div className="flex flex-wrap gap-1">
                        {doc.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {doc.tags.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{doc.tags.length - 3}
                          </Badge>
                        )}
                      </div>
                      
                      <div className="text-xs text-gray-500 space-y-1">
                        <div className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          <span>{doc.createdBy}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Building className="h-3 w-3" />
                          <span>{doc.department}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>{new Date(doc.updatedAt).toLocaleDateString('tr-TR')}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 pt-2 border-t">
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <Eye className="h-3 w-3" />
                          <span>{doc.viewCount}</span>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <Download className="h-3 w-3" />
                          <span>{doc.downloadCount}</span>
                        </div>
                        {doc.isEncrypted && (
                          <Lock className="h-3 w-3 text-red-500" />
                        )}
                        <div className="flex items-center gap-1 text-xs text-gray-500 ml-auto">
                          <HardDrive className="h-3 w-3" />
                          <span className="capitalize">{doc.storageLocation}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-12 gap-4 text-sm font-medium text-gray-600 border-b pb-2">
                <div className="col-span-4">Doküman</div>
                <div className="col-span-2">Departman</div>
                <div className="col-span-1">Boyut</div>
                <div className="col-span-2">Durum</div>
                <div className="col-span-2">Son Güncelleme</div>
                <div className="col-span-1">İşlemler</div>
              </div>
              {filteredDocuments.map((doc) => (
                <div key={doc.id} className="grid grid-cols-12 gap-4 items-center p-3 hover:bg-gray-50 rounded-lg">
                  <div className="col-span-4 flex items-center gap-3">
                    {getFileIcon(doc.type)}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{doc.name}</p>
                      <p className="text-sm text-gray-600 truncate">{doc.description}</p>
                    </div>
                    {doc.isFavorite && <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />}
                  </div>
                  <div className="col-span-2 text-sm">{doc.department}</div>
                  <div className="col-span-1 text-sm">{doc.size}</div>
                  <div className="col-span-2 flex gap-1">
                    {getStatusBadge(doc.status)}
                    {getVisibilityBadge(doc.visibility)}
                  </div>
                  <div className="col-span-2 text-sm text-gray-600">
                    {new Date(doc.updatedAt).toLocaleDateString('tr-TR')}
                  </div>
                  <div className="col-span-1">
                    <Button variant="ghost" size="sm" onClick={() => handleDocumentView(doc)}>
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="folders" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredFolders.map((folder) => (
              <Card key={folder.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => handleFolderView(folder)}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <Folder className="h-8 w-8 text-blue-600" />
                      <div className="flex-1">
                        <CardTitle className="text-sm">{folder.name}</CardTitle>
                        <CardDescription className="text-xs">
                          {folder.documentCount} belge • {folder.folderCount} klasör
                        </CardDescription>
                      </div>
                    </div>
                    {folder.isShared && <Share2 className="h-4 w-4 text-blue-600" />}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <p className="text-xs text-gray-600 line-clamp-2">{folder.description}</p>
                    
                    <div className="flex flex-wrap gap-1">
                      {folder.tags.map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    
                    <div className="text-xs text-gray-500 space-y-1">
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        <span>{folder.createdBy}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        <span>{new Date(folder.createdAt).toLocaleDateString('tr-TR')}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="favorites" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {favoriteDocuments.map((doc) => (
              <Card key={doc.id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => handleDocumentView(doc)}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      {getFileIcon(doc.type)}
                      <div className="flex-1">
                        <CardTitle className="text-sm truncate">{doc.name}</CardTitle>
                        <CardDescription className="text-xs">
                          {doc.size} • v{doc.version}
                        </CardDescription>
                      </div>
                    </div>
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-2">
                    <p className="text-xs text-gray-600 line-clamp-2">{doc.description}</p>
                    <div className="text-xs text-gray-500">
                      <span>{doc.department} • {new Date(doc.updatedAt).toLocaleDateString('tr-TR')}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="recent" className="space-y-6">
          <div className="space-y-2">
            {recentDocuments.map((doc) => (
              <Card key={doc.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => handleDocumentView(doc)}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    {getFileIcon(doc.type)}
                    <div className="flex-1">
                      <h3 className="font-medium">{doc.name}</h3>
                      <p className="text-sm text-gray-600">{doc.description}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        Son görüntüleme: {doc.lastViewed && new Date(doc.lastViewed).toLocaleString('tr-TR')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{doc.department}</p>
                      <p className="text-xs text-gray-500">{doc.size}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Document Detail Dialog */}
      <Dialog open={isDocumentDialogOpen} onOpenChange={setIsDocumentDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedDocument && getFileIcon(selectedDocument.type)}
              {selectedDocument?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedDocument?.description}
            </DialogDescription>
          </DialogHeader>
          
          {selectedDocument && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Kategori</Label>
                    <p className="text-sm capitalize">{selectedDocument.category}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Departman</Label>
                    <p className="text-sm">{selectedDocument.department}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Boyut</Label>
                    <p className="text-sm">{selectedDocument.size}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Versiyon</Label>
                    <p className="text-sm">v{selectedDocument.version}</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Durum</Label>
                    <div className="mt-1">
                      {getStatusBadge(selectedDocument.status)}
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Görünürlük</Label>
                    <div className="mt-1">
                      {getVisibilityBadge(selectedDocument.visibility)}
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Şifreleme</Label>
                    <div className="flex items-center gap-2 mt-1">
                      {selectedDocument.isEncrypted ? (
                        <>
                          <Lock className="h-4 w-4 text-red-500" />
                          <span className="text-sm">Şifrelenmiş</span>
                        </>
                      ) : (
                        <>
                          <Unlock className="h-4 w-4 text-gray-500" />
                          <span className="text-sm">Şifrelenmemiş</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Depolama</Label>
                    <p className="text-sm capitalize flex items-center gap-1">
                      {selectedDocument.storageLocation === 'cloud' ? 
                        <Cloud className="h-4 w-4" /> : 
                        <HardDrive className="h-4 w-4" />
                      }
                      {selectedDocument.storageLocation}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium text-gray-600">Etiketler</Label>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedDocument.tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Oluşturan</Label>
                    <p className="text-sm">{selectedDocument.createdBy}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(selectedDocument.createdAt).toLocaleString('tr-TR')}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Son Güncelleyen</Label>
                    <p className="text-sm">{selectedDocument.updatedBy}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(selectedDocument.updatedAt).toLocaleString('tr-TR')}
                    </p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Görüntülenme</Label>
                    <p className="text-sm">{selectedDocument.viewCount} kez</p>
                    {selectedDocument.lastViewed && (
                      <p className="text-xs text-gray-500">
                        Son: {new Date(selectedDocument.lastViewed).toLocaleString('tr-TR')}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">İndirilme</Label>
                    <p className="text-sm">{selectedDocument.downloadCount} kez</p>
                  </div>
                </div>
                
                {selectedDocument.expiryDate && (
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Geçerlilik Süresi</Label>
                    <p className="text-sm">
                      {new Date(selectedDocument.expiryDate).toLocaleDateString('tr-TR')}
                    </p>
                  </div>
                )}
              </div>
              
              <div className="border rounded-lg p-6 bg-gray-50">
                <p className="text-center text-gray-500 py-8">
                  Doküman önizlemesi burada gösterilecek
                </p>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDocumentDialogOpen(false)}>
              Kapat
            </Button>
            <Button variant="outline">
              <Edit className="h-4 w-4 mr-2" />
              Düzenle
            </Button>
            <Button variant="outline">
              <Share2 className="h-4 w-4 mr-2" />
              Paylaş
            </Button>
            <Button>
              <Download className="h-4 w-4 mr-2" />
              İndir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Folder Detail Dialog */}
      <Dialog open={isFolderDialogOpen} onOpenChange={setIsFolderDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Folder className="h-5 w-5" />
              {selectedFolder?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedFolder?.description}
            </DialogDescription>
          </DialogHeader>
          
          {selectedFolder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-gray-600">Yol</Label>
                  <p className="text-sm font-mono bg-gray-100 p-2 rounded">{selectedFolder.path}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600">İçerik</Label>
                  <p className="text-sm">
                    {selectedFolder.documentCount} belge, {selectedFolder.folderCount} klasör
                  </p>
                </div>
              </div>
              
              <div>
                <Label className="text-sm font-medium text-gray-600">Etiketler</Label>
                <div className="flex flex-wrap gap-1 mt-1">
                  {selectedFolder.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-gray-600">Oluşturan</Label>
                  <p className="text-sm">{selectedFolder.createdBy}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600">Oluşturulma</Label>
                  <p className="text-sm">
                    {new Date(selectedFolder.createdAt).toLocaleDateString('tr-TR')}
                  </p>
                </div>
              </div>
              
              <div>
                <Label className="text-sm font-medium text-gray-600">Paylaşım</Label>
                <div className="flex items-center gap-2 mt-1">
                  {selectedFolder.isShared ? (
                    <>
                      <Share2 className="h-4 w-4 text-blue-500" />
                      <span className="text-sm">Paylaşımlı</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4 text-gray-500" />
                      <span className="text-sm">Özel</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsFolderDialogOpen(false)}>
              Kapat
            </Button>
            <Button variant="outline">
              <Settings className="h-4 w-4 mr-2" />
              Ayarlar
            </Button>
            <Button>
              <FolderOpen className="h-4 w-4 mr-2" />
              Aç
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Upload Dialog */}
      <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Dosya Yükle</DialogTitle>
            <DialogDescription>
              Yeni doküman yükle ve kategorize et
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-sm text-gray-600 mb-2">
                Dosyalarını buraya sürükle veya seç
              </p>
              <Button variant="outline" size="sm">
                Dosya Seç
              </Button>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Kategori</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Kategori seç" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="contract">Sözleşme</SelectItem>
                    <SelectItem value="invoice">Fatura</SelectItem>
                    <SelectItem value="report">Rapor</SelectItem>
                    <SelectItem value="presentation">Sunum</SelectItem>
                    <SelectItem value="other">Diğer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Departman</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Departman seç" />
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
              <Textarea placeholder="Doküman hakkında açıklama..." />
            </div>
            
            <div className="space-y-2">
              <Label>Etiketler</Label>
              <Input placeholder="Etiketleri virgülle ayırın" />
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch id="encrypt" />
              <Label htmlFor="encrypt">Dosyayı şifrele</Label>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsUploadDialogOpen(false)}>
              İptal
            </Button>
            <Button>
              <Upload className="h-4 w-4 mr-2" />
              Yükle
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}