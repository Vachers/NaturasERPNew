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
  CheckSquare,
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
  Kanban,
  UserCheck,
  UserX,
  UserPlus,
  Users2,
  ClipboardCheck,
  ClipboardX,
  ClipboardList,
  BookOpen,
  FileCheck,
  FilePlus,
  FolderOpen,
  Tag,
  Tags,
  Filter as FilterIcon,
  SortAsc,
  SortDesc,
  AlertCircle,
  Info,
  ExternalLink
} from "lucide-react"

interface TaskComment {
  id: string
  author: string
  content: string
  timestamp: string
  attachments?: string[]
}

interface TaskAttachment {
  id: string
  name: string
  type: string
  size: string
  uploadedBy: string
  uploadedAt: string
  url: string
}

interface Task {
  id: string
  title: string
  description: string
  status: "todo" | "in_progress" | "review" | "completed" | "blocked" | "cancelled"
  priority: "low" | "normal" | "high" | "urgent"
  type: "feature" | "bug" | "enhancement" | "research" | "documentation" | "maintenance"
  assignee: string
  assigneeAvatar?: string
  reporter: string
  project: string
  projectId: string
  startDate: string
  dueDate: string
  estimatedHours: number
  loggedHours: number
  progress: number
  tags: string[]
  dependencies: string[]
  blockedBy?: string[]
  watchers: string[]
  department: string
  createdAt: string
  updatedAt: string
  completedAt?: string
  comments: TaskComment[]
  attachments: TaskAttachment[]
  isStarred: boolean
  isOverdue: boolean
  timeSpent: number
  remainingTime: number
  storyPoints?: number
  sprint?: string
  epic?: string
  labels: string[]
}

interface TaskAssignment {
  id: string
  taskId: string
  assigneeId: string
  assigneeName: string
  assignedBy: string
  assignedAt: string
  workload: number
  capacity: number
  availableHours: number
  role: string
  skills: string[]
  currentTasks: number
  completedTasks: number
  efficiency: number
  lastActivity: string
}

