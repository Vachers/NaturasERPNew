"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Progress } from "@/components/ui/progress"
import { 
  HardDrive,
  Save,
  RefreshCw,
  Download,
  Upload,
  Trash2,
  Archive,
  Database,
  Cloud,
  Server,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Play,
  Pause,
  StopCircle,
  RotateCcw,
  Settings,
  Info,
  FileText,
  Folder,
  FolderOpen,
  File,
  Image,
  Video,
  Music,
  Package,
  Zap,
  Shield,
  Lock,
  Key,
  Eye,
  EyeOff,
  Plus,
  Minus,
  Edit,
  Copy,
  Link,
  ExternalLink,
  Search,
  Filter,
  MoreVertical,
  Activity,
  BarChart,
  PieChart,
  TrendingUp,
  TrendingDown,
  Target,
  Award,
  Star,
  Flag,
  Tag,
  Users,
  User,
  Building,
  Globe,
  Wifi,
  Smartphone,
  Monitor,
  Cpu,
  Network,
  Router,
  Code,
  Terminal,
  Command,
  GitBranch,
  Layers,
  Grid,
  List,
  Table,
  Maximize,
  Minimize,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  AlertCircle,
  HelpCircle,
  MessageCircle,
  Mail,
  Phone,
  MapPin,
  Home,
  Briefcase,
  CreditCard,
  DollarSign,
  Percent,
  Hash,
  AtSign,
  BookOpen,
  GraduationCap,
  Heart,
  ThumbsUp,
  Share2,
  Send,
  Bell,
  BellOff,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Camera,
  CameraOff,
  Printer,
  Headphones,
  Speaker,
  Battery,
  BatteryCharging,
  BatteryLow,
  Lightbulb,
  Sun,
  Moon,
  CloudRain,
  CloudSnow,
  Umbrella,
  Thermometer,
  Gauge,
  Compass,
  Navigation,
  Map,
  Route,
  Car,
  Plane,
  Train,
  Bus,
  Bike,
  Ship,
  Rocket,
  Store,
  Factory,
  School,
  Hospital,
  Library,
  Theater,
  Tv,
  Radio,
  MousePointer,
  Keyboard,
  Mouse,
  Gamepad2,
  Joystick
} from "lucide-react"

interface BackupRecord {
  id: string
  name: string
  type: "full" | "incremental" | "differential" | "partial"
  status: "completed" | "in_progress" | "failed" | "scheduled" | "cancelled"
  created_at: string
  completed_at?: string
  size: number
  duration?: number
  location: string
  storage_type: "local" | "cloud" | "ftp" | "external"
  encryption: boolean
  compression: boolean
  retention_days: number
  expiry_date: string
  checksum: string
  description?: string
  error_message?: string
  progress?: number
  tables_count: number
  files_count: number
  created_by: string
  verified: boolean
  restoration_tested: boolean
  auto_generated: boolean
  schedule_id?: string
}

interface BackupSchedule {
  id: string
  name: string
  description: string
  enabled: boolean
  frequency: "hourly" | "daily" | "weekly" | "monthly"
  frequency_details: {
    hour?: number
    day_of_week?: number
    day_of_month?: number
    time: string
  }
  type: "full" | "incremental" | "differential"
  retention_days: number
  storage_location: string
  storage_type: "local" | "cloud" | "ftp"
  encryption: boolean
  compression: boolean
  include_files: boolean
  exclude_tables?: string[]
  notification_email?: string
  webhook_url?: string
  next_run: string
  last_run?: string
  last_status?: "success" | "failure" | "running"
  run_count: number
  success_count: number
  failure_count: number
  created_at: string
  updated_at: string
  created_by: string
}

interface StorageLocation {
  id: string
  name: string
  type: "local" | "aws_s3" | "azure_blob" | "google_cloud" | "ftp" | "sftp"
  status: "active" | "inactive" | "error"
  config: Record<string, any>
  total_space?: number
  used_space?: number
  available_space?: number
  last_sync?: string
  error_message?: string
  created_at: string
  updated_at: string
}

