"use client"

import React, { useState } from "react"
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
  Shield,
  Plus,
  Search,
  Filter,
  Download,
  Upload,
  Edit,
  Eye,
  Trash2,
  Settings,
  Users,
  CheckCircle,
  XCircle,
  Lock,
  Unlock,
  Key,
  Crown,
  Award,
  User,
  AlertTriangle,
  Copy,
  MoreHorizontal,
  UserCheck,
  UserX,
  FileText,
  Database,
  Monitor,
  Globe,
  Smartphone,
  Building2,
  BarChart3,
  PieChart,
  Activity,
  Zap
} from "lucide-react"
import Link from "next/link"

interface Permission {
  id: string
  name: string
  description: string
  module: string
  action: "read" | "write" | "delete" | "approve" | "export" | "import" | "admin"
  category: "system" | "data" | "user" | "report"
  isSystemLevel: boolean
}

interface Role {
  id: string
  name: string
  displayName: string
  description: string
  color: string
  level: number
  isSystemRole: boolean
  isActive: boolean
  permissions: string[]
  userCount: number
  createdAt: string
  updatedAt: string
  createdBy: string
}

const mockPermissions: Permission[] = [
  // Current Accounts
  { id: "current_accounts.read", name: "Cari Hesapları Görüntüle", description: "Cari hesap bilgilerini görüntüleme yetkisi", module: "current_accounts", action: "read", category: "data", isSystemLevel: false },
  { id: "current_accounts.write", name: "Cari Hesapları Düzenle", description: "Cari hesap bilgilerini düzenleme yetkisi", module: "current_accounts", action: "write", category: "data", isSystemLevel: false },
  { id: "current_accounts.delete", name: "Cari Hesapları Sil", description: "Cari hesap bilgilerini silme yetkisi", module: "current_accounts", action: "delete", category: "data", isSystemLevel: false },
  { id: "current_accounts.export", name: "Cari Hesapları Dışa Aktar", description: "Cari hesap verilerini dışa aktarma yetkisi", module: "current_accounts", action: "export", category: "data", isSystemLevel: false },
  
  // Laboratory
  { id: "laboratory.read", name: "Laboratuvar Görüntüle", description: "Laboratuvar verilerini görüntüleme yetkisi", module: "laboratory", action: "read", category: "data", isSystemLevel: false },
  { id: "laboratory.write", name: "Laboratuvar Düzenle", description: "Laboratuvar verilerini düzenleme yetkisi", module: "laboratory", action: "write", category: "data", isSystemLevel: false },
  { id: "laboratory.approve", name: "Laboratuvar Onaylama", description: "Laboratuvar sonuçlarını onaylama yetkisi", module: "laboratory", action: "approve", category: "data", isSystemLevel: false },
  
  // Personnel
  { id: "personnel.read", name: "Personel Görüntüle", description: "Personel bilgilerini görüntüleme yetkisi", module: "personnel", action: "read", category: "data", isSystemLevel: false },
  { id: "personnel.write", name: "Personel Düzenle", description: "Personel bilgilerini düzenleme yetkisi", module: "personnel", action: "write", category: "data", isSystemLevel: false },
  { id: "personnel.salary", name: "Maaş Yönetimi", description: "Personel maaş bilgileri yönetimi yetkisi", module: "personnel", action: "admin", category: "data", isSystemLevel: false },
  
  // Users
  { id: "users.read", name: "Kullanıcıları Görüntüle", description: "Sistem kullanıcılarını görüntüleme yetkisi", module: "users", action: "read", category: "user", isSystemLevel: true },
  { id: "users.write", name: "Kullanıcıları Düzenle", description: "Sistem kullanıcılarını düzenleme yetkisi", module: "users", action: "write", category: "user", isSystemLevel: true },
  { id: "users.roles", name: "Rol Yönetimi", description: "Kullanıcı rollerini yönetme yetkisi", module: "users", action: "admin", category: "user", isSystemLevel: true },
  
  // Reports
  { id: "reports.financial", name: "Mali Raporlar", description: "Finansal raporları görüntüleme yetkisi", module: "reports", action: "read", category: "report", isSystemLevel: false },
  { id: "reports.hr", name: "İK Raporları", description: "İnsan kaynakları raporlarını görüntüleme yetkisi", module: "reports", action: "read", category: "report", isSystemLevel: false },
  { id: "reports.operational", name: "Operasyonel Raporlar", description: "Operasyonel raporları görüntüleme yetkisi", module: "reports", action: "read", category: "report", isSystemLevel: false },
  
  // System
  { id: "system.settings", name: "Sistem Ayarları", description: "Sistem ayarlarını yönetme yetkisi", module: "system", action: "admin", category: "system", isSystemLevel: true },
  { id: "system.backup", name: "Yedekleme", description: "Sistem yedekleme işlemleri yetkisi", module: "system", action: "admin", category: "system", isSystemLevel: true },
  { id: "system.logs", name: "Sistem Logları", description: "Sistem loglarını görüntüleme yetkisi", module: "system", action: "read", category: "system", isSystemLevel: true }
]

