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
  GitBranch,
  Play,
  Pause,
  Square,
  RotateCcw,
  FastForward,
  Settings,
  Plus,
  Search,
  Filter,
  RefreshCw,
  Edit,
  Trash2,
  Copy,
  Eye,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Calendar,
  User,
  Users,
  Building,
  ArrowRight,
  ArrowDown,
  ArrowUpRight,
  MoreVertical,
  FileText,
  Send,
  MessageSquare,
  History,
  Target,
  Zap,
  Workflow,
  Network,
  Route,
  Timer,
  Bell,
  Mail,
  Phone,
  Clipboard,
  CheckSquare,
  Square as SquareIcon,
  Circle,
  Diamond,
  Triangle,
  Hexagon,
  Star,
  Save,
  Download,
  Upload,
  Share2,
  Link,
  Archive,
  Folder,
  FolderOpen,
  Tag,
  Flag,
  Award,
  TrendingUp,
  BarChart,
  Activity,
  Layers,
  TreePine,
  Shuffle,
  Split,
  Merge,
  GitMerge,
  GitPullRequest,
  Command,
  Terminal,
  Code2,
  Database,
  Server,
  Cloud,
  Gauge,
  PieChart
} from "lucide-react"

interface WorkflowStep {
  id: string
  name: string
  type: "approval" | "review" | "notification" | "condition" | "action" | "parallel" | "wait"
  position: { x: number; y: number }
  assignees: string[]
  conditions?: {
    field: string
    operator: "equals" | "contains" | "greater_than" | "less_than"
    value: string
  }[]
  actions?: {
    type: "email" | "notification" | "update_status" | "assign_user" | "move_folder"
    params: Record<string, any>
  }[]
  timeLimit?: {
    duration: number
    unit: "minutes" | "hours" | "days"
    escalation?: string[]
  }
  isParallel?: boolean
  nextSteps: string[]
  requiredApprovals?: number
}

interface DocumentWorkflow {
  id: string
  name: string
  description: string
  category: "approval" | "review" | "publishing" | "archival" | "collaboration"
  status: "active" | "draft" | "paused" | "archived"
  version: string
  isDefault: boolean
  createdBy: string
  createdAt: string
  updatedBy: string
  updatedAt: string
  usageCount: number
  avgProcessingTime: string
  successRate: number
  steps: WorkflowStep[]
  triggers: {
    documentTypes: string[]
    departments: string[]
    conditions: any[]
  }
  notifications: {
    onStart: boolean
    onComplete: boolean
    onDelay: boolean
    onError: boolean
    recipients: string[]
  }
  metrics: {
    totalExecutions: number
    avgDuration: string
    completionRate: number
    pendingCount: number
  }
}

interface WorkflowInstance {
  id: string
  workflowId: string
  workflowName: string
  documentId: string
  documentName: string
  documentType: string
  status: "running" | "completed" | "failed" | "paused" | "cancelled"
  currentStep: string
  currentStepName: string
  assignedTo: string[]
  priority: "low" | "normal" | "high" | "urgent"
  startedAt: string
  completedAt?: string
  duration?: string
  progress: number
  nextDeadline?: string
  history: {
    stepId: string
    stepName: string
    action: string
    user: string
    timestamp: string
    comment?: string
    duration: string
  }[]
  department: string
  initiatedBy: string
}