interface RestorePoint {
  id: string
  backup_id: string
  name: string
  description: string
  created_at: string
  tables_restored: string[]
  files_restored: string[]
  status: "completed" | "partial" | "failed"
  duration: number
  restored_by: string
  rollback_available: boolean
}

const mockBackupRecords: BackupRecord[] = [
  {
    id: "backup_001",
    name: "Daily Full Backup - 31 Ocak 2024",
    type: "full",
    status: "completed",
    created_at: "2024-01-31T02:00:00Z",
    completed_at: "2024-01-31T02:47:23Z",
    size: 2840576000, // 2.84 GB
    duration: 2843, // 47 minutes 23 seconds
    location: "/backups/daily/paretoerp_20240131_020000.sql.gz",
    storage_type: "local",
    encryption: true,
    compression: true,
    retention_days: 30,
    expiry_date: "2024-03-02T02:00:00Z",
    checksum: "sha256:a1b2c3d4e5f6...",
    description: "Otomatik günlük tam yedek",
    tables_count: 47,
    files_count: 1248,
    created_by: "System Scheduler",
    verified: true,
    restoration_tested: true,
    auto_generated: true,
    schedule_id: "sched_daily_full"
  },
  {
    id: "backup_002",
    name: "Incremental Backup - 30 Ocak 2024",
    type: "incremental",
    status: "completed",
    created_at: "2024-01-30T14:30:00Z",
    completed_at: "2024-01-30T14:37:15Z",
    size: 245760000, // 245 MB
    duration: 435, // 7 minutes 15 seconds
    location: "/backups/incremental/paretoerp_20240130_143000.sql.gz",
    storage_type: "cloud",
    encryption: true,
    compression: true,
    retention_days: 14,
    expiry_date: "2024-02-13T14:30:00Z",
    checksum: "sha256:f6e5d4c3b2a1...",
    description: "Artımlı değişiklik yedeklemesi",
    tables_count: 23,
    files_count: 89,
    created_by: "System Scheduler",
    verified: true,
    restoration_tested: false,
    auto_generated: true,
    schedule_id: "sched_incremental"
  },
  {
    id: "backup_003",
    name: "Manuel Yedek - Sistem Güncellemesi Öncesi",
    type: "full",
    status: "completed",
    created_at: "2024-01-29T16:45:00Z",
    completed_at: "2024-01-29T17:23:18Z",
    size: 3124736000, // 3.12 GB
    duration: 2298, // 38 minutes 18 seconds
    location: "/backups/manual/paretoerp_pre_update_20240129.sql.gz",
    storage_type: "local",
    encryption: true,
    compression: true,
    retention_days: 90,
    expiry_date: "2024-04-28T16:45:00Z",
    checksum: "sha256:9876543210ab...",
    description: "Sistem güncellemesi öncesi güvenlik yedeklemesi",
    tables_count: 47,
    files_count: 1289,
    created_by: "Sistem Yöneticisi",
    verified: true,
    restoration_tested: false,
    auto_generated: false
  },
  {
    id: "backup_004",
    name: "Weekly Differential - 28 Ocak 2024",
    type: "differential",
    status: "failed",
    created_at: "2024-01-28T03:00:00Z",
    size: 0,
    location: "/backups/weekly/paretoerp_20240128_030000.sql.gz",
    storage_type: "cloud",
    encryption: true,
    compression: true,
    retention_days: 60,
    expiry_date: "2024-03-29T03:00:00Z",
    checksum: "",
    error_message: "Cloud storage connection timeout",
    description: "Haftalık fark yedeklemesi",
    tables_count: 0,
    files_count: 0,
    created_by: "System Scheduler",
    verified: false,
    restoration_tested: false,
    auto_generated: true,
    schedule_id: "sched_weekly_diff"
  },
  {
    id: "backup_005",
    name: "Partial Backup - User Data Only",
    type: "partial",
    status: "in_progress",
    created_at: "2024-01-31T15:20:00Z",
    size: 0,
    progress: 67,
    location: "/backups/partial/paretoerp_users_20240131_152000.sql.gz",
    storage_type: "local",
    encryption: true,
    compression: true,
    retention_days: 7,
    expiry_date: "2024-02-07T15:20:00Z",
    checksum: "",
    description: "Sadece kullanıcı verilerinin yedeklenmesi",
    tables_count: 8,
    files_count: 0,
    created_by: "Veri Analisti",
    verified: false,
    restoration_tested: false,
    auto_generated: false
  }
]

