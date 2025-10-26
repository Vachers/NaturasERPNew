"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { 
  Shield,
  Crown,
  Key,
  Users,
  Settings,
  Plus,
  Edit,
  Trash2,
  Eye,
  Lock,
  Unlock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  Download,
  Upload,
  Copy,
  MoreHorizontal,
  UserPlus,
  Database,
  FileText,
  BarChart3,
  Package,
  Truck,
  FlaskConical,
  Factory,
  Building,
  Calendar,
  Clock
} from "lucide-react"

interface Permission {
  id: string
  name: string
  module: string
  description: string
  level: "read" | "write" | "admin" | "full"
}

interface Role {
  id: string
  name: string
  displayName: string
  description: string
  permissions: string[]
  userCount: number
  isSystem: boolean
  isActive: boolean
  createdAt: string
  updatedAt: string
  color: string
}

const mockPermissions: Permission[] = [
  // Dashboard & Analytics
  { id: "dashboard.view", name: "Dashboard Görüntüle", module: "Dashboard", description: "Ana dashboard erişimi", level: "read" },
  { id: "analytics.view", name: "Analitik Görüntüle", module: "Analytics", description: "İş analitiği raporları", level: "read" },
  { id: "analytics.export", name: "Analitik Export", module: "Analytics", description: "Rapor dışa aktarma", level: "write" },

  // Production
  { id: "production.view", name: "Üretim Görüntüle", module: "Üretim", description: "Üretim verilerini görüntüleme", level: "read" },
  { id: "production.create", name: "Üretim Oluştur", module: "Üretim", description: "Yeni üretim emri oluşturma", level: "write" },
  { id: "production.edit", name: "Üretim Düzenle", module: "Üretim", description: "Üretim verilerini düzenleme", level: "write" },
  { id: "production.delete", name: "Üretim Sil", module: "Üretim", description: "Üretim kayıtlarını silme", level: "admin" },

  // Inventory
  { id: "inventory.view", name: "Stok Görüntüle", module: "Stok", description: "Stok verilerini görüntüleme", level: "read" },
  { id: "inventory.manage", name: "Stok Yönet", module: "Stok", description: "Stok hareketleri", level: "write" },
  { id: "inventory.reports", name: "Stok Raporları", module: "Stok", description: "Stok raporları", level: "read" },

  // Laboratory
  { id: "laboratory.view", name: "Laboratuvar Görüntüle", module: "Laboratuvar", description: "Lab verilerini görüntüleme", level: "read" },
  { id: "laboratory.test", name: "Test Yürüt", module: "Laboratuvar", description: "Test işlemleri", level: "write" },
  { id: "laboratory.approve", name: "Test Onayla", module: "Laboratuvar", description: "Test sonuçlarını onaylama", level: "admin" },

  // Quality Control
  { id: "quality.view", name: "Kalite Görüntüle", module: "Kalite", description: "Kalite verilerini görüntüleme", level: "read" },
  { id: "quality.control", name: "Kalite Kontrol", module: "Kalite", description: "Kalite kontrol işlemleri", level: "write" },

  // Shipment
  { id: "shipment.view", name: "Sevkiyat Görüntüle", module: "Sevkiyat", description: "Sevkiyat verilerini görüntüleme", level: "read" },
  { id: "shipment.create", name: "Sevkiyat Oluştur", module: "Sevkiyat", description: "Yeni sevkiyat oluşturma", level: "write" },
  { id: "shipment.track", name: "Sevkiyat Takip", module: "Sevkiyat", description: "Sevkiyat takip sistemi", level: "read" },

  // Users & System
  { id: "users.view", name: "Kullanıcı Görüntüle", module: "Sistem", description: "Kullanıcı bilgilerini görüntüleme", level: "read" },
  { id: "users.manage", name: "Kullanıcı Yönet", module: "Sistem", description: "Kullanıcı hesapları yönetimi", level: "admin" },
  { id: "roles.manage", name: "Rol Yönet", module: "Sistem", description: "Rol ve yetki yönetimi", level: "full" },
  { id: "system.settings", name: "Sistem Ayarları", module: "Sistem", description: "Sistem konfigürasyonu", level: "full" },
  { id: "system.backup", name: "Sistem Yedek", module: "Sistem", description: "Yedekleme işlemleri", level: "admin" },

  // HR
  { id: "hr.view", name: "İK Görüntüle", module: "İnsan Kaynakları", description: "Personel bilgilerini görüntüleme", level: "read" },
  { id: "hr.manage", name: "İK Yönet", module: "İnsan Kaynakları", description: "Personel yönetimi", level: "write" },
  { id: "hr.salary", name: "Maaş Yönet", module: "İnsan Kaynakları", description: "Maaş işlemleri", level: "admin" },

  // Reports
  { id: "reports.view", name: "Rapor Görüntüle", module: "Raporlama", description: "Raporları görüntüleme", level: "read" },
  { id: "reports.create", name: "Rapor Oluştur", module: "Raporlama", description: "Özel rapor oluşturma", level: "write" },
  { id: "reports.export", name: "Rapor Export", module: "Raporlama", description: "Rapor dışa aktarma", level: "read" }
]

