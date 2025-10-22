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
import { Progress } from "@/components/ui/progress"
import { 
  FolderOpen,
  Plus,
  Search,
  Filter,
  RefreshCw,
  Edit,
  Trash2,
  Copy,
  Eye,
  Calendar,
  Clock,
  Users,
  User,
  Building,
  Target,
  Flag,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Activity,
  TrendingUp,
  TrendingDown,
  MoreVertical,
  Settings,
  Star,
  StarOff,
  Archive,
  Download,
  Upload,
  Share2,
  Link,
  MessageSquare,
  Paperclip,
  FileText,
  Image,
  BarChart,
  PieChart,
  LineChart,
  Calendar as CalendarIcon,
  Timer,
  DollarSign,
  Briefcase,
  Award,
  Zap,
  Layers,
  GitBranch,
  Network,
  Workflow,
  PlayCircle,
  PauseCircle,
  StopCircle,
  SkipForward,
  RotateCcw,
  Save,
  Send,
  Bell,
  Mail,
  Phone,
  MapPin,
  Hash,
  Percent,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Maximize,
  Minimize,
  Grid,
  List,
  Calendar as CalendarView,
  Kanban
} from "lucide-react"

interface ProjectTask {
  id: string
  name: string
  description: string
  status: "todo" | "in_progress" | "review" | "completed" | "blocked"
  priority: "low" | "normal" | "high" | "urgent"
  assignee: string
  startDate: string
  endDate: string
  progress: number
  dependencies: string[]
  estimatedHours: number
  actualHours: number
  tags: string[]
}

interface ProjectMember {
  id: string
  name: string
  role: string
  avatar: string
  email: string
  department: string
  workload: number
  availability: "available" | "busy" | "away"
}

interface Project {
  id: string
  name: string
  description: string
  status: "planning" | "active" | "on_hold" | "completed" | "cancelled"
  priority: "low" | "normal" | "high" | "urgent"
  type: "internal" | "client" | "product" | "maintenance"
  progress: number
  startDate: string
  endDate: string
  budget: number
  spent: number
  manager: string
  client?: string
  department: string
  tags: string[]
  members: ProjectMember[]
  tasks: ProjectTask[]
  createdBy: string
  createdAt: string
  updatedBy: string
  updatedAt: string
  isStarred: boolean
  completedTasks: number
  totalTasks: number
  overdueTasks: number
  upcomingDeadlines: number
  riskLevel: "low" | "medium" | "high"
  lastActivity: string
}

