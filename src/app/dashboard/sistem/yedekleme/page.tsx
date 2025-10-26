"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { 
  HardDrive,
  Download,
  Upload,
  RefreshCw,
  Trash2,
  Calendar,
  Clock,
  Database,
  FileArchive,
  CheckCircle,
  AlertTriangle,
  Settings,
  Play,
  Pause,
  Info,
  Shield,
  Server,
  FolderArchive,
  Save,
  Eye,
  MoreHorizontal,
  Plus,
  Filter,
  Search
} from "lucide-react"
import { format } from "date-fns"
import { tr } from "date-fns/locale"

interface Backup {
  id: string
  name: string
  type: "full" | "incremental" | "differential"
  status: "completed" | "running" | "failed" | "scheduled"
  createdAt: Date
  size: number
  location: string
  duration: number
  tables: number
  records: number
  compression: number
  checksum: string
}

interface BackupSchedule {
  id: string
  name: string
  type: "daily" | "weekly" | "monthly"
  time: string
  enabled: boolean
  lastRun?: Date
  nextRun: Date
  backupType: "full" | "incremental" | "differential"
  retentionDays: number
}

const mockBackups: Backup[] = [
  {
    id: "1",
    name: "Full_System_Backup_20241026",
    type: "full",
    status: "completed",
    createdAt: new Date(2024, 9, 26, 3, 0),
    size: 2.4 * 1024 * 1024 * 1024, // 2.4GB
    location: "/backups/full/",
    duration: 1800, // 30 minutes
    tables: 45,
    records: 125000,
    compression: 65,
    checksum: "sha256:a1b2c3d4e5f6"
  },
  {
    id: "2", 
    name: "Incremental_Backup_20241025",
    type: "incremental",
    status: "completed",
    createdAt: new Date(2024, 9, 25, 3, 0),
    size: 156 * 1024 * 1024, // 156MB
    location: "/backups/incremental/",
    duration: 180, // 3 minutes
    tables: 15,
    records: 3500,
    compression: 72,
    checksum: "sha256:b2c3d4e5f6a1"
  },
  {
    id: "3",
    name: "Full_System_Backup_20241024",
    type: "full", 
    status: "running",
    createdAt: new Date(2024, 9, 24, 3, 0),
    size: 1.8 * 1024 * 1024 * 1024, // 1.8GB (in progress)
    location: "/backups/full/",
    duration: 900, // 15 minutes (so far)
    tables: 32,
    records: 87000,
    compression: 68,
    checksum: "calculating..."
  },
  {
    id: "4",
    name: "Differential_Backup_20241023", 
    type: "differential",
    status: "failed",
    createdAt: new Date(2024, 9, 23, 3, 0),
    size: 0,
    location: "/backups/differential/",
    duration: 45,
    tables: 0,
    records: 0,
    compression: 0,
    checksum: "error"
  }
]

const mockSchedules: BackupSchedule[] = [
  {
    id: "1",
    name: "Günlük Tam Yedek",
    type: "daily",
    time: "03:00",
    enabled: true,
    lastRun: new Date(2024, 9, 26, 3, 0),
    nextRun: new Date(2024, 9, 27, 3, 0),
    backupType: "full",
    retentionDays: 7
  },
  {
    id: "2", 
    name: "Haftalık Arşiv",
    type: "weekly",
    time: "02:00",
    enabled: true,
    lastRun: new Date(2024, 9, 20, 2, 0),
    nextRun: new Date(2024, 9, 27, 2, 0),
    backupType: "full",
    retentionDays: 30
  },
  {
    id: "3",
    name: "Aylık Uzun Dönem",
    type: "monthly", 
    time: "01:00",
    enabled: false,
    nextRun: new Date(2024, 10, 1, 1, 0),
    backupType: "full",
    retentionDays: 365
  }
]

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  
  if (hours > 0) {
    return `${hours}s ${minutes}d ${secs}sn`
  } else if (minutes > 0) {
    return `${minutes}d ${secs}sn`
  } else {
    return `${secs}sn`
  }
}

const getStatusColor = (status: string) => {
  switch (status) {
    case "completed": return "bg-green-100 text-green-800"
    case "running": return "bg-blue-100 text-blue-800"
    case "failed": return "bg-red-100 text-red-800"
    case "scheduled": return "bg-yellow-100 text-yellow-800"
    default: return "bg-gray-100 text-gray-800"
  }
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case "completed": return <CheckCircle className="h-4 w-4" />
    case "running": return <RefreshCw className="h-4 w-4 animate-spin" />
    case "failed": return <AlertTriangle className="h-4 w-4" />
    case "scheduled": return <Clock className="h-4 w-4" />
    default: return <Info className="h-4 w-4" />
  }
}

