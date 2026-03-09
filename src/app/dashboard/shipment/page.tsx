"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Truck, Plus, Loader2, AlertCircle, TrendingUp, DollarSign,
  Calendar, AlertTriangle, ArrowUpRight, Clock, Package,
  CheckCircle, XCircle, List, BarChart3, FileText, ArrowRight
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="space-y-6 p-6 max-w-7xl mx-auto">
        {/* Header with Actions */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg">
              <Truck className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                Sevkiyat Yönetimi
              </h1>
              <p className="text-sm text-gray-500 mt-1">Tüm sevkiyat operasyonlarınızı buradan yönetin</p>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <Link href="/dashboard/shipment/list">
              <Button variant="outline" className="gap-2">
                <List className="h-4 w-4" />
                Sevkiyat Listesi
              </Button>
            </Link>
            <Link href="/dashboard/shipment/calendar">
              <Button variant="outline" className="gap-2">
                <Calendar className="h-4 w-4" />
                Takvim
              </Button>
            </Link>
            <Link href="/dashboard/shipment/reports">
              <Button variant="outline" className="gap-2">
                <BarChart3 className="h-4 w-4" />
                Raporlar
              </Button>
            </Link>
            <Link href="/dashboard/shipment/new">
              <Button className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 shadow-lg gap-2">
                <Plus className="h-4 w-4" />
                Yeni Sevkiyat
              </Button>
            </Link>
          </div>
        </div>

        {/* Delayed Shipments Alert */}
        {stats.delayedShipments > 0 && (
          <div className="bg-gradient-to-r from-red-50 to-orange-50 border-l-4 border-red-500 rounded-lg p-4 shadow-sm">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-6 w-6 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-red-900">Dikkat! Geciken Sevkiyatlar</h3>
                <p className="text-sm text-red-700 mt-1">
                  {stats.delayedShipments} adet sevkiyat beklenen teslimat tarihini geçmiştir.
                </p>
                <Link href="/dashboard/shipment/list?status=DELAYED">
                  <Button variant="outline" size="sm" className="mt-3 border-red-300 text-red-700 hover:bg-red-100 gap-2">
                    Geciken Sevkiyatları Görüntüle
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Main Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Today's Shipments */}
          <Card className="hover:shadow-lg transition-shadow duration-200 border-0 shadow-md bg-gradient-to-br from-blue-50 to-blue-100">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-xs font-medium text-blue-700 uppercase tracking-wide">Bugün</p>
                  <p className="text-3xl font-bold text-blue-900 mt-2">{stats.todayShipments}</p>
                  <p className="text-sm text-blue-600 mt-1">Sevkiyat</p>
                </div>
                <div className="p-3 bg-blue-500 rounded-xl shadow-lg">
                  <Calendar className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* In Transit */}
          <Card className="hover:shadow-lg transition-shadow duration-200 border-0 shadow-md bg-gradient-to-br from-yellow-50 to-yellow-100">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-xs font-medium text-yellow-700 uppercase tracking-wide">Yolda</p>
                  <p className="text-3xl font-bold text-yellow-900 mt-2">{stats.inTransitShipments}</p>
                  <p className="text-sm text-yellow-600 mt-1">Sevkiyat</p>
                </div>
                <div className="p-3 bg-yellow-500 rounded-xl shadow-lg">
                  <Truck className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Delayed */}
          <Card className={`hover:shadow-lg transition-shadow duration-200 border-0 shadow-md ${
            stats.delayedShipments > 0 
              ? "bg-gradient-to-br from-red-50 to-red-100" 
              : "bg-gradient-to-br from-gray-50 to-gray-100"
          }`}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className={`text-xs font-medium uppercase tracking-wide ${
                    stats.delayedShipments > 0 ? "text-red-700" : "text-gray-700"
                  }`}>Geciken</p>
                  <p className={`text-3xl font-bold mt-2 ${
                    stats.delayedShipments > 0 ? "text-red-900" : "text-gray-900"
                  }`}>{stats.delayedShipments}</p>
                  <p className={`text-sm mt-1 ${
                    stats.delayedShipments > 0 ? "text-red-600" : "text-gray-600"
                  }`}>Sevkiyat</p>
                </div>
                <div className={`p-3 rounded-xl shadow-lg ${
                  stats.delayedShipments > 0 ? "bg-red-500" : "bg-gray-400"
                }`}>
                  <AlertTriangle className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Weekly Cost */}
          <Card className="hover:shadow-lg transition-shadow duration-200 border-0 shadow-md bg-gradient-to-br from-green-50 to-green-100">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-xs font-medium text-green-700 uppercase tracking-wide">Haftalık</p>
                  <p className="text-2xl font-bold text-green-900 mt-2">
                    {(stats.weeklyTotalCost || 0).toLocaleString("tr-TR", { 
                      style: "currency", 
                      currency: "TRY",
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0
                    })}
                  </p>
                  <p className="text-sm text-green-600 mt-1">Maliyet</p>
                </div>
                <div className="p-3 bg-green-500 rounded-xl shadow-lg">
                  <DollarSign className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Delivery Rate */}
          <Card className="hover:shadow-lg transition-shadow duration-200 border-0 shadow-md bg-gradient-to-br from-purple-50 to-purple-100">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-xs font-medium text-purple-700 uppercase tracking-wide">Teslimat</p>
                  <p className="text-3xl font-bold text-purple-900 mt-2">
                    {(stats.monthlyDeliveryRate || 0).toFixed(1)}%
                  </p>
                  <p className="text-sm text-purple-600 mt-1">Başarı Oranı</p>
                </div>
                <div className="p-3 bg-purple-500 rounded-xl shadow-lg">
                  <TrendingUp className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Chart and Activities Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Weekly Trend Chart - Takes 2 columns */}
          <Card className="lg:col-span-2 border-0 shadow-md">
            <CardHeader className="border-b bg-gradient-to-r from-gray-50 to-white">
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-green-600" />
                Son 7 Gün Sevkiyat Trendi
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={stats.weeklyTrend || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(value) => new Date(value).toLocaleDateString("tr-TR", { month: "short", day: "numeric" })}
                    stroke="#6b7280"
                  />
                  <YAxis stroke="#6b7280" />
                  <Tooltip 
                    labelFormatter={(value) => new Date(value).toLocaleDateString("tr-TR")}
                    formatter={(value: number) => [value, ""]}
                    contentStyle={{ 
                      backgroundColor: "white", 
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)"
                    }}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="incoming" 
                    stroke="#10b981" 
                    name="Gelen Mal" 
                    strokeWidth={3}
                    dot={{ fill: "#10b981", r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="outgoing" 
                    stroke="#f97316" 
                    name="Giden Mal" 
                    strokeWidth={3}
                    dot={{ fill: "#f97316", r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Quick Stats - Takes 1 column */}
          <Card className="border-0 shadow-md">
            <CardHeader className="border-b bg-gradient-to-r from-gray-50 to-white">
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-green-600" />
                Hızlı İstatistikler
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="text-sm font-medium text-gray-700">Teslim Edildi</span>
                  </div>
                  <span className="text-lg font-bold text-green-700">
                    {Math.round((stats.monthlyDeliveryRate || 0) * (stats.todayShipments || 0) / 100)}
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-blue-600" />
                    <span className="text-sm font-medium text-gray-700">Beklemede</span>
                  </div>
                  <span className="text-lg font-bold text-blue-700">
                    {stats.todayShipments - stats.inTransitShipments - stats.delayedShipments}
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Truck className="h-5 w-5 text-yellow-600" />
                    <span className="text-sm font-medium text-gray-700">Transit</span>
                  </div>
                  <span className="text-lg font-bold text-yellow-700">{stats.inTransitShipments}</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <XCircle className="h-5 w-5 text-red-600" />
                    <span className="text-sm font-medium text-gray-700">Sorunlu</span>
                  </div>
                  <span className="text-lg font-bold text-red-700">{stats.delayedShipments}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activities */}
        <Card className="border-0 shadow-md">
          <CardHeader className="border-b bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-green-600" />
                Son Sevkiyat Hareketleri
              </CardTitle>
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
          <CardContent className="pt-6">
            <div className="space-y-3">
              {(!stats.recentActivities || stats.recentActivities.length === 0) ? (
                <div className="text-center py-12">
                  <Package className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-sm text-gray-500">Henüz hareket bulunmuyor</p>
                </div>
              ) : (
                stats.recentActivities.map((activity, index) => (
                  <div 
                    key={activity.id} 
                    className="flex items-start gap-4 p-4 rounded-lg hover:bg-gray-50 transition-colors duration-150 border border-gray-100"
                  >
                    <div className="flex-shrink-0 mt-1">
                      {activity.action === "CREATE" && (
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <ArrowUpRight className="h-4 w-4 text-blue-600" />
                        </div>
                      )}
                      {activity.action === "STATUS_CHANGE" && (
                        <div className="p-2 bg-yellow-100 rounded-lg">
                          <Clock className="h-4 w-4 text-yellow-600" />
                        </div>
                      )}
                      {activity.action === "DELIVERED" && (
                        <div className="p-2 bg-green-100 rounded-lg">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        </div>
                      )}
                      {!["CREATE", "STATUS_CHANGE", "DELIVERED"].includes(activity.action) && (
                        <div className="p-2 bg-gray-100 rounded-lg">
                          <Package className="h-4 w-4 text-gray-600" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Link href={`/dashboard/shipment/${activity.id}`}>
                          <span className="font-semibold text-green-600 hover:text-green-700 hover:underline">
                            {activity.shipmentCode}
                          </span>
                        </Link>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-gray-500">
                          {new Date(activity.timestamp).toLocaleString("tr-TR", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 mt-1.5">{activity.description}</p>
                      {activity.userName && (
                        <p className="text-xs text-gray-500 mt-1">
                          <span className="font-medium">Kullanıcı:</span> {activity.userName}
                        </p>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