const mockProjects: Project[] = [
  {
    id: "PRJ-001",
    name: "ERP Modül Geliştirme",
    description: "Cari hesap yönetimi ve entegrasyon modüllerinin geliştirilmesi",
    status: "active",
    priority: "high",
    type: "product",
    progress: 72,
    startDate: "2024-01-15T00:00:00Z",
    endDate: "2024-03-30T00:00:00Z",
    budget: 150000,
    spent: 98500,
    manager: "Ahmet Yılmaz",
    department: "Yazılım Geliştirme",
    tags: ["erp", "development", "integration"],
    members: [
      {
        id: "m1",
        name: "Mehmet Demir",
        role: "Senior Developer",
        avatar: "/avatars/01.png",
        email: "mehmet.demir@company.com",
        department: "Yazılım",
        workload: 85,
        availability: "busy"
      },
      {
        id: "m2", 
        name: "Ayşe Kara",
        role: "UI/UX Designer",
        avatar: "/avatars/01.png",
        email: "ayse.kara@company.com",
        department: "Tasarım",
        workload: 60,
        availability: "available"
      },
      {
        id: "m3",
        name: "Can Özkan",
        role: "QA Engineer",
        avatar: "/avatars/01.png",
        email: "can.ozkan@company.com",
        department: "Kalite",
        workload: 70,
        availability: "available"
      }
    ],
    tasks: [
      {
        id: "t1",
        name: "Veritabanı Tasarımı",
        description: "Cari hesap modülü için veritabanı şeması tasarımı",
        status: "completed",
        priority: "high",
        assignee: "Mehmet Demir",
        startDate: "2024-01-15T00:00:00Z",
        endDate: "2024-01-25T00:00:00Z",
        progress: 100,
        dependencies: [],
        estimatedHours: 40,
        actualHours: 38,
        tags: ["database", "design"]
      },
      {
        id: "t2",
        name: "API Endpoint Geliştirme",
        description: "CRUD operasyonları için REST API geliştirme",
        status: "in_progress",
        priority: "high",
        assignee: "Mehmet Demir",
        startDate: "2024-01-26T00:00:00Z",
        endDate: "2024-02-15T00:00:00Z",
        progress: 65,
        dependencies: ["t1"],
        estimatedHours: 80,
        actualHours: 52,
        tags: ["api", "backend"]
      }
    ],
    createdBy: "Proje Müdürü",
    createdAt: "2024-01-10T09:00:00Z",
    updatedBy: "Ahmet Yılmaz", 
    updatedAt: "2024-01-31T16:30:00Z",
    isStarred: true,
    completedTasks: 8,
    totalTasks: 15,
    overdueTasks: 1,
    upcomingDeadlines: 3,
    riskLevel: "medium",
    lastActivity: "2024-01-31T14:20:00Z"
  },
  {
    id: "PRJ-002",
    name: "Müşteri Portal Yenileme",
    description: "Müşteri self-servis portalının yeniden tasarım ve geliştirme",
    status: "active",
    priority: "normal",
    type: "client",
    progress: 45,
    startDate: "2024-02-01T00:00:00Z",
    endDate: "2024-04-15T00:00:00Z",
    budget: 85000,
    spent: 32500,
    manager: "Fatma Şahin",
    client: "ABC Teknoloji",
    department: "Yazılım Geliştirme",
    tags: ["portal", "redesign", "client"],
    members: [
      {
        id: "m4",
        name: "Zeynep Aksoy",
        role: "Frontend Developer",
        avatar: "/avatars/01.png",
        email: "zeynep.aksoy@company.com",
        department: "Yazılım",
        workload: 75,
        availability: "busy"
      },
      {
        id: "m5",
        name: "Oğuz Tan",
        role: "Backend Developer",
        avatar: "/avatars/01.png",
        email: "oguz.tan@company.com",
        department: "Yazılım",
        workload: 80,
        availability: "busy"
      }
    ],
    tasks: [
      {
        id: "t3",
        name: "Kullanıcı Araştırması",
        description: "Mevcut portal kullanım analizleri ve kullanıcı geri bildirimleri",
        status: "completed",
        priority: "normal",
        assignee: "Ayşe Kara",
        startDate: "2024-02-01T00:00:00Z",
        endDate: "2024-02-10T00:00:00Z",
        progress: 100,
        dependencies: [],
        estimatedHours: 32,
        actualHours: 35,
        tags: ["research", "ux"]
      }
    ],
    createdBy: "Satış Müdürü",
    createdAt: "2024-01-25T11:00:00Z",
    updatedBy: "Fatma Şahin",
    updatedAt: "2024-01-30T09:45:00Z",
    isStarred: false,
    completedTasks: 3,
    totalTasks: 12,
    overdueTasks: 0,
    upcomingDeadlines: 2,
    riskLevel: "low",
    lastActivity: "2024-01-30T16:15:00Z"
  },
  {
    id: "PRJ-003",
    name: "Sistem Altyapı Modernizasyonu",
    description: "Mevcut sunucu altyapısının cloud tabanlı çözüme geçişi",
    status: "planning",
    priority: "urgent",
    type: "internal",
    progress: 15,
    startDate: "2024-02-15T00:00:00Z",
    endDate: "2024-06-30T00:00:00Z",
    budget: 250000,
    spent: 12500,
    manager: "Erkan Yurt",
    department: "Sistem Yönetimi",
    tags: ["infrastructure", "cloud", "migration"],
    members: [
      {
        id: "m6",
        name: "Ali Koç",
        role: "DevOps Engineer",
        avatar: "/avatars/01.png",
        email: "ali.koc@company.com",
        department: "IT",
        workload: 90,
        availability: "busy"
      },
      {
        id: "m7",
        name: "Sema Demir",
        role: "System Administrator",
        avatar: "/avatars/01.png",
        email: "sema.demir@company.com",
        department: "IT",
        workload: 65,
        availability: "available"
      }
    ],
    tasks: [],
    createdBy: "CTO",
    createdAt: "2024-01-20T14:30:00Z",
    updatedBy: "Erkan Yurt",
    updatedAt: "2024-01-28T11:20:00Z",
    isStarred: true,
    completedTasks: 2,
    totalTasks: 18,
    overdueTasks: 0,
    upcomingDeadlines: 1,
    riskLevel: "high",
    lastActivity: "2024-01-28T15:45:00Z"
  },
  {
    id: "PRJ-004",
    name: "Mobil Uygulama Bakım",
    description: "iOS ve Android uygulamalarının güncellemeleri ve hata düzeltmeleri",
    status: "completed",
    priority: "normal",
    type: "maintenance",
    progress: 100,
    startDate: "2023-12-01T00:00:00Z",
    endDate: "2024-01-15T00:00:00Z",
    budget: 45000,
    spent: 43200,
    manager: "Deniz Çelik",
    department: "Mobil Geliştirme",
    tags: ["mobile", "maintenance", "bugfix"],
    members: [
      {
        id: "m8",
        name: "Burak Aydın",
        role: "Mobile Developer",
        avatar: "/avatars/01.png",
        email: "burak.aydin@company.com",
        department: "Mobil",
        workload: 0,
        availability: "available"
      }
    ],
    tasks: [],
    createdBy: "Ürün Müdürü",
    createdAt: "2023-11-25T10:00:00Z",
    updatedBy: "Deniz Çelik",
    updatedAt: "2024-01-15T17:30:00Z",
    isStarred: false,
    completedTasks: 8,
    totalTasks: 8,
    overdueTasks: 0,
    upcomingDeadlines: 0,
    riskLevel: "low",
    lastActivity: "2024-01-15T17:30:00Z"
  },
  {
    id: "PRJ-005",
    name: "Güvenlik Penetrasyon Testi",
    description: "Sistem güvenliği açıklarının tespiti ve düzeltilmesi",
    status: "on_hold",
    priority: "high",
    type: "internal",
    progress: 35,
    startDate: "2024-01-20T00:00:00Z",
    endDate: "2024-03-15T00:00:00Z",
    budget: 75000,
    spent: 28500,
    manager: "Kemal Arslan",
    department: "Güvenlik",
    tags: ["security", "pentest", "vulnerability"],
    members: [
      {
        id: "m9",
        name: "Ece Gül",
        role: "Security Analyst",
        avatar: "/avatars/01.png",
        email: "ece.gul@company.com",
        department: "Güvenlik",
        workload: 45,
        availability: "available"
      }
    ],
    tasks: [],
    createdBy: "CISO",
    createdAt: "2024-01-15T13:15:00Z",
    updatedBy: "Kemal Arslan",
    updatedAt: "2024-01-25T14:50:00Z",
    isStarred: false,
    completedTasks: 4,
    totalTasks: 12,
    overdueTasks: 2,
    upcomingDeadlines: 1,
    riskLevel: "high",
    lastActivity: "2024-01-25T16:30:00Z"
  }
]

