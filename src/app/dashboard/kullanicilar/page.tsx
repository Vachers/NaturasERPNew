"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Users,
  UserPlus,
  Shield,
  Crown,
  Key,
  Lock,
  Unlock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Settings,
  Eye,
  Edit,
  Trash2,
  MoreHorizontal,
  Mail,
  Phone,
  Calendar,
  Activity,
  Globe,
  Smartphone,
  Download,
  Plus,
  Search,
  Filter,
  UserCheck,
  UserX
} from "lucide-react"
import Link from "next/link"

interface User {
  id: string
  username: string
  email: string
  firstName: string
  lastName: string
  phone?: string
  status: "active" | "inactive" | "suspended" | "pending"
  role: "admin" | "manager" | "user" | "guest" | "system"
  permissions: string[]
  lastLogin: string
  createdAt: string
  loginAttempts: number
  isLocked: boolean
  twoFactorEnabled: boolean
  emailVerified: boolean
  phoneVerified: boolean
  department: string
  avatar?: string
  sessionCount: number
  ipAddress?: string
  userAgent?: string
  notes?: string
}

const mockUsers: User[] = [
  {
    id: "USR-001",
    username: "admin",
    email: "admin@company.com",
    firstName: "Sistem",
    lastName: "Yöneticisi",
    phone: "+90 532 123 45 67",
    status: "active",
    role: "admin",
    permissions: ["all"],
    lastLogin: "2024-01-21T14:30:00Z",
    createdAt: "2023-01-15T08:00:00Z",
    loginAttempts: 0,
    isLocked: false,
    twoFactorEnabled: true,
    emailVerified: true,
    phoneVerified: true,
    department: "IT",
    sessionCount: 2,
    ipAddress: "192.168.1.100",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
    notes: "Sistem ana yöneticisi"
  },
  {
    id: "USR-002",
    username: "mehmet.yilmaz",
    email: "mehmet.yilmaz@company.com",
    firstName: "Mehmet",
    lastName: "Yılmaz",
    phone: "+90 532 234 56 78",
    status: "active",
    role: "manager",
    permissions: ["production", "quality", "reports"],
    lastLogin: "2024-01-21T13:45:00Z",
    createdAt: "2023-03-20T10:00:00Z",
    loginAttempts: 0,
    isLocked: false,
    twoFactorEnabled: true,
    emailVerified: true,
    phoneVerified: true,
    department: "Production",
    sessionCount: 1,
    ipAddress: "192.168.1.105",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
    notes: "Üretim müdürü"
  },
  {
    id: "USR-003",
    username: "fatma.kaya",
    email: "fatma.kaya@company.com",
    firstName: "Fatma",
    lastName: "Kaya",
    phone: "+90 532 345 67 89",
    status: "active",
    role: "user",
    permissions: ["laboratory", "quality", "reports"],
    lastLogin: "2024-01-21T12:20:00Z",
    createdAt: "2023-07-10T14:00:00Z",
    loginAttempts: 0,
    isLocked: false,
    twoFactorEnabled: false,
    emailVerified: true,
    phoneVerified: false,
    department: "Quality Assurance",
    sessionCount: 1,
    ipAddress: "192.168.1.110",
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
    notes: "Kalite kontrol uzmanı"
  },
  {
    id: "USR-004",
    username: "ali.demir",
    email: "ali.demir@company.com",
    firstName: "Ali",
    lastName: "Demir",
    phone: "+90 532 456 78 90",
    status: "suspended",
    role: "user",
    permissions: ["rd", "reports"],
    lastLogin: "2024-01-18T16:00:00Z",
    createdAt: "2023-09-01T09:00:00Z",
    loginAttempts: 5,
    isLocked: true,
    twoFactorEnabled: false,
    emailVerified: true,
    phoneVerified: false,
    department: "R&D",
    sessionCount: 0,
    ipAddress: "192.168.1.115",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
    notes: "Çok fazla başarısız giriş denemesi nedeniyle askıya alındı"
  },
  {
    id: "USR-005",
    username: "ayse.ozkan",
    email: "ayse.ozkan@company.com",
    firstName: "Ayşe",
    lastName: "Özkan",
    phone: "+90 532 567 89 01",
    status: "pending",
    role: "user",
    permissions: ["hr", "reports"],
    lastLogin: "",
    createdAt: "2024-01-20T11:00:00Z",
    loginAttempts: 0,
    isLocked: false,
    twoFactorEnabled: false,
    emailVerified: false,
    phoneVerified: false,
    department: "Human Resources",
    sessionCount: 0,
    notes: "Yeni kullanıcı, e-posta onayı bekliyor"
  },
  {
    id: "USR-006",
    username: "guest.user",
    email: "guest@company.com",
    firstName: "Misafir",
    lastName: "Kullanıcı",
    status: "inactive",
    role: "guest",
    permissions: ["reports:read"],
    lastLogin: "2024-01-15T10:00:00Z",
    createdAt: "2024-01-10T15:00:00Z",
    loginAttempts: 0,
    isLocked: false,
    twoFactorEnabled: false,
    emailVerified: true,
    phoneVerified: false,
    department: "External",
    sessionCount: 0,
    notes: "Misafir erişim hesabı"
  }
]