const mockWorkflows: DocumentWorkflow[] = [
  {
    id: "WF-001",
    name: "Sözleşme Onay Süreci",
    description: "İş sözleşmelerinin hukuki inceleme ve yönetim onayı süreci",
    category: "approval",
    status: "active",
    version: "2.1",
    isDefault: true,
    createdBy: "Hukuk Departmanı",
    createdAt: "2023-10-15T09:00:00Z",
    updatedBy: "Fatma Özkan",
    updatedAt: "2024-01-20T14:30:00Z",
    usageCount: 234,
    avgProcessingTime: "3.2 gün",
    successRate: 94.5,
    steps: [
      {
        id: "step1",
        name: "Hukuki İnceleme",
        type: "review",
        position: { x: 100, y: 100 },
        assignees: ["hukuk_team"],
        timeLimit: { duration: 2, unit: "days", escalation: ["hukuk_manager"] },
        nextSteps: ["step2"]
      },
      {
        id: "step2", 
        name: "İK Değerlendirmesi",
        type: "approval",
        position: { x: 300, y: 100 },
        assignees: ["hr_manager"],
        requiredApprovals: 1,
        timeLimit: { duration: 1, unit: "days", escalation: ["hr_director"] },
        nextSteps: ["step3"]
      },
      {
        id: "step3",
        name: "Yönetim Onayı",
        type: "approval", 
        position: { x: 500, y: 100 },
        assignees: ["ceo", "cfo"],
        requiredApprovals: 1,
        nextSteps: []
      }
    ],
    triggers: {
      documentTypes: ["contract", "agreement"],
      departments: ["hr", "legal"],
      conditions: []
    },
    notifications: {
      onStart: true,
      onComplete: true,
      onDelay: true,
      onError: true,
      recipients: ["workflow_admin"]
    },
    metrics: {
      totalExecutions: 234,
      avgDuration: "3.2 gün",
      completionRate: 94.5,
      pendingCount: 12
    }
  },
  {
    id: "WF-002",
    name: "Fatura Onay Workflow",
    description: "Satış faturalarının muhasebe onayı ve arşivleme süreci",
    category: "approval",
    status: "active",
    version: "1.8",
    isDefault: false,
    createdBy: "Muhasebe",
    createdAt: "2023-12-01T10:00:00Z",
    updatedBy: "Ali Kara",
    updatedAt: "2024-01-25T16:45:00Z",
    usageCount: 567,
    avgProcessingTime: "1.5 gün",
    successRate: 98.2,
    steps: [
      {
        id: "step1",
        name: "Doküman Kontrolü",
        type: "review",
        position: { x: 100, y: 100 },
        assignees: ["accounting_clerk"],
        timeLimit: { duration: 4, unit: "hours" },
        nextSteps: ["step2"]
      },
      {
        id: "step2",
        name: "Muhasebe Onayı",
        type: "approval",
        position: { x: 300, y: 100 },
        assignees: ["accounting_manager"],
        requiredApprovals: 1,
        timeLimit: { duration: 1, unit: "days" },
        nextSteps: ["step3"]
      },
      {
        id: "step3",
        name: "Otomatik Arşivleme",
        type: "action",
        position: { x: 500, y: 100 },
        assignees: ["system"],
        actions: [
          { type: "move_folder", params: { target: "approved_invoices" } },
          { type: "update_status", params: { status: "approved" } }
        ],
        nextSteps: []
      }
    ],
    triggers: {
      documentTypes: ["invoice"],
      departments: ["sales", "accounting"],
      conditions: []
    },
    notifications: {
      onStart: false,
      onComplete: true,
      onDelay: true,
      onError: true,
      recipients: ["accounting_team"]
    },
    metrics: {
      totalExecutions: 567,
      avgDuration: "1.5 gün",
      completionRate: 98.2,
      pendingCount: 8
    }
  },
  {
    id: "WF-003",
    name: "Rapor Yayınlama Süreci",
    description: "Departman raporlarının inceleme ve yayınlama workflow'u",
    category: "publishing",
    status: "active",
    version: "1.3",
    isDefault: false,
    createdBy: "Planlama",
    createdAt: "2024-01-01T08:00:00Z",
    updatedBy: "Mehmet Demir",
    updatedAt: "2024-01-28T11:20:00Z",
    usageCount: 89,
    avgProcessingTime: "5.7 gün",
    successRate: 91.0,
    steps: [
      {
        id: "step1",
        name: "İçerik İncelemesi",
        type: "review",
        position: { x: 100, y: 100 },
        assignees: ["content_reviewer"],
        timeLimit: { duration: 2, unit: "days" },
        nextSteps: ["step2"]
      },
      {
        id: "step2",
        name: "Paralel Onaylar",
        type: "parallel",
        position: { x: 300, y: 100 },
        assignees: ["department_manager", "quality_manager"],
        isParallel: true,
        requiredApprovals: 2,
        timeLimit: { duration: 3, unit: "days" },
        nextSteps: ["step3"]
      },
      {
        id: "step3",
        name: "Yayınlama",
        type: "action",
        position: { x: 500, y: 100 },
        assignees: ["publishing_system"],
        actions: [
          { type: "update_status", params: { status: "published" } },
          { type: "notification", params: { recipients: ["all_staff"] } }
        ],
        nextSteps: []
      }
    ],
    triggers: {
      documentTypes: ["report", "presentation"],
      departments: ["management", "planning"],
      conditions: []
    },
    notifications: {
      onStart: true,
      onComplete: true,
      onDelay: true,
      onError: false,
      recipients: ["publishing_team"]
    },
    metrics: {
      totalExecutions: 89,
      avgDuration: "5.7 gün",
      completionRate: 91.0,
      pendingCount: 5
    }
  },
  {
    id: "WF-004",
    name: "Doküman Arşivleme",
    description: "Eski dokümanların otomatik arşivleme ve temizlik süreci",
    category: "archival",
    status: "active",
    version: "1.0",
    isDefault: true,
    createdBy: "IT",
    createdAt: "2024-01-10T09:30:00Z",
    updatedBy: "IT",
    updatedAt: "2024-01-30T15:15:00Z",
    usageCount: 1250,
    avgProcessingTime: "0.5 gün",
    successRate: 99.8,
    steps: [
      {
        id: "step1",
        name: "Süre Kontrolü",
        type: "condition",
        position: { x: 100, y: 100 },
        assignees: ["system"],
        conditions: [
          { field: "lastAccessed", operator: "less_than", value: "90_days" }
        ],
        nextSteps: ["step2"]
      },
      {
        id: "step2",
        name: "Yedekleme",
        type: "action",
        position: { x: 300, y: 100 },
        assignees: ["backup_system"],
        actions: [
          { type: "move_folder", params: { target: "archive_storage" } }
        ],
        nextSteps: ["step3"]
      },
      {
        id: "step3",
        name: "Bildirim",
        type: "notification",
        position: { x: 500, y: 100 },
        assignees: ["system"],
        actions: [
          { type: "email", params: { template: "archival_notice" } }
        ],
        nextSteps: []
      }
    ],
    triggers: {
      documentTypes: ["all"],
      departments: ["all"],
      conditions: [
        { field: "age", operator: "greater_than", value: "90_days" }
      ]
    },
    notifications: {
      onStart: false,
      onComplete: false,
      onDelay: false,
      onError: true,
      recipients: ["it_admin"]
    },
    metrics: {
      totalExecutions: 1250,
      avgDuration: "0.5 gün",
      completionRate: 99.8,
      pendingCount: 0
    }
  }
]

