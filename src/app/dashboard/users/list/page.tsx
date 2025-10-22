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
  Users,
  Plus,
  Search,
  Filter,
  Download,
  Upload,
  Edit,
  Eye,
  Trash2,
  Lock,
  Unlock,
  Shield,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Globe,
  Smartphone,
  Monitor,
  Key,
  Settings,
  Activity,
  UserCheck,
  UserX,
  UserPlus,
  Crown,
  Award,
  MoreHorizontal,
  RefreshCw
} from "lucide-react"
import Link from "next/link"

interface SystemUser {
  id: string
  username: string
  email: string
  firstName: string
  lastName: string
  fullName: string
  phone?: string
  avatar?: string
  role: "super_admin" | "admin" | "manager" | "employee" | "viewer"
  department?: string
  position?: string
  status: "active" | "inactive" | "suspended" | "pending"
  emailVerified: boolean
  twoFactorEnabled: boolean
  lastLogin?: string
  lastLoginIP?: string
  loginCount: number
  failedLoginAttempts: number
  accountLocked: boolean
  lockoutEnd?: string
  createdAt: string
  updatedAt: string
  createdBy: string
  permissions: string[]
  sessionCount: number
  preferredLanguage: "tr" | "en"
  timezone: string
  notes?: string
  isOnline: boolean
}

