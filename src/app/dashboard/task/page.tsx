"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  FolderOpen,
  Plus,
  Calendar,
  Clock,
  User,
  Users,
  Target,
  CheckCircle,
  AlertTriangle,
  XCircle,
  RotateCcw,
  Play,
  Pause,
  Square,
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  FileText,
  MessageSquare,
  Paperclip,
  Flag,
  Star,
  Eye,
  Edit,
  Download,
  Search,
  Filter,
  GitBranch,
  Code,
  Bug,
  Lightbulb,
  Settings
} from "lucide-react"
import Link from "next/link"

interface Task {
  id: string
  title: string
  description: string
  type: "feature" | "bug" | "improvement" | "documentation" | "testing"
  status: "todo" | "in_progress" | "in_review" | "done" | "cancelled"
  priority: "low" | "normal" | "high" | "urgent"
  assignee: string
  reporter: string
  project: string
  sprint?: string
  createdAt: string
  updatedAt: string
  dueDate?: string
  estimatedHours?: number
  actualHours?: number
  progress: number
  tags: string[]
  comments: number
  attachments: number
  subtasks?: number
  completedSubtasks?: number
}

interface Project {
  id: string
  name: string
  description: string
  status: "active" | "completed" | "on_hold" | "cancelled"
  startDate: string
  endDate?: string
  progress: number
  teamMembers: string[]
  totalTasks: number
  completedTasks: number
  budget?: number
  spent?: number
}

const mockTasks: Task[] = [
  {
    id: "TASK-001",
    title: "Üretim Modülü API Entegrasyonu",
    description: "Üretim planlaması için yeni API endpoint'leri geliştir",
    type: "feature",
    status: "in_progress",
    priority: "high",
    assignee: "Mehmet Yılmaz",
    reporter: "Ali Demir",
    project: "ERP Core",
    sprint: "Sprint 2024-03",
    createdAt: "2024-01-15T09:00:00Z",
    updatedAt: "2024-01-20T14:30:00Z",
    dueDate: "2024-01-25T17:00:00Z",
    estimatedHours: 40,
    actualHours: 28,
    progress: 70,
    tags: ["API", "Backend", "Production"],
    comments: 12,
    attachments: 3,
    subtasks: 5,
    completedSubtasks: 3
  },
  {
    id: "TASK-002", 
    title: "Stok Yönetimi UI Geliştirme",
    description: "Kullanıcı dostu stok takip arayüzü tasarla ve kodla",
    type: "feature",
    status: "in_review",
    priority: "normal",
    assignee: "Fatma Kaya",
    reporter: "Ayşe Özkan",
    project: "ERP Frontend",
    sprint: "Sprint 2024-03",
    createdAt: "2024-01-12T10:00:00Z",
    updatedAt: "2024-01-21T11:00:00Z",
    dueDate: "2024-01-24T16:00:00Z",
    estimatedHours: 32,
    actualHours: 35,
    progress: 95,
    tags: ["UI", "Frontend", "Inventory"],
    comments: 8,
    attachments: 5,
    subtasks: 4,
    completedSubtasks: 4
  },
  {
    id: "TASK-003",
    title: "Performans Optimizasyonu - Dashboard",
    description: "Ana dashboard'un yüklenme hızını iyileştir",
    type: "improvement",
    status: "done",
    priority: "high",
    assignee: "Ali Demir",
    reporter: "Sistem Yöneticisi",
    project: "Performance",
    createdAt: "2024-01-10T08:00:00Z",
    updatedAt: "2024-01-18T15:00:00Z",
    estimatedHours: 16,
    actualHours: 14,
    progress: 100,
    tags: ["Performance", "Optimization", "Dashboard"],
    comments: 6,
    attachments: 2
  },
  {
    id: "TASK-004",
    title: "Müşteri Hesapları Veri Doğrulama Hatası",
    description: "Müşteri hesaplarında telefon numarası validasyonu çalışmıyor",
    type: "bug",
    status: "todo",
    priority: "urgent",
    assignee: "Mehmet Yılmaz",
    reporter: "Test Ekibi",
    project: "Bug Fixes",
    createdAt: "2024-01-20T13:30:00Z",
    updatedAt: "2024-01-20T13:30:00Z",
    dueDate: "2024-01-22T12:00:00Z",
    estimatedHours: 8,
    progress: 0,
    tags: ["Bug", "Validation", "Customer"],
    comments: 3,
    attachments: 1
  },
  {
    id: "TASK-005",
    title: "API Dokümantasyonu Güncelleme",
    description: "Yeni endpoint'ler için Swagger dokümantasyonu hazırla",
    type: "documentation",
    status: "in_progress",
    priority: "normal",
    assignee: "Fatma Kaya",
    reporter: "Proje Yöneticisi",
    project: "Documentation",
    createdAt: "2024-01-18T14:00:00Z",
    updatedAt: "2024-01-21T10:00:00Z",
    dueDate: "2024-01-26T17:00:00Z",
    estimatedHours: 12,
    actualHours: 6,
    progress: 45,
    tags: ["Documentation", "API", "Swagger"],
    comments: 2,
    attachments: 0
  },
  {
    id: "TASK-006",
    title: "Otomatik Test Senaryoları",
    description: "Kritik modüller için unit test ve entegrasyon testleri yaz",
    type: "testing",
    status: "todo",
    priority: "normal",
    assignee: "Test Ekibi",
    reporter: "QA Lead",
    project: "Quality Assurance",
    createdAt: "2024-01-19T09:00:00Z",
    updatedAt: "2024-01-19T09:00:00Z",
    estimatedHours: 24,
    progress: 0,
    tags: ["Testing", "Automation", "QA"],
    comments: 1,
    attachments: 0
  }
]