const mockBackupSchedules: BackupSchedule[] = [
  {
    id: "sched_daily_full",
    name: "Günlük Tam Yedek",
    description: "Her gün 02:00'da tam sistem yedeklemesi",
    enabled: true,
    frequency: "daily",
    frequency_details: { time: "02:00" },
    type: "full",
    retention_days: 30,
    storage_location: "/backups/daily/",
    storage_type: "local",
    encryption: true,
    compression: true,
    include_files: true,
    notification_email: "admin@paretoerp.com",
    next_run: "2024-02-01T02:00:00Z",
    last_run: "2024-01-31T02:00:00Z",
    last_status: "success",
    run_count: 365,
    success_count: 362,
    failure_count: 3,
    created_at: "2023-01-01T00:00:00Z",
    updated_at: "2024-01-15T10:30:00Z",
    created_by: "Sistem Yöneticisi"
  },
  {
    id: "sched_incremental",
    name: "Artımlı Yedekleme",
    description: "Her 6 saatte bir artımlı yedekleme",
    enabled: true,
    frequency: "hourly",
    frequency_details: { hour: 6, time: "06:00" },
    type: "incremental",
    retention_days: 14,
    storage_location: "s3://paretoerp-backups/incremental/",
    storage_type: "cloud",
    encryption: true,
    compression: true,
    include_files: false,
    exclude_tables: ["audit_logs", "session_data"],
    webhook_url: "https://paretoerp.com/webhook/backup",
    next_run: "2024-01-31T18:00:00Z",
    last_run: "2024-01-31T12:00:00Z",
    last_status: "success",
    run_count: 1460,
    success_count: 1445,
    failure_count: 15,
    created_at: "2023-01-01T00:00:00Z",
    updated_at: "2024-01-20T14:15:00Z",
    created_by: "DevOps Engineer"
  }
]

const mockStorageLocations: StorageLocation[] = [
  {
    id: "storage_local",
    name: "Yerel Depolama",
    type: "local",
    status: "active",
    config: { path: "/var/backups/paretoerp" },
    total_space: 1099511627776, // 1 TB
    used_space: 524288000000, // 524 GB
    available_space: 575223627776, // 576 GB
    created_at: "2023-01-01T00:00:00Z",
    updated_at: "2024-01-31T00:00:00Z"
  },
  {
    id: "storage_aws_s3",
    name: "AWS S3 Yedekleme",
    type: "aws_s3",
    status: "active",
    config: {
      bucket: "paretoerp-backups",
      region: "eu-west-1",
      access_key: "AKIA...",
      secret_key: "********"
    },
    total_space: 5497558138880, // 5 TB
    used_space: 2147483648000, // 2 TB
    available_space: 3350074490880, // 3 TB
    last_sync: "2024-01-31T12:00:00Z",
    created_at: "2023-02-15T00:00:00Z",
    updated_at: "2024-01-30T18:30:00Z"
  }
]

const mockRestorePoints: RestorePoint[] = [
  {
    id: "restore_001",
    backup_id: "backup_003",
    name: "Pre-Update Restore - 29 Ocak 2024",
    description: "Sistem güncellemesi geri alma işlemi",
    created_at: "2024-01-30T09:15:00Z",
    tables_restored: ["users", "current_accounts", "transactions", "settings"],
    files_restored: ["config/", "uploads/documents/"],
    status: "completed",
    duration: 1847, // 30 minutes 47 seconds
    restored_by: "Sistem Yöneticisi",
    rollback_available: true
  }
]