const getStatusBadge = (status: string) => {
  switch (status) {
    case "planning":
      return <Badge className="bg-blue-100 text-blue-800">Planlanıyor</Badge>
    case "active":
      return <Badge className="bg-green-100 text-green-800">Aktif</Badge>
    case "on_hold":
      return <Badge className="bg-yellow-100 text-yellow-800">Beklemede</Badge>
    case "completed":
      return <Badge className="bg-gray-100 text-gray-800">Tamamlandı</Badge>
    case "cancelled":
      return <Badge variant="destructive">İptal Edildi</Badge>
    default:
      return <Badge variant="outline">Bilinmiyor</Badge>
  }
}

const getPriorityBadge = (priority: string) => {
  switch (priority) {
    case "urgent":
      return <Badge variant="destructive">Acil</Badge>
    case "high":
      return <Badge className="bg-red-100 text-red-800">Yüksek</Badge>
    case "normal":
      return <Badge className="bg-blue-100 text-blue-800">Normal</Badge>
    case "low":
      return <Badge className="bg-gray-100 text-gray-800">Düşük</Badge>
    default:
      return <Badge variant="outline">-</Badge>
  }
}

const getTypeBadge = (type: string) => {
  const colors = {
    internal: "bg-purple-100 text-purple-800",
    client: "bg-green-100 text-green-800",
    product: "bg-blue-100 text-blue-800",
    maintenance: "bg-orange-100 text-orange-800"
  }
  
  const typeNames = {
    internal: "İç Proje",
    client: "Müşteri",
    product: "Ürün",
    maintenance: "Bakım"
  }
  
  return (
    <Badge className={`${colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800'}`}>
      {typeNames[type as keyof typeof typeNames] || type}
    </Badge>
  )
}