const mockProjects: Project[] = [
  {
    id: "PRJ-001",
    name: "ERP Core",
    description: "Ana ERP sisteminin backend geliştirme projesi",
    status: "active",
    startDate: "2024-01-01T00:00:00Z",
    endDate: "2024-06-30T23:59:59Z",
    progress: 65,
    teamMembers: ["Mehmet Yılmaz", "Ali Demir", "Fatma Kaya"],
    totalTasks: 45,
    completedTasks: 29,
    budget: 500000,
    spent: 320000
  },
  {
    id: "PRJ-002",
    name: "ERP Frontend",
    description: "Kullanıcı arayüzü ve deneyimi geliştirme",
    status: "active", 
    startDate: "2024-01-15T00:00:00Z",
    endDate: "2024-05-15T23:59:59Z",
    progress: 42,
    teamMembers: ["Fatma Kaya", "Ayşe Özkan"],
    totalTasks: 32,
    completedTasks: 13,
    budget: 250000,
    spent: 105000
  },
  {
    id: "PRJ-003",
    name: "Performance",
    description: "Sistem performans iyileştirmeleri",
    status: "active",
    startDate: "2024-01-10T00:00:00Z",
    progress: 78,
    teamMembers: ["Ali Demir"],
    totalTasks: 12,
    completedTasks: 9
  }
]

const getTaskTypeIcon = (type: string) => {
  switch (type) {
    case "feature": return <Lightbulb className="h-4 w-4 text-green-600" />
    case "bug": return <Bug className="h-4 w-4 text-red-600" />
    case "improvement": return <TrendingUp className="h-4 w-4 text-blue-600" />
    case "documentation": return <FileText className="h-4 w-4 text-purple-600" />
    case "testing": return <CheckCircle className="h-4 w-4 text-orange-600" />
    default: return <FolderOpen className="h-4 w-4 text-gray-600" />
  }
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case "done": return <CheckCircle className="h-4 w-4 text-green-600" />
    case "in_progress": return <Play className="h-4 w-4 text-blue-600" />
    case "in_review": return <Eye className="h-4 w-4 text-purple-600" />
    case "todo": return <Square className="h-4 w-4 text-gray-600" />
    case "cancelled": return <XCircle className="h-4 w-4 text-red-600" />
    default: return <Square className="h-4 w-4 text-gray-600" />
  }
}

const getStatusBadge = (status: string) => {
  const variants = {
    done: "default",
    in_progress: "secondary",
    in_review: "secondary",
    todo: "outline",
    cancelled: "destructive"
  } as const
  
  const labels = {
    done: "Tamamlandı",
    in_progress: "Devam Ediyor",
    in_review: "İncelemede",
    todo: "Yapılacak",
    cancelled: "İptal"
  }
  
  return (
    <Badge variant={variants[status as keyof typeof variants] || "outline"}>
      {labels[status as keyof typeof labels] || status}
    </Badge>
  )
}

const getPriorityBadge = (priority: string) => {
  switch (priority) {
    case "urgent": return <Badge variant="destructive">Acil</Badge>
    case "high": return <Badge variant="secondary">Yüksek</Badge>
    case "normal": return <Badge variant="outline">Normal</Badge>
    case "low": return <Badge variant="outline">Düşük</Badge>
    default: return <Badge variant="outline">Normal</Badge>
  }
}

