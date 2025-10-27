"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  Users,
  UserPlus,
  Building2,
  Clock,
  Calendar,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Award,
  DollarSign,
  Target,
  Activity,
  FileText,
  Settings
} from "lucide-react"
import Link from "next/link"

interface HRStats {
  totalEmployees: number
  activeEmployees: number
  inactiveEmployees: number
  newEmployees: number
  totalDepartments: number
  totalPositions: number
  overtimeRequests: {
    total: number
    pending: number
    approved: number
  }
  leaveRequests: {
    total: number
    pending: number
    approved: number
  }
  averageSalary: number
  payrollTotal: number
}

interface RecentActivity {
  id: string
  type: 'employee_added' | 'overtime_request' | 'leave_request' | 'department_update' | 'salary_update'
  title: string
  description: string
  timestamp: string
  status: 'completed' | 'pending' | 'warning'
}

interface QuickStat {
  title: string
  value: string | number
  change?: number
  trend: 'up' | 'down' | 'stable'
  icon: React.ReactNode
  color: string
}

const mockHRStats: HRStats = {
  totalEmployees: 9,
  activeEmployees: 9,
  inactiveEmployees: 0,
  newEmployees: 2,
  totalDepartments: 7,
  totalPositions: 22,
  overtimeRequests: {
    total: 3,
    pending: 0,
    approved: 3
  },
  leaveRequests: {
    total: 1,
    pending: 1,
    approved: 0
  },
  averageSalary: 45000,
  payrollTotal: 405000
}

const mockRecentActivities: RecentActivity[] = [
  {
    id: '1',
    type: 'employee_added',
    title: 'Yeni Çalışan Eklendi',
    description: 'Mehmet Yılmaz - Bilgi İşlem Uzmanı',
    timestamp: '2 saat önce',
    status: 'completed'
  },
  {
    id: '2', 
    type: 'overtime_request',
    title: 'Mesai Talebi Onaylandı',
    description: 'Fatma Kaya - 8 saat mesai',
    timestamp: '4 saat önce',
    status: 'completed'
  },
  {
    id: '3',
    type: 'leave_request',
    title: 'İzin Talebi Bekliyor',
    description: 'Ali Demir - 5 günlük yıllık izin',
    timestamp: '6 saat önce',
    status: 'pending'
  },
  {
    id: '4',
    type: 'department_update',
    title: 'Departman Güncellendi',
    description: 'Kalite Kontrol departmanı yeniden yapılandırıldı',
    timestamp: '1 gün önce',
    status: 'completed'
  }
]

const getActivityIcon = (type: string) => {
  switch (type) {
    case 'employee_added': return <UserPlus className="h-4 w-4 text-green-600" />
    case 'overtime_request': return <Clock className="h-4 w-4 text-orange-600" />
    case 'leave_request': return <Calendar className="h-4 w-4 text-blue-600" />
    case 'department_update': return <Building2 className="h-4 w-4 text-purple-600" />
    case 'salary_update': return <DollarSign className="h-4 w-4 text-indigo-600" />
    default: return <Activity className="h-4 w-4 text-gray-600" />
  }
}

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'completed': return <Badge variant="default">Tamamlandı</Badge>
    case 'pending': return <Badge variant="secondary">Beklemede</Badge>
    case 'warning': return <Badge variant="destructive">Uyarı</Badge>
    default: return <Badge variant="outline">Bilinmeyen</Badge>
  }
}