const mockTasks: Task[] = [
  {
    id: "TASK-001",
    title: "Kullanıcı Giriş Sayfası Geliştirme",
    description: "Modern ve responsive kullanıcı giriş sayfası tasarımı ve implementasyonu",
    status: "in_progress",
    priority: "high",
    type: "feature",
    assignee: "Mehmet Demir",
    assigneeAvatar: "/avatars/01.png",
    reporter: "Proje Müdürü",
    project: "ERP Modül Geliştirme",
    projectId: "PRJ-001",
    startDate: "2024-01-25T00:00:00Z",
    dueDate: "2024-02-05T00:00:00Z",
    estimatedHours: 32,
    loggedHours: 18,
    progress: 65,
    tags: ["frontend", "ui", "authentication"],
    dependencies: ["TASK-002"],
    watchers: ["Ayşe Kara", "Can Özkan"],
    department: "Yazılım Geliştirme",
    createdAt: "2024-01-20T09:00:00Z",
    updatedAt: "2024-01-31T14:30:00Z",
    comments: [
      {
        id: "c1",
        author: "Mehmet Demir",
        content: "UI tasarımı tamamlandı, implementasyon devam ediyor",
        timestamp: "2024-01-30T16:20:00Z"
      }
    ],
    attachments: [
      {
        id: "a1",
        name: "login-mockup.png",
        type: "image",
        size: "245 KB",
        uploadedBy: "Ayşe Kara",
        uploadedAt: "2024-01-25T10:15:00Z",
        url: "/attachments/login-mockup.png"
      }
    ],
    isStarred: true,
    isOverdue: false,
    timeSpent: 18,
    remainingTime: 14,
    storyPoints: 8,
    sprint: "Sprint 1",
    epic: "Kullanıcı Yönetimi",
    labels: ["critical", "ui"]
  },
  {
    id: "TASK-002",
    title: "API Authentication Middleware",
    description: "JWT tabanlı kimlik doğrulama middleware geliştirme",
    status: "completed",
    priority: "high",
    type: "feature",
    assignee: "Oğuz Tan",
    reporter: "Tech Lead",
    project: "ERP Modül Geliştirme",
    projectId: "PRJ-001",
    startDate: "2024-01-15T00:00:00Z",
    dueDate: "2024-01-25T00:00:00Z",
    estimatedHours: 24,
    loggedHours: 22,
    progress: 100,
    tags: ["backend", "security", "api"],
    dependencies: [],
    watchers: ["Mehmet Demir"],
    department: "Yazılım Geliştirme",
    createdAt: "2024-01-10T11:00:00Z",
    updatedAt: "2024-01-25T17:45:00Z",
    completedAt: "2024-01-25T17:45:00Z",
    comments: [
      {
        id: "c2",
        author: "Oğuz Tan",
        content: "Middleware tamamlandı ve testleri geçti",
        timestamp: "2024-01-25T17:30:00Z"
      }
    ],
    attachments: [],
    isStarred: false,
    isOverdue: false,
    timeSpent: 22,
    remainingTime: 0,
    storyPoints: 5,
    sprint: "Sprint 1",
    labels: ["backend"]
  },
  {
    id: "TASK-003",
    title: "Responsive Tasarım Düzeltmeleri",
    description: "Mobil cihazlarda görüntüleme sorunlarının düzeltilmesi",
    status: "todo",
    priority: "normal",
    type: "bug",
    assignee: "Zeynep Aksoy",
    reporter: "QA Engineer",
    project: "Müşteri Portal Yenileme",
    projectId: "PRJ-002",
    startDate: "2024-02-01T00:00:00Z",
    dueDate: "2024-02-08T00:00:00Z",
    estimatedHours: 16,
    loggedHours: 0,
    progress: 0,
    tags: ["frontend", "responsive", "mobile"],
    dependencies: [],
    watchers: ["Can Özkan"],
    department: "Yazılım Geliştirme",
    createdAt: "2024-01-28T14:20:00Z",
    updatedAt: "2024-01-28T14:20:00Z",
    comments: [],
    attachments: [
      {
        id: "a2",
        name: "mobile-issues.pdf",
        type: "document",
        size: "1.2 MB",
        uploadedBy: "Can Özkan",
        uploadedAt: "2024-01-28T15:30:00Z",
        url: "/attachments/mobile-issues.pdf"
      }
    ],
    isStarred: false,
    isOverdue: false,
    timeSpent: 0,
    remainingTime: 16,
    storyPoints: 3,
    sprint: "Sprint 2",
    labels: ["bug", "mobile"]
  },
  {
    id: "TASK-004",
    title: "Veritabanı Performans Optimizasyonu",
    description: "Yavaş çalışan sorguların optimizasyon analizi ve iyileştirme",
    status: "review",
    priority: "urgent",
    type: "enhancement",
    assignee: "Ali Koç",
    reporter: "Sistem Yöneticisi",
    project: "Sistem Altyapı Modernizasyonu",
    projectId: "PRJ-003",
    startDate: "2024-01-20T00:00:00Z",
    dueDate: "2024-01-30T00:00:00Z",
    estimatedHours: 40,
    loggedHours: 38,
    progress: 90,
    tags: ["database", "performance", "optimization"],
    dependencies: [],
    watchers: ["Erkan Yurt", "Sema Demir"],
    department: "Sistem Yönetimi",
    createdAt: "2024-01-18T10:30:00Z",
    updatedAt: "2024-01-30T09:15:00Z",
    comments: [
      {
        id: "c3",
        author: "Ali Koç",
        content: "Optimizasyonlar tamamlandı, test sonuçları inceleniyor",
        timestamp: "2024-01-30T09:00:00Z"
      }
    ],
    attachments: [
      {
        id: "a3",
        name: "performance-report.xlsx",
        type: "spreadsheet",
        size: "856 KB",
        uploadedBy: "Ali Koç",
        uploadedAt: "2024-01-30T08:45:00Z",
        url: "/attachments/performance-report.xlsx"
      }
    ],
    isStarred: true,
    isOverdue: true,
    timeSpent: 38,
    remainingTime: 2,
    storyPoints: 13,
    labels: ["performance", "critical"]
  },
  {
    id: "TASK-005",
    title: "Güvenlik Açığı Tespiti - XSS",
    description: "Cross-site scripting açıklarının tespit edilmesi ve kapatılması",
    status: "blocked",
    priority: "urgent",
    type: "bug",
    assignee: "Ece Gül",
    reporter: "Security Analyst",
    project: "Güvenlik Penetrasyon Testi",
    projectId: "PRJ-005",
    startDate: "2024-01-22T00:00:00Z",
    dueDate: "2024-02-02T00:00:00Z",
    estimatedHours: 28,
    loggedHours: 8,
    progress: 25,
    tags: ["security", "vulnerability", "xss"],
    dependencies: [],
    blockedBy: ["TASK-006"],
    watchers: ["Kemal Arslan"],
    department: "Güvenlik",
    createdAt: "2024-01-20T13:45:00Z",
    updatedAt: "2024-01-29T16:30:00Z",
    comments: [
      {
        id: "c4",
        author: "Ece Gül",
        content: "Test ortamı hazırlığı için TASK-006'nın tamamlanması bekleniyor",
        timestamp: "2024-01-29T16:20:00Z"
      }
    ],
    attachments: [],
    isStarred: false,
    isOverdue: false,
    timeSpent: 8,
    remainingTime: 20,
    storyPoints: 8,
    labels: ["security", "blocked"]
  },
  {
    id: "TASK-006",
    title: "Test Ortamı Kurulumu",
    description: "Güvenlik testleri için izole test ortamının hazırlanması",
    status: "in_progress",
    priority: "high",
    type: "maintenance",
    assignee: "Sema Demir",
    reporter: "DevOps Engineer",
    project: "Güvenlik Penetrasyon Testi",
    projectId: "PRJ-005",
    startDate: "2024-01-25T00:00:00Z",
    dueDate: "2024-01-31T00:00:00Z",
    estimatedHours: 20,
    loggedHours: 12,
    progress: 70,
    tags: ["devops", "testing", "infrastructure"],
    dependencies: [],
    watchers: ["Ece Gül", "Ali Koç"],
    department: "Sistem Yönetimi",
    createdAt: "2024-01-23T09:15:00Z",
    updatedAt: "2024-01-31T11:45:00Z",
    comments: [],
    attachments: [],
    isStarred: false,
    isOverdue: true,
    timeSpent: 12,
    remainingTime: 8,
    storyPoints: 5,
    labels: ["infrastructure"]
  }
]