const mockRoles: Role[] = [
  {
    id: "ROLE-001",
    name: "super_admin",
    displayName: "Süper Yönetici",
    description: "Tüm sistem yetkilerine sahip en üst düzey yönetici rolü",
    color: "yellow",
    level: 5,
    isSystemRole: true,
    isActive: true,
    permissions: ["*"],
    userCount: 1,
    createdAt: "2023-01-01T00:00:00Z",
    updatedAt: "2024-01-22T10:30:00Z",
    createdBy: "SYSTEM"
  },
  {
    id: "ROLE-002", 
    name: "admin",
    displayName: "Yönetici",
    description: "Kullanıcı ve sistem yönetimi yetkilerine sahip yönetici rolü",
    color: "red",
    level: 4,
    isSystemRole: true,
    isActive: true,
    permissions: ["users.*", "current_accounts.*", "laboratory.*", "personnel.*", "reports.*"],
    userCount: 2,
    createdAt: "2023-01-01T00:00:00Z",
    updatedAt: "2024-01-20T15:30:00Z",
    createdBy: "SYSTEM"
  },
  {
    id: "ROLE-003",
    name: "manager",
    displayName: "Müdür",
    description: "Departman yöneticisi için orta düzey yetkilere sahip rol",
    color: "purple",
    level: 3,
    isSystemRole: false,
    isActive: true,
    permissions: ["personnel.*", "reports.hr", "current_accounts.read", "laboratory.read"],
    userCount: 3,
    createdAt: "2023-06-01T00:00:00Z",
    updatedAt: "2024-01-18T09:00:00Z",
    createdBy: "USR-001"
  },
  {
    id: "ROLE-004",
    name: "employee",
    displayName: "Çalışan",
    description: "Standart çalışan yetkilerine sahip temel rol",
    color: "blue",
    level: 2,
    isSystemRole: false,
    isActive: true,
    permissions: ["laboratory.read", "laboratory.write", "current_accounts.read", "reports.operational"],
    userCount: 8,
    createdAt: "2023-01-01T00:00:00Z",
    updatedAt: "2024-01-15T14:30:00Z",
    createdBy: "USR-001"
  },
  {
    id: "ROLE-005",
    name: "viewer",
    displayName: "Görüntüleyici",
    description: "Sadece görüntüleme yetkilerine sahip sınırlı rol",
    color: "gray",
    level: 1,
    isSystemRole: false,
    isActive: true,
    permissions: ["current_accounts.read", "reports.financial"],
    userCount: 2,
    createdAt: "2023-09-01T00:00:00Z",
    updatedAt: "2024-01-10T11:15:00Z",
    createdBy: "USR-002"
  },
  {
    id: "ROLE-006",
    name: "lab_specialist",
    displayName: "Laboratuvar Uzmanı",
    description: "Laboratuvar işlemleri için özelleştirilmiş rol",
    color: "green",
    level: 2,
    isSystemRole: false,
    isActive: true,
    permissions: ["laboratory.*", "current_accounts.read", "reports.operational"],
    userCount: 4,
    createdAt: "2023-11-15T00:00:00Z",
    updatedAt: "2024-01-12T16:45:00Z",
    createdBy: "USR-001"
  },
  {
    id: "ROLE-007",
    name: "accountant",
    displayName: "Muhasebeci",
    description: "Mali işler ve cari hesap yönetimi için özelleştirilmiş rol",
    color: "orange",
    level: 2,
    isSystemRole: false,
    isActive: false,
    permissions: ["current_accounts.*", "reports.financial", "reports.operational"],
    userCount: 0,
    createdAt: "2023-12-01T00:00:00Z",
    updatedAt: "2024-01-08T13:20:00Z",
    createdBy: "USR-002"
  }
]