export default function PersonnelPage() {
  const [hrStats, setHRStats] = useState<HRStats>(mockHRStats)
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>(mockRecentActivities)
  
  const quickStats: QuickStat[] = [
    {
      title: 'Toplam Çalışan',
      value: hrStats.totalEmployees,
      change: +12,
      trend: 'up',
      icon: <Users className="h-5 w-5" />,
      color: 'text-blue-600'
    },
    {
      title: 'Aktif Personel',
      value: hrStats.activeEmployees,
      change: +5,
      trend: 'up', 
      icon: <CheckCircle className="h-5 w-5" />,
      color: 'text-green-600'
    },
    {
      title: 'Departmanlar',
      value: hrStats.totalDepartments,
      change: 0,
      trend: 'stable',
      icon: <Building2 className="h-5 w-5" />,
      color: 'text-purple-600'
    },
    {
      title: 'Ortalama Maaş',
      value: `₺${(hrStats.averageSalary / 1000).toFixed(0)}K`,
      change: +8,
      trend: 'up',
      icon: <DollarSign className="h-5 w-5" />,
      color: 'text-indigo-600'
    }
  ]

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return 'text-green-600'
      case 'down': return 'text-red-600'
      default: return 'text-gray-600'
    }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return '↗'
      case 'down': return '↘'
      default: return '→'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">İnsan Kaynakları</h1>
          <p className="text-gray-600 mt-1">
            Personel yönetimi ve analitik dashboard
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <FileText className="h-4 w-4 mr-2" />
            Raporlar
          </Button>
          <Link href="/dashboard/personnel/employees">
            <Button>
              <UserPlus className="h-4 w-4 mr-2" />
              Yeni Çalışan
            </Button>
          </Link>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {quickStats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className={`text-xs mt-1 ${getTrendColor(stat.trend)}`}>
                    {getTrendIcon(stat.trend)} {Math.abs(stat.change || 0)}% bu ay
                  </p>
                </div>
                <div className={stat.color}>
                  {stat.icon}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Access Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link href="/dashboard/personnel/employees">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <Users className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">Çalışan Yönetimi</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Personel kayıtları, profiller ve işe alım süreçleri
                </p>
                <div className="flex items-center justify-center gap-4 text-xs">
                  <Badge variant="outline">{hrStats.totalEmployees} Çalışan</Badge>
                  <Badge variant="outline">{hrStats.totalPositions} Pozisyon</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/personnel/departments">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <Building2 className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">Departman Yönetimi</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Organizasyon yapısı, hiyerarşi ve pozisyonlar
                </p>
                <div className="flex items-center justify-center gap-4 text-xs">
                  <Badge variant="outline">{hrStats.totalDepartments} Departman</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/personnel/overtime">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <Clock className="h-12 w-12 text-orange-600 mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">Mesai Yönetimi</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Mesai talepleri, onay süreçleri ve raporlama
                </p>
                <div className="flex items-center justify-center gap-4 text-xs">
                  <Badge variant="outline">{hrStats.overtimeRequests.total} Talep</Badge>
                  <Badge variant="secondary">{hrStats.overtimeRequests.pending} Bekliyor</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/personnel/analytics">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <TrendingUp className="h-12 w-12 text-indigo-600 mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">HR Analitik</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Performans analizleri, maliyet raporları ve trendler
                </p>
                <div className="flex items-center justify-center gap-4 text-xs">
                  <Badge variant="outline">9 Kategori</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/personnel/attendance">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <Calendar className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">Devam Takibi</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Giriş-çıkış kayıtları ve devamsızlık takibi
                </p>
                <div className="flex items-center justify-center gap-4 text-xs">
                  <Badge variant="outline">Günlük Takip</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/personnel/salary">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="text-center">
                <DollarSign className="h-12 w-12 text-emerald-600 mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">Bordro Yönetimi</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Maaş bordroları, ödemeler ve kesintiler
                </p>
                <div className="flex items-center justify-center gap-4 text-xs">
                  <Badge variant="outline">₺{(hrStats.payrollTotal / 1000).toFixed(0)}K Toplam</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Son Aktiviteler
            </CardTitle>
            <CardDescription>
              Son günlerde gerçekleşen HR işlemleri
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex-shrink-0">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-sm text-gray-900">{activity.title}</h4>
                      {getStatusBadge(activity.status)}
                    </div>
                    <p className="text-xs text-gray-600 mb-1">{activity.description}</p>
                    <p className="text-xs text-gray-500">{activity.timestamp}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Critical Alerts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              Dikkat Gereken Konular
            </CardTitle>
            <CardDescription>
              Acil eylem gerektiren HR konuları
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {hrStats.leaveRequests.pending > 0 && (
                <div className="flex items-center gap-3 p-3 border border-orange-200 bg-orange-50 rounded-lg">
                  <AlertTriangle className="h-4 w-4 text-orange-600 flex-shrink-0" />
                  <div className="flex-1">
                    <h4 className="font-medium text-sm text-orange-900">Bekleyen İzin Talepleri</h4>
                    <p className="text-xs text-orange-700">{hrStats.leaveRequests.pending} izin talebi onay bekliyor</p>
                  </div>
                  <Button size="sm" variant="outline">
                    İncele
                  </Button>
                </div>
              )}

              {hrStats.overtimeRequests.pending > 0 && (
                <div className="flex items-center gap-3 p-3 border border-blue-200 bg-blue-50 rounded-lg">
                  <Clock className="h-4 w-4 text-blue-600 flex-shrink-0" />
                  <div className="flex-1">
                    <h4 className="font-medium text-sm text-blue-900">Bekleyen Mesai Talepleri</h4>
                    <p className="text-xs text-blue-700">{hrStats.overtimeRequests.pending} mesai talebi onay bekliyor</p>
                  </div>
                  <Button size="sm" variant="outline">
                    İncele
                  </Button>
                </div>
              )}

              <div className="flex items-center gap-3 p-3 border border-green-200 bg-green-50 rounded-lg">
                <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                <div className="flex-1">
                  <h4 className="font-medium text-sm text-green-900">Sistem Durumu</h4>
                  <p className="text-xs text-green-700">Tüm HR sistemleri normal çalışıyor</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Çalışan Dağılımı</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Aktif</span>
                <span className="text-sm font-medium">{hrStats.activeEmployees}</span>
              </div>
              <Progress value={(hrStats.activeEmployees / hrStats.totalEmployees) * 100} className="h-2" />
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Yeni Personel</span>
                <span className="text-sm font-medium">{hrStats.newEmployees}</span>
              </div>
              <Progress value={(hrStats.newEmployees / hrStats.totalEmployees) * 100} className="h-2" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Mesai Durumu</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Onaylanan</span>
                <span className="text-sm font-medium">{hrStats.overtimeRequests.approved}</span>
              </div>
              <Progress value={hrStats.overtimeRequests.total > 0 ? (hrStats.overtimeRequests.approved / hrStats.overtimeRequests.total) * 100 : 0} className="h-2" />
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Toplam Talep</span>
                <span className="text-sm font-medium">{hrStats.overtimeRequests.total}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Bordro Özeti</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Ortalama Maaş</span>
                <span className="text-sm font-medium">₺{hrStats.averageSalary.toLocaleString('tr-TR')}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Toplam Bordro</span>
                <span className="text-sm font-medium">₺{hrStats.payrollTotal.toLocaleString('tr-TR')}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}