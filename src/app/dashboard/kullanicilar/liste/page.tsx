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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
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
  UserX,
  ArrowUpDown,
  ChevronDown
} from "lucide-react"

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
  },
  {
    id: "USR-007",
    username: "cem.yurt",
    email: "cem.yurt@company.com",
    firstName: "Cem",
    lastName: "Yurt",
    phone: "+90 532 678 90 12",
    status: "active",
    role: "user",
    permissions: ["inventory", "reports"],
    lastLogin: "2024-01-21T11:15:00Z",
    createdAt: "2023-11-05T13:00:00Z",
    loginAttempts: 0,
    isLocked: false,
    twoFactorEnabled: true,
    emailVerified: true,
    phoneVerified: true,
    department: "Warehouse",
    sessionCount: 1,
    ipAddress: "192.168.1.120",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
    notes: "Depo sorumlusu"
  },
  {
    id: "USR-008",
    username: "seda.koc",
    email: "seda.koc@company.com",
    firstName: "Seda",
    lastName: "Koç",
    phone: "+90 532 789 01 23",
    status: "active",
    role: "manager",
    permissions: ["shipment", "logistics", "reports"],
    lastLogin: "2024-01-21T10:45:00Z",
    createdAt: "2023-05-15T09:30:00Z",
    loginAttempts: 0,
    isLocked: false,
    twoFactorEnabled: true,
    emailVerified: true,
    phoneVerified: true,
    department: "Logistics",
    sessionCount: 1,
    ipAddress: "192.168.1.125",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
    notes: "Lojistik müdürü"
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
    default: return <Badge variant="outline">Bilinmeyen</Badge>
  }
}