const mockInstances: WorkflowInstance[] = [
  {
    id: "WI-001",
    workflowId: "WF-001",
    workflowName: "Sözleşme Onay Süreci",
    documentId: "DOC-12547",
    documentName: "Yazılım Geliştirici İş Sözleşmesi - Ahmet Yılmaz.docx",
    documentType: "contract",
    status: "running",
    currentStep: "step2",
    currentStepName: "İK Değerlendirmesi",
    assignedTo: ["Fatma Özkan"],
    priority: "normal",
    startedAt: "2024-01-30T10:15:00Z",
    progress: 66,
    nextDeadline: "2024-02-01T17:00:00Z",
    department: "İnsan Kaynakları",
    initiatedBy: "Zeynep Şahin",
    history: [
      {
        stepId: "step1",
        stepName: "Hukuki İnceleme",
        action: "approved",
        user: "Hukuk Uzmanı",
        timestamp: "2024-01-31T14:30:00Z",
        comment: "Hukuki açıdan uygun, İK onayına gönderilebilir",
        duration: "1.2 gün"
      }
    ]
  },
  {
    id: "WI-002", 
    workflowId: "WF-002",
    workflowName: "Fatura Onay Workflow",
    documentId: "DOC-12548",
    documentName: "Satış Faturası #2024-001234.pdf",
    documentType: "invoice",
    status: "completed",
    currentStep: "step3",
    currentStepName: "Otomatik Arşivleme",
    assignedTo: [],
    priority: "normal",
    startedAt: "2024-01-30T08:00:00Z",
    completedAt: "2024-01-31T16:45:00Z",
    duration: "1.4 gün",
    progress: 100,
    department: "Satış",
    initiatedBy: "Can Aksoy",
    history: [
      {
        stepId: "step1",
        stepName: "Doküman Kontrolü",
        action: "approved",
        user: "Muhasebe Uzmanı",
        timestamp: "2024-01-30T12:15:00Z",
        comment: "Fatura bilgileri doğru",
        duration: "4.2 saat"
      },
      {
        stepId: "step2",
        stepName: "Muhasebe Onayı",
        action: "approved",
        user: "Ali Kara",
        timestamp: "2024-01-31T09:30:00Z",
        comment: "Onaylandı",
        duration: "21.2 saat"
      },
      {
        stepId: "step3",
        stepName: "Otomatik Arşivleme",
        action: "completed",
        user: "System",
        timestamp: "2024-01-31T16:45:00Z",
        duration: "7.25 saat"
      }
    ]
  },
  {
    id: "WI-003",
    workflowId: "WF-001",
    workflowName: "Sözleşme Onay Süreci",
    documentId: "DOC-12549",
    documentName: "Proje Yöneticisi İş Sözleşmesi - Ayşe Demir.docx",
    documentType: "contract",
    status: "failed",
    currentStep: "step2",
    currentStepName: "İK Değerlendirmesi",
    assignedTo: ["Fatma Özkan"],
    priority: "high",
    startedAt: "2024-01-28T14:20:00Z",
    progress: 33,
    nextDeadline: "2024-01-30T17:00:00Z",
    department: "İnsan Kaynakları",
    initiatedBy: "Mehmet Can",
    history: [
      {
        stepId: "step1",
        stepName: "Hukuki İnceleme",
        action: "rejected",
        user: "Hukuk Uzmanı",
        timestamp: "2024-01-29T16:45:00Z",
        comment: "Maaş kısmında düzeltme gerekli, standart format kullanılmalı",
        duration: "1.1 gün"
      }
    ]
  },
  {
    id: "WI-004",
    workflowId: "WF-003",
    workflowName: "Rapor Yayınlama Süreci",
    documentId: "DOC-12550",
    documentName: "2024 Q1 Satış Performans Raporu.pptx",
    documentType: "report",
    status: "running",
    currentStep: "step2",
    currentStepName: "Paralel Onaylar",
    assignedTo: ["Departman Müdürü", "Kalite Müdürü"],
    priority: "high",
    startedAt: "2024-01-29T09:00:00Z",
    progress: 50,
    nextDeadline: "2024-02-02T17:00:00Z",
    department: "Satış",
    initiatedBy: "Planlama Uzmanı",
    history: [
      {
        stepId: "step1",
        stepName: "İçerik İncelemesi",
        action: "approved",
        user: "İçerik Uzmanı",
        timestamp: "2024-01-30T15:20:00Z",
        comment: "İçerik kaliteli ve tutarlı",
        duration: "1.3 gün"
      }
    ]
  },
  {
    id: "WI-005",
    workflowId: "WF-002",
    workflowName: "Fatura Onay Workflow",
    documentId: "DOC-12551",
    documentName: "Satış Faturası #2024-001235.pdf",
    documentType: "invoice",
    status: "paused",
    currentStep: "step1",
    currentStepName: "Doküman Kontrolü",
    assignedTo: ["Muhasebe Uzmanı"],
    priority: "low",
    startedAt: "2024-01-31T11:30:00Z",
    progress: 0,
    department: "Satış",
    initiatedBy: "Satış Uzmanı",
    history: []
  }
]