const mockAssignments: TaskAssignment[] = [
  {
    id: "ASG-001",
    taskId: "TASK-001",
    assigneeId: "u1",
    assigneeName: "Mehmet Demir",
    assignedBy: "Proje Müdürü",
    assignedAt: "2024-01-20T09:00:00Z",
    workload: 85,
    capacity: 40,
    availableHours: 6,
    role: "Senior Developer",
    skills: ["React", "TypeScript", "UI/UX"],
    currentTasks: 3,
    completedTasks: 12,
    efficiency: 94,
    lastActivity: "2024-01-31T14:30:00Z"
  },
  {
    id: "ASG-002",
    taskId: "TASK-002",
    assigneeId: "u2",
    assigneeName: "Oğuz Tan",
    assignedBy: "Tech Lead",
    assignedAt: "2024-01-10T11:00:00Z",
    workload: 75,
    capacity: 40,
    availableHours: 10,
    role: "Backend Developer",
    skills: ["Node.js", "Express", "JWT", "Security"],
    currentTasks: 2,
    completedTasks: 18,
    efficiency: 96,
    lastActivity: "2024-01-25T17:45:00Z"
  },
  {
    id: "ASG-003",
    taskId: "TASK-004",
    assigneeId: "u3",
    assigneeName: "Ali Koç",
    assignedBy: "Sistem Yöneticisi",
    assignedAt: "2024-01-18T10:30:00Z",
    workload: 90,
    capacity: 40,
    availableHours: 4,
    role: "DevOps Engineer",
    skills: ["Database", "Performance", "AWS", "Docker"],
    currentTasks: 4,
    completedTasks: 8,
    efficiency: 89,
    lastActivity: "2024-01-30T09:15:00Z"
  }
]

const getStatusBadge = (status: string) => {
  switch (status) {
    case "todo":
      return <Badge className="bg-gray-100 text-gray-800">Yapılacak</Badge>
    case "in_progress":
      return <Badge className="bg-blue-100 text-blue-800">Devam Ediyor</Badge>
    case "review":
      return <Badge className="bg-purple-100 text-purple-800">İncelemede</Badge>
    case "completed":
      return <Badge className="bg-green-100 text-green-800">Tamamlandı</Badge>
    case "blocked":
      return <Badge className="bg-red-100 text-red-800">Engellendi</Badge>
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
    feature: "bg-green-100 text-green-800",
    bug: "bg-red-100 text-red-800",
    enhancement: "bg-blue-100 text-blue-800",
    research: "bg-purple-100 text-purple-800",
    documentation: "bg-orange-100 text-orange-800",
    maintenance: "bg-gray-100 text-gray-800"
  }
  
  const typeNames = {
    feature: "Özellik",
    bug: "Hata",
    enhancement: "İyileştirme",
    research: "Araştırma",
    documentation: "Doküman",
    maintenance: "Bakım"
  }
  
  return (
    <Badge className={`${colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800'}`}>
      {typeNames[type as keyof typeof typeNames] || type}
    </Badge>
  )
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case "todo":
      return <Clock className="h-4 w-4 text-gray-400" />
    case "in_progress":
      return <PlayCircle className="h-4 w-4 text-blue-600" />
    case "review":
      return <Eye className="h-4 w-4 text-purple-600" />
    case "completed":
      return <CheckCircle className="h-4 w-4 text-green-600" />
    case "blocked":
      return <XCircle className="h-4 w-4 text-red-600" />
    case "cancelled":
      return <StopCircle className="h-4 w-4 text-gray-600" />
    default:
      return <Clock className="h-4 w-4 text-gray-400" />
  }
}