const getRoleIcon = (name: string) => {
  switch (name) {
    case "super_admin": return <Crown className="h-4 w-4 text-yellow-600" />
    case "admin": return <Shield className="h-4 w-4 text-red-600" />
    case "manager": return <Award className="h-4 w-4 text-purple-600" />
    case "employee": return <User className="h-4 w-4 text-blue-600" />
    case "viewer": return <Eye className="h-4 w-4 text-gray-600" />
    case "lab_specialist": return <Activity className="h-4 w-4 text-green-600" />
    case "accountant": return <BarChart3 className="h-4 w-4 text-orange-600" />
    default: return <User className="h-4 w-4" />
  }
}

const getRoleColor = (color: string) => {
  const colors = {
    yellow: "bg-yellow-100 text-yellow-800 border-yellow-200",
    red: "bg-red-100 text-red-800 border-red-200", 
    purple: "bg-purple-100 text-purple-800 border-purple-200",
    blue: "bg-blue-100 text-blue-800 border-blue-200",
    gray: "bg-gray-100 text-gray-800 border-gray-200",
    green: "bg-green-100 text-green-800 border-green-200",
    orange: "bg-orange-100 text-orange-800 border-orange-200"
  }
  return colors[color as keyof typeof colors] || colors.gray
}

const getPermissionIcon = (action: string) => {
  switch (action) {
    case "read": return <Eye className="h-3 w-3 text-blue-600" />
    case "write": return <Edit className="h-3 w-3 text-green-600" />
    case "delete": return <Trash2 className="h-3 w-3 text-red-600" />
    case "approve": return <CheckCircle className="h-3 w-3 text-purple-600" />
    case "export": return <Download className="h-3 w-3 text-orange-600" />
    case "import": return <Upload className="h-3 w-3 text-cyan-600" />
    case "admin": return <Settings className="h-3 w-3 text-red-600" />
    default: return <Key className="h-3 w-3" />
  }
}

const getModuleIcon = (module: string) => {
  switch (module) {
    case "current_accounts": return <Building2 className="h-4 w-4 text-blue-600" />
    case "laboratory": return <Activity className="h-4 w-4 text-green-600" />
    case "personnel": return <Users className="h-4 w-4 text-purple-600" />
    case "users": return <UserCheck className="h-4 w-4 text-red-600" />
    case "reports": return <BarChart3 className="h-4 w-4 text-orange-600" />
    case "system": return <Settings className="h-4 w-4 text-gray-600" />
    default: return <Key className="h-4 w-4" />
  }
}