const mockRoles: Role[] = [
  {
    id: "admin",
    name: "admin",
    displayName: "Sistem Yöneticisi",
    description: "Tüm sistem yetkilerine sahip ana yönetici",
    permissions: mockPermissions.map(p => p.id),
    userCount: 2,
    isSystem: true,
    isActive: true,
    createdAt: "2023-01-15T08:00:00Z",
    updatedAt: "2024-01-01T12:00:00Z",
    color: "bg-red-100 text-red-800"
  },
  {
    id: "production_manager",
    name: "production_manager",
    displayName: "Üretim Müdürü",
    description: "Üretim süreçleri ve planlama yetkileri",
    permissions: [
      "dashboard.view", "analytics.view", "analytics.export",
      "production.view", "production.create", "production.edit",
      "inventory.view", "inventory.manage", "inventory.reports",
      "quality.view", "quality.control",
      "reports.view", "reports.create", "reports.export"
    ],
    userCount: 3,
    isSystem: false,
    isActive: true,
    createdAt: "2023-02-01T10:00:00Z",
    updatedAt: "2024-01-15T14:30:00Z",
    color: "bg-purple-100 text-purple-800"
  },
  {
    id: "quality_specialist",
    name: "quality_specialist",
    displayName: "Kalite Uzmanı",
    description: "Laboratuvar ve kalite kontrol yetkileri",
    permissions: [
      "dashboard.view",
      "laboratory.view", "laboratory.test", "laboratory.approve",
      "quality.view", "quality.control",
      "inventory.view", "inventory.reports",
      "reports.view", "reports.export"
    ],
    userCount: 4,
    isSystem: false,
    isActive: true,
    createdAt: "2023-03-01T09:00:00Z",
    updatedAt: "2024-01-20T11:15:00Z",
    color: "bg-green-100 text-green-800"
  },
  {
    id: "warehouse_operator",
    name: "warehouse_operator",
    displayName: "Depo Operatörü",
    description: "Stok yönetimi ve sevkiyat yetkileri",
    permissions: [
      "dashboard.view",
      "inventory.view", "inventory.manage",
      "shipment.view", "shipment.create", "shipment.track",
      "reports.view"
    ],
    userCount: 6,
    isSystem: false,
    isActive: true,
    createdAt: "2023-04-01T08:30:00Z",
    updatedAt: "2024-01-10T16:45:00Z",
    color: "bg-blue-100 text-blue-800"
  },
  {
    id: "hr_specialist",
    name: "hr_specialist", 
    displayName: "İK Uzmanı",
    description: "İnsan kaynakları ve personel yönetimi",
    permissions: [
      "dashboard.view",
      "hr.view", "hr.manage",
      "reports.view", "reports.create"
    ],
    userCount: 2,
    isSystem: false,
    isActive: true,
    createdAt: "2023-05-01T10:15:00Z",
    updatedAt: "2024-01-18T09:30:00Z",
    color: "bg-orange-100 text-orange-800"
  },
  {
    id: "viewer",
    name: "viewer",
    displayName: "Görüntüleyici",
    description: "Sadece görüntüleme yetkisi",
    permissions: [
      "dashboard.view",
      "production.view",
      "inventory.view",
      "laboratory.view",
      "quality.view",
      "shipment.view",
      "reports.view"
    ],
    userCount: 8,
    isSystem: false,
    isActive: true,
    createdAt: "2023-06-01T11:00:00Z",
    updatedAt: "2024-01-12T13:20:00Z",
    color: "bg-gray-100 text-gray-800"
  },
  {
    id: "guest",
    name: "guest",
    displayName: "Misafir",
    description: "Sınırlı erişim yetkisi",
    permissions: [
      "dashboard.view",
      "reports.view"
    ],
    userCount: 3,
    isSystem: true,
    isActive: true,
    createdAt: "2023-07-01T12:00:00Z",
    updatedAt: "2024-01-05T10:00:00Z",
    color: "bg-yellow-100 text-yellow-800"
  }
]