const getStepIcon = (type: string) => {
  switch (type) {
    case 'approval':
      return <CheckSquare className="h-4 w-4 text-green-600" />
    case 'review':
      return <Eye className="h-4 w-4 text-blue-600" />
    case 'notification':
      return <Bell className="h-4 w-4 text-orange-600" />
    case 'condition':
      return <Diamond className="h-4 w-4 text-purple-600" />
    case 'action':
      return <Zap className="h-4 w-4 text-yellow-600" />
    case 'parallel':
      return <GitMerge className="h-4 w-4 text-indigo-600" />
    case 'wait':
      return <Timer className="h-4 w-4 text-gray-600" />
    default:
      return <Circle className="h-4 w-4 text-gray-600" />
  }
}

const getCategoryBadge = (category: string) => {
  const colors = {
    approval: "bg-green-100 text-green-800",
    review: "bg-blue-100 text-blue-800",
    publishing: "bg-purple-100 text-purple-800",
    archival: "bg-gray-100 text-gray-800",
    collaboration: "bg-orange-100 text-orange-800"
  }
  
  const categoryNames = {
    approval: "Onay",
    review: "İnceleme", 
    publishing: "Yayınlama",
    archival: "Arşivleme",
    collaboration: "İşbirliği"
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
      return <Badge className="bg-green-100 text-green-800">Aktif</Badge>
    case "draft":
      return <Badge variant="outline" className="bg-yellow-100 text-yellow-800">Taslak</Badge>
    case "paused":
      return <Badge className="bg-orange-100 text-orange-800">Duraklatıldı</Badge>
    case "archived":
      return <Badge variant="secondary">Arşivlendi</Badge>
    default:
      return <Badge variant="outline">Bilinmiyor</Badge>
  }
}

