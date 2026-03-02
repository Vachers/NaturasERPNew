"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Truck, Plus, Loader2, AlertCircle, TrendingUp, DollarSign,
  Calendar, AlertTriangle, ArrowUpRight, ArrowDownRight, Clock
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
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Truck className="h-8 w-8 text-green-600" />
          <div>
            <h1 className="text-2xl font-bold">Sevkiyat Dashboard</h1>
            <p className="text-sm text-gray-500">Sevkiyat operasyonlarının anlık durumu</p>
          </div>
        </div>
        <Link href="/dashboard/shipment/new">
          <Button className="bg-green-600 hover:bg-green-700">
            <Plus className="h-4 w-4 mr-2" />
            Yeni Sevkiyat
          </Button>
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Bugünkü Sevkiyatlar</p>
                <p className="text-2xl font-bold mt-1">{stats.todayShipments}</p>
              </div>
              <Calendar className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Yoldaki Sevkiyatlar</p>
                <p className="text-2xl font-bold mt-1">{stats.inTransitShipments}</p>
              </div>
              <Truck className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card className={stats.delayedShipments > 0 ? "border-red-300 bg-red-50" : ""}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Geciken Sevkiyatlar</p>
                <p className={`text-2xl font-bold mt-1 ${stats.delayedShipments > 0 ? "text-red-600" : ""}`}>
                  {stats.delayedShipments}
                </p>
              </div>
              <AlertTriangle className={`h-8 w-8 ${stats.delayedShipments > 0 ? "text-red-500" : "text-gray-400"}`} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Haftalık Maliyet</p>
                <p className="text-2xl font-bold mt-1">
                  {(stats.weeklyTotalCost || 0).toLocaleString("tr-TR", { style: "currency", currency: "TRY" })}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Aylık Teslimat Oranı</p>
                <p className="text-2xl font-bold mt-1">{(stats.monthlyDeliveryRate || 0).toFixed(1)}%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Delayed Shipments Warning */}
      {stats.delayedShipments > 0 && (
        <Card className="border-red-300 bg-red-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="h-5 w-5" />
              Geciken Sevkiyatlar
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-red-600">
              {stats.delayedShipments} adet sevkiyat beklenen teslimat tarihini geçmiştir. 
              Lütfen ilgili sevkiyatları kontrol edin.
            </p>
            <Link href="/dashboard/shipment/list?status=DELAYED">
              <Button variant="outline" size="sm" className="mt-3 border-red-300 text-red-700 hover:bg-red-100">
                Geciken Sevkiyatları Görüntüle
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Weekly Trend Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Son 7 Gün Sevkiyat Trendi</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={stats.weeklyTrend || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tickFormatter={(value) => new Date(value).toLocaleDateString("tr-TR", { month: "short", day: "numeric" })}
              />
              <YAxis />
              <Tooltip 
                labelFormatter={(value) => new Date(value).toLocaleDateString("tr-TR")}
                formatter={(value: number) => [value, ""]}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="incoming" 
                stroke="#10b981" 
                name="Gelen Mal" 
                strokeWidth={2}
              />
              <Line 
                type="monotone" 
                dataKey="outgoing" 
                stroke="#f97316" 
                name="Giden Mal" 
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Recent Activities Timeline */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Son Sevkiyat Hareketleri</CardTitle>
            <select
              value={activityLimit}
              onChange={(e) => setActivityLimit(parseInt(e.target.value))}
              className="text-sm border rounded px-3 py-1.5 bg-white"
            >
              <option value={5}>Son 5</option>
              <option value={10}>Son 10</option>
              <option value={20}>Son 20</option>
              <option value={50}>Son 50</option>
            </select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {(!stats.recentActivities || stats.recentActivities.length === 0) ? (
              <p className="text-sm text-gray-500 text-center py-8">Henüz hareket bulunmuyor</p>
            ) : (
              stats.recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-4 pb-4 border-b last:border-0">
                  <div className="flex-shrink-0 mt-1">
                    {activity.action === "CREATE" && <ArrowUpRight className="h-5 w-5 text-blue-500" />}
                    {activity.action === "STATUS_CHANGE" && <Clock className="h-5 w-5 text-yellow-500" />}
                    {activity.action === "DELIVERED" && <TrendingUp className="h-5 w-5 text-green-500" />}
                    {!["CREATE", "STATUS_CHANGE", "DELIVERED"].includes(activity.action) && (
                      <ArrowDownRight className="h-5 w-5 text-gray-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link href={`/dashboard/shipment/${activity.id}`}>
                        <span className="font-medium text-green-600 hover:underline">
                          {activity.shipmentCode}
                        </span>
                      </Link>
                      <span className="text-sm text-gray-500">•</span>
                      <span className="text-sm text-gray-500">
                        {new Date(activity.timestamp).toLocaleString("tr-TR")}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 mt-1">{activity.description}</p>
                    {activity.userName && (
                      <p className="text-xs text-gray-500 mt-1">Kullanıcı: {activity.userName}</p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