const getModuleIcon = (module: string) => {
  switch (module) {
    case "Dashboard": return <BarChart3 className="h-4 w-4" />
    case "Analytics": return <BarChart3 className="h-4 w-4" />
    case "Üretim": return <Factory className="h-4 w-4" />
    case "Stok": return <Package className="h-4 w-4" />
    case "Laboratuvar": return <FlaskConical className="h-4 w-4" />
    case "Kalite": return <CheckCircle className="h-4 w-4" />
    case "Sevkiyat": return <Truck className="h-4 w-4" />
    case "Sistem": return <Settings className="h-4 w-4" />
    case "İnsan Kaynakları": return <Users className="h-4 w-4" />
    case "Raporlama": return <FileText className="h-4 w-4" />
    default: return <Settings className="h-4 w-4" />
  }
}

const getPermissionLevelBadge = (level: string) => {
  switch (level) {
    case "read": return <Badge variant="outline">Okuma</Badge>
    case "write": return <Badge variant="default">Yazma</Badge>
    case "admin": return <Badge variant="secondary">Yönetici</Badge>
    case "full": return <Badge variant="destructive">Tam Yetki</Badge>
    default: return <Badge variant="outline">Bilinmeyen</Badge>
  }
}

export default function RolesPage() {
  const [selectedRole, setSelectedRole] = useState<Role | null>(null)
  const [isNewRoleOpen, setIsNewRoleOpen] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedModule, setSelectedModule] = useState("all")
  
  // Form states
  const [roleName, setRoleName] = useState("")
  const [roleDisplayName, setRoleDisplayName] = useState("")
  const [roleDescription, setRoleDescription] = useState("")
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([])

  const filteredPermissions = mockPermissions.filter(permission => {
    const matchesSearch = permission.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         permission.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesModule = selectedModule === "all" || permission.module === selectedModule
    return matchesSearch && matchesModule
  })

  const modules = Array.from(new Set(mockPermissions.map(p => p.module)))
  
  const handlePermissionToggle = (permissionId: string) => {
    setSelectedPermissions(prev =>
      prev.includes(permissionId)
        ? prev.filter(id => id !== permissionId)
        : [...prev, permissionId]
    )
  }

  const handleRoleSelect = (role: Role) => {
    setSelectedRole(role)
    setRoleName(role.name)
    setRoleDisplayName(role.displayName)
    setRoleDescription(role.description)
    setSelectedPermissions(role.permissions)
  }

  const resetForm = () => {
    setRoleName("")
    setRoleDisplayName("")
    setRoleDescription("")
    setSelectedPermissions([])
    setSelectedRole(null)
    setIsEditMode(false)
  }

  const handleSaveRole = () => {
    // Handle save logic here
    console.log("Saving role:", {
      name: roleName,
      displayName: roleDisplayName,
      description: roleDescription,
      permissions: selectedPermissions
    })
    setIsNewRoleOpen(false)
    resetForm()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Roller ve Yetkiler</h1>
          <p className="text-gray-600 mt-1">
            Kullanıcı rolleri ve sistem yetkilerini yönetin
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
          <Dialog open={isNewRoleOpen} onOpenChange={setIsNewRoleOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="h-4 w-4 mr-2" />
                Yeni Rol
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {isEditMode ? "Rol Düzenle" : "Yeni Rol Oluştur"}
                </DialogTitle>
                <DialogDescription>
                  {isEditMode ? "Mevcut rolü düzenleyin ve yetkilerini güncelleyin." : "Yeni rol oluşturun ve yetkilerini belirleyin."}
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-6">
                {/* Role Basic Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="roleName">Rol Adı (Sistem)</Label>
                    <Input 
                      id="roleName"
                      value={roleName}
                      onChange={(e) => setRoleName(e.target.value)}
                      placeholder="production_manager"
                      disabled={isEditMode && selectedRole?.isSystem}
                    />
                  </div>
                  <div>
                    <Label htmlFor="roleDisplayName">Görünen Ad</Label>
                    <Input 
                      id="roleDisplayName"
                      value={roleDisplayName}
                      onChange={(e) => setRoleDisplayName(e.target.value)}
                      placeholder="Üretim Müdürü"
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="roleDescription">Açıklama</Label>
                  <Textarea 
                    id="roleDescription"
                    value={roleDescription}
                    onChange={(e) => setRoleDescription(e.target.value)}
                    placeholder="Bu rolün sorumluluklarını açıklayın..."
                    rows={3}
                  />
                </div>

                {/* Permissions Selection */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium">Yetkiler ({selectedPermissions.length} seçili)</h3>
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setSelectedPermissions(mockPermissions.map(p => p.id))}
                      >
                        Tümünü Seç
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setSelectedPermissions([])}
                      >
                        Tümünü Kaldır
                      </Button>
                    </div>
                  </div>

                  {/* Permissions by Module */}
                  {modules.map(module => {
                    const modulePermissions = mockPermissions.filter(p => p.module === module)
                    const selectedCount = modulePermissions.filter(p => selectedPermissions.includes(p.id)).length
                    
                    return (
                      <Card key={module} className="border-gray-200">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-base flex items-center gap-2">
                            {getModuleIcon(module)}
                            {module}
                            <Badge variant="outline" className="ml-auto">
                              {selectedCount}/{modulePermissions.length}
                            </Badge>
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          {modulePermissions.map(permission => (
                            <div key={permission.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50">
                              <div className="flex items-center space-x-3">
                                <Switch
                                  checked={selectedPermissions.includes(permission.id)}
                                  onCheckedChange={() => handlePermissionToggle(permission.id)}
                                />
                                <div>
                                  <div className="font-medium text-sm">{permission.name}</div>
                                  <div className="text-xs text-gray-600">{permission.description}</div>
                                </div>
                              </div>
                              {getPermissionLevelBadge(permission.level)}
                            </div>
                          ))}
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => {
                  setIsNewRoleOpen(false)
                  resetForm()
                }}>
                  İptal
                </Button>
                <Button onClick={handleSaveRole}>
                  {isEditMode ? "Güncelle" : "Oluştur"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Roles List */}
        <div className="lg:col-span-1 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Roller ({mockRoles.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {mockRoles.map((role) => (
                <div
                  key={role.id}
                  className={`p-3 border rounded-lg cursor-pointer transition-colors hover:bg-gray-50 ${
                    selectedRole?.id === role.id ? 'border-blue-500 bg-blue-50' : ''
                  }`}
                  onClick={() => handleRoleSelect(role)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-sm">{role.displayName}</h3>
                    <div className="flex items-center gap-2">
                      {role.isSystem && (
                        <Badge variant="outline" className="text-xs">
                          Sistem
                        </Badge>
                      )}
                      <Badge variant={role.isActive ? "default" : "secondary"} className="text-xs">
                        {role.isActive ? "Aktif" : "Pasif"}
                      </Badge>
                    </div>
                  </div>
                  
                  <p className="text-xs text-gray-600 mb-2">{role.description}</p>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{role.userCount} kullanıcı</span>
                    <span>{role.permissions.length} yetki</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Role Details */}
        <div className="lg:col-span-2 space-y-4">
          {selectedRole ? (
            <>
              {/* Role Header */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${selectedRole.color}`}>
                        {selectedRole.isSystem ? <Crown className="h-5 w-5" /> : <Shield className="h-5 w-5" />}
                      </div>
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          {selectedRole.displayName}
                          {selectedRole.isSystem && (
                            <Badge variant="outline">Sistem Rolü</Badge>
                          )}
                        </CardTitle>
                        <CardDescription>
                          {selectedRole.description}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          setIsEditMode(true)
                          setIsNewRoleOpen(true)
                        }}
                        disabled={selectedRole.isSystem}
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Düzenle
                      </Button>
                      <Button variant="outline" size="sm">
                        <Copy className="h-4 w-4 mr-2" />
                        Kopyala
                      </Button>
                      <Button 
                        variant="destructive" 
                        size="sm"
                        disabled={selectedRole.isSystem}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Sil
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-gray-500" />
                      <span className="font-medium">Kullanıcı:</span>
                      <span>{selectedRole.userCount}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Key className="h-4 w-4 text-gray-500" />
                      <span className="font-medium">Yetki:</span>
                      <span>{selectedRole.permissions.length}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <span className="font-medium">Oluşturma:</span>
                      <span>{new Date(selectedRole.createdAt).toLocaleDateString('tr-TR')}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-gray-500" />
                      <span className="font-medium">Güncelleme:</span>
                      <span>{new Date(selectedRole.updatedAt).toLocaleDateString('tr-TR')}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Permissions Detail */}
              <Card>
                <CardHeader>
                  <CardTitle>Yetkiler Detayı</CardTitle>
                  <CardDescription>
                    Bu rolle ilişkili tüm sistem yetkileri
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="by-module">
                    <TabsList>
                      <TabsTrigger value="by-module">Modül Bazında</TabsTrigger>
                      <TabsTrigger value="by-level">Seviye Bazında</TabsTrigger>
                      <TabsTrigger value="list-all">Tüm Liste</TabsTrigger>
                    </TabsList>

                    <TabsContent value="by-module" className="space-y-4 mt-4">
                      {modules.map(module => {
                        const modulePermissions = mockPermissions.filter(p => 
                          p.module === module && selectedRole.permissions.includes(p.id)
                        )
                        
                        if (modulePermissions.length === 0) return null
                        
                        return (
                          <Card key={module} className="border-gray-200">
                            <CardHeader className="pb-3">
                              <CardTitle className="text-base flex items-center gap-2">
                                {getModuleIcon(module)}
                                {module}
                                <Badge variant="outline" className="ml-auto">
                                  {modulePermissions.length} yetki
                                </Badge>
                              </CardTitle>
                            </CardHeader>
                            <CardContent>
                              <div className="grid grid-cols-1 gap-2">
                                {modulePermissions.map(permission => (
                                  <div key={permission.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                    <div>
                                      <div className="font-medium text-sm">{permission.name}</div>
                                      <div className="text-xs text-gray-600">{permission.description}</div>
                                    </div>
                                    {getPermissionLevelBadge(permission.level)}
                                  </div>
                                ))}
                              </div>
                            </CardContent>
                          </Card>
                        )
                      })}
                    </TabsContent>

                    <TabsContent value="by-level" className="space-y-4 mt-4">
                      {["full", "admin", "write", "read"].map(level => {
                        const levelPermissions = mockPermissions.filter(p => 
                          p.level === level && selectedRole.permissions.includes(p.id)
                        )
                        
                        if (levelPermissions.length === 0) return null
                        
                        return (
                          <Card key={level} className="border-gray-200">
                            <CardHeader className="pb-3">
                              <CardTitle className="text-base flex items-center gap-2">
                                {getPermissionLevelBadge(level)}
                                <Badge variant="outline" className="ml-auto">
                                  {levelPermissions.length} yetki
                                </Badge>
                              </CardTitle>
                            </CardHeader>
                            <CardContent>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                {levelPermissions.map(permission => (
                                  <div key={permission.id} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                                    {getModuleIcon(permission.module)}
                                    <div>
                                      <div className="font-medium text-sm">{permission.name}</div>
                                      <div className="text-xs text-gray-600">{permission.module}</div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </CardContent>
                          </Card>
                        )
                      })}
                    </TabsContent>

                    <TabsContent value="list-all" className="mt-4">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Yetki</TableHead>
                            <TableHead>Modül</TableHead>
                            <TableHead>Seviye</TableHead>
                            <TableHead>Açıklama</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {mockPermissions
                            .filter(p => selectedRole.permissions.includes(p.id))
                            .map(permission => (
                              <TableRow key={permission.id}>
                                <TableCell className="font-medium">{permission.name}</TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-2">
                                    {getModuleIcon(permission.module)}
                                    {permission.module}
                                  </div>
                                </TableCell>
                                <TableCell>{getPermissionLevelBadge(permission.level)}</TableCell>
                                <TableCell className="text-sm text-gray-600">
                                  {permission.description}
                                </TableCell>
                              </TableRow>
                            ))}
                        </TableBody>
                      </Table>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-12">
                  <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Rol Seçin</h3>
                  <p className="text-gray-600">
                    Sol taraftan bir rol seçerek detaylarını görüntüleyin
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}