const getInstanceStatusBadge = (status: string) => {
  switch (status) {
    case "running":
      return <Badge className="bg-blue-100 text-blue-800">Çalışıyor</Badge>
    case "completed":
      return <Badge className="bg-green-100 text-green-800">Tamamlandı</Badge>
    case "failed":
      return <Badge variant="destructive">Başarısız</Badge>
    case "paused":
      return <Badge className="bg-orange-100 text-orange-800">Duraklatıldı</Badge>
    case "cancelled":
      return <Badge variant="secondary">İptal Edildi</Badge>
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

export default function DocumentWorkflowPage() {
  const [activeTab, setActiveTab] = useState<"workflows" | "instances" | "builder" | "analytics">("workflows")
  const [selectedWorkflow, setSelectedWorkflow] = useState<DocumentWorkflow | null>(null)
  const [selectedInstance, setSelectedInstance] = useState<WorkflowInstance | null>(null)
  const [isWorkflowDialogOpen, setIsWorkflowDialogOpen] = useState(false)
  const [isInstanceDialogOpen, setIsInstanceDialogOpen] = useState(false)
  const [isBuilderDialogOpen, setIsBuilderDialogOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedInstanceStatus, setSelectedInstanceStatus] = useState<string>("all")
  const [selectedPriority, setSelectedPriority] = useState<string>("all")

  const filteredWorkflows = mockWorkflows.filter(workflow => {
    const matchesSearch = workflow.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         workflow.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === "all" || workflow.category === selectedCategory
    const matchesStatus = selectedStatus === "all" || workflow.status === selectedStatus
    return matchesSearch && matchesCategory && matchesStatus
  })

  const filteredInstances = mockInstances.filter(instance => {
    const matchesSearch = instance.workflowName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         instance.documentName.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = selectedInstanceStatus === "all" || instance.status === selectedInstanceStatus
    const matchesPriority = selectedPriority === "all" || instance.priority === selectedPriority
    return matchesSearch && matchesStatus && matchesPriority
  })

  const runningInstances = mockInstances.filter(i => i.status === "running")
  const completedInstances = mockInstances.filter(i => i.status === "completed")
  const failedInstances = mockInstances.filter(i => i.status === "failed")

  const handleWorkflowView = (workflow: DocumentWorkflow) => {
    setSelectedWorkflow(workflow)
    setIsWorkflowDialogOpen(true)
  }

  const handleInstanceView = (instance: WorkflowInstance) => {
    setSelectedInstance(instance)
    setIsInstanceDialogOpen(true)
  }

  const handleCreateWorkflow = () => {
    setIsBuilderDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Doküman Workflow</h1>
          <p className="text-gray-600 mt-1">
            Doküman onay süreçleri, workflow tasarımı ve süreç yönetimi
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Yenile
          </Button>
          <Button variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            Workflow İçe Aktar
          </Button>
          <Button onClick={handleCreateWorkflow}>
            <Plus className="h-4 w-4 mr-2" />
            Yeni Workflow
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Workflow className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{mockWorkflows.length}</p>
                <p className="text-sm text-gray-600">Aktif Workflow</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Activity className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{runningInstances.length}</p>
                <p className="text-sm text-gray-600">Çalışan Süreçler</p>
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
                <p className="text-2xl font-bold text-gray-900">
                  {runningInstances.filter(i => i.nextDeadline && new Date(i.nextDeadline) < new Date()).length}
                </p>
                <p className="text-sm text-gray-600">Geciken Süreçler</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {(mockWorkflows.reduce((sum, w) => sum + w.successRate, 0) / mockWorkflows.length).toFixed(1)}%
                </p>
                <p className="text-sm text-gray-600">Ortalama Başarı</p>
              </div>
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
                placeholder="Workflow veya doküman ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64"
              />
            </div>
            
            {activeTab === "workflows" && (
              <>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tüm Kategoriler</SelectItem>
                    <SelectItem value="approval">Onay</SelectItem>
                    <SelectItem value="review">İnceleme</SelectItem>
                    <SelectItem value="publishing">Yayınlama</SelectItem>
                    <SelectItem value="archival">Arşivleme</SelectItem>
                    <SelectItem value="collaboration">İşbirliği</SelectItem>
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
                    <SelectItem value="paused">Duraklatıldı</SelectItem>
                    <SelectItem value="archived">Arşivlendi</SelectItem>
                  </SelectContent>
                </Select>
              </>
            )}

            {activeTab === "instances" && (
              <>
                <Select value={selectedInstanceStatus} onValueChange={setSelectedInstanceStatus}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Süreç Durumu" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tüm Durumlar</SelectItem>
                    <SelectItem value="running">Çalışıyor</SelectItem>
                    <SelectItem value="completed">Tamamlandı</SelectItem>
                    <SelectItem value="failed">Başarısız</SelectItem>
                    <SelectItem value="paused">Duraklatıldı</SelectItem>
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
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "workflows" | "instances" | "builder" | "analytics")}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="workflows">Workflow Şablonları ({filteredWorkflows.length})</TabsTrigger>
          <TabsTrigger value="instances">Çalışan Süreçler ({filteredInstances.length})</TabsTrigger>
          <TabsTrigger value="builder">Workflow Tasarımcısı</TabsTrigger>
          <TabsTrigger value="analytics">Süreç Analizi</TabsTrigger>
        </TabsList>

        <TabsContent value="workflows" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWorkflows.map((workflow) => (
              <Card key={workflow.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader className="pb-3" onClick={() => handleWorkflowView(workflow)}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Workflow className="h-5 w-5 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-lg truncate">{workflow.name}</CardTitle>
                        <CardDescription className="text-sm">
                          v{workflow.version} • {workflow.steps.length} adım
                        </CardDescription>
                      </div>
                    </div>
                    {workflow.isDefault && (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    )}
                  </div>
                  
                  <div className="flex flex-wrap gap-1 mt-2">
                    {getCategoryBadge(workflow.category)}
                    {getStatusBadge(workflow.status)}
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-3">
                    <p className="text-sm text-gray-600 line-clamp-2">{workflow.description}</p>
                    
                    <div className="grid grid-cols-2 gap-4 text-xs text-gray-500">
                      <div className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        <span>{workflow.usageCount} kullanım</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span>{workflow.avgProcessingTime}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Target className="h-3 w-3" />
                        <span>%{workflow.successRate} başarı</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Activity className="h-3 w-3" />
                        <span>{workflow.metrics.pendingCount} bekleyen</span>
                      </div>
                    </div>
                    
                    <div className="text-xs text-gray-500">
                      <div className="flex items-center gap-1 mb-1">
                        <User className="h-3 w-3" />
                        <span>{workflow.createdBy}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        <span>{new Date(workflow.updatedAt).toLocaleDateString('tr-TR')}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-4 pt-3 border-t">
                    <Button size="sm" className="flex-1">
                      <Play className="h-3 w-3 mr-1" />
                      Başlat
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
        </TabsContent>

        <TabsContent value="instances" className="space-y-6">
          <div className="space-y-4">
            {filteredInstances.map((instance) => (
              <Card key={instance.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <FileText className="h-5 w-5 text-gray-400" />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium truncate">{instance.documentName}</h3>
                          <p className="text-sm text-gray-600">{instance.workflowName}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {getInstanceStatusBadge(instance.status)}
                          {getPriorityBadge(instance.priority)}
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span>Adım: {instance.currentStepName}</span>
                          <span>Atanan: {instance.assignedTo.join(", ") || "Sistem"}</span>
                          <span>{instance.department}</span>
                        </div>
                        {instance.nextDeadline && (
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <Clock className="h-4 w-4" />
                            <span>{new Date(instance.nextDeadline).toLocaleString('tr-TR')}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                        <div 
                          className={`h-2 rounded-full ${
                            instance.status === 'completed' ? 'bg-green-600' :
                            instance.status === 'failed' ? 'bg-red-600' :
                            instance.status === 'paused' ? 'bg-orange-600' :
                            'bg-blue-600'
                          }`}
                          style={{ width: `${instance.progress}%` }}
                        ></div>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm text-gray-500">
                        <div className="flex items-center gap-4">
                          <span>Başlatan: {instance.initiatedBy}</span>
                          <span>{new Date(instance.startedAt).toLocaleString('tr-TR')}</span>
                        </div>
                        {instance.duration && (
                          <span>Süre: {instance.duration}</span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 ml-4">
                      <Button size="sm" variant="outline" onClick={() => handleInstanceView(instance)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      {instance.status === 'running' && (
                        <>
                          <Button size="sm" variant="outline">
                            <Pause className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline">
                            <FastForward className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                      {instance.status === 'paused' && (
                        <Button size="sm" variant="outline">
                          <Play className="h-4 w-4" />
                        </Button>
                      )}
                      {instance.status === 'failed' && (
                        <Button size="sm" variant="outline">
                          <RotateCcw className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="builder" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Network className="h-5 w-5" />
                Workflow Tasarımcısı
              </CardTitle>
              <CardDescription>
                Drag-and-drop ile görsel workflow tasarımı
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-16">
                <Network className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-900 mb-2">Görsel Workflow Editörü</p>
                <p className="text-gray-600 mb-6">
                  Sürükle-bırak ile karmaşık doküman onay süreçleri tasarlayın
                </p>
                <div className="flex items-center justify-center gap-4">
                  <Button size="lg">
                    <Plus className="h-5 w-5 mr-2" />
                    Boş Workflow Oluştur
                  </Button>
                  <Button size="lg" variant="outline">
                    <Copy className="h-5 w-5 mr-2" />
                    Şablondan Başla
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>En Çok Kullanılan Workflow'lar</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockWorkflows
                    .sort((a, b) => b.usageCount - a.usageCount)
                    .slice(0, 5)
                    .map((workflow, index) => (
                    <div key={workflow.id} className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-bold text-blue-600">{index + 1}</span>
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{workflow.name}</p>
                        <p className="text-sm text-gray-600">{workflow.usageCount} kullanım</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500">%{workflow.successRate}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Süreç Performansı</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Tamamlanan Süreçler</span>
                    <span className="font-bold">{completedInstances.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Başarısız Süreçler</span>
                    <span className="font-bold text-red-600">{failedInstances.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Ortalama Tamamlanma</span>
                    <span className="font-bold">2.8 gün</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Genel Başarı Oranı</span>
                    <span className="font-bold text-green-600">
                      {((completedInstances.length / mockInstances.length) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Kategori Dağılımı</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {["approval", "review", "publishing", "archival", "collaboration"].map(category => {
                    const count = mockWorkflows.filter(w => w.category === category).length
                    const percentage = count > 0 ? (count / mockWorkflows.length) * 100 : 0
                    return (
                      <div key={category} className="text-center">
                        <div className="w-16 h-16 mx-auto mb-2 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-lg font-bold text-blue-600">{count}</span>
                        </div>
                        <p className="text-sm font-medium capitalize">
                          {category === 'approval' ? 'Onay' :
                           category === 'review' ? 'İnceleme' :
                           category === 'publishing' ? 'Yayınlama' :
                           category === 'archival' ? 'Arşivleme' :
                           'İşbirliği'}
                        </p>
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

      {/* Workflow Detail Dialog */}
      <Dialog open={isWorkflowDialogOpen} onOpenChange={setIsWorkflowDialogOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Workflow className="h-5 w-5" />
              {selectedWorkflow?.name}
            </DialogTitle>
            <DialogDescription>
              {selectedWorkflow?.description}
            </DialogDescription>
          </DialogHeader>
          
          {selectedWorkflow && (
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Kategori</Label>
                    <div className="mt-1">{getCategoryBadge(selectedWorkflow.category)}</div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Durum</Label>
                    <div className="mt-1">{getStatusBadge(selectedWorkflow.status)}</div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Versiyon</Label>
                    <p className="text-sm">v{selectedWorkflow.version}</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Kullanım Sayısı</Label>
                    <p className="text-sm">{selectedWorkflow.usageCount}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Ortalama Süre</Label>
                    <p className="text-sm">{selectedWorkflow.avgProcessingTime}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Başarı Oranı</Label>
                    <p className="text-sm">%{selectedWorkflow.successRate}</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Oluşturan</Label>
                    <p className="text-sm">{selectedWorkflow.createdBy}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Son Güncelleme</Label>
                    <p className="text-sm">{new Date(selectedWorkflow.updatedAt).toLocaleString('tr-TR')}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Varsayılan</Label>
                    <p className="text-sm">{selectedWorkflow.isDefault ? "Evet" : "Hayır"}</p>
                  </div>
                </div>
              </div>
              
              <div>
                <Label className="text-sm font-medium text-gray-600 mb-3 block">Workflow Adımları</Label>
                <div className="border rounded-lg p-4 bg-gray-50">
                  <div className="space-y-3">
                    {selectedWorkflow.steps.map((step, index) => (
                      <div key={step.id} className="flex items-center gap-3 p-3 bg-white rounded border">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-bold text-blue-600">{index + 1}</span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            {getStepIcon(step.type)}
                            <span className="font-medium">{step.name}</span>
                            <Badge variant="outline" className="text-xs capitalize">{step.type}</Badge>
                          </div>
                          <div className="text-sm text-gray-600">
                            <p>Atananlar: {step.assignees.join(", ")}</p>
                            {step.timeLimit && (
                              <p>Süre limiti: {step.timeLimit.duration} {step.timeLimit.unit}</p>
                            )}
                            {step.requiredApprovals && (
                              <p>Gerekli onay: {step.requiredApprovals}</p>
                            )}
                          </div>
                        </div>
                        {step.nextSteps.length > 0 && (
                          <ArrowRight className="h-4 w-4 text-gray-400" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label className="text-sm font-medium text-gray-600 mb-2 block">Tetikleyiciler</Label>
                  <div className="text-sm space-y-1">
                    <p>Doküman türleri: {selectedWorkflow.triggers.documentTypes.join(", ")}</p>
                    <p>Departmanlar: {selectedWorkflow.triggers.departments.join(", ")}</p>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600 mb-2 block">Bildirimler</Label>
                  <div className="text-sm space-y-1">
                    <p>Başlangıçta: {selectedWorkflow.notifications.onStart ? "Evet" : "Hayır"}</p>
                    <p>Tamamlandığında: {selectedWorkflow.notifications.onComplete ? "Evet" : "Hayır"}</p>
                    <p>Gecikme durumunda: {selectedWorkflow.notifications.onDelay ? "Evet" : "Hayır"}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsWorkflowDialogOpen(false)}>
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
              <Play className="h-4 w-4 mr-2" />
              Workflow Başlat
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Instance Detail Dialog */}
      <Dialog open={isInstanceDialogOpen} onOpenChange={setIsInstanceDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              {selectedInstance?.documentName}
            </DialogTitle>
            <DialogDescription>
              {selectedInstance?.workflowName} - Süreç ID: {selectedInstance?.id}
            </DialogDescription>
          </DialogHeader>
          
          {selectedInstance && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Durum</Label>
                    <div className="mt-1">{getInstanceStatusBadge(selectedInstance.status)}</div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Öncelik</Label>
                    <div className="mt-1">{getPriorityBadge(selectedInstance.priority)}</div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">İlerleme</Label>
                    <div className="mt-1">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${selectedInstance.progress}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-600">{selectedInstance.progress}%</span>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Mevcut Adım</Label>
                    <p className="text-sm">{selectedInstance.currentStepName}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Atanan</Label>
                    <p className="text-sm">{selectedInstance.assignedTo.join(", ") || "Sistem"}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Departman</Label>
                    <p className="text-sm">{selectedInstance.department}</p>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label className="text-sm font-medium text-gray-600">Başlangıç</Label>
                  <p className="text-sm">{new Date(selectedInstance.startedAt).toLocaleString('tr-TR')}</p>
                  <p className="text-xs text-gray-500">Başlatan: {selectedInstance.initiatedBy}</p>
                </div>
                <div>
                  {selectedInstance.completedAt ? (
                    <>
                      <Label className="text-sm font-medium text-gray-600">Tamamlanma</Label>
                      <p className="text-sm">{new Date(selectedInstance.completedAt).toLocaleString('tr-TR')}</p>
                      <p className="text-xs text-gray-500">Toplam süre: {selectedInstance.duration}</p>
                    </>
                  ) : selectedInstance.nextDeadline ? (
                    <>
                      <Label className="text-sm font-medium text-gray-600">Sonraki Deadline</Label>
                      <p className="text-sm">{new Date(selectedInstance.nextDeadline).toLocaleString('tr-TR')}</p>
                    </>
                  ) : null}
                </div>
              </div>
              
              <div>
                <Label className="text-sm font-medium text-gray-600 mb-3 block">Süreç Geçmişi</Label>
                <div className="border rounded-lg p-4 bg-gray-50 max-h-64 overflow-y-auto">
                  <div className="space-y-3">
                    {selectedInstance.history.length > 0 ? (
                      selectedInstance.history.map((entry, index) => (
                        <div key={index} className="flex items-start gap-3 p-3 bg-white rounded border">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            {entry.action === 'approved' ? (
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            ) : entry.action === 'rejected' ? (
                              <XCircle className="h-4 w-4 text-red-600" />
                            ) : (
                              <Clock className="h-4 w-4 text-blue-600" />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-medium">{entry.stepName}</span>
                              <span className="text-xs text-gray-500">{entry.duration}</span>
                            </div>
                            <p className="text-sm text-gray-600 mb-1">
                              {entry.action === 'approved' ? 'Onaylandı' :
                               entry.action === 'rejected' ? 'Reddedildi' :
                               entry.action === 'completed' ? 'Tamamlandı' : entry.action}
                              {" - " + entry.user}
                            </p>
                            {entry.comment && (
                              <p className="text-sm text-gray-500 italic">"{entry.comment}"</p>
                            )}
                            <p className="text-xs text-gray-400 mt-1">
                              {new Date(entry.timestamp).toLocaleString('tr-TR')}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-center text-gray-500 py-4">Henüz işlem geçmişi bulunmuyor</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsInstanceDialogOpen(false)}>
              Kapat
            </Button>
            {selectedInstance?.status === 'running' && (
              <>
                <Button variant="outline">
                  <Pause className="h-4 w-4 mr-2" />
                  Duraklat
                </Button>
                <Button variant="outline">
                  <FastForward className="h-4 w-4 mr-2" />
                  İlerlet
                </Button>
              </>
            )}
            {selectedInstance?.status === 'failed' && (
              <Button>
                <RotateCcw className="h-4 w-4 mr-2" />
                Yeniden Başlat
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Workflow Builder Dialog */}
      <Dialog open={isBuilderDialogOpen} onOpenChange={setIsBuilderDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Yeni Workflow Oluştur</DialogTitle>
            <DialogDescription>
              Doküman onay süreci workflow'u tasarlayın
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Workflow Adı</Label>
                <Input placeholder="Workflow adını girin..." />
              </div>
              
              <div className="space-y-2">
                <Label>Kategori</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Kategori seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="approval">Onay</SelectItem>
                    <SelectItem value="review">İnceleme</SelectItem>
                    <SelectItem value="publishing">Yayınlama</SelectItem>
                    <SelectItem value="archival">Arşivleme</SelectItem>
                    <SelectItem value="collaboration">İşbirliği</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Açıklama</Label>
              <Textarea placeholder="Workflow açıklaması..." />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Doküman Türleri</Label>
                <Input placeholder="contract, invoice, report..." />
              </div>
              
              <div className="space-y-2">
                <Label>Hedef Departmanlar</Label>
                <Input placeholder="hr, legal, accounting..." />
              </div>
            </div>
            
            <div className="space-y-3">
              <Label>Bildirim Ayarları</Label>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Switch id="notify-start" />
                  <Label htmlFor="notify-start">Başlangıçta bildir</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch id="notify-complete" />
                  <Label htmlFor="notify-complete">Tamamlandığında bildir</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch id="notify-delay" />
                  <Label htmlFor="notify-delay">Gecikme durumunda bildir</Label>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch id="default-workflow" />
              <Label htmlFor="default-workflow">Varsayılan workflow yap</Label>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsBuilderDialogOpen(false)}>
              İptal
            </Button>
            <Button>
              <Save className="h-4 w-4 mr-2" />
              Workflow Oluştur
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}