const mockUsers: SystemUser[] = [
  {
    id: "USR-001",
    username: "admin",
    email: "admin@paretoverianalizi.com",
    firstName: "Sistem",
    lastName: "Yöneticisi",
    fullName: "Sistem Yöneticisi",
    phone: "+90 532 123 45 67",
    role: "super_admin",
    department: "BT",
    position: "Sistem Yöneticisi",
    status: "active",
    emailVerified: true,
    twoFactorEnabled: true,
    lastLogin: "2024-01-22T10:30:00Z",
    lastLoginIP: "192.168.1.100",
    loginCount: 1247,
    failedLoginAttempts: 0,
    accountLocked: false,
    createdAt: "2023-01-01T00:00:00Z",
    updatedAt: "2024-01-22T10:30:00Z",
    createdBy: "SYSTEM",
    permissions: ["*"],
    sessionCount: 2,
    preferredLanguage: "tr",
    timezone: "Europe/Istanbul",
    isOnline: true
  },
  {
    id: "USR-002",
    username: "ahmet.yilmaz",
    email: "ahmet.yilmaz@paretoverianalizi.com",
    firstName: "Ahmet",
    lastName: "Yılmaz",
    fullName: "Ahmet Yılmaz",
    phone: "+90 532 234 56 78",
    role: "admin",
    department: "Mühendislik",
    position: "Yazılım Geliştirici",
    status: "active",
    emailVerified: true,
    twoFactorEnabled: false,
    lastLogin: "2024-01-22T09:15:00Z",
    lastLoginIP: "192.168.1.105",
    loginCount: 342,
    failedLoginAttempts: 1,
    accountLocked: false,
    createdAt: "2023-05-15T08:00:00Z",
    updatedAt: "2024-01-22T09:15:00Z",
    createdBy: "USR-001",
    permissions: ["users.read", "users.write", "current_accounts.*", "laboratory.*"],
    sessionCount: 1,
    preferredLanguage: "tr",
    timezone: "Europe/Istanbul",
    notes: "Deneyimli yazılım geliştirici",
    isOnline: true
  },
  {
    id: "USR-003",
    username: "ayse.kaya",
    email: "ayse.kaya@paretoverianalizi.com",
    firstName: "Ayşe",
    lastName: "Kaya",
    fullName: "Ayşe Kaya",
    phone: "+90 532 345 67 89",
    role: "manager",
    department: "İnsan Kaynakları",
    position: "İK Müdürü",
    status: "active",
    emailVerified: true,
    twoFactorEnabled: true,
    lastLogin: "2024-01-21T17:45:00Z",
    lastLoginIP: "192.168.1.110",
    loginCount: 189,
    failedLoginAttempts: 0,
    accountLocked: false,
    createdAt: "2023-08-20T09:30:00Z",
    updatedAt: "2024-01-21T17:45:00Z",
    createdBy: "USR-001",
    permissions: ["personnel.*", "users.read", "reports.hr"],
    sessionCount: 0,
    preferredLanguage: "tr",
    timezone: "Europe/Istanbul",
    isOnline: false
  },
  {
    id: "USR-004",
    username: "mehmet.ozkan",
    email: "mehmet.ozkan@paretoverianalizi.com",
    firstName: "Mehmet",
    lastName: "Özkan",
    fullName: "Mehmet Özkan",
    phone: "+90 532 456 78 90",
    role: "employee",
    department: "Mühendislik",
    position: "Kıdemli Yazılım Geliştirici",
    status: "active",
    emailVerified: true,
    twoFactorEnabled: false,
    lastLogin: "2024-01-22T08:20:00Z",
    lastLoginIP: "192.168.1.115",
    loginCount: 156,
    failedLoginAttempts: 0,
    accountLocked: false,
    createdAt: "2023-10-01T10:00:00Z",
    updatedAt: "2024-01-22T08:20:00Z",
    createdBy: "USR-002",
    permissions: ["laboratory.read", "laboratory.write", "current_accounts.read"],
    sessionCount: 1,
    preferredLanguage: "tr",
    timezone: "Europe/Istanbul",
    notes: "Backend geliştirme uzmanı",
    isOnline: true
  },
  {
    id: "USR-005",
    username: "fatma.demir",
    email: "fatma.demir@paretoverianalizi.com",
    firstName: "Fatma",
    lastName: "Demir",
    fullName: "Fatma Demir",
    phone: "+90 532 567 89 01",
    role: "employee",
    department: "Pazarlama",
    position: "Dijital Pazarlama Uzmanı",
    status: "suspended",
    emailVerified: true,
    twoFactorEnabled: false,
    lastLogin: "2024-01-15T14:30:00Z",
    lastLoginIP: "192.168.1.120",
    loginCount: 87,
    failedLoginAttempts: 3,
    accountLocked: true,
    lockoutEnd: "2024-01-25T00:00:00Z",
    createdAt: "2023-12-01T11:30:00Z",
    updatedAt: "2024-01-20T16:00:00Z",
    createdBy: "USR-003",
    permissions: ["reports.marketing", "current_accounts.read"],
    sessionCount: 0,
    preferredLanguage: "tr",
    timezone: "Europe/Istanbul",
    notes: "Hesap güvenlik ihlali nedeniyle askıya alındı",
    isOnline: false
  },
  {
    id: "USR-006",
    username: "can.ozturk",
    email: "can.ozturk@paretoverianalizi.com",
    firstName: "Can",
    lastName: "Öztürk",
    fullName: "Can Öztürk",
    phone: "+90 532 678 90 12",
    role: "viewer",
    department: "Finans",
    position: "Mali İşler Uzmanı",
    status: "pending",
    emailVerified: false,
    twoFactorEnabled: false,
    loginCount: 0,
    failedLoginAttempts: 0,
    accountLocked: false,
    createdAt: "2024-01-20T15:45:00Z",
    updatedAt: "2024-01-20T15:45:00Z",
    createdBy: "USR-003",
    permissions: ["reports.financial"],
    sessionCount: 0,
    preferredLanguage: "tr",
    timezone: "Europe/Istanbul",
    notes: "Yeni kullanıcı - e-posta onayı bekleniyor",
    isOnline: false
  }
]

const getRoleIcon = (role: string) => {
  switch (role) {
    case "super_admin": return <Crown className="h-4 w-4 text-yellow-600" />
    case "admin": return <Shield className="h-4 w-4 text-red-600" />
    case "manager": return <Award className="h-4 w-4 text-purple-600" />
    case "employee": return <User className="h-4 w-4 text-blue-600" />
    case "viewer": return <Eye className="h-4 w-4 text-gray-600" />
    default: return <User className="h-4 w-4" />
  }
}