const getStatusBadge = (status: string) => {
  switch (status) {
    case "completed":
      return <Badge className="bg-green-100 text-green-800">Tamamlandı</Badge>
    case "in_progress":
      return <Badge className="bg-blue-100 text-blue-800">Devam Ediyor</Badge>
    case "failed":
      return <Badge variant="destructive">Başarısız</Badge>
    case "scheduled":
      return <Badge className="bg-yellow-100 text-yellow-800">Zamanlandı</Badge>
    case "cancelled":
      return <Badge variant="outline">İptal Edildi</Badge>
    default:
      return <Badge variant="outline">Bilinmiyor</Badge>
  }
}

const getTypeBadge = (type: string) => {
  const colors = {
    full: "bg-blue-100 text-blue-800",
    incremental: "bg-green-100 text-green-800",
    differential: "bg-purple-100 text-purple-800",
    partial: "bg-orange-100 text-orange-800"
  }
  
  const typeNames = {
    full: "Tam",
    incremental: "Artımlı",
    differential: "Fark",
    partial: "Kısmi"
  }
  
  return (
    <Badge className={colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800'}>
      {typeNames[type as keyof typeof typeNames] || type}
    </Badge>
  )
}

const getStorageIcon = (type: string) => {
  switch (type) {
    case "local":
      return <HardDrive className="h-5 w-5" />
    case "cloud":
    case "aws_s3":
    case "azure_blob":
    case "google_cloud":
      return <Cloud className="h-5 w-5" />
    case "ftp":
    case "sftp":
      return <Server className="h-5 w-5" />
    default:
      return <Archive className="h-5 w-5" />
  }
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const formatDuration = (seconds: number): string => {
  if (seconds < 60) return `${seconds}s`
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  if (minutes < 60) return `${minutes}m ${remainingSeconds}s`
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  return `${hours}h ${remainingMinutes}m`
}

export default function BackupManagementPage() {
  const [activeTab, setActiveTab] = useState<"backups" | "schedules" | "storage" | "restore" | "settings">("backups")
  const [selectedBackup, setSelectedBackup] = useState<BackupRecord | null>(null)
  const [isCreateBackupOpen, setIsCreateBackupOpen] = useState(false)
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false)
  const [isRestoreDialogOpen, setIsRestoreDialogOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedType, setSelectedType] = useState<string>("all")
  const [selectedStorage, setSelectedStorage] = useState<string>("all")
  const [sortBy, setSortBy] = useState<string>("created_at")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")
  const [isTestingConnection, setIsTestingConnection] = useState<string | null>(null)

  const filteredBackups = mockBackupRecords.filter(backup => {
    const matchesSearch = backup.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         backup.description?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = selectedStatus === "all" || backup.status === selectedStatus
    const matchesType = selectedType === "all" || backup.type === selectedType
    const matchesStorage = selectedStorage === "all" || backup.storage_type === selectedStorage
    return matchesSearch && matchesStatus && matchesType && matchesStorage
  })

  const completedBackups = mockBackupRecords.filter(b => b.status === "completed").length
  const failedBackups = mockBackupRecords.filter(b => b.status === "failed").length
  const inProgressBackups = mockBackupRecords.filter(b => b.status === "in_progress").length
  const totalBackupSize = mockBackupRecords.reduce((sum, b) => sum + b.size, 0)
  const enabledSchedules = mockBackupSchedules.filter(s => s.enabled).length

  const handleCreateBackup = () => {
    setIsCreateBackupOpen(true)
  }

  const handleRestoreBackup = (backup: BackupRecord) => {
    setSelectedBackup(backup)
    setIsRestoreDialogOpen(true)
  }

  const handleTestConnection = async (storageId: string) => {
    setIsTestingConnection(storageId)
    setTimeout(() => {
      setIsTestingConnection(null)
    }, 2000)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Yedekleme Yönetimi</h1>
          <p className="text-gray-600 mt-1">
            Sistem yedekleme, geri yükleme ve depolama yönetimi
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
          <Button onClick={handleCreateBackup}>
            <Save className="h-4 w-4 mr-2" />
            Yeni Yedek
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Archive className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{mockBackupRecords.length}</p>
                <p className="text-sm text-gray-600">Toplam Yedek</p>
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
                <p className="text-2xl font-bold text-gray-900">{completedBackups}</p>
                <p className="text-sm text-gray-600">Başarılı</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <XCircle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{failedBackups}</p>
                <p className="text-sm text-gray-600">Başarısız</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <HardDrive className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{formatFileSize(totalBackupSize)}</p>
                <p className="text-sm text-gray-600">Toplam Boyut</p>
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
                <p className="text-2xl font-bold text-gray-900">{enabledSchedules}</p>
                <p className="text-sm text-gray-600">Aktif Zamanlama</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="backups">Yedekler ({mockBackupRecords.length})</TabsTrigger>
          <TabsTrigger value="schedules">Zamanlamalar ({mockBackupSchedules.length})</TabsTrigger>
          <TabsTrigger value="storage">Depolama ({mockStorageLocations.length})</TabsTrigger>
          <TabsTrigger value="restore">Geri Yükleme ({mockRestorePoints.length})</TabsTrigger>
          <TabsTrigger value="settings">Ayarlar</TabsTrigger>
        </TabsList>

        <TabsContent value="backups" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <Search className="h-4 w-4 text-gray-500" />
                  <Input
                    placeholder="Yedek ara..."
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
                    <SelectItem value="completed">Tamamlandı</SelectItem>
                    <SelectItem value="in_progress">Devam Ediyor</SelectItem>
                    <SelectItem value="failed">Başarısız</SelectItem>
                    <SelectItem value="scheduled">Zamanlandı</SelectItem>
                    <SelectItem value="cancelled">İptal Edildi</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={selectedType} onValueChange={setSelectedType}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Tür" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tüm Türler</SelectItem>
                    <SelectItem value="full">Tam</SelectItem>
                    <SelectItem value="incremental">Artımlı</SelectItem>
                    <SelectItem value="differential">Fark</SelectItem>
                    <SelectItem value="partial">Kısmi</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={selectedStorage} onValueChange={setSelectedStorage}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Depolama" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tüm Depolama</SelectItem>
                    <SelectItem value="local">Yerel</SelectItem>
                    <SelectItem value="cloud">Bulut</SelectItem>
                    <SelectItem value="ftp">FTP</SelectItem>
                    <SelectItem value="external">Harici</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Sırala" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="created_at">Oluşturma Tarihi</SelectItem>
                    <SelectItem value="size">Boyut</SelectItem>
                    <SelectItem value="duration">Süre</SelectItem>
                    <SelectItem value="name">Ad</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Backup List */}
          <div className="space-y-4">
            {filteredBackups.map((backup) => (
              <Card key={backup.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                          {getStorageIcon(backup.storage_type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium truncate">{backup.name}</h3>
                          <p className="text-sm text-gray-600">{backup.description}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {getStatusBadge(backup.status)}
                          {getTypeBadge(backup.type)}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">Boyut:</span>
                          <p className="font-medium">{formatFileSize(backup.size)}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Oluşturma:</span>
                          <p className="font-medium">{new Date(backup.created_at).toLocaleDateString('tr-TR')}</p>
                        </div>
                        {backup.duration && (
                          <div>
                            <span className="text-gray-500">Süre:</span>
                            <p className="font-medium">{formatDuration(backup.duration)}</p>
                          </div>
                        )}
                        <div>
                          <span className="text-gray-500">Tablo:</span>
                          <p className="font-medium">{backup.tables_count}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Dosya:</span>
                          <p className="font-medium">{backup.files_count}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Şifreleme:</span>
                          <p className="font-medium">{backup.encryption ? 'Evet' : 'Hayır'}</p>
                        </div>
                      </div>

                      {backup.status === "in_progress" && backup.progress && (
                        <div className="mt-3">
                          <div className="flex items-center justify-between text-sm mb-1">
                            <span>İlerleme</span>
                            <span>{backup.progress}%</span>
                          </div>
                          <Progress value={backup.progress} className="h-2" />
                        </div>
                      )}

                      {backup.error_message && (
                        <div className="mt-3 bg-red-50 border border-red-200 rounded p-2">
                          <p className="text-sm text-red-700">{backup.error_message}</p>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2 ml-4">
                      {backup.verified && <CheckCircle className="h-4 w-4 text-green-600" />}
                      {backup.encryption && <Shield className="h-4 w-4 text-blue-600" />}
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleRestoreBackup(backup)}
                        disabled={backup.status !== "completed"}
                      >
                        <RotateCcw className="h-3 w-3 mr-1" />
                        Geri Yükle
                      </Button>
                      <Button size="sm" variant="outline">
                        <Download className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <MoreVertical className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="schedules" className="space-y-6">
          <div className="space-y-4">
            {mockBackupSchedules.map((schedule) => (
              <Card key={schedule.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                          <Clock className="h-5 w-5 text-purple-600" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-medium">{schedule.name}</h3>
                          <p className="text-sm text-gray-600">{schedule.description}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Switch checked={schedule.enabled} />
                          {getTypeBadge(schedule.type)}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">Sıklık:</span>
                          <p className="font-medium capitalize">{schedule.frequency}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Sonraki Çalışma:</span>
                          <p className="font-medium">{new Date(schedule.next_run).toLocaleString('tr-TR')}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Başarı Oranı:</span>
                          <p className="font-medium">
                            {schedule.run_count > 0 
                              ? `%${Math.round((schedule.success_count / schedule.run_count) * 100)}`
                              : 'N/A'
                            }
                          </p>
                        </div>
                        <div>
                          <span className="text-gray-500">Saklama:</span>
                          <p className="font-medium">{schedule.retention_days} gün</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 ml-4">
                      <Button size="sm" variant="outline">
                        <Play className="h-3 w-3 mr-1" />
                        Çalıştır
                      </Button>
                      <Button size="sm" variant="outline">
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <MoreVertical className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="storage" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockStorageLocations.map((storage) => (
              <Card key={storage.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                        {getStorageIcon(storage.type)}
                      </div>
                      <div>
                        <CardTitle className="text-base">{storage.name}</CardTitle>
                        <p className="text-xs text-gray-500 capitalize">{storage.type}</p>
                      </div>
                    </div>
                    {getStatusBadge(storage.status)}
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  {storage.error_message && (
                    <div className="bg-red-50 border border-red-200 rounded p-2 mb-4">
                      <p className="text-xs text-red-700">{storage.error_message}</p>
                    </div>
                  )}
                  
                  {storage.total_space && (
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-sm">
                        <span>Depolama Kullanımı</span>
                        <span>{Math.round((storage.used_space! / storage.total_space) * 100)}%</span>
                      </div>
                      <Progress value={(storage.used_space! / storage.total_space) * 100} className="h-2" />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>{formatFileSize(storage.used_space!)} kullanılan</span>
                        <span>{formatFileSize(storage.available_space!)} müsait</span>
                      </div>
                    </div>
                  )}
                  
                  <div className="space-y-2 text-xs text-gray-500 mb-4">
                    {storage.last_sync && (
                      <div className="flex justify-between">
                        <span>Son Senkronizasyon:</span>
                        <span>{new Date(storage.last_sync).toLocaleDateString('tr-TR')}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Oluşturulma:</span>
                      <span>{new Date(storage.created_at).toLocaleDateString('tr-TR')}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button 
                      size="sm" 
                      className="flex-1"
                      onClick={() => handleTestConnection(storage.id)}
                      disabled={isTestingConnection === storage.id}
                    >
                      {isTestingConnection === storage.id ? (
                        <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                      ) : (
                        <Zap className="h-3 w-3 mr-1" />
                      )}
                      Test
                    </Button>
                    <Button size="sm" variant="outline">
                      <Settings className="h-3 w-3" />
                    </Button>
                    <Button size="sm" variant="outline">
                      <MoreVertical className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Add Storage Card */}
            <Card className="border-2 border-dashed border-gray-300 hover:border-gray-400 transition-colors cursor-pointer">
              <CardContent className="flex flex-col items-center justify-center h-48 text-gray-500">
                <Plus className="h-8 w-8 mb-2" />
                <p className="font-medium">Yeni Depolama</p>
                <p className="text-sm text-center">Depolama konumu ekleyin</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="restore" className="space-y-6">
          <div className="space-y-4">
            {mockRestorePoints.map((restore) => (
              <Card key={restore.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                          <RotateCcw className="h-5 w-5 text-orange-600" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-medium">{restore.name}</h3>
                          <p className="text-sm text-gray-600">{restore.description}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {getStatusBadge(restore.status)}
                          {restore.rollback_available && (
                            <Badge className="bg-purple-100 text-purple-800">
                              Geri Alınabilir
                            </Badge>
                          )}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">Geri Yükleyen:</span>
                          <p className="font-medium">{restore.restored_by}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Tarih:</span>
                          <p className="font-medium">{new Date(restore.created_at).toLocaleDateString('tr-TR')}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Süre:</span>
                          <p className="font-medium">{formatDuration(restore.duration)}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Tablolar:</span>
                          <p className="font-medium">{restore.tables_restored.length}</p>
                        </div>
                      </div>

                      <div className="mt-3 space-y-2">
                        <div>
                          <Label className="text-xs text-gray-600">Geri Yüklenen Tablolar:</Label>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {restore.tables_restored.slice(0, 5).map((table) => (
                              <Badge key={table} variant="outline" className="text-xs">
                                {table}
                              </Badge>
                            ))}
                            {restore.tables_restored.length > 5 && (
                              <Badge variant="outline" className="text-xs">
                                +{restore.tables_restored.length - 5}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 ml-4">
                      {restore.rollback_available && (
                        <Button size="sm" variant="outline">
                          <RotateCcw className="h-3 w-3 mr-1" />
                          Geri Al
                        </Button>
                      )}
                      <Button size="sm" variant="outline">
                        <Eye className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <MoreVertical className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Genel Yedekleme Ayarları</CardTitle>
                <CardDescription>
                  Sistem yedekleme konfigürasyonu
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="font-medium">Otomatik Yedekleme</Label>
                    <p className="text-sm text-gray-600">Zamanlanmış yedekleme işlemlerini etkinleştir</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="font-medium">Yedekleme Doğrulaması</Label>
                    <p className="text-sm text-gray-600">Oluşturulan yedeklerin bütünlüğünü kontrol et</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="font-medium">Otomatik Temizleme</Label>
                    <p className="text-sm text-gray-600">Süresi dolmuş yedekleri otomatik sil</p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="space-y-2">
                  <Label>Varsayılan Saklama Süresi</Label>
                  <Select defaultValue="30">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7">7 gün</SelectItem>
                      <SelectItem value="14">14 gün</SelectItem>
                      <SelectItem value="30">30 gün</SelectItem>
                      <SelectItem value="60">60 gün</SelectItem>
                      <SelectItem value="90">90 gün</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Bildirim Ayarları</CardTitle>
                <CardDescription>
                  Yedekleme durumu bildirimleri
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="font-medium">E-posta Bildirimleri</Label>
                    <p className="text-sm text-gray-600">Yedekleme durumu için e-posta gönder</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="font-medium">Hata Bildirimleri</Label>
                    <p className="text-sm text-gray-600">Sadece başarısız yedeklemeler için bildirim</p>
                  </div>
                  <Switch />
                </div>

                <div className="space-y-2">
                  <Label>Bildirim E-posta Adresi</Label>
                  <Input type="email" defaultValue="admin@paretoerp.com" />
                </div>

                <div className="space-y-2">
                  <Label>Webhook URL (Opsiyonel)</Label>
                  <Input type="url" placeholder="https://example.com/webhook" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Create Backup Dialog */}
      <Dialog open={isCreateBackupOpen} onOpenChange={setIsCreateBackupOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Yeni Yedek Oluştur</DialogTitle>
            <DialogDescription>
              Manuel yedekleme işlemi başlatın
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Yedek Adı</Label>
              <Input placeholder="Yedek açıklaması..." />
            </div>
            
            <div className="space-y-2">
              <Label>Yedek Türü</Label>
              <Select defaultValue="full">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="full">Tam Yedekleme</SelectItem>
                  <SelectItem value="incremental">Artımlı Yedekleme</SelectItem>
                  <SelectItem value="differential">Fark Yedeklemesi</SelectItem>
                  <SelectItem value="partial">Kısmi Yedekleme</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Depolama Konumu</Label>
              <Select defaultValue="local">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="local">Yerel Depolama</SelectItem>
                  <SelectItem value="aws_s3">AWS S3</SelectItem>
                  <SelectItem value="azure">Azure Blob</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center space-x-2">
                <Switch defaultChecked />
                <Label className="text-sm">Şifreleme</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch defaultChecked />
                <Label className="text-sm">Sıkıştırma</Label>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Saklama Süresi (gün)</Label>
              <Input type="number" defaultValue="30" />
            </div>

            <div className="space-y-2">
              <Label>Açıklama (Opsiyonel)</Label>
              <Textarea placeholder="Yedekleme hakkında notlar..." rows={3} />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateBackupOpen(false)}>
              İptal
            </Button>
            <Button>
              <Save className="h-4 w-4 mr-2" />
              Yedeklemeyi Başlat
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Restore Dialog */}
      <Dialog open={isRestoreDialogOpen} onOpenChange={setIsRestoreDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Yedekten Geri Yükle</DialogTitle>
            <DialogDescription>
              {selectedBackup?.name} yedekinden sistem geri yüklemesi
            </DialogDescription>
          </DialogHeader>
          
          {selectedBackup && (
            <div className="space-y-4">
              <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-600" />
                  <span className="text-sm font-medium text-yellow-900">Uyarı</span>
                </div>
                <p className="text-sm text-yellow-700 mt-1">
                  Bu işlem mevcut verilerin üzerine yazabilir. Devam etmeden önce mevcut sistemi yedeklemeniz önerilir.
                </p>
              </div>

              <div className="space-y-2">
                <Label>Geri Yükleme Türü</Label>
                <Select defaultValue="full">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full">Tam Geri Yükleme</SelectItem>
                    <SelectItem value="selective">Seçili Tablolar</SelectItem>
                    <SelectItem value="structure_only">Sadece Yapı</SelectItem>
                    <SelectItem value="data_only">Sadece Veri</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center space-x-2">
                <Switch />
                <Label className="text-sm">Geri yükleme öncesi otomatik yedek oluştur</Label>
              </div>

              <div className="space-y-2">
                <Label>Geri Yükleme Notları</Label>
                <Textarea placeholder="Bu geri yükleme işlemi hakkında notlar..." rows={3} />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded p-3">
                <h4 className="font-medium text-blue-900 mb-2">Yedek Bilgileri</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>Boyut: {formatFileSize(selectedBackup.size)}</div>
                  <div>Tablo: {selectedBackup.tables_count}</div>
                  <div>Dosya: {selectedBackup.files_count}</div>
                  <div>Tarih: {new Date(selectedBackup.created_at).toLocaleDateString('tr-TR')}</div>
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRestoreDialogOpen(false)}>
              İptal
            </Button>
            <Button variant="destructive">
              <RotateCcw className="h-4 w-4 mr-2" />
              Geri Yükle
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}