const getRiskBadge = (risk: string) => {
  switch (risk) {
    case "high":
      return <Badge variant="destructive">Yüksek Risk</Badge>
    case "medium":
      return <Badge className="bg-yellow-100 text-yellow-800">Orta Risk</Badge>
    case "low":
      return <Badge className="bg-green-100 text-green-800">Düşük Risk</Badge>
    default:
      return <Badge variant="outline">-</Badge>
  }
}

const getTaskStatusIcon = (status: string) => {
  switch (status) {
    case "todo":
      return <Clock className="h-4 w-4 text-gray-400" />
    case "in_progress":
      return <Clock className="h-4 w-4 text-blue-600" />
    case "review":
      return <Eye className="h-4 w-4 text-purple-600" />
    case "completed":
      return <CheckCircle className="h-4 w-4 text-green-600" />
    case "blocked":
      return <XCircle className="h-4 w-4 text-red-600" />
    default:
      return <Clock className="h-4 w-4 text-gray-400" />
  }
}

export default function ProjectManagementPage() {
  const [activeTab, setActiveTab] = useState<"projects" | "calendar" | "kanban" | "analytics">("projects")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [isProjectDialogOpen, setIsProjectDialogOpen] = useState(false)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedPriority, setSelectedPriority] = useState<string>("all")
  const [selectedType, setSelectedType] = useState<string>("all")
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all")
  const [sortBy, setSortBy] = useState<string>("updated")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")

  const filteredProjects = mockProjects.filter(project => {
    const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         project.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         project.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesStatus = selectedStatus === "all" || project.status === selectedStatus
    const matchesPriority = selectedPriority === "all" || project.priority === selectedPriority
    const matchesType = selectedType === "all" || project.type === selectedType
    const matchesDepartment = selectedDepartment === "all" || project.department === selectedDepartment
    return matchesSearch && matchesStatus && matchesPriority && matchesType && matchesDepartment
  }).sort((a, b) => {
    let aValue: any = ""
    let bValue: any = ""
    
    switch (sortBy) {
      case "name":
        aValue = a.name.toLowerCase()
        bValue = b.name.toLowerCase()
        break
      case "progress":
        aValue = a.progress
        bValue = b.progress
        break
      case "budget":
        aValue = a.budget
        bValue = b.budget
        break
      case "updated":
        aValue = new Date(a.updatedAt).getTime()
        bValue = new Date(b.updatedAt).getTime()
        break
      default:
        aValue = new Date(a.updatedAt).getTime()
        bValue = new Date(b.updatedAt).getTime()
    }
    
    if (sortOrder === "asc") {
      return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
    } else {
      return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
    }
  })

  const activeProjects = mockProjects.filter(p => p.status === "active")
  const completedProjects = mockProjects.filter(p => p.status === "completed")
  const overdueTasks = mockProjects.reduce((sum, p) => sum + p.overdueTasks, 0)
  const upcomingDeadlines = mockProjects.reduce((sum, p) => sum + p.upcomingDeadlines, 0)

  const departments = Array.from(new Set(mockProjects.map(p => p.department))).sort()
  
  const handleProjectView = (project: Project) => {
    setSelectedProject(project)
    setIsProjectDialogOpen(true)
  }

  const toggleFavorite = (projectId: string) => {
    console.log("Toggle favorite for project:", projectId)
  }

  const handleCreateProject = () => {
    setIsCreateDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Proje Yönetimi</h1>
          <p className="text-gray-600 mt-1">
            Proje planlama, takip ve analiz sistemi
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Yenile
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Rapor Al
          </Button>
          <Button onClick={handleCreateProject}>
            <Plus className="h-4 w-4 mr-2" />
            Yeni Proje
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <FolderOpen className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{activeProjects.length}</p>
                <p className="text-sm text-gray-600">Aktif Proje</p>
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
                <p className="text-2xl font-bold text-gray-900">{completedProjects.length}</p>
                <p className="text-sm text-gray-600">Tamamlanan</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{overdueTasks}</p>
                <p className="text-sm text-gray-600">Geciken Görev</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Clock className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{upcomingDeadlines}</p>
                <p className="text-sm text-gray-600">Yaklaşan Deadline</p>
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
                placeholder="Proje ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64"
              />
            </div>
            
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Durum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                <SelectItem value="planning">Planlanıyor</SelectItem>
                <SelectItem value="active">Aktif</SelectItem>
                <SelectItem value="on_hold">Beklemede</SelectItem>
                <SelectItem value="completed">Tamamlandı</SelectItem>
                <SelectItem value="cancelled">İptal Edildi</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedPriority} onValueChange={setSelectedPriority}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Öncelik" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Öncelikler</SelectItem>
                <SelectItem value="urgent">Acil</SelectItem>
                <SelectItem value="high">Yüksek</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="low">Düşük</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Tür" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Türler</SelectItem>
                <SelectItem value="internal">İç Proje</SelectItem>
                <SelectItem value="client">Müşteri</SelectItem>
                <SelectItem value="product">Ürün</SelectItem>
                <SelectItem value="maintenance">Bakım</SelectItem>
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
                  <SelectItem value="progress">İlerleme</SelectItem>
                  <SelectItem value="budget">Bütçe</SelectItem>
                  <SelectItem value="updated">Güncelleme</SelectItem>
                </SelectContent>
              </Select>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
              >
                {sortOrder === "asc" ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />}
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
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "projects" | "calendar" | "kanban" | "analytics")}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="projects">Projeler ({filteredProjects.length})</TabsTrigger>
          <TabsTrigger value="calendar">Takvim Görünümü</TabsTrigger>
          <TabsTrigger value="kanban">Kanban Panosu</TabsTrigger>
          <TabsTrigger value="analytics">Proje Analizi</TabsTrigger>
        </TabsList>

        <TabsContent value="projects" className="space-y-6">
          {viewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project) => (
                <Card key={project.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader className="pb-3" onClick={() => handleProjectView(project)}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <FolderOpen className="h-5 w-5 text-blue-600" />
                          <CardTitle className="text-lg truncate">{project.name}</CardTitle>
                        </div>
                        <CardDescription className="text-sm line-clamp-2">
                          {project.description}
                        </CardDescription>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            toggleFavorite(project.id)
                          }}
                        >
                          {project.isStarred ? 
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" /> :
                            <StarOff className="h-4 w-4 text-gray-400" />
                          }
                        </Button>
                        {getRiskBadge(project.riskLevel)}
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-1 mt-2">
                      {getStatusBadge(project.status)}
                      {getPriorityBadge(project.priority)}
                      {getTypeBadge(project.type)}
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-4">
                      <div>
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span>İlerleme</span>
                          <span className="font-medium">{project.progress}%</span>
                        </div>
                        <Progress value={project.progress} className="h-2" />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-xs text-gray-500">
                        <div className="flex items-center gap-1">
                          <CheckCircle className="h-3 w-3" />
                          <span>{project.completedTasks}/{project.totalTasks} görev</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <DollarSign className="h-3 w-3" />
                          <span>₺{(project.spent / 1000).toFixed(0)}K/₺{(project.budget / 1000).toFixed(0)}K</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          <span>{project.members.length} üye</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <AlertTriangle className="h-3 w-3" />
                          <span>{project.overdueTasks} gecikme</span>
                        </div>
                      </div>
                      
                      <div className="text-xs text-gray-500">
                        <div className="flex items-center gap-1 mb-1">
                          <User className="h-3 w-3" />
                          <span>Yönetici: {project.manager}</span>
                        </div>
                        <div className="flex items-center gap-1 mb-1">
                          <Building className="h-3 w-3" />
                          <span>{project.department}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          <span>{new Date(project.endDate).toLocaleDateString('tr-TR')}</span>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-1">
                        {project.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {project.tags.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{project.tags.length - 3}
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 mt-4 pt-3 border-t">
                      <Button size="sm" className="flex-1">
                        <Eye className="h-3 w-3 mr-1" />
                        Detay
                      </Button>
                      <Button size="sm" variant="outline">
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <MoreVertical className="h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-12 gap-4 text-sm font-medium text-gray-600 border-b pb-2">
                <div className="col-span-4">Proje</div>
                <div className="col-span-2">Durum</div>
                <div className="col-span-2">İlerleme</div>
                <div className="col-span-2">Yönetici</div>
                <div className="col-span-1">Bitiş</div>
                <div className="col-span-1">İşlemler</div>
              </div>
              {filteredProjects.map((project) => (
                <div key={project.id} className="grid grid-cols-12 gap-4 items-center p-3 hover:bg-gray-50 rounded-lg">
                  <div className="col-span-4 flex items-center gap-3">
                    <FolderOpen className="h-5 w-5 text-blue-600" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{project.name}</p>
                      <p className="text-sm text-gray-600 truncate">{project.description}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      {project.isStarred && <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />}
                      {project.overdueTasks > 0 && <AlertTriangle className="h-4 w-4 text-red-600" />}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <div className="flex flex-col gap-1">
                      {getStatusBadge(project.status)}
                      {getPriorityBadge(project.priority)}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span>{project.progress}%</span>
                        <span className="text-xs text-gray-500">{project.completedTasks}/{project.totalTasks}</span>
                      </div>
                      <Progress value={project.progress} className="h-1" />
                    </div>
                  </div>
                  <div className="col-span-2 text-sm">{project.manager}</div>
                  <div className="col-span-1 text-sm text-gray-600">
                    {new Date(project.endDate).toLocaleDateString('tr-TR')}
                  </div>
                  <div className="col-span-1 flex items-center gap-1">
                    <Button size="sm" variant="outline" onClick={() => handleProjectView(project)}>
                      <Eye className="h-3 w-3" />
                    </Button>
                    <Button size="sm" variant="ghost">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="calendar" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarIcon className="h-5 w-5" />
                Proje Takvimi
              </CardTitle>
              <CardDescription>
                Proje milestone'ları ve deadline'ları
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-16">
                <CalendarIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-900 mb-2">Takvim Görünümü</p>
                <p className="text-gray-600 mb-6">
                  Proje timeline'ları ve önemli tarihler
                </p>
                <Button size="lg">
                  <CalendarIcon className="h-5 w-5 mr-2" />
                  Takvim Görünümünü Aç
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="kanban" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layers className="h-5 w-5" />
                Kanban Panosu
              </CardTitle>
              <CardDescription>
                Projeler için görsel yönetim panosu
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-500 rounded"></div>
                    Planlanıyor ({mockProjects.filter(p => p.status === 'planning').length})
                  </h3>
                  <div className="space-y-2">
                    {mockProjects.filter(p => p.status === 'planning').map(project => (
                      <Card key={project.id} className="p-3 hover:shadow-md transition-shadow cursor-pointer">
                        <h4 className="font-medium text-sm mb-1">{project.name}</h4>
                        <p className="text-xs text-gray-600 mb-2 line-clamp-2">{project.description}</p>
                        <div className="flex items-center justify-between">
                          {getPriorityBadge(project.priority)}
                          <span className="text-xs text-gray-500">{project.members.length} üye</span>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded"></div>
                    Aktif ({mockProjects.filter(p => p.status === 'active').length})
                  </h3>
                  <div className="space-y-2">
                    {mockProjects.filter(p => p.status === 'active').map(project => (
                      <Card key={project.id} className="p-3 hover:shadow-md transition-shadow cursor-pointer">
                        <h4 className="font-medium text-sm mb-1">{project.name}</h4>
                        <p className="text-xs text-gray-600 mb-2 line-clamp-2">{project.description}</p>
                        <div className="space-y-2">
                          <Progress value={project.progress} className="h-1" />
                          <div className="flex items-center justify-between">
                            {getPriorityBadge(project.priority)}
                            <span className="text-xs text-gray-500">{project.progress}%</span>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                    <div className="w-3 h-3 bg-yellow-500 rounded"></div>
                    Beklemede ({mockProjects.filter(p => p.status === 'on_hold').length})
                  </h3>
                  <div className="space-y-2">
                    {mockProjects.filter(p => p.status === 'on_hold').map(project => (
                      <Card key={project.id} className="p-3 hover:shadow-md transition-shadow cursor-pointer">
                        <h4 className="font-medium text-sm mb-1">{project.name}</h4>
                        <p className="text-xs text-gray-600 mb-2 line-clamp-2">{project.description}</p>
                        <div className="flex items-center justify-between">
                          {getRiskBadge(project.riskLevel)}
                          <span className="text-xs text-gray-500">{project.members.length} üye</span>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                    <div className="w-3 h-3 bg-gray-500 rounded"></div>
                    Tamamlandı ({mockProjects.filter(p => p.status === 'completed').length})
                  </h3>
                  <div className="space-y-2">
                    {mockProjects.filter(p => p.status === 'completed').map(project => (
                      <Card key={project.id} className="p-3 hover:shadow-md transition-shadow cursor-pointer">
                        <h4 className="font-medium text-sm mb-1">{project.name}</h4>
                        <p className="text-xs text-gray-600 mb-2 line-clamp-2">{project.description}</p>
                        <div className="flex items-center justify-between">
                          <Badge className="bg-green-100 text-green-800 text-xs">Başarılı</Badge>
                          <span className="text-xs text-gray-500">₺{(project.budget / 1000).toFixed(0)}K</span>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Proje Durumu Dağılımı</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {["planning", "active", "on_hold", "completed", "cancelled"].map(status => {
                    const count = mockProjects.filter(p => p.status === status).length
                    const percentage = count > 0 ? (count / mockProjects.length) * 100 : 0
                    const statusNames = {
                      planning: "Planlanıyor",
                      active: "Aktif",
                      on_hold: "Beklemede", 
                      completed: "Tamamlandı",
                      cancelled: "İptal Edildi"
                    }
                    return (
                      <div key={status} className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>{statusNames[status as keyof typeof statusNames]}</span>
                          <span>{count} proje (%{percentage.toFixed(1)})</span>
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

            <Card>
              <CardHeader>
                <CardTitle>Departman Bazında Projeler</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {departments.map(dept => {
                    const count = mockProjects.filter(p => p.department === dept).length
                    const activeCount = mockProjects.filter(p => p.department === dept && p.status === 'active').length
                    return (
                      <div key={dept} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                        <div>
                          <p className="font-medium">{dept}</p>
                          <p className="text-sm text-gray-600">{activeCount} aktif / {count} toplam</p>
                        </div>
                        <div className="text-right">
                          <Badge variant="outline">{count}</Badge>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Bütçe ve Harcama Analizi</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">
                      ₺{(mockProjects.reduce((sum, p) => sum + p.budget, 0) / 1000).toFixed(0)}K
                    </p>
                    <p className="text-sm text-gray-600">Toplam Bütçe</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">
                      ₺{(mockProjects.reduce((sum, p) => sum + p.spent, 0) / 1000).toFixed(0)}K
                    </p>
                    <p className="text-sm text-gray-600">Harcanan</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-orange-600">
                      ₺{((mockProjects.reduce((sum, p) => sum + p.budget, 0) - mockProjects.reduce((sum, p) => sum + p.spent, 0)) / 1000).toFixed(0)}K
                    </p>
                    <p className="text-sm text-gray-600">Kalan</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-purple-600">
                      %{((mockProjects.reduce((sum, p) => sum + p.spent, 0) / mockProjects.reduce((sum, p) => sum + p.budget, 0)) * 100).toFixed(1)}
                    </p>
                    <p className="text-sm text-gray-600">Kullanım Oranı</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Project Detail Dialog */}
      <Dialog open={isProjectDialogOpen} onOpenChange={setIsProjectDialogOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FolderOpen className="h-5 w-5" />
              {selectedProject?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedProject?.description}
            </DialogDescription>
          </DialogHeader>
          
          {selectedProject && (
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Durum</Label>
                    <div className="mt-1">{getStatusBadge(selectedProject.status)}</div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Öncelik</Label>
                    <div className="mt-1">{getPriorityBadge(selectedProject.priority)}</div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Tür</Label>
                    <div className="mt-1">{getTypeBadge(selectedProject.type)}</div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Risk</Label>
                    <div className="mt-1">{getRiskBadge(selectedProject.riskLevel)}</div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">İlerleme</Label>
                    <div className="mt-1">
                      <Progress value={selectedProject.progress} className="h-2" />
                      <span className="text-sm text-gray-600 mt-1">{selectedProject.progress}%</span>
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Görevler</Label>
                    <p className="text-sm">{selectedProject.completedTasks} / {selectedProject.totalTasks} tamamlandı</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Bütçe</Label>
                    <p className="text-sm">₺{selectedProject.spent.toLocaleString()} / ₺{selectedProject.budget.toLocaleString()}</p>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                      <div 
                        className="bg-green-600 h-2 rounded-full"
                        style={{ width: `${(selectedProject.spent / selectedProject.budget) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Ekip Üyesi</Label>
                    <p className="text-sm">{selectedProject.members.length} kişi</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Proje Müdürü</Label>
                    <p className="text-sm">{selectedProject.manager}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Departman</Label>
                    <p className="text-sm">{selectedProject.department}</p>
                  </div>
                  {selectedProject.client && (
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Müşteri</Label>
                      <p className="text-sm">{selectedProject.client}</p>
                    </div>
                  )}
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Başlangıç</Label>
                    <p className="text-sm">{new Date(selectedProject.startDate).toLocaleDateString('tr-TR')}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Bitiş</Label>
                    <p className="text-sm">{new Date(selectedProject.endDate).toLocaleDateString('tr-TR')}</p>
                  </div>
                </div>
              </div>
              
              <div>
                <Label className="text-sm font-medium text-gray-600 mb-3 block">Ekip Üyeleri</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedProject.members.map((member) => (
                    <div key={member.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded border">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="h-5 w-5 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{member.name}</p>
                        <p className="text-xs text-gray-600">{member.role}</p>
                        <p className="text-xs text-gray-500">{member.department}</p>
                      </div>
                      <div className="text-right">
                        <Badge variant={member.availability === 'available' ? 'default' : 'secondary'} className="text-xs">
                          {member.availability === 'available' ? 'Müsait' :
                           member.availability === 'busy' ? 'Meşgul' : 'Dışarıda'}
                        </Badge>
                        <p className="text-xs text-gray-500 mt-1">{member.workload}% yük</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <Label className="text-sm font-medium text-gray-600 mb-3 block">Son Görevler</Label>
                <div className="border rounded-lg p-4 bg-gray-50 max-h-64 overflow-y-auto">
                  <div className="space-y-3">
                    {selectedProject.tasks.length > 0 ? (
                      selectedProject.tasks.map((task) => (
                        <div key={task.id} className="flex items-center gap-3 p-3 bg-white rounded border">
                          {getTaskStatusIcon(task.status)}
                          <div className="flex-1">
                            <p className="font-medium text-sm">{task.name}</p>
                            <p className="text-xs text-gray-600">{task.description}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className="text-xs">{task.assignee}</Badge>
                              {getPriorityBadge(task.priority)}
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-gray-500">{task.progress}%</p>
                            <div className="w-16 bg-gray-200 rounded-full h-1 mt-1">
                              <div 
                                className="bg-blue-600 h-1 rounded-full"
                                style={{ width: `${task.progress}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-center text-gray-500 py-4">Henüz görev bulunmuyor</p>
                    )}
                  </div>
                </div>
              </div>
              
              <div>
                <Label className="text-sm font-medium text-gray-600">Etiketler</Label>
                <div className="flex flex-wrap gap-1 mt-1">
                  {selectedProject.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsProjectDialogOpen(false)}>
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
            <Button>
              <PlayCircle className="h-4 w-4 mr-2" />
              Projeyi Aç
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Project Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Yeni Proje Oluştur</DialogTitle>
            <DialogDescription>
              Proje bilgilerini girin ve ekip oluşturun
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Proje Adı</Label>
                <Input placeholder="Proje adını girin..." />
              </div>
              
              <div className="space-y-2">
                <Label>Proje Türü</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Tür seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="internal">İç Proje</SelectItem>
                    <SelectItem value="client">Müşteri Projesi</SelectItem>
                    <SelectItem value="product">Ürün Geliştirme</SelectItem>
                    <SelectItem value="maintenance">Bakım</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Açıklama</Label>
              <Textarea placeholder="Proje açıklaması..." />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Öncelik</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Öncelik seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Düşük</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="high">Yüksek</SelectItem>
                    <SelectItem value="urgent">Acil</SelectItem>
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
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Başlangıç Tarihi</Label>
                <Input type="date" />
              </div>
              
              <div className="space-y-2">
                <Label>Bitiş Tarihi</Label>
                <Input type="date" />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Bütçe (₺)</Label>
                <Input type="number" placeholder="0" />
              </div>
              
              <div className="space-y-2">
                <Label>Proje Müdürü</Label>
                <Input placeholder="Müdür adı..." />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Müşteri (Opsiyonel)</Label>
              <Input placeholder="Müşteri adı..." />
            </div>
            
            <div className="space-y-2">
              <Label>Etiketler</Label>
              <Input placeholder="Etiketleri virgülle ayırın..." />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              İptal
            </Button>
            <Button>
              <Save className="h-4 w-4 mr-2" />
              Proje Oluştur
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}