const getRoleName = (role: string) => {
  const names = {
    super_admin: "Süper Yönetici",
    admin: "Yönetici",
    manager: "Müdür",
    employee: "Çalışan",
    viewer: "Görüntüleyici"
  }
  return names[role as keyof typeof names] || role
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case "active": return <CheckCircle className="h-4 w-4 text-green-600" />
    case "inactive": return <XCircle className="h-4 w-4 text-gray-600" />
    case "suspended": return <AlertTriangle className="h-4 w-4 text-red-600" />
    case "pending": return <Clock className="h-4 w-4 text-orange-600" />
    default: return <Clock className="h-4 w-4" />
  }
}

const getStatusBadge = (status: string) => {
  const variants = {
    active: "default",
    inactive: "secondary",
    suspended: "destructive",
    pending: "secondary"
  } as const
  
  const labels = {
    active: "Aktif",
    inactive: "Pasif",
    suspended: "Askıya Alındı",
    pending: "Beklemede"
  }
  
  return (
    <Badge variant={variants[status as keyof typeof variants] || "outline"}>
      {labels[status as keyof typeof labels] || status}
    </Badge>
  )
}

export default function UsersListPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedRole, setSelectedRole] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all")
  const [isNewUserOpen, setIsNewUserOpen] = useState(false)
  const [selectedUsers, setSelectedUsers] = useState<string[]>([])

  const filteredUsers = mockUsers.filter(user => {
    const matchesSearch = user.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesRole = selectedRole === "all" || user.role === selectedRole
    const matchesStatus = selectedStatus === "all" || user.status === selectedStatus
    const matchesDepartment = selectedDepartment === "all" || user.department === selectedDepartment
    
    return matchesSearch && matchesRole && matchesStatus && matchesDepartment
  })

  const departments = Array.from(new Set(mockUsers.map(u => u.department).filter((d): d is string => Boolean(d)))).sort()
  const roles = Array.from(new Set(mockUsers.map(u => u.role))).sort()

  const userStats = {
    totalUsers: mockUsers.length,
    activeUsers: mockUsers.filter(u => u.status === "active").length,
    onlineUsers: mockUsers.filter(u => u.isOnline).length,
    suspendedUsers: mockUsers.filter(u => u.status === "suspended").length,
    pendingUsers: mockUsers.filter(u => u.status === "pending").length,
    lockedAccounts: mockUsers.filter(u => u.accountLocked).length,
    twoFactorEnabled: mockUsers.filter(u => u.twoFactorEnabled).length,
    unverifiedEmails: mockUsers.filter(u => !u.emailVerified).length
  }

  const handleSelectUser = (userId: string) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    )
  }

  const handleSelectAll = () => {
    if (selectedUsers.length === filteredUsers.length) {
      setSelectedUsers([])
    } else {
      setSelectedUsers(filteredUsers.map(u => u.id))
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Kullanıcı Yönetimi</h1>
          <p className="text-gray-600 mt-1">
            Sistem kullanıcılarını yönetin ve yetkilendirin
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
          <Dialog open={isNewUserOpen} onOpenChange={setIsNewUserOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Yeni Kullanıcı
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Yeni Kullanıcı Oluştur</DialogTitle>
                <DialogDescription>
                  Sisteme yeni kullanıcı ekleyin ve yetkilendirin.
                </DialogDescription>
              </DialogHeader>
              
              <Tabs defaultValue="basic" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="basic">Temel Bilgiler</TabsTrigger>
                  <TabsTrigger value="account">Hesap</TabsTrigger>
                  <TabsTrigger value="permissions">Yetkiler</TabsTrigger>
                  <TabsTrigger value="security">Güvenlik</TabsTrigger>
                </TabsList>
                
                <TabsContent value="basic" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstName">Ad</Label>
                      <Input id="firstName" placeholder="Kullanıcının adı..." />
                    </div>
                    <div>
                      <Label htmlFor="lastName">Soyad</Label>
                      <Input id="lastName" placeholder="Kullanıcının soyadı..." />
                    </div>
                    <div>
                      <Label htmlFor="email">E-posta</Label>
                      <Input id="email" type="email" placeholder="kullanici@paretoverianalizi.com" />
                    </div>
                    <div>
                      <Label htmlFor="phone">Telefon</Label>
                      <Input id="phone" placeholder="+90 532 123 45 67" />
                    </div>
                    <div>
                      <Label htmlFor="department">Departman</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Departman seçin..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="engineering">Mühendislik</SelectItem>
                          <SelectItem value="hr">İnsan Kaynakları</SelectItem>
                          <SelectItem value="finance">Finans</SelectItem>
                          <SelectItem value="marketing">Pazarlama</SelectItem>
                          <SelectItem value="it">BT</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="position">Pozisyon</Label>
                      <Input id="position" placeholder="Kullanıcının pozisyonu..." />
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="account" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="username">Kullanıcı Adı</Label>
                      <Input id="username" placeholder="Benzersiz kullanıcı adı..." />
                    </div>
                    <div>
                      <Label htmlFor="role">Rol</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Kullanıcı rolü..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="super_admin">Süper Yönetici</SelectItem>
                          <SelectItem value="admin">Yönetici</SelectItem>
                          <SelectItem value="manager">Müdür</SelectItem>
                          <SelectItem value="employee">Çalışan</SelectItem>
                          <SelectItem value="viewer">Görüntüleyici</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="status">Durum</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Hesap durumu..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">Aktif</SelectItem>
                          <SelectItem value="pending">Beklemede</SelectItem>
                          <SelectItem value="inactive">Pasif</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="language">Dil</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Tercih edilen dil..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="tr">Türkçe</SelectItem>
                          <SelectItem value="en">English</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="timezone">Saat Dilimi</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Saat dilimi..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Europe/Istanbul">Europe/Istanbul</SelectItem>
                          <SelectItem value="UTC">UTC</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="tempPassword">Geçici Şifre</Label>
                      <Input id="tempPassword" type="password" placeholder="Kullanıcı için geçici şifre..." />
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="permissions" className="space-y-4">
                  <div className="space-y-4">
                    <div>
                      <Label>Modül Yetkileri</Label>
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        <label className="flex items-center space-x-2">
                          <input type="checkbox" className="rounded border-gray-300" />
                          <span className="text-sm">Cari Hesaplar</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input type="checkbox" className="rounded border-gray-300" />
                          <span className="text-sm">Laboratuvar</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input type="checkbox" className="rounded border-gray-300" />
                          <span className="text-sm">Personel</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input type="checkbox" className="rounded border-gray-300" />
                          <span className="text-sm">Raporlar</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input type="checkbox" className="rounded border-gray-300" />
                          <span className="text-sm">Sistem Yönetimi</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input type="checkbox" className="rounded border-gray-300" />
                          <span className="text-sm">Kullanıcı Yönetimi</span>
                        </label>
                      </div>
                    </div>
                    <div>
                      <Label>İşlem Yetkileri</Label>
                      <div className="grid grid-cols-3 gap-2 mt-2">
                        <label className="flex items-center space-x-2">
                          <input type="checkbox" className="rounded border-gray-300" />
                          <span className="text-sm">Okuma</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input type="checkbox" className="rounded border-gray-300" />
                          <span className="text-sm">Yazma</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input type="checkbox" className="rounded border-gray-300" />
                          <span className="text-sm">Silme</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input type="checkbox" className="rounded border-gray-300" />
                          <span className="text-sm">Onaylama</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input type="checkbox" className="rounded border-gray-300" />
                          <span className="text-sm">Raporlama</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input type="checkbox" className="rounded border-gray-300" />
                          <span className="text-sm">İçe/Dışa Aktarma</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="security" className="space-y-4">
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <input type="checkbox" id="emailVerified" className="rounded border-gray-300" />
                      <Label htmlFor="emailVerified">E-posta onaylandı olarak işaretle</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input type="checkbox" id="twoFactor" className="rounded border-gray-300" />
                      <Label htmlFor="twoFactor">İki faktörlü kimlik doğrulamayı zorunlu kıl</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input type="checkbox" id="forcePasswordChange" className="rounded border-gray-300" />
                      <Label htmlFor="forcePasswordChange">İlk girişte şifre değiştirmeyi zorla</Label>
                    </div>
                    <div>
                      <Label htmlFor="notes">Notlar</Label>
                      <Textarea id="notes" placeholder="Kullanıcı hakkında ek notlar..." />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
              
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsNewUserOpen(false)}>
                  İptal
                </Button>
                <Button onClick={() => setIsNewUserOpen(false)}>
                  Kullanıcı Oluştur
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Kullanıcı</p>
                <p className="text-2xl font-bold text-blue-600">{userStats.totalUsers}</p>
                <p className="text-xs text-gray-500 mt-1">{userStats.activeUsers} aktif</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Çevrimiçi</p>
                <p className="text-2xl font-bold text-green-600">{userStats.onlineUsers}</p>
                <p className="text-xs text-gray-500 mt-1">Şu anda aktif</p>
              </div>
              <Activity className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Askıya Alındı</p>
                <p className="text-2xl font-bold text-red-600">{userStats.suspendedUsers}</p>
                <p className="text-xs text-gray-500 mt-1">{userStats.lockedAccounts} kilitli</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">2FA Etkin</p>
                <p className="text-2xl font-bold text-purple-600">{userStats.twoFactorEnabled}</p>
                <p className="text-xs text-gray-500 mt-1">Güvenli hesaplar</p>
              </div>
              <Shield className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Bekleyen Onaylar</p>
                <p className="text-2xl font-bold text-orange-600">{userStats.pendingUsers}</p>
                <p className="text-xs text-gray-500 mt-1">Yeni kayıtlar</p>
              </div>
              <Clock className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">E-posta Onayı Bekleyen</p>
                <p className="text-2xl font-bold text-yellow-600">{userStats.unverifiedEmails}</p>
                <p className="text-xs text-gray-500 mt-1">Doğrulama gerekli</p>
              </div>
              <Mail className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Bulk Actions */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-gray-500" />
                <Input
                  placeholder="Ad, kullanıcı adı, e-posta ara..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-64"
                />
              </div>
              
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Rol" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm Roller</SelectItem>
                  {roles.map(role => (
                    <SelectItem key={role} value={role}>{getRoleName(role)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Departman" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm Departmanlar</SelectItem>
                  {departments.map(department => (
                    <SelectItem key={department} value={department}>{department}</SelectItem>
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
                  <SelectItem value="inactive">Pasif</SelectItem>
                  <SelectItem value="suspended">Askıya Alındı</SelectItem>
                  <SelectItem value="pending">Beklemede</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filtrele
              </Button>
            </div>

            {selectedUsers.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">{selectedUsers.length} seçili</span>
                <Button variant="outline" size="sm">
                  <UserCheck className="h-4 w-4 mr-2" />
                  Aktifleştir
                </Button>
                <Button variant="outline" size="sm">
                  <UserX className="h-4 w-4 mr-2" />
                  Askıya Al
                </Button>
                <Button variant="outline" size="sm">
                  <Mail className="h-4 w-4 mr-2" />
                  E-posta Gönder
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Users List */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <input 
            type="checkbox" 
            className="rounded border-gray-300"
            checked={selectedUsers.length === filteredUsers.length}
            onChange={handleSelectAll}
          />
          <span>Tümünü seç</span>
        </div>

        {filteredUsers.map((user) => (
          <Card key={user.id} className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  <div className="flex items-center gap-3">
                    <input 
                      type="checkbox" 
                      className="rounded border-gray-300"
                      checked={selectedUsers.includes(user.id)}
                      onChange={() => handleSelectUser(user.id)}
                    />
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-lg relative">
                      {user.fullName.split(' ').map(n => n[0]).join('')}
                      {user.isOnline && (
                        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
                      )}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg text-gray-900">{user.fullName}</h3>
                      {getStatusBadge(user.status)}
                      <div className="flex items-center gap-1 text-sm">
                        {getRoleIcon(user.role)}
                        <span>{getRoleName(user.role)}</span>
                      </div>
                      {user.twoFactorEnabled && (
                        <Badge variant="outline" className="text-xs">
                          <Shield className="h-3 w-3 mr-1" />
                          2FA
                        </Badge>
                      )}
                      {user.accountLocked && (
                        <Badge variant="destructive" className="text-xs">
                          <Lock className="h-3 w-3 mr-1" />
                          Kilitli
                        </Badge>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        @{user.username}
                      </div>
                      <div className="flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {user.email}
                      </div>
                      <div className="flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {user.phone || "Belirtilmemiş"}
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {user.department} - {user.position}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-3">
                      <div className="text-center p-2 bg-blue-50 rounded">
                        <p className="text-xs text-gray-500">Son Giriş</p>
                        <p className="font-semibold text-blue-700">
                          {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString('tr-TR') : "Hiç"}
                        </p>
                      </div>
                      <div className="text-center p-2 bg-green-50 rounded">
                        <p className="text-xs text-gray-500">Giriş Sayısı</p>
                        <p className="font-semibold text-green-700">{user.loginCount}</p>
                      </div>
                      <div className="text-center p-2 bg-purple-50 rounded">
                        <p className="text-xs text-gray-500">Aktif Oturum</p>
                        <p className="font-semibold text-purple-700">{user.sessionCount}</p>
                      </div>
                      <div className="text-center p-2 bg-orange-50 rounded">
                        <p className="text-xs text-gray-500">Başarısız Giriş</p>
                        <p className="font-semibold text-orange-700">{user.failedLoginAttempts}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">IP:</span> {user.lastLoginIP || "Bilinmiyor"}
                      </div>
                      <div>
                        <span className="font-medium">Oluşturan:</span> {user.createdBy}
                      </div>
                      <div>
                        <span className="font-medium">Kayıt:</span> {new Date(user.createdAt).toLocaleDateString('tr-TR')}
                      </div>
                      <div>
                        <span className="font-medium">Dil:</span> {user.preferredLanguage.toUpperCase()}
                      </div>
                      <div>
                        <span className="font-medium">Saat Dilimi:</span> {user.timezone}
                      </div>
                      <div>
                        <span className="font-medium">E-posta:</span> {user.emailVerified ? "✓ Onaylandı" : "✗ Onaylanmadı"}
                      </div>
                    </div>

                    {user.notes && (
                      <div className="text-sm text-gray-600 mt-2">
                        <span className="font-medium">Notlar:</span> {user.notes}
                      </div>
                    )}

                    {user.permissions.length > 0 && (
                      <div className="text-sm text-gray-600 mt-2">
                        <span className="font-medium">Yetkiler:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {user.permissions.slice(0, 5).map(permission => (
                            <Badge key={permission} variant="outline" className="text-xs">
                              {permission}
                            </Badge>
                          ))}
                          {user.permissions.length > 5 && (
                            <Badge variant="outline" className="text-xs">
                              +{user.permissions.length - 5} daha...
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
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
                  {user.status === "active" ? (
                    <Button variant="outline" size="sm">
                      <Lock className="h-4 w-4 mr-2" />
                      Askıya Al
                    </Button>
                  ) : (
                    <Button variant="outline" size="sm">
                      <Unlock className="h-4 w-4 mr-2" />
                      Aktifleştir
                    </Button>
                  )}
                  <Button variant="outline" size="sm">
                    <Settings className="h-4 w-4 mr-2" />
                    Ayarlar
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredUsers.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">Kullanıcı bulunamadı</p>
              <p className="text-gray-600">
                Arama kriterlerinizi değiştirin veya yeni kullanıcı oluşturun.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Hızlı İşlemler
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-24 flex-col gap-2">
              <UserPlus className="h-8 w-8 text-blue-600" />
              <span className="text-sm">Toplu Kullanıcı Ekle</span>
            </Button>
            <Button variant="outline" className="h-24 flex-col gap-2">
              <RefreshCw className="h-8 w-8 text-green-600" />
              <span className="text-sm">Şifre Sıfırla</span>
            </Button>
            <Button variant="outline" className="h-24 flex-col gap-2">
              <Shield className="h-8 w-8 text-purple-600" />
              <span className="text-sm">Güvenlik Taraması</span>
            </Button>
            <Button variant="outline" className="h-24 flex-col gap-2">
              <Activity className="h-8 w-8 text-orange-600" />
              <span className="text-sm">Aktivite Logları</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}