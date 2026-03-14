"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Truck, Plus, Loader2, AlertCircle, TrendingUp, DollarSign,
  Calendar, AlertTriangle, ArrowRight, Clock, Package,
  CheckCircle, List, BarChart3, RefreshCw
} from "lucide-react"
import Link from "next/link"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

interface DashboardStats {
  todayShipments: number
  inTransitShipments: number
  delayedShipments: number
  weeklyTotalCost: number
  monthlyDeliveryRate: number
  weeklyTrend: Array<{
    date: string
    incoming: number
    outgoing: number
    total: number
  }>
  recentActivities: Array<{
    id: string
    shipmentCode: string
    action: string
    description: string
    timestamp: string
    userName?: string
  }>
}

export default function ShipmentDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [activityLimit, setActivityLimit] = useState(10)

  useEffect(() => {
    fetchDashboardStats()
  }, [activityLimit])

  const fetchDashboardStats = async () => {
    setLoading(true)
    setError("")
    try {
      const res = await fetch(`/api/shipments/dashboard?limit=${activityLimit}`)
      const data = await res.json()
      if (data.success) {
        setStats(data.data)
      } else {
        setError(data.error || "Veri alınamadı")
      }
    } catch {
      setError("Sunucu hatası")
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
        <span className="ml-3 text-gray-500">Yükleniyor...</span>
      </div>
    )
  }

  if (error || !stats) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-red-500">
        <AlertCircle className="h-8 w-8 mb-2" />
        <p>{error || "Veri yüklenemedi"}</p>
        <Button variant="outline" size="sm" className="mt-3" onClick={fetchDashboardStats}>
          Tekrar Dene
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Sevkiyat Yönetimi</h1>
          <p className="text-sm text-muted-foreground">Tüm sevkiyat operasyonlarınızı buradan yönetin</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={fetchDashboardStats} disabled={loading}>
            <RefreshCw className={'h-4 w-4 mr-1' + (loading ? ' animate-spin' : '')} />
            Yenile
          </Button>
          <Link href="/dashboard/shipment/list">
            <Button variant="outline" size="sm">
              <List className="h-4 w-4 mr-1" />
              Liste
            </Button>
          </Link>
          <Link href="/dashboard/shipment/calendar">
            <Button variant="outline" size="sm">
              <Calendar className="h-4 w-4 mr-1" />
              Takvim
            </Button>
          </Link>
          <Link href="/dashboard/shipment/reports">
            <Button variant="outline" size="sm">
              <BarChart3 className="h-4 w-4 mr-1" />
              Raporlar
            </Button>
          </Link>
          <Link href="/dashboard/shipment/new">
            <Button size="sm">
              <Plus className="h-4 w-4 mr-1" />
              Yeni Sevkiyat
            </Button>
          </Link>
        </div>
      </div>

      {/* Delayed Shipments Alert */}
      {stats.delayedShipments > 0 && (
        <Card className="border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-red-900">Geciken Sevkiyatlar</h3>
                <p className="text-sm text-red-700 mt-1">
                  {stats.delayedShipments} adet sevkiyat beklenen teslimat tarihini geçmiştir.
                </p>
                <Link href="/dashboard/shipment/list?status=DELAYED">
                  <Button variant="outline" size="sm" className="mt-3 border-red-300 text-red-700 hover:bg-red-50">
                    Geciken Sevkiyatları Görüntüle
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Bugünkü Sevkiyatlar</p>
                <p className="text-2xl font-semibold">{stats.todayShipments}</p>
              </div>
              <Calendar className="h-8 w-8 text-blue-500 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-yellow-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Yoldaki Sevkiyatlar</p>
                <p className="text-2xl font-semibold">{stats.inTransitShipments}</p>
              </div>
              <Truck className="h-8 w-8 text-yellow-500 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className={`border-l-4 ${stats.delayedShipments > 0 ? 'border-l-red-500' : 'border-l-gray-300'}`}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Geciken Sevkiyatlar</p>
                <p className={`text-2xl font-semibold ${stats.delayedShipments > 0 ? 'text-red-600' : ''}`}>
                  {stats.delayedShipments}
                </p>
              </div>
              <AlertTriangle className={`h-8 w-8 opacity-80 ${stats.delayedShipments > 0 ? 'text-red-500' : 'text-gray-400'}`} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Haftalık Maliyet</p>
                <p className="text-lg font-semibold text-green-600">
                  {(stats.weeklyTotalCost || 0).toLocaleString("tr-TR", { 
                    style: "currency", 
                    currency: "TRY",
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0
                  })}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-green-500 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Teslimat Oranı</p>
                <p className="text-2xl font-semibold">{(stats.monthlyDeliveryRate || 0).toFixed(1)}%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chart and Quick Stats */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Weekly Trend Chart */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">Son 7 Gün Sevkiyat Trendi</CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">Gelen ve giden mal hareketleri</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={stats.weeklyTrend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={(value) => new Date(value).toLocaleDateString("tr-TR", { month: "short", day: "numeric" })}
                  stroke="#9ca3af"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="#9ca3af"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip 
                  labelFormatter={(value) => new Date(value).toLocaleDateString("tr-TR")}
                  formatter={(value: number) => [value, ""]}
                  contentStyle={{ 
                    borderRadius: '8px', 
                    border: '1px solid #e5e7eb',
                    fontSize: '12px'
                  }}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="incoming" 
                  stroke="#10b981" 
                  name="Gelen Mal" 
                  strokeWidth={2}
                  dot={{ fill: "#10b981", r: 3 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="outgoing" 
                  stroke="#f97316" 
                  name="Giden Mal" 
                  strokeWidth={2}
                  dot={{ fill: "#f97316", r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Hızlı İstatistikler</CardTitle>
            <p className="text-xs text-muted-foreground">Durum bazlı sevkiyatlar</p>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-100">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-medium text-gray-700">Teslim Edildi</span>
                </div>
                <span className="text-lg font-bold text-green-700">
                  {Math.round((stats.monthlyDeliveryRate || 0) * (stats.todayShipments || 0) / 100)}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-100">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium text-gray-700">Beklemede</span>
                </div>
                <span className="text-lg font-bold text-blue-700">
                  {stats.todayShipments - stats.inTransitShipments - stats.delayedShipments}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-100">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-yellow-600" />
                  <span className="text-sm font-medium text-gray-700">Transit</span>
                </div>
                <span className="text-lg font-bold text-yellow-700">{stats.inTransitShipments}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-100">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <span className="text-sm font-medium text-gray-700">Sorunlu</span>
                </div>
                <span className="text-lg font-bold text-red-700">{stats.delayedShipments}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Shipments - Clean Table Format */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-semibold">Son Sevkiyatlar</CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">En son oluşturulan sevkiyatlar</p>
            </div>
            <select
              value={activityLimit}
              onChange={(e) => setActivityLimit(parseInt(e.target.value))}
              className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 bg-white hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value={5}>Son 5</option>
              <option value={10}>Son 10</option>
              <option value={20}>Son 20</option>
              <option value={50}>Son 50</option>
            </select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="space-y-3">
            {(!stats.recentActivities || stats.recentActivities.length === 0) ? (
              <div className="text-center py-12">
                <Package className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p className="text-sm text-gray-500">Henüz sevkiyat bulunmuyor</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50 border-b">
                    <tr>
                      <th className="text-left text-xs font-semibold p-3">Sevkiyat Kodu</th>
                      <th className="text-left text-xs font-semibold p-3">Tür</th>
                      <th className="text-left text-xs font-semibold p-3">Cari</th>
                      <th className="text-left text-xs font-semibold p-3">Ağırlık</th>
                      <th className="text-left text-xs font-semibold p-3">Ürünler</th>
                      <th className="text-left text-xs font-semibold p-3">Tarih</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recentActivities.map((activity: any) => (
                      <tr key={activity.id} className="border-b hover:bg-muted/30 transition-colors">
                        <td className="p-3">
                          <Link
                            href={`/dashboard/shipment/${activity.id}`}
                            className="font-medium text-green-600 hover:underline"
                          >
                            {activity.shipmentCode}
                          </Link>
                        </td>
                        <td className="p-3">
                          <Badge
                            variant="outline"
                            className={
                              activity.type === "GELEN"
                                ? "bg-green-50 text-green-700 border-green-200"
                                : "bg-orange-50 text-orange-700 border-orange-200"
                            }
                          >
                            {activity.type === "GELEN" ? "Gelen" : "Giden"}
                          </Badge>
                        </td>
                        <td className="p-3 text-sm text-gray-700">{activity.cariName || "—"}</td>
                        <td className="p-3 text-sm font-medium text-gray-900">
                          {activity.totalWeight > 0 ? `${activity.totalWeight.toFixed(0)} kg` : "—"}
                        </td>
                        <td className="p-3 text-sm text-gray-600 max-w-xs truncate">
                          {activity.productTypes || "—"}
                        </td>
                        <td className="p-3 text-sm text-gray-600">
                          {new Date(activity.timestamp).toLocaleString("tr-TR", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