const getTypeBadge = (type: string) => {
  const types = {
    feature: { label: "Özellik", color: "bg-green-100 text-green-800" },
    bug: { label: "Hata", color: "bg-red-100 text-red-800" },
    improvement: { label: "İyileştirme", color: "bg-blue-100 text-blue-800" },
    documentation: { label: "Dokümantasyon", color: "bg-purple-100 text-purple-800" },
    testing: { label: "Test", color: "bg-orange-100 text-orange-800" }
  }
  
  const typeInfo = types[type as keyof typeof types] || types.feature
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${typeInfo.color}`}>
      {typeInfo.label}
    </span>
  )
}

export default function TaskManagementPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedProject, setSelectedProject] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedType, setSelectedType] = useState<string>("all")
  const [selectedAssignee, setSelectedAssignee] = useState<string>("all")

  const filteredTasks = mockTasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         task.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         task.id.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesProject = selectedProject === "all" || task.project === selectedProject
    const matchesStatus = selectedStatus === "all" || task.status === selectedStatus
    const matchesType = selectedType === "all" || task.type === selectedType
    const matchesAssignee = selectedAssignee === "all" || task.assignee === selectedAssignee
    
    return matchesSearch && matchesProject && matchesStatus && matchesType && matchesAssignee
  })

  const assignees = Array.from(new Set(mockTasks.map(t => t.assignee)))
  const projects = Array.from(new Set(mockTasks.map(t => t.project)))

  const taskStats = {
    totalTasks: mockTasks.length,
    completedTasks: mockTasks.filter(t => t.status === "done").length,
    inProgressTasks: mockTasks.filter(t => t.status === "in_progress").length,
    todoTasks: mockTasks.filter(t => t.status === "todo").length,
    urgentTasks: mockTasks.filter(t => t.priority === "urgent").length,
    overdueTasks: mockTasks.filter(t => {
      if (!t.dueDate) return false
      return new Date(t.dueDate) < new Date() && t.status !== "done"
    }).length,
    avgProgress: Math.round(mockTasks.reduce((acc, t) => acc + t.progress, 0) / mockTasks.length),
    totalEstimated: mockTasks.reduce((acc, t) => acc + (t.estimatedHours || 0), 0),
    totalActual: mockTasks.reduce((acc, t) => acc + (t.actualHours || 0), 0)
  }

  const projectStats = {
    totalProjects: mockProjects.length,
    activeProjects: mockProjects.filter(p => p.status === "active").length,
    avgProgress: Math.round(mockProjects.reduce((acc, p) => acc + p.progress, 0) / mockProjects.length)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Proje Yönetimi</h1>
          <p className="text-gray-600 mt-1">
            Geliştirme projelerini ve görevleri takip edin
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Rapor Al
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Yeni Görev
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Görev</p>
                <p className="text-2xl font-bold text-gray-900">{taskStats.totalTasks}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {taskStats.inProgressTasks} devam ediyor
                </p>
              </div>
              <FolderOpen className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tamamlanan</p>
                <p className="text-2xl font-bold text-green-600">{taskStats.completedTasks}</p>
                <p className="text-xs text-gray-500 mt-1">
                  %{Math.round((taskStats.completedTasks / taskStats.totalTasks) * 100)} tamamlanma
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Acil Görevler</p>
                <p className="text-2xl font-bold text-red-600">{taskStats.urgentTasks}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {taskStats.overdueTasks} gecikmiş
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Ortalama İlerleme</p>
                <p className="text-2xl font-bold text-purple-600">{taskStats.avgProgress}%</p>
                <p className="text-xs text-gray-500 mt-1">
                  Proje bazında
                </p>
              </div>
              <BarChart3 className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Access */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/dashboard/task/projeler">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <FolderOpen className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Projeler</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Aktif projeler ve ilerleme durumu
                </p>
                <Badge variant="outline">
                  {projectStats.activeProjects} Aktif
                </Badge>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/task/sprintler">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <GitBranch className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Sprint Yönetimi</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Sprint planlaması ve takibi
                </p>
                <Badge variant="outline">
                  Sprint 2024-03
                </Badge>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/task/raporlar">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Raporlar</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Performans ve ilerleme raporları
                </p>
                <Badge variant="outline">
                  Analitik
                </Badge>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Projects */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FolderOpen className="h-5 w-5" />
              Aktif Projeler
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockProjects.filter(p => p.status === "active").map((project) => (
                <div key={project.id} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-base">{project.name}</h4>
                    <Badge variant="outline">{project.progress}%</Badge>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{project.description}</p>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>İlerleme</span>
                      <span>{project.completedTasks}/{project.totalTasks} görev</span>
                    </div>
                    <Progress value={project.progress} className="h-2" />
                  </div>
                  
                  <div className="flex items-center justify-between mt-3 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {project.teamMembers.length} kişi
                    </div>
                    {project.budget && (
                      <div className="flex items-center gap-1">
                        <Target className="h-4 w-4" />
                        {((project.spent || 0) / project.budget * 100).toFixed(0)}% bütçe
                      </div>
                    )}
                    {project.endDate && (
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {new Date(project.endDate).toLocaleDateString('tr-TR')}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Son Aktiviteler
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mockTasks
                .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
                .slice(0, 8)
                .map((task) => (
                  <div key={task.id} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded">
                    {getTaskTypeIcon(task.type)}
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{task.title}</span>
                        {getStatusBadge(task.status)}
                      </div>
                      <div className="text-xs text-gray-600 mt-1">
                        {task.assignee} • {new Date(task.updatedAt).toLocaleDateString('tr-TR')}
                      </div>
                    </div>
                  </div>
                ))}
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
                placeholder="Görev, açıklama ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64"
              />
            </div>
            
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

            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Durum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                <SelectItem value="todo">Yapılacak</SelectItem>
                <SelectItem value="in_progress">Devam Ediyor</SelectItem>
                <SelectItem value="in_review">İncelemede</SelectItem>
                <SelectItem value="done">Tamamlandı</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Tip" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Tipler</SelectItem>
                <SelectItem value="feature">Özellik</SelectItem>
                <SelectItem value="bug">Hata</SelectItem>
                <SelectItem value="improvement">İyileştirme</SelectItem>
                <SelectItem value="documentation">Dokümantasyon</SelectItem>
                <SelectItem value="testing">Test</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedAssignee} onValueChange={setSelectedAssignee}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Atanan" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Kişiler</SelectItem>
                {assignees.map(assignee => (
                  <SelectItem key={assignee} value={assignee}>{assignee}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filtrele
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tasks List */}
      <div className="space-y-4">
        {filteredTasks.map((task) => (
          <Card key={task.id} className={`hover:shadow-md transition-shadow ${
            task.priority === "urgent" && task.status !== "done" ? "border-red-200 bg-red-50" : 
            task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "done" ? "border-orange-200 bg-orange-50" : ""
          }`}>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  {getStatusIcon(task.status)}
                  {getTaskTypeIcon(task.type)}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg text-gray-900">{task.title}</h3>
                      <Badge variant="outline" className="text-xs">{task.id}</Badge>
                      {getStatusBadge(task.status)}
                      {getPriorityBadge(task.priority)}
                      {getTypeBadge(task.type)}
                    </div>
                    
                    <p className="text-gray-600 mb-3">{task.description}</p>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                      <div>
                        <span className="font-medium">Proje:</span> {task.project}
                      </div>
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {task.assignee}
                      </div>
                      {task.sprint && (
                        <div>
                          <span className="font-medium">Sprint:</span> {task.sprint}
                        </div>
                      )}
                      {task.dueDate && (
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(task.dueDate).toLocaleDateString('tr-TR')}
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                      {task.estimatedHours && (
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Tahmini: {task.estimatedHours}sa
                        </div>
                      )}
                      {task.actualHours && (
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Gerçek: {task.actualHours}sa
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <MessageSquare className="h-3 w-3" />
                        {task.comments} yorum
                      </div>
                      <div className="flex items-center gap-1">
                        <Paperclip className="h-3 w-3" />
                        {task.attachments} ek
                      </div>
                    </div>

                    {task.tags.length > 0 && (
                      <div className="text-sm text-gray-600 mb-3">
                        <span className="font-medium">Etiketler:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {task.tags.map((tag, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {task.subtasks && (
                      <div className="text-sm text-gray-600">
                        <span className="font-medium">Alt Görevler:</span> {task.completedSubtasks}/{task.subtasks}
                      </div>
                    )}
                  </div>
                </div>

                <div className="text-right">
                  <div className="mb-4">
                    <span className="text-2xl font-bold text-blue-600">{task.progress}%</span>
                    <p className="text-xs text-gray-500">Tamamlandı</p>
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
                  </div>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mt-4">
                <Progress value={task.progress} className="h-2" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredTasks.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <FolderOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">Görev bulunamadı</p>
              <p className="text-gray-600">
                Arama kriterlerinizi değiştirin veya yeni görev ekleyin.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Urgent Tasks Alert */}
      {taskStats.overdueTasks > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-800">
              <AlertTriangle className="h-5 w-5" />
              Gecikmiş Görevler
            </CardTitle>
            <CardDescription className="text-red-700">
              Teslim tarihi geçen görevler var
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {mockTasks
                .filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "done")
                .slice(0, 3)
                .map((task) => (
                  <div key={task.id} className="flex items-center justify-between p-3 bg-white rounded border">
                    <div className="flex items-center gap-3">
                      <AlertTriangle className="h-4 w-4 text-red-600" />
                      <div>
                        <p className="font-medium">{task.title}</p>
                        <p className="text-sm text-gray-600">
                          Teslim: {task.dueDate ? new Date(task.dueDate).toLocaleDateString('tr-TR') : ''}
                        </p>
                      </div>
                    </div>
                    <Button size="sm" variant="outline">
                      Görüntüle
                    </Button>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}