export default function TaskAssignmentsPage() {
  const [activeTab, setActiveTab] = useState<"tasks" | "assignments" | "workload" | "analytics">("tasks")
  const [viewMode, setViewMode] = useState<"grid" | "list" | "kanban">("list")
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedPriority, setSelectedPriority] = useState<string>("all")
  const [selectedType, setSelectedType] = useState<string>("all")
  const [selectedAssignee, setSelectedAssignee] = useState<string>("all")
  const [selectedProject, setSelectedProject] = useState<string>("all")
  const [sortBy, setSortBy] = useState<string>("updated")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")

  const filteredTasks = mockTasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         task.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         task.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesStatus = selectedStatus === "all" || task.status === selectedStatus
    const matchesPriority = selectedPriority === "all" || task.priority === selectedPriority
    const matchesType = selectedType === "all" || task.type === selectedType
    const matchesAssignee = selectedAssignee === "all" || task.assignee === selectedAssignee
    const matchesProject = selectedProject === "all" || task.project === selectedProject
    return matchesSearch && matchesStatus && matchesPriority && matchesType && matchesAssignee && matchesProject
  }).sort((a, b) => {
    let aValue: any = ""
    let bValue: any = ""
    
    switch (sortBy) {
      case "title":
        aValue = a.title.toLowerCase()
        bValue = b.title.toLowerCase()
        break
      case "priority":
        const priorityOrder = { urgent: 4, high: 3, normal: 2, low: 1 }
        aValue = priorityOrder[a.priority as keyof typeof priorityOrder]
        bValue = priorityOrder[b.priority as keyof typeof priorityOrder]
        break
      case "dueDate":
        aValue = new Date(a.dueDate).getTime()
        bValue = new Date(b.dueDate).getTime()
        break
      case "progress":
        aValue = a.progress
        bValue = b.progress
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

  const todoTasks = mockTasks.filter(t => t.status === "todo")
  const inProgressTasks = mockTasks.filter(t => t.status === "in_progress")
  const completedTasks = mockTasks.filter(t => t.status === "completed")
  const overdueTasks = mockTasks.filter(t => t.isOverdue)
  const blockedTasks = mockTasks.filter(t => t.status === "blocked")

  const assignees = Array.from(new Set(mockTasks.map(t => t.assignee))).sort()
  const projects = Array.from(new Set(mockTasks.map(t => t.project))).sort()

  const handleTaskView = (task: Task) => {
    setSelectedTask(task)
    setIsTaskDialogOpen(true)
  }

  const toggleFavorite = (taskId: string) => {
    console.log("Toggle favorite for task:", taskId)
  }

  const handleCreateTask = () => {
    setIsCreateDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Görev Atamaları</h1>
          <p className="text-gray-600 mt-1">
            Görev yönetimi, atama takibi ve ekip iş yükü analizi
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
          <Button onClick={handleCreateTask}>
            <Plus className="h-4 w-4 mr-2" />
            Yeni Görev
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <CheckSquare className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{mockTasks.length}</p>
                <p className="text-sm text-gray-600">Toplam Görev</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Clock className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{inProgressTasks.length}</p>
                <p className="text-sm text-gray-600">Devam Eden</p>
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
                <p className="text-2xl font-bold text-gray-900">{completedTasks.length}</p>
                <p className="text-sm text-gray-600">Tamamlanan</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{overdueTasks.length}</p>
                <p className="text-sm text-gray-600">Geciken</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <XCircle className="h-6 w-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{blockedTasks.length}</p>
                <p className="text-sm text-gray-600">Engellenen</p>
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
                placeholder="Görev ara..."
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
                <SelectItem value="todo">Yapılacak</SelectItem>
                <SelectItem value="in_progress">Devam Ediyor</SelectItem>
                <SelectItem value="review">İncelemede</SelectItem>
                <SelectItem value="completed">Tamamlandı</SelectItem>
                <SelectItem value="blocked">Engellendi</SelectItem>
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
                <SelectItem value="feature">Özellik</SelectItem>
                <SelectItem value="bug">Hata</SelectItem>
                <SelectItem value="enhancement">İyileştirme</SelectItem>
                <SelectItem value="research">Araştırma</SelectItem>
                <SelectItem value="documentation">Doküman</SelectItem>
                <SelectItem value="maintenance">Bakım</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedAssignee} onValueChange={setSelectedAssignee}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Atanan Kişi" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Kişiler</SelectItem>
                {assignees.map(assignee => (
                  <SelectItem key={assignee} value={assignee}>{assignee}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedProject} onValueChange={setSelectedProject}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Proje" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Projeler</SelectItem>
                {projects.map(project => (
                  <SelectItem key={project} value={project}>{project}</SelectItem>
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
                  <SelectItem value="title">Başlık</SelectItem>
                  <SelectItem value="priority">Öncelik</SelectItem>
                  <SelectItem value="dueDate">Bitiş Tarihi</SelectItem>
                  <SelectItem value="progress">İlerleme</SelectItem>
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
              <Button
                variant={viewMode === "kanban" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("kanban")}
              >
                <Kanban className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "tasks" | "assignments" | "workload" | "analytics")}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="tasks">Görevler ({filteredTasks.length})</TabsTrigger>
          <TabsTrigger value="assignments">Atamalar ({mockAssignments.length})</TabsTrigger>
          <TabsTrigger value="workload">İş Yükü Analizi</TabsTrigger>
          <TabsTrigger value="analytics">Görev Analizi</TabsTrigger>
        </TabsList>

        <TabsContent value="tasks" className="space-y-6">
          {viewMode === "kanban" ? (
            <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <div className="w-3 h-3 bg-gray-500 rounded"></div>
                  Yapılacak ({mockTasks.filter(t => t.status === 'todo').length})
                </h3>
                <div className="space-y-2">
                  {mockTasks.filter(t => t.status === 'todo').map(task => (
                    <Card key={task.id} className="p-3 hover:shadow-md transition-shadow cursor-pointer">
                      <div className="flex items-start gap-2 mb-2">
                        <Badge variant="outline" className="text-xs">{task.id}</Badge>
                        {task.isOverdue && <AlertTriangle className="h-4 w-4 text-red-600" />}
                      </div>
                      <h4 className="font-medium text-sm mb-2 line-clamp-2">{task.title}</h4>
                      <div className="flex items-center justify-between mb-2">
                        {getPriorityBadge(task.priority)}
                        {getTypeBadge(task.type)}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">{task.assignee}</span>
                        <span className="text-xs text-gray-500">{task.estimatedHours}h</span>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded"></div>
                  Devam Eden ({mockTasks.filter(t => t.status === 'in_progress').length})
                </h3>
                <div className="space-y-2">
                  {mockTasks.filter(t => t.status === 'in_progress').map(task => (
                    <Card key={task.id} className="p-3 hover:shadow-md transition-shadow cursor-pointer">
                      <div className="flex items-start gap-2 mb-2">
                        <Badge variant="outline" className="text-xs">{task.id}</Badge>
                        {task.isStarred && <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />}
                      </div>
                      <h4 className="font-medium text-sm mb-2 line-clamp-2">{task.title}</h4>
                      <div className="mb-2">
                        <Progress value={task.progress} className="h-1" />
                        <span className="text-xs text-gray-500">{task.progress}%</span>
                      </div>
                      <div className="flex items-center justify-between mb-2">
                        {getPriorityBadge(task.priority)}
                        {getTypeBadge(task.type)}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">{task.assignee}</span>
                        <span className="text-xs text-gray-500">{task.loggedHours}/{task.estimatedHours}h</span>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <div className="w-3 h-3 bg-purple-500 rounded"></div>
                  İncelemede ({mockTasks.filter(t => t.status === 'review').length})
                </h3>
                <div className="space-y-2">
                  {mockTasks.filter(t => t.status === 'review').map(task => (
                    <Card key={task.id} className="p-3 hover:shadow-md transition-shadow cursor-pointer">
                      <div className="flex items-start gap-2 mb-2">
                        <Badge variant="outline" className="text-xs">{task.id}</Badge>
                        {task.isOverdue && <AlertTriangle className="h-4 w-4 text-red-600" />}
                      </div>
                      <h4 className="font-medium text-sm mb-2 line-clamp-2">{task.title}</h4>
                      <div className="mb-2">
                        <Progress value={task.progress} className="h-1" />
                        <span className="text-xs text-gray-500">{task.progress}%</span>
                      </div>
                      <div className="flex items-center justify-between mb-2">
                        {getPriorityBadge(task.priority)}
                        {getTypeBadge(task.type)}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">{task.assignee}</span>
                        <span className="text-xs text-gray-500">{task.loggedHours}h</span>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded"></div>
                  Tamamlandı ({mockTasks.filter(t => t.status === 'completed').length})
                </h3>
                <div className="space-y-2">
                  {mockTasks.filter(t => t.status === 'completed').map(task => (
                    <Card key={task.id} className="p-3 hover:shadow-md transition-shadow cursor-pointer">
                      <div className="flex items-start gap-2 mb-2">
                        <Badge variant="outline" className="text-xs">{task.id}</Badge>
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      </div>
                      <h4 className="font-medium text-sm mb-2 line-clamp-2">{task.title}</h4>
                      <div className="flex items-center justify-between mb-2">
                        {getTypeBadge(task.type)}
                        <Badge className="bg-green-100 text-green-800 text-xs">100%</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">{task.assignee}</span>
                        <span className="text-xs text-gray-500">{task.loggedHours}h</span>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded"></div>
                  Engellendi ({mockTasks.filter(t => t.status === 'blocked').length})
                </h3>
                <div className="space-y-2">
                  {mockTasks.filter(t => t.status === 'blocked').map(task => (
                    <Card key={task.id} className="p-3 hover:shadow-md transition-shadow cursor-pointer">
                      <div className="flex items-start gap-2 mb-2">
                        <Badge variant="outline" className="text-xs">{task.id}</Badge>
                        <XCircle className="h-4 w-4 text-red-600" />
                      </div>
                      <h4 className="font-medium text-sm mb-2 line-clamp-2">{task.title}</h4>
                      <div className="mb-2">
                        <Progress value={task.progress} className="h-1" />
                        <span className="text-xs text-gray-500">{task.progress}%</span>
                      </div>
                      <div className="flex items-center justify-between mb-2">
                        {getPriorityBadge(task.priority)}
                        {getTypeBadge(task.type)}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">{task.assignee}</span>
                        <span className="text-xs text-gray-500">Engellendi</span>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <div className="w-3 h-3 bg-gray-400 rounded"></div>
                  İptal Edildi ({mockTasks.filter(t => t.status === 'cancelled').length})
                </h3>
                <div className="space-y-2">
                  {mockTasks.filter(t => t.status === 'cancelled').length === 0 && (
                    <p className="text-center text-gray-500 py-4 text-sm">İptal edilen görev yok</p>
                  )}
                </div>
              </div>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTasks.map((task) => (
                <Card key={task.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader className="pb-3" onClick={() => handleTaskView(task)}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {getStatusIcon(task.status)}
                          <Badge variant="outline" className="text-xs">{task.id}</Badge>
                        </div>
                        <CardTitle className="text-base truncate mb-1">{task.title}</CardTitle>
                        <CardDescription className="text-sm line-clamp-2">
                          {task.description}
                        </CardDescription>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            toggleFavorite(task.id)
                          }}
                        >
                          {task.isStarred ? 
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" /> :
                            <StarOff className="h-4 w-4 text-gray-400" />
                          }
                        </Button>
                        {task.isOverdue && <AlertTriangle className="h-4 w-4 text-red-600" />}
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-1 mt-2">
                      {getStatusBadge(task.status)}
                      {getPriorityBadge(task.priority)}
                      {getTypeBadge(task.type)}
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-3">
                      {task.status !== "todo" && task.status !== "completed" && (
                        <div>
                          <div className="flex items-center justify-between text-sm mb-1">
                            <span>İlerleme</span>
                            <span className="font-medium">{task.progress}%</span>
                          </div>
                          <Progress value={task.progress} className="h-2" />
                        </div>
                      )}
                      
                      <div className="grid grid-cols-2 gap-4 text-xs text-gray-500">
                        <div className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          <span>{task.assignee}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <FolderOpen className="h-3 w-3" />
                          <span className="truncate">{task.project}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>{task.loggedHours}/{task.estimatedHours}h</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          <span>{new Date(task.dueDate).toLocaleDateString('tr-TR')}</span>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-1">
                        {task.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {task.tags.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{task.tags.length - 3}
                          </Badge>
                        )}
                      </div>
                      
                      {task.comments.length > 0 && (
                        <div className="text-xs text-gray-500">
                          <MessageSquare className="h-3 w-3 inline mr-1" />
                          {task.comments.length} yorum
                        </div>
                      )}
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
                <div className="col-span-4">Görev</div>
                <div className="col-span-2">Durum</div>
                <div className="col-span-2">Atanan</div>
                <div className="col-span-2">Bitiş Tarihi</div>
                <div className="col-span-1">İlerleme</div>
                <div className="col-span-1">İşlemler</div>
              </div>
              {filteredTasks.map((task) => (
                <div key={task.id} className="grid grid-cols-12 gap-4 items-center p-3 hover:bg-gray-50 rounded-lg">
                  <div className="col-span-4 flex items-center gap-3">
                    {getStatusIcon(task.status)}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className="text-xs">{task.id}</Badge>
                        {task.isStarred && <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />}
                        {task.isOverdue && <AlertTriangle className="h-4 w-4 text-red-600" />}
                      </div>
                      <p className="font-medium truncate">{task.title}</p>
                      <p className="text-sm text-gray-600 truncate">{task.project}</p>
                    </div>
                  </div>
                  <div className="col-span-2">
                    <div className="flex flex-col gap-1">
                      {getStatusBadge(task.status)}
                      {getPriorityBadge(task.priority)}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="h-4 w-4 text-blue-600" />
                      </div>
                      <span className="text-sm">{task.assignee}</span>
                    </div>
                  </div>
                  <div className="col-span-2 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span>{new Date(task.dueDate).toLocaleDateString('tr-TR')}</span>
                    </div>
                  </div>
                  <div className="col-span-1">
                    <div className="flex items-center gap-2">
                      <div className="w-full bg-gray-200 rounded-full h-2 max-w-16">
                        <div 
                          className={`h-2 rounded-full ${
                            task.status === 'completed' ? 'bg-green-600' :
                            task.status === 'blocked' ? 'bg-red-600' :
                            'bg-blue-600'
                          }`}
                          style={{ width: `${task.progress}%` }}
                        ></div>
                      </div>
                      <span className="text-xs text-gray-600">{task.progress}%</span>
                    </div>
                  </div>
                  <div className="col-span-1 flex items-center gap-1">
                    <Button size="sm" variant="outline" onClick={() => handleTaskView(task)}>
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

        <TabsContent value="assignments" className="space-y-6">
          <div className="space-y-4">
            {mockAssignments.map((assignment) => {
              const task = mockTasks.find(t => t.id === assignment.taskId)
              if (!task) return null
              
              return (
                <Card key={assignment.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="h-5 w-5 text-blue-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium">{assignment.assigneeName}</h3>
                            <p className="text-sm text-gray-600">{assignment.role} • {task.department}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium">{assignment.workload}% İş Yükü</p>
                            <p className="text-xs text-gray-500">{assignment.availableHours}h müsait</p>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                          <div className="bg-gray-50 rounded p-3">
                            <div className="flex items-center gap-2 mb-2">
                              {getStatusIcon(task.status)}
                              <Badge variant="outline" className="text-xs">{task.id}</Badge>
                            </div>
                            <h4 className="font-medium text-sm mb-1">{task.title}</h4>
                            <p className="text-xs text-gray-600 line-clamp-2">{task.description}</p>
                            <div className="flex items-center gap-2 mt-2">
                              {getStatusBadge(task.status)}
                              {getPriorityBadge(task.priority)}
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            <div>
                              <Label className="text-xs text-gray-600">İlerleme</Label>
                              <div className="flex items-center gap-2 mt-1">
                                <Progress value={task.progress} className="h-2 flex-1" />
                                <span className="text-xs text-gray-600">{task.progress}%</span>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
                              <div>Çalışılan: {task.loggedHours}h</div>
                              <div>Kalan: {task.remainingTime}h</div>
                              <div>Bitiş: {new Date(task.dueDate).toLocaleDateString('tr-TR')}</div>
                              <div>Verimlilik: %{assignment.efficiency}</div>
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            <div>
                              <Label className="text-xs text-gray-600">Kapasite Kullanımı</Label>
                              <div className="flex items-center gap-2 mt-1">
                                <Progress value={(assignment.workload / 100) * 100} className="h-2 flex-1" />
                                <span className="text-xs text-gray-600">{assignment.workload}%</span>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
                              <div>Aktif: {assignment.currentTasks}</div>
                              <div>Tamamlanan: {assignment.completedTasks}</div>
                              <div>Kapasite: {assignment.capacity}h</div>
                              <div>Son aktivite: {new Date(assignment.lastActivity).toLocaleDateString('tr-TR')}</div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap gap-1 mb-3">
                          <Label className="text-xs text-gray-600 w-full mb-1">Yetenekler:</Label>
                          {assignment.skills.map((skill) => (
                            <Badge key={skill} variant="outline" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                        
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <div className="flex items-center gap-4">
                            <span>Atayan: {assignment.assignedBy}</span>
                            <span>{new Date(assignment.assignedAt).toLocaleDateString('tr-TR')}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 ml-4">
                        <Button size="sm" variant="outline">
                          <UserCheck className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>

        <TabsContent value="workload" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Ekip Üyesi İş Yükü</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {assignees.map((assignee) => {
                    const userTasks = mockTasks.filter(t => t.assignee === assignee)
                    const activeTasks = userTasks.filter(t => t.status === 'in_progress').length
                    const totalHours = userTasks.reduce((sum, t) => sum + t.estimatedHours, 0)
                    const loggedHours = userTasks.reduce((sum, t) => sum + t.loggedHours, 0)
                    const workload = totalHours > 0 ? Math.round((loggedHours / totalHours) * 100) : 0
                    
                    return (
                      <div key={assignee} className="flex items-center gap-4 p-3 bg-gray-50 rounded">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="h-5 w-5 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{assignee}</p>
                          <p className="text-sm text-gray-600">{activeTasks} aktif görev • {totalHours}h toplam</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Progress value={workload} className="h-2 flex-1" />
                            <span className="text-xs text-gray-600">{workload}%</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge 
                            variant={workload > 80 ? "destructive" : workload > 60 ? "secondary" : "default"}
                            className="text-xs"
                          >
                            {workload > 80 ? 'Aşırı Yükü' : workload > 60 ? 'Meşgul' : 'Müsait'}
                          </Badge>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Proje Bazında Görev Dağılımı</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {projects.map(project => {
                    const projectTasks = mockTasks.filter(t => t.project === project)
                    const completedTasks = projectTasks.filter(t => t.status === 'completed').length
                    const totalTasks = projectTasks.length
                    const percentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0
                    
                    return (
                      <div key={project} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-medium text-sm">{project}</span>
                          <span className="text-sm text-gray-500">{completedTasks}/{totalTasks}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                        <div className="flex justify-between text-xs text-gray-500">
                          <span>%{percentage.toFixed(1)} tamamlandı</span>
                          <span>{projectTasks.filter(t => t.status === 'in_progress').length} devam eden</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Görev Türü ve Öncelik Analizi</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-2">
                      <span className="text-lg font-bold text-red-600">
                        {mockTasks.filter(t => t.priority === 'urgent').length}
                      </span>
                    </div>
                    <p className="text-sm font-medium">Acil</p>
                  </div>
                  <div className="text-center">
                    <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-2">
                      <span className="text-lg font-bold text-orange-600">
                        {mockTasks.filter(t => t.priority === 'high').length}
                      </span>
                    </div>
                    <p className="text-sm font-medium">Yüksek</p>
                  </div>
                  <div className="text-center">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                      <span className="text-lg font-bold text-blue-600">
                        {mockTasks.filter(t => t.priority === 'normal').length}
                      </span>
                    </div>
                    <p className="text-sm font-medium">Normal</p>
                  </div>
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-2">
                      <span className="text-lg font-bold text-gray-600">
                        {mockTasks.filter(t => t.priority === 'low').length}
                      </span>
                    </div>
                    <p className="text-sm font-medium">Düşük</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Görev Durumu İstatistikleri</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {["todo", "in_progress", "review", "completed", "blocked"].map(status => {
                    const count = mockTasks.filter(t => t.status === status).length
                    const percentage = count > 0 ? (count / mockTasks.length) * 100 : 0
                    const statusNames = {
                      todo: "Yapılacak",
                      in_progress: "Devam Ediyor",
                      review: "İncelemede", 
                      completed: "Tamamlandı",
                      blocked: "Engellendi"
                    }
                    return (
                      <div key={status} className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>{statusNames[status as keyof typeof statusNames]}</span>
                          <span>{count} görev (%{percentage.toFixed(1)})</span>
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
                <CardTitle>Zaman Takibi</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Toplam Tahmin Edilen</span>
                    <span className="font-bold">{mockTasks.reduce((sum, t) => sum + t.estimatedHours, 0)}h</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Çalışılan Toplam</span>
                    <span className="font-bold text-blue-600">{mockTasks.reduce((sum, t) => sum + t.loggedHours, 0)}h</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Kalan Toplam</span>
                    <span className="font-bold text-orange-600">{mockTasks.reduce((sum, t) => sum + t.remainingTime, 0)}h</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Ortalama Tamamlanma</span>
                    <span className="font-bold text-green-600">
                      %{((mockTasks.reduce((sum, t) => sum + t.progress, 0) / mockTasks.length)).toFixed(1)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Geciken Görevler</span>
                    <span className="font-bold text-red-600">{overdueTasks.length}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Görev Türü Dağılımı</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                  {["feature", "bug", "enhancement", "research", "documentation", "maintenance"].map(type => {
                    const count = mockTasks.filter(t => t.type === type).length
                    const percentage = count > 0 ? (count / mockTasks.length) * 100 : 0
                    const typeNames = {
                      feature: "Özellik",
                      bug: "Hata",
                      enhancement: "İyileştirme",
                      research: "Araştırma",
                      documentation: "Doküman",
                      maintenance: "Bakım"
                    }
                    return (
                      <div key={type} className="text-center">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                          <span className="text-sm font-bold text-blue-600">{count}</span>
                        </div>
                        <p className="text-xs font-medium">{typeNames[type as keyof typeof typeNames]}</p>
                        <p className="text-xs text-gray-500">%{percentage.toFixed(1)}</p>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Task Detail Dialog */}
      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedTask && getStatusIcon(selectedTask.status)}
              {selectedTask?.title}
            </DialogTitle>
            <DialogDescription>
              {selectedTask?.description}
            </DialogDescription>
          </DialogHeader>
          
          {selectedTask && (
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Durum</Label>
                    <div className="mt-1">{getStatusBadge(selectedTask.status)}</div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Öncelik</Label>
                    <div className="mt-1">{getPriorityBadge(selectedTask.priority)}</div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Tür</Label>
                    <div className="mt-1">{getTypeBadge(selectedTask.type)}</div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Görev ID</Label>
                    <p className="text-sm">{selectedTask.id}</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">İlerleme</Label>
                    <div className="mt-1">
                      <Progress value={selectedTask.progress} className="h-2" />
                      <span className="text-sm text-gray-600 mt-1">{selectedTask.progress}%</span>
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Çalışılan / Tahmini</Label>
                    <p className="text-sm">{selectedTask.loggedHours}h / {selectedTask.estimatedHours}h</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Kalan Süre</Label>
                    <p className="text-sm">{selectedTask.remainingTime}h</p>
                  </div>
                  {selectedTask.storyPoints && (
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Story Points</Label>
                      <p className="text-sm">{selectedTask.storyPoints}</p>
                    </div>
                  )}
                </div>
                
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Atanan</Label>
                    <p className="text-sm">{selectedTask.assignee}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Raporlayan</Label>
                    <p className="text-sm">{selectedTask.reporter}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Proje</Label>
                    <p className="text-sm">{selectedTask.project}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Departman</Label>
                    <p className="text-sm">{selectedTask.department}</p>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label className="text-sm font-medium text-gray-600">Başlangıç Tarihi</Label>
                  <p className="text-sm">{new Date(selectedTask.startDate).toLocaleDateString('tr-TR')}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600">Bitiş Tarihi</Label>
                  <p className="text-sm">{new Date(selectedTask.dueDate).toLocaleDateString('tr-TR')}</p>
                </div>
              </div>
              
              <div>
                <Label className="text-sm font-medium text-gray-600">Etiketler</Label>
                <div className="flex flex-wrap gap-1 mt-1">
                  {selectedTask.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
              
              <div>
                <Label className="text-sm font-medium text-gray-600">İzleyenler</Label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {selectedTask.watchers.map((watcher) => (
                    <div key={watcher} className="flex items-center gap-1 text-sm text-gray-600">
                      <User className="h-3 w-3" />
                      {watcher}
                    </div>
                  ))}
                </div>
              </div>
              
              {selectedTask.attachments.length > 0 && (
                <div>
                  <Label className="text-sm font-medium text-gray-600 mb-2 block">Ekler</Label>
                  <div className="space-y-2">
                    {selectedTask.attachments.map((attachment) => (
                      <div key={attachment.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded">
                        <Paperclip className="h-4 w-4 text-gray-500" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">{attachment.name}</p>
                          <p className="text-xs text-gray-500">{attachment.size} • {attachment.uploadedBy}</p>
                        </div>
                        <Button size="sm" variant="outline">
                          <Download className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {selectedTask.comments.length > 0 && (
                <div>
                  <Label className="text-sm font-medium text-gray-600 mb-2 block">Yorumlar</Label>
                  <div className="space-y-3">
                    {selectedTask.comments.map((comment) => (
                      <div key={comment.id} className="bg-gray-50 rounded p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <User className="h-4 w-4 text-gray-500" />
                          <span className="text-sm font-medium">{comment.author}</span>
                          <span className="text-xs text-gray-500">
                            {new Date(comment.timestamp).toLocaleString('tr-TR')}
                          </span>
                        </div>
                        <p className="text-sm">{comment.content}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsTaskDialogOpen(false)}>
              Kapat
            </Button>
            <Button variant="outline">
              <Copy className="h-4 w-4 mr-2" />
              Klonla
            </Button>
            <Button variant="outline">
              <Edit className="h-4 w-4 mr-2" />
              Düzenle
            </Button>
            <Button>
              <PlayCircle className="h-4 w-4 mr-2" />
              Görevi Başlat
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Task Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Yeni Görev Oluştur</DialogTitle>
            <DialogDescription>
              Görev detaylarını girin ve atama yapın
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Görev Başlığı</Label>
              <Input placeholder="Görev başlığını girin..." />
            </div>
            
            <div className="space-y-2">
              <Label>Açıklama</Label>
              <Textarea placeholder="Görev açıklaması..." />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Tür</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Tür seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="feature">Özellik</SelectItem>
                    <SelectItem value="bug">Hata</SelectItem>
                    <SelectItem value="enhancement">İyileştirme</SelectItem>
                    <SelectItem value="research">Araştırma</SelectItem>
                    <SelectItem value="documentation">Doküman</SelectItem>
                    <SelectItem value="maintenance">Bakım</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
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
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Atanan Kişi</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Kişi seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {assignees.map(assignee => (
                      <SelectItem key={assignee} value={assignee}>{assignee}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Proje</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Proje seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map(project => (
                      <SelectItem key={project} value={project}>{project}</SelectItem>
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
                <Label>Tahmini Süre (saat)</Label>
                <Input type="number" placeholder="0" />
              </div>
              
              <div className="space-y-2">
                <Label>Story Points (Opsiyonel)</Label>
                <Input type="number" placeholder="0" />
              </div>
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
              Görev Oluştur
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}