const getTypeColor = (type: string) => {
  switch (type) {
    case "full": return "bg-purple-100 text-purple-800"
    case "incremental": return "bg-blue-100 text-blue-800"
    case "differential": return "bg-orange-100 text-orange-800"
    default: return "bg-gray-100 text-gray-800"
  }
}

export default function SystemBackupPage() {
  const [backups, setBackups] = useState<Backup[]>(mockBackups)
  const [schedules, setSchedules] = useState<BackupSchedule[]>(mockSchedules)
  const [selectedBackup, setSelectedBackup] = useState<Backup | null>(null)
  const [isBackupDialogOpen, setIsBackupDialogOpen] = useState(false)
  const [isRestoreDialogOpen, setIsRestoreDialogOpen] = useState(false)
  const [backupProgress, setBackupProgress] = useState(0)
  const [isBackupRunning, setIsBackupRunning] = useState(false)
  const [activeTab, setActiveTab] = useState("backups")

  const startManualBackup = async (type: "full" | "incremental" | "differential") => {
    setIsBackupRunning(true)
    setBackupProgress(0)
    
    // Simulate backup progress
    const interval = setInterval(() => {
      setBackupProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          setIsBackupRunning(false)
          // Add new backup to list
          const newBackup: Backup = {
            id: Date.now().toString(),
            name: `Manual_${type}_${format(new Date(), 'yyyyMMdd_HHmm')}`,
            type,
            status: "completed",
            createdAt: new Date(),
            size: Math.random() * 2 * 1024 * 1024 * 1024, // Random size
            location: `/backups/${type}/`,
            duration: Math.floor(Math.random() * 1800) + 60,
            tables: Math.floor(Math.random() * 50) + 10,
            records: Math.floor(Math.random() * 100000) + 1000,
            compression: Math.floor(Math.random() * 30) + 60,
            checksum: `sha256:${Math.random().toString(36).substr(2, 12)}`
          }
          setBackups(prev => [newBackup, ...prev])
          return 100
        }
        return prev + Math.random() * 15 + 5
      })
    }, 500)
    
    setIsBackupDialogOpen(false)
  }

  const toggleSchedule = (scheduleId: string) => {
    setSchedules(prev => prev.map(schedule => 
      schedule.id === scheduleId 
        ? { ...schedule, enabled: !schedule.enabled }
        : schedule
    ))
  }

  const deleteBackup = (backupId: string) => {
    setBackups(prev => prev.filter(backup => backup.id !== backupId))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Yedekleme Yönetimi</h1>
          <p className="text-gray-600 mt-1">
            Sistem yedeklemelerini oluşturun ve yönetin
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Dialog open={isBackupDialogOpen} onOpenChange={setIsBackupDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Yeni Yedek
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Manuel Yedekleme</DialogTitle>
                <DialogDescription>
                  Sistem yedeklemesi türünü seçin ve başlatın
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-1 gap-4">
                  <Button 
                    variant="outline" 
                    className="h-20 flex-col space-y-2"
                    onClick={() => startManualBackup("full")}
                    disabled={isBackupRunning}
                  >
                    <Database className="h-6 w-6" />
                    <div>
                      <div className="font-medium">Tam Yedek</div>
                      <div className="text-xs text-gray-500">Tüm veriler</div>
                    </div>
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="h-20 flex-col space-y-2"
                    onClick={() => startManualBackup("incremental")}
                    disabled={isBackupRunning}
                  >
                    <FolderArchive className="h-6 w-6" />
                    <div>
                      <div className="font-medium">Artırımsal Yedek</div>
                      <div className="text-xs text-gray-500">Sadece değişiklikler</div>
                    </div>
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="h-20 flex-col space-y-2"
                    onClick={() => startManualBackup("differential")}
                    disabled={isBackupRunning}
                  >
                    <FileArchive className="h-6 w-6" />
                    <div>
                      <div className="font-medium">Farksal Yedek</div>
                      <div className="text-xs text-gray-500">Son tam yedekten bu yana</div>
                    </div>
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Progress Alert */}
      {isBackupRunning && (
        <Alert>
          <RefreshCw className="h-4 w-4 animate-spin" />
          <AlertDescription>
            <div className="space-y-2">
              <div>Yedekleme işlemi devam ediyor...</div>
              <Progress value={backupProgress} className="w-full" />
              <div className="text-sm text-gray-600">{Math.round(backupProgress)}% tamamlandı</div>
            </div>
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Statistics Cards */}
        <div className="lg:col-span-4 grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <HardDrive className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="text-2xl font-bold">
                    {formatFileSize(backups.reduce((sum, backup) => sum + backup.size, 0))}
                  </p>
                  <p className="text-sm text-gray-600">Toplam Yedek Boyutu</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-8 w-8 text-green-600" />
                <div>
                  <p className="text-2xl font-bold">
                    {backups.filter(b => b.status === 'completed').length}
                  </p>
                  <p className="text-sm text-gray-600">Başarılı Yedekler</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Calendar className="h-8 w-8 text-purple-600" />
                <div>
                  <p className="text-2xl font-bold">
                    {schedules.filter(s => s.enabled).length}
                  </p>
                  <p className="text-sm text-gray-600">Aktif Zamanlama</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <RefreshCw className="h-8 w-8 text-orange-600" />
                <div>
                  <p className="text-2xl font-bold">
                    {backups.filter(b => b.status === 'running').length}
                  </p>
                  <p className="text-sm text-gray-600">Devam Eden</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Navigation */}
        <div className="lg:col-span-1">
          <Card>
            <CardContent className="p-0">
              <nav className="space-y-1">
                <button
                  onClick={() => setActiveTab("backups")}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-gray-50 ${
                    activeTab === "backups" ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700' : 'text-gray-700'
                  }`}
                >
                  <FileArchive className="h-5 w-5" />
                  Yedekler
                </button>
                
                <button
                  onClick={() => setActiveTab("schedules")}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-gray-50 ${
                    activeTab === "schedules" ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700' : 'text-gray-700'
                  }`}
                >
                  <Calendar className="h-5 w-5" />
                  Zamanlamalar
                </button>
                
                <button
                  onClick={() => setActiveTab("settings")}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-gray-50 ${
                    activeTab === "settings" ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700' : 'text-gray-700'
                  }`}
                >
                  <Settings className="h-5 w-5" />
                  Ayarlar
                </button>
              </nav>
            </CardContent>
          </Card>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          {activeTab === "backups" && (
            <Card>
              <CardHeader>
                <CardTitle>Yedekleme Geçmişi</CardTitle>
                <CardDescription>
                  Oluşturulan yedekleri görüntüleyin ve yönetin
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Yedek Adı</TableHead>
                      <TableHead>Tür</TableHead>
                      <TableHead>Durum</TableHead>
                      <TableHead>Boyut</TableHead>
                      <TableHead>Süre</TableHead>
                      <TableHead>Tarih</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {backups.map((backup) => (
                      <TableRow key={backup.id}>
                        <TableCell className="font-medium">
                          {backup.name}
                        </TableCell>
                        <TableCell>
                          <Badge className={getTypeColor(backup.type)}>
                            {backup.type === 'full' ? 'Tam' :
                             backup.type === 'incremental' ? 'Artırımsal' : 'Farksal'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(backup.status)}
                            <Badge className={getStatusColor(backup.status)}>
                              {backup.status === 'completed' ? 'Tamamlandı' :
                               backup.status === 'running' ? 'Devam Ediyor' :
                               backup.status === 'failed' ? 'Başarısız' : 'Zamanlandı'}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>{formatFileSize(backup.size)}</TableCell>
                        <TableCell>{formatDuration(backup.duration)}</TableCell>
                        <TableCell>
                          {format(backup.createdAt, 'dd.MM.yyyy HH:mm', { locale: tr })}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button size="sm" variant="ghost" onClick={() => setSelectedBackup(backup)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="ghost">
                              <Download className="h-4 w-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              onClick={() => deleteBackup(backup.id)}
                              disabled={backup.status === 'running'}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {activeTab === "schedules" && (
            <Card>
              <CardHeader>
                <CardTitle>Yedekleme Zamanlamaları</CardTitle>
                <CardDescription>
                  Otomatik yedekleme zamanlamalarını yönetin
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {schedules.map((schedule) => (
                    <div key={schedule.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-3">
                            <h3 className="font-semibold">{schedule.name}</h3>
                            <Badge variant={schedule.type === 'daily' ? 'default' : 
                                          schedule.type === 'weekly' ? 'secondary' : 'outline'}>
                              {schedule.type === 'daily' ? 'Günlük' :
                               schedule.type === 'weekly' ? 'Haftalık' : 'Aylık'}
                            </Badge>
                            <Badge className={getTypeColor(schedule.backupType)}>
                              {schedule.backupType === 'full' ? 'Tam Yedek' :
                               schedule.backupType === 'incremental' ? 'Artırımsal' : 'Farksal'}
                            </Badge>
                          </div>
                          
                          <div className="text-sm text-gray-600 space-y-1">
                            <div>Saat: {schedule.time}</div>
                            <div>Saklama Süresi: {schedule.retentionDays} gün</div>
                            {schedule.lastRun && (
                              <div>Son Çalışma: {format(schedule.lastRun, 'dd.MM.yyyy HH:mm', { locale: tr })}</div>
                            )}
                            <div>Sonraki Çalışma: {format(schedule.nextRun, 'dd.MM.yyyy HH:mm', { locale: tr })}</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={schedule.enabled}
                            onCheckedChange={() => toggleSchedule(schedule.id)}
                          />
                          <Button size="sm" variant="ghost">
                            <Settings className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  <Button variant="outline" className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    Yeni Zamanlama Ekle
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "settings" && (
            <Card>
              <CardHeader>
                <CardTitle>Yedekleme Ayarları</CardTitle>
                <CardDescription>
                  Yedekleme sistem ayarlarını yapılandırın
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="backup-location">Varsayılan Yedek Konumu</Label>
                    <Input 
                      id="backup-location"
                      defaultValue="/var/backups/paretoerp/"
                      placeholder="Yedekleme dizini"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="compression-level">Sıkıştırma Seviyesi</Label>
                    <Select defaultValue="6">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 - Hızlı</SelectItem>
                        <SelectItem value="6">6 - Dengeli</SelectItem>
                        <SelectItem value="9">9 - En İyi</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="retention-default">Varsayılan Saklama Süresi (gün)</Label>
                    <Input 
                      id="retention-default"
                      type="number"
                      defaultValue="30"
                      min="1"
                      max="365"
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Yedek Doğrulama</Label>
                      <p className="text-sm text-gray-600">Yedeklerin bütünlüğünü kontrol et</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>E-posta Bildirimleri</Label>
                      <p className="text-sm text-gray-600">Yedekleme durumu hakkında bilgi</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Otomatik Temizlik</Label>
                      <p className="text-sm text-gray-600">Eski yedekleri otomatik sil</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>
                
                <Separator />
                
                <div className="flex justify-end gap-3">
                  <Button variant="outline">Varsayılana Sıfırla</Button>
                  <Button>Ayarları Kaydet</Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Backup Details Dialog */}
      {selectedBackup && (
        <Dialog open={!!selectedBackup} onOpenChange={() => setSelectedBackup(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Yedek Detayları</DialogTitle>
              <DialogDescription>
                {selectedBackup.name} yedek dosyası bilgileri
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Yedek Türü</Label>
                  <div className="mt-1">
                    <Badge className={getTypeColor(selectedBackup.type)}>
                      {selectedBackup.type === 'full' ? 'Tam Yedek' :
                       selectedBackup.type === 'incremental' ? 'Artırımsal' : 'Farksal'}
                    </Badge>
                  </div>
                </div>
                
                <div>
                  <Label className="text-sm font-medium">Durum</Label>
                  <div className="mt-1">
                    <Badge className={getStatusColor(selectedBackup.status)}>
                      {selectedBackup.status === 'completed' ? 'Tamamlandı' :
                       selectedBackup.status === 'running' ? 'Devam Ediyor' :
                       selectedBackup.status === 'failed' ? 'Başarısız' : 'Zamanlandı'}
                    </Badge>
                  </div>
                </div>
                
                <div>
                  <Label className="text-sm font-medium">Boyut</Label>
                  <p className="mt-1">{formatFileSize(selectedBackup.size)}</p>
                </div>
                
                <div>
                  <Label className="text-sm font-medium">Süre</Label>
                  <p className="mt-1">{formatDuration(selectedBackup.duration)}</p>
                </div>
                
                <div>
                  <Label className="text-sm font-medium">Tablo Sayısı</Label>
                  <p className="mt-1">{selectedBackup.tables}</p>
                </div>
                
                <div>
                  <Label className="text-sm font-medium">Kayıt Sayısı</Label>
                  <p className="mt-1">{selectedBackup.records.toLocaleString('tr-TR')}</p>
                </div>
                
                <div>
                  <Label className="text-sm font-medium">Sıkıştırma</Label>
                  <p className="mt-1">%{selectedBackup.compression}</p>
                </div>
                
                <div>
                  <Label className="text-sm font-medium">Checksum</Label>
                  <p className="mt-1 font-mono text-xs">{selectedBackup.checksum}</p>
                </div>
              </div>
              
              <div>
                <Label className="text-sm font-medium">Konum</Label>
                <p className="mt-1 font-mono text-sm bg-gray-100 p-2 rounded">
                  {selectedBackup.location}{selectedBackup.name}
                </p>
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                İndir
              </Button>
              <Button variant="outline">
                <RefreshCw className="h-4 w-4 mr-2" />
                Geri Yükle
              </Button>
              <Button variant="destructive">
                <Trash2 className="h-4 w-4 mr-2" />
                Sil
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}