const getRoleInfo = (role: string) => {
  const roles = {
    admin: { name: "Yönetici", color: "bg-red-100 text-red-800", icon: <Crown className="h-3 w-3" /> },
    manager: { name: "Müdür", color: "bg-purple-100 text-purple-800", icon: <Shield className="h-3 w-3" /> },
    user: { name: "Kullanıcı", color: "bg-blue-100 text-blue-800", icon: <Users className="h-3 w-3" /> },
    guest: { name: "Misafir", color: "bg-gray-100 text-gray-800", icon: <Eye className="h-3 w-3" /> },
    system: { name: "Sistem", color: "bg-green-100 text-green-800", icon: <Settings className="h-3 w-3" /> }
  }
  
  return roles[role as keyof typeof roles] || roles.user
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case "active": return <CheckCircle className="h-4 w-4 text-green-600" />
    case "inactive": return <XCircle className="h-4 w-4 text-gray-600" />
    case "suspended": return <XCircle className="h-4 w-4 text-red-600" />
    case "pending": return <Clock className="h-4 w-4 text-yellow-600" />
    default: return <Clock className="h-4 w-4 text-gray-600" />
  }
}

const getStatusBadge = (status: string) => {
  switch (status) {
    case "active": return <Badge variant="default">Aktif</Badge>
    case "inactive": return <Badge variant="secondary">Pasif</Badge>
    case "suspended": return <Badge variant="destructive">Askıda</Badge>
    case "pending": return <Badge variant="outline">Beklemede</Badge>
    default: return <Badge variant="outline">Bilinmeyor</Badge>
  }
}