export default function RolesPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [isNewRoleOpen, setIsNewRoleOpen] = useState(false)
  const [selectedRole, setSelectedRole] = useState<Role | null>(null)
  const [isPermissionDialogOpen, setIsPermissionDialogOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<"roles" | "permissions">("roles")

  const filteredRoles = mockRoles.filter(role => {
    const matchesSearch = role.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         role.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = selectedStatus === "all" || 
                         (selectedStatus === "active" && role.isActive) ||
                         (selectedStatus === "inactive" && !role.isActive)
    
    return matchesSearch && matchesStatus
  })

  const filteredPermissions = mockPermissions.filter(permission => {
    const matchesSearch = permission.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         permission.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === "all" || permission.category === selectedCategory
    
    return matchesSearch && matchesCategory
  })

  const roleStats = {
    totalRoles: mockRoles.length,
    activeRoles: mockRoles.filter(r => r.isActive).length,
    systemRoles: mockRoles.filter(r => r.isSystemRole).length,
    customRoles: mockRoles.filter(r => !r.isSystemRole).length,
    totalPermissions: mockPermissions.length,
    systemPermissions: mockPermissions.filter(p => p.isSystemLevel).length,
    assignedUsers: mockRoles.reduce((acc, role) => acc + role.userCount, 0),
    unassignedRoles: mockRoles.filter(r => r.userCount === 0).length
  }

  const permissionsByModule = mockPermissions.reduce((acc, permission) => {
    if (!acc[permission.module]) {
      acc[permission.module] = []
    }
    acc[permission.module].push(permission)
    return acc
  }, {} as Record<string, Permission[]>)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Rol ve Yetki Yönetimi</h1>
          <p className="text-gray-600 mt-1">
            Kullanıcı rollerini ve sistem yetkilerini yönetin
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            İçe Aktar
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Dışa Aktar
          </Button>
          <Dialog open={isNewRoleOpen} onOpenChange={setIsNewRoleOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Yeni Rol
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Yeni Rol Oluştur</DialogTitle>
                <DialogDescription>
                  Yeni kullanıcı rolü tanımlayın ve yetkilerini belirleyin.
                </DialogDescription>
              </DialogHeader>
              
              <Tabs defaultValue="basic" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="basic">Temel Bilgiler</TabsTrigger>
                  <TabsTrigger value="permissions">Yetkiler</TabsTrigger>
                  <TabsTrigger value="users">Kullanıcılar</TabsTrigger>
                </TabsList>
                
                <TabsContent value="basic" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="roleName">Rol Adı</Label>
                      <Input id="roleName" placeholder="Rol için teknik ad..." />
                    </div>
                    <div>
                      <Label htmlFor="displayName">Görünür Ad</Label>
                      <Input id="displayName" placeholder="Kullanıcılara gösterilecek ad..." />
                    </div>
                    <div className="col-span-2">
                      <Label htmlFor="description">Açıklama</Label>
                      <Textarea id="description" placeholder="Rol hakkında detaylı açıklama..." />
                    </div>
                    <div>
                      <Label htmlFor="level">Yetki Seviyesi</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Yetki seviyesi..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1 - Görüntüleyici</SelectItem>
                          <SelectItem value="2">2 - Çalışan</SelectItem>
                          <SelectItem value="3">3 - Müdür</SelectItem>
                          <SelectItem value="4">4 - Yönetici</SelectItem>
                          <SelectItem value="5">5 - Süper Yönetici</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="color">Renk</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Rol rengi..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="blue">Mavi</SelectItem>
                          <SelectItem value="green">Yeşil</SelectItem>
                          <SelectItem value="purple">Mor</SelectItem>
                          <SelectItem value="orange">Turuncu</SelectItem>
                          <SelectItem value="red">Kırmızı</SelectItem>
                          <SelectItem value="gray">Gri</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="permissions" className="space-y-4">
                  <div className="space-y-6">
                    {Object.entries(permissionsByModule).map(([module, permissions]) => (
                      <div key={module} className="border rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-3">
                          {getModuleIcon(module)}
                          <h4 className="font-semibold capitalize">{module.replace('_', ' ')}</h4>
                        </div>
                        <div className="grid grid-cols-1 gap-2">
                          {permissions.map(permission => (
                            <label key={permission.id} className="flex items-center space-x-2">
                              <input type="checkbox" className="rounded border-gray-300" />
                              <div className="flex items-center gap-2 flex-1">
                                {getPermissionIcon(permission.action)}
                                <span className="text-sm font-medium">{permission.name}</span>
                                {permission.isSystemLevel && (
                                  <Badge variant="outline" className="text-xs">
                                    <Shield className="h-3 w-3 mr-1" />
                                    Sistem
                                  </Badge>
                                )}
                              </div>
                              <span className="text-xs text-gray-500">{permission.description}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>
                
                <TabsContent value="users" className="space-y-4">
                  <div>
                    <Label>Bu role atanacak kullanıcıları seçin</Label>
                    <div className="mt-2 space-y-2">
                      <label className="flex items-center space-x-2">
                        <input type="checkbox" className="rounded border-gray-300" />
                        <span className="text-sm">Ahmet Yılmaz (ahmet.yilmaz)</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input type="checkbox" className="rounded border-gray-300" />
                        <span className="text-sm">Ayşe Kaya (ayse.kaya)</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input type="checkbox" className="rounded border-gray-300" />
                        <span className="text-sm">Mehmet Özkan (mehmet.ozkan)</span>
                      </label>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
              
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsNewRoleOpen(false)}>
                  İptal
                </Button>
                <Button onClick={() => setIsNewRoleOpen(false)}>
                  Rol Oluştur
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "roles" | "permissions")}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="roles">Roller</TabsTrigger>
          <TabsTrigger value="permissions">Yetkiler</TabsTrigger>
        </TabsList>
        
        <TabsContent value="roles" className="space-y-6">
          {/* Role Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Toplam Rol</p>
                    <p className="text-2xl font-bold text-blue-600">{roleStats.totalRoles}</p>
                    <p className="text-xs text-gray-500 mt-1">{roleStats.activeRoles} aktif</p>
                  </div>
                  <Shield className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Sistem Rolleri</p>
                    <p className="text-2xl font-bold text-red-600">{roleStats.systemRoles}</p>
                    <p className="text-xs text-gray-500 mt-1">Önceden tanımlı</p>
                  </div>
                  <Crown className="h-8 w-8 text-red-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Özel Roller</p>
                    <p className="text-2xl font-bold text-purple-600">{roleStats.customRoles}</p>
                    <p className="text-xs text-gray-500 mt-1">Kullanıcı tanımlı</p>
                  </div>
                  <Award className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Atanan Kullanıcı</p>
                    <p className="text-2xl font-bold text-green-600">{roleStats.assignedUsers}</p>
                    <p className="text-xs text-gray-500 mt-1">{roleStats.unassignedRoles} rol boş</p>
                  </div>
                  <Users className="h-8 w-8 text-green-600" />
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
                    placeholder="Rol adı, açıklama ara..."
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
                    <SelectItem value="active">Aktif</SelectItem>
                    <SelectItem value="inactive">Pasif</SelectItem>
                  </SelectContent>
                </Select>

                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-2" />
                  Filtrele
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Roles List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRoles.map((role) => (
              <Card key={role.id} className={`hover:shadow-md transition-shadow border-l-4 ${
                role.isActive ? 'border-l-green-500' : 'border-l-gray-400'
              }`}>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        {getRoleIcon(role.name)}
                        <div>
                          <h3 className="font-semibold text-lg text-gray-900">{role.displayName}</h3>
                          <p className="text-sm text-gray-500">@{role.name}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {role.isSystemRole && (
                          <Badge variant="outline" className="text-xs">
                            <Crown className="h-3 w-3 mr-1" />
                            Sistem
                          </Badge>
                        )}
                        <div className={`px-2 py-1 rounded-full text-xs font-medium border ${getRoleColor(role.color)}`}>
                          Seviye {role.level}
                        </div>
                      </div>
                    </div>

                    <p className="text-sm text-gray-600">{role.description}</p>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="text-center p-2 bg-blue-50 rounded">
                        <p className="text-xs text-gray-500">Kullanıcı Sayısı</p>
                        <p className="font-semibold text-blue-700">{role.userCount}</p>
                      </div>
                      <div className="text-center p-2 bg-purple-50 rounded">
                        <p className="text-xs text-gray-500">Yetki Sayısı</p>
                        <p className="font-semibold text-purple-700">
                          {role.permissions[0] === "*" ? "Tümü" : role.permissions.length}
                        </p>
                      </div>
                    </div>

                    <div className="text-xs text-gray-500">
                      <div>Oluşturulma: {new Date(role.createdAt).toLocaleDateString('tr-TR')}</div>
                      <div>Son güncelleme: {new Date(role.updatedAt).toLocaleDateString('tr-TR')}</div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t">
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
                      
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm">
                          <Copy className="h-4 w-4 mr-2" />
                          Kopyala
                        </Button>
                        {!role.isSystemRole && (
                          <Button variant="outline" size="sm">
                            <Trash2 className="h-4 w-4 mr-2" />
                            Sil
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredRoles.length === 0 && (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg font-medium text-gray-900 mb-2">Rol bulunamadı</p>
                  <p className="text-gray-600">
                    Arama kriterlerinizi değiştirin veya yeni rol oluşturun.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
        
        <TabsContent value="permissions" className="space-y-6">
          {/* Permission Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Toplam Yetki</p>
                    <p className="text-2xl font-bold text-blue-600">{roleStats.totalPermissions}</p>
                    <p className="text-xs text-gray-500 mt-1">Tüm modüller</p>
                  </div>
                  <Key className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Sistem Yetkileri</p>
                    <p className="text-2xl font-bold text-red-600">{roleStats.systemPermissions}</p>
                    <p className="text-xs text-gray-500 mt-1">Kritik yetkiler</p>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-red-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Modül Sayısı</p>
                    <p className="text-2xl font-bold text-purple-600">{Object.keys(permissionsByModule).length}</p>
                    <p className="text-xs text-gray-500 mt-1">Farklı modül</p>
                  </div>
                  <Building2 className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Permission Filters */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <Search className="h-4 w-4 text-gray-500" />
                  <Input
                    placeholder="Yetki adı, açıklama ara..."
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
                    <SelectItem value="system">Sistem</SelectItem>
                    <SelectItem value="data">Veri</SelectItem>
                    <SelectItem value="user">Kullanıcı</SelectItem>
                    <SelectItem value="report">Rapor</SelectItem>
                  </SelectContent>
                </Select>

                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-2" />
                  Filtrele
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Permissions by Module */}
          <div className="space-y-6">
            {Object.entries(permissionsByModule).map(([module, permissions]) => {
              const modulePermissions = permissions.filter(p => 
                p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.description.toLowerCase().includes(searchQuery.toLowerCase())
              ).filter(p => 
                selectedCategory === "all" || p.category === selectedCategory
              )

              if (modulePermissions.length === 0) return null

              return (
                <Card key={module}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      {getModuleIcon(module)}
                      <span className="capitalize">{module.replace('_', ' ')}</span>
                      <Badge variant="outline">{modulePermissions.length} yetki</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {modulePermissions.map(permission => (
                        <div key={permission.id} className="border rounded-lg p-4 space-y-2">
                          <div className="flex items-center gap-2">
                            {getPermissionIcon(permission.action)}
                            <h4 className="font-medium">{permission.name}</h4>
                            {permission.isSystemLevel && (
                              <Badge variant="destructive" className="text-xs">
                                <Shield className="h-3 w-3 mr-1" />
                                Sistem
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-600">{permission.description}</p>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {permission.category}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {permission.action}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>
      </Tabs>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Hızlı İşlemler
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-24 flex-col gap-2">
              <Copy className="h-8 w-8 text-blue-600" />
              <span className="text-sm">Rol Şablonu</span>
            </Button>
            <Button variant="outline" className="h-24 flex-col gap-2">
              <UserCheck className="h-8 w-8 text-green-600" />
              <span className="text-sm">Toplu Atama</span>
            </Button>
            <Button variant="outline" className="h-24 flex-col gap-2">
              <Shield className="h-8 w-8 text-purple-600" />
              <span className="text-sm">Yetki Analizi</span>
            </Button>
            <Button variant="outline" className="h-24 flex-col gap-2">
              <FileText className="h-8 w-8 text-orange-600" />
              <span className="text-sm">Yetki Raporu</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}