export default function UserListPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedRole, setSelectedRole] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all")
  const [sortBy, setSortBy] = useState<string>("name")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc")
  const [isNewUserOpen, setIsNewUserOpen] = useState(false)
  const [selectedUsers, setSelectedUsers] = useState<string[]>([])
  const [viewMode, setViewMode] = useState<"table" | "grid">("table")

  const filteredUsers = mockUsers.filter(user => {
    const matchesSearch = `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.username.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesRole = selectedRole === "all" || user.role === selectedRole
    const matchesStatus = selectedStatus === "all" || user.status === selectedStatus
    const matchesDepartment = selectedDepartment === "all" || user.department === selectedDepartment
    
    return matchesSearch && matchesRole && matchesStatus && matchesDepartment
  })

  const sortedUsers = [...filteredUsers].sort((a, b) => {
    let aValue: string | number
    let bValue: string | number

    switch (sortBy) {
      case "name":
        aValue = `${a.firstName} ${a.lastName}`
        bValue = `${b.firstName} ${b.lastName}`
        break
      case "email":
        aValue = a.email
        bValue = b.email
        break
      case "role":
        aValue = a.role
        bValue = b.role
        break
      case "department":
        aValue = a.department
        bValue = b.department
        break
      case "lastLogin":
        aValue = a.lastLogin
        bValue = b.lastLogin
        break
      case "created":
        aValue = a.createdAt
        bValue = b.createdAt
        break
      default:
        aValue = `${a.firstName} ${a.lastName}`
        bValue = `${b.firstName} ${b.lastName}`
    }

    if (typeof aValue === "string" && typeof bValue === "string") {
      return sortOrder === "asc" 
        ? aValue.localeCompare(bValue, 'tr')
        : bValue.localeCompare(aValue, 'tr')
    }

    return sortOrder === "asc" ? (aValue > bValue ? 1 : -1) : (aValue < bValue ? 1 : -1)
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

  const handleUserSelect = (userId: string) => {
    setSelectedUsers(prev => 
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    )
  }

  const handleSelectAll = () => {
    setSelectedUsers(
      selectedUsers.length === sortedUsers.length 
        ? [] 
        : sortedUsers.map(u => u.id)
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Kullanıcı Listesi</h1>
          <p className="text-gray-600 mt-1">
            Tüm sistem kullanıcılarını görüntüleyin ve yönetin
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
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

      {/* Filters and Controls */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-center gap-4 mb-4">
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

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Sıralama" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Ad Soyad</SelectItem>
                <SelectItem value="email">E-posta</SelectItem>
                <SelectItem value="role">Rol</SelectItem>
                <SelectItem value="department">Departman</SelectItem>
                <SelectItem value="lastLogin">Son Giriş</SelectItem>
                <SelectItem value="created">Oluşturma Tarihi</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
            >
              <ArrowUpDown className="h-4 w-4 mr-2" />
              {sortOrder === "asc" ? "A-Z" : "Z-A"}
            </Button>
          </div>

          {selectedUsers.length > 0 && (
            <div className="flex items-center gap-2 mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <span className="text-sm font-medium text-blue-800">
                {selectedUsers.length} kullanıcı seçili
              </span>
              <div className="flex items-center gap-2 ml-auto">
                <Button size="sm" variant="outline">
                  <Edit className="h-4 w-4 mr-2" />
                  Toplu Düzenle
                </Button>
                <Button size="sm" variant="outline">
                  <Mail className="h-4 w-4 mr-2" />
                  E-posta Gönder
                </Button>
                <Button size="sm" variant="destructive">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Sil
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Kullanıcılar ({sortedUsers.length})</span>
            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === "table" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("table")}
              >
                Tablo
              </Button>
              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("grid")}
              >
                Grid
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <input
                    type="checkbox"
                    checked={selectedUsers.length === sortedUsers.length && sortedUsers.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-gray-300"
                  />
                </TableHead>
                <TableHead>Kullanıcı</TableHead>
                <TableHead>Rol</TableHead>
                <TableHead>Departman</TableHead>
                <TableHead>Durum</TableHead>
                <TableHead>Son Giriş</TableHead>
                <TableHead>İşlemler</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedUsers.map((user) => {
                const roleInfo = getRoleInfo(user.role)
                return (
                  <TableRow key={user.id}>
                    <TableCell>
                      <input
                        type="checkbox"
                        checked={selectedUsers.includes(user.id)}
                        onChange={() => handleUserSelect(user.id)}
                        className="rounded border-gray-300"
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={user.avatar} alt={`${user.firstName} ${user.lastName}`} />
                            <AvatarFallback>
                              {user.firstName[0]}{user.lastName[0]}
                            </AvatarFallback>
                          </Avatar>
                          {user.sessionCount > 0 && (
                            <div className="absolute -bottom-1 -right-1 h-3 w-3 bg-green-500 border-2 border-white rounded-full"></div>
                          )}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">
                            {user.firstName} {user.lastName}
                          </div>
                          <div className="text-sm text-gray-600 flex items-center gap-2">
                            <Mail className="h-3 w-3" />
                            {user.email}
                            {user.emailVerified && <CheckCircle className="h-3 w-3 text-green-600" />}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${roleInfo.color} flex items-center gap-1 w-fit`}>
                        {roleInfo.icon}
                        {roleInfo.name}
                      </span>
                    </TableCell>
                    <TableCell>{user.department}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(user.status)}
                        {getStatusBadge(user.status)}
                        {user.isLocked && (
                          <Badge variant="destructive" className="text-xs">
                            <Lock className="h-3 w-3 mr-1" />
                            Kilitli
                          </Badge>
                        )}
                        {user.twoFactorEnabled && (
                          <Badge variant="outline" className="text-xs">
                            <Shield className="h-3 w-3 mr-1" />
                            2FA
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString('tr-TR') : "Hiç"}
                      </div>
                      {user.sessionCount > 0 && (
                        <div className="text-xs text-green-600">
                          {user.sessionCount} aktif oturum
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>

          {sortedUsers.length === 0 && (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">Kullanıcı bulunamadı</p>
              <p className="text-gray-600">
                Arama kriterlerinizi değiştirin veya yeni kullanıcı ekleyin.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}