export default function UsersPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedRole, setSelectedRole] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all")
  const [isNewUserOpen, setIsNewUserOpen] = useState(false)

  const filteredUsers = mockUsers.filter(user => {
    const matchesSearch = `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.username.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesRole = selectedRole === "all" || user.role === selectedRole
    const matchesStatus = selectedStatus === "all" || user.status === selectedStatus
    const matchesDepartment = selectedDepartment === "all" || user.department === selectedDepartment
    
    return matchesSearch && matchesRole && matchesStatus && matchesDepartment
  })

  const departments = Array.from(new Set(mockUsers.map(u => u.department).filter(Boolean)))
  const roles = Array.from(new Set(mockUsers.map(u => u.role)))

  const userStats = {
    totalUsers: mockUsers.length,
    activeUsers: mockUsers.filter(u => u.status === "active").length,
    suspendedUsers: mockUsers.filter(u => u.status === "suspended").length,
    pendingUsers: mockUsers.filter(u => u.status === "pending").length,
    lockedUsers: mockUsers.filter(u => u.isLocked).length,
    twoFactorUsers: mockUsers.filter(u => u.twoFactorEnabled).length,
    onlineUsers: mockUsers.filter(u => u.sessionCount > 0).length,
    unverifiedEmails: mockUsers.filter(u => !u.emailVerified).length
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
            <Download className="h-4 w-4 mr-2" />
            Kullanıcı Raporu
          </Button>
          <Dialog open={isNewUserOpen} onOpenChange={setIsNewUserOpen}>
            <DialogTrigger asChild>
              <Button>
                <UserPlus className="h-4 w-4 mr-2" />
                Yeni Kullanıcı
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Yeni Kullanıcı Oluştur</DialogTitle>
                <DialogDescription>
                  Yeni kullanıcı hesabı oluşturun ve yetkilendirin.
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">Ad</Label>
                  <Input id="firstName" placeholder="Kullanıcı adı..." />
                </div>
                <div>
                  <Label htmlFor="lastName">Soyad</Label>
                  <Input id="lastName" placeholder="Kullanıcı soyadı..." />
                </div>
                <div>
                  <Label htmlFor="email">E-posta</Label>
                  <Input id="email" type="email" placeholder="kullanici@company.com" />
                </div>
                <div>
                  <Label htmlFor="username">Kullanıcı Adı</Label>
                  <Input id="username" placeholder="kullanici.adi" />
                </div>
                <div>
                  <Label htmlFor="role">Rol</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Rol seçin..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="user">Kullanıcı</SelectItem>
                      <SelectItem value="manager">Müdür</SelectItem>
                      <SelectItem value="admin">Yönetici</SelectItem>
                      <SelectItem value="guest">Misafir</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="department">Departman</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Departman seçin..." />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map(dept => (
                        <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2">
                  <div className="flex items-center space-x-2">
                    <Switch id="twoFactor" />
                    <Label htmlFor="twoFactor">İki faktörlü kimlik doğrulamayı etkinleştir</Label>
                  </div>
                </div>
              </div>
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

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Kullanıcı</p>
                <p className="text-2xl font-bold text-gray-900">{userStats.totalUsers}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {userStats.activeUsers} aktif
                </p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Online</p>
                <p className="text-2xl font-bold text-green-600">{userStats.onlineUsers}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Şu an aktif
                </p>
              </div>
              <Activity className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Güvenlik</p>
                <p className="text-2xl font-bold text-purple-600">{userStats.twoFactorUsers}</p>
                <p className="text-xs text-gray-500 mt-1">
                  2FA etkin
                </p>
              </div>
              <Shield className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Uyarılar</p>
                <p className="text-2xl font-bold text-red-600">
                  {userStats.suspendedUsers + userStats.lockedUsers}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Dikkat gerekli
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Access */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/dashboard/kullanicilar/roller">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <Shield className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Rol Yönetimi</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Kullanıcı rolleri ve yetki tanımlamaları
                </p>
                <Badge variant="outline">
                  {roles.length} Rol
                </Badge>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/kullanicilar/yetkiler">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <Key className="h-12 w-12 text-orange-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Yetki Matrisi</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Detaylı yetki atama ve kontrolü
                </p>
                <Badge variant="outline">
                  Yetkilendirme
                </Badge>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/kullanicilar/oturumlar">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <Activity className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">Oturum Yönetimi</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Aktif oturumlar ve güvenlik logları
                </p>
                <Badge variant="outline">
                  {userStats.onlineUsers} Aktif
                </Badge>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-gray-500" />
              <Input
                placeholder="Ad, e-posta, kullanıcı adı ara..."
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
                {roles.map(role => {
                  const roleInfo = getRoleInfo(role)
                  return (
                    <SelectItem key={role} value={role}>{roleInfo.name}</SelectItem>
                  )
                })}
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
                <SelectItem value="suspended">Askıda</SelectItem>
                <SelectItem value="pending">Beklemede</SelectItem>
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

            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filtrele
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Users List */}
      <div className="space-y-4">
        {filteredUsers.map((user) => {
          const roleInfo = getRoleInfo(user.role)
          return (
            <Card key={user.id} className={`hover:shadow-md transition-shadow ${
              user.status === "suspended" || user.isLocked ? "border-red-200 bg-red-50" : 
              user.status === "pending" ? "border-yellow-200 bg-yellow-50" : ""
            }`}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="relative">
                      <Avatar className="h-16 w-16">
                        <AvatarImage src={user.avatar} alt={`${user.firstName} ${user.lastName}`} />
                        <AvatarFallback className="text-lg">
                          {user.firstName[0]}{user.lastName[0]}
                        </AvatarFallback>
                      </Avatar>
                      {user.sessionCount > 0 && (
                        <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-green-500 border-2 border-white rounded-full"></div>
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg text-gray-900">
                          {user.firstName} {user.lastName}
                        </h3>
                        {getStatusBadge(user.status)}
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${roleInfo.color} flex items-center gap-1`}>
                          {roleInfo.icon}
                          {roleInfo.name}
                        </span>
                        {user.twoFactorEnabled && (
                          <Badge variant="outline" className="text-xs">
                            <Shield className="h-3 w-3 mr-1" />
                            2FA
                          </Badge>
                        )}
                        {user.isLocked && (
                          <Badge variant="destructive" className="text-xs">
                            <Lock className="h-3 w-3 mr-1" />
                            Kilitli
                          </Badge>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                        <div>
                          <span className="font-medium">Kullanıcı Adı:</span> {user.username}
                        </div>
                        <div className="flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {user.email}
                          {user.emailVerified && <CheckCircle className="h-3 w-3 text-green-600" />}
                        </div>
                        {user.phone && (
                          <div className="flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {user.phone}
                            {user.phoneVerified && <CheckCircle className="h-3 w-3 text-green-600" />}
                          </div>
                        )}
                        <div>
                          <span className="font-medium">Departman:</span> {user.department}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Katılım: {new Date(user.createdAt).toLocaleDateString('tr-TR')}
                        </div>
                        <div className="flex items-center gap-1">
                          <Activity className="h-3 w-3" />
                          Son Giriş: {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString('tr-TR') : "Hiç"}
                        </div>
                        <div>
                          <span className="font-medium">Oturum:</span> {user.sessionCount} aktif
                        </div>
                        <div>
                          <span className="font-medium">Başarısız Giriş:</span> {user.loginAttempts}
                        </div>
                      </div>

                      {user.ipAddress && (
                        <div className="text-sm text-gray-600 mb-2">
                          <span className="font-medium">Son IP:</span> {user.ipAddress}
                        </div>
                      )}

                      <div className="text-sm text-gray-600 mb-2">
                        <span className="font-medium">Yetkiler:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {user.permissions.slice(0, 5).map((permission, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {permission === "all" ? "Tüm Yetkiler" : permission}
                            </Badge>
                          ))}
                          {user.permissions.length > 5 && (
                            <Badge variant="secondary" className="text-xs">
                              +{user.permissions.length - 5} daha
                            </Badge>
                          )}
                        </div>
                      </div>

                      {user.notes && (
                        <div className="text-sm text-gray-600">
                          <span className="font-medium">Not:</span> {user.notes}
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
                    {user.status === "suspended" ? (
                      <Button variant="outline" size="sm">
                        <UserCheck className="h-4 w-4 mr-2" />
                        Aktifleştir
                      </Button>
                    ) : user.status === "active" ? (
                      <Button variant="outline" size="sm">
                        <UserX className="h-4 w-4 mr-2" />
                        Askıya Al
                      </Button>
                    ) : null}
                    <Button variant="outline" size="sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {filteredUsers.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">Kullanıcı bulunamadı</p>
              <p className="text-gray-600">
                Arama kriterlerinizi değiştirin veya yeni kullanıcı ekleyin.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Security Alerts */}
      {(userStats.suspendedUsers > 0 || userStats.lockedUsers > 0 || userStats.unverifiedEmails > 0) && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-800">
              <AlertTriangle className="h-5 w-5" />
              Güvenlik Uyarıları
            </CardTitle>
            <CardDescription className="text-red-700">
              Dikkat gereken kullanıcı durumları
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {userStats.suspendedUsers > 0 && (
                <div className="p-3 bg-white rounded border">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Askıya Alınmış Kullanıcılar</p>
                      <p className="text-sm text-gray-600">
                        {userStats.suspendedUsers} kullanıcı hesabı askıya alınmış
                      </p>
                    </div>
                    <Button size="sm" variant="outline">
                      İncele
                    </Button>
                  </div>
                </div>
              )}
              
              {userStats.lockedUsers > 0 && (
                <div className="p-3 bg-white rounded border">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Kilitli Hesaplar</p>
                      <p className="text-sm text-gray-600">
                        {userStats.lockedUsers} hesap çok fazla başarısız giriş nedeniyle kilitli
                      </p>
                    </div>
                    <Button size="sm" variant="outline">
                      Kilidi Aç
                    </Button>
                  </div>
                </div>
              )}

              {userStats.unverifiedEmails > 0 && (
                <div className="p-3 bg-white rounded border">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Doğrulanmamış E-postalar</p>
                      <p className="text-sm text-gray-600">
                        {userStats.unverifiedEmails} kullanıcının e-posta adresi doğrulanmamış
                      </p>
                    </div>
                    <Button size="sm" variant="outline">
                      E-posta Gönder
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}