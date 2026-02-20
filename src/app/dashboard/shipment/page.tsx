"use client"

import React, { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import {
  Truck, Plus, Search, MoreHorizontal, Eye, Edit, Trash2,
  Loader2, AlertCircle, ArrowRight, ArrowLeft, Package,
  CheckCircle, Clock, XCircle, RefreshCw
} from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

interface Shipment {
  id: string
  code: string
  type: string
  status: string
  origin: string
  destination: string
  departureDate: string
  weight: number
  cost: number
  priority: string
  cariler: { name: string; code: string }
  items: any[]
}

export default function ShipmentListPage() {
  const [shipments, setShipments] = useState<Shipment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("ALL")
  const [typeFilter, setTypeFilter] = useState("ALL")
  const [stats, setStats] = useState<any>({})
  const [pagination, setPagination] = useState({ page: 1, totalCount: 0, totalPages: 0 })

  const fetchShipments = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const params = new URLSearchParams()
      params.set("page", String(pagination.page))
      params.set("limit", "20")
      if (search) params.set("search", search)
      if (statusFilter !== "ALL") params.set("status", statusFilter)
      if (typeFilter !== "ALL") params.set("type", typeFilter)

      const res = await fetch("/api/shipments?" + params.toString())
      const data = await res.json()
      if (data.success) {
        setShipments(data.data || [])
        setStats(data.statistics || {})
        setPagination(prev => ({ ...prev, totalCount: data.pagination?.totalCount || 0, totalPages: data.pagination?.totalPages || 0 }))
      } else {
        setError(data.error || "Veri alınamadı")
      }
    } catch {
      setError("Sunucu hatası")
    } finally {
      setLoading(false)
    }
  }, [search, statusFilter, typeFilter, pagination.page])

  useEffect(() => { fetchShipments() }, [fetchShipments])

  const handleDelete = async (id: string) => {
    if (!confirm("Bu sevkiyatı silmek istediğinize emin misiniz?")) return
    try {
      const res = await fetch("/api/shipments?id=" + id, { method: "DELETE" })
      const data = await res.json()
      if (data.success) {
        toast.success("Sevkiyat silindi")
        fetchShipments()
      } else {
        toast.error(data.error || "Silinemedi")
      }
    } catch {
      toast.error("Sunucu hatası")
    }
  }

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      PLANNED: { label: "Planlandı", className: "bg-blue-100 text-blue-700" },
      IN_TRANSIT: { label: "Yolda", className: "bg-yellow-100 text-yellow-700" },
      DELIVERED: { label: "Teslim Edildi", className: "bg-green-100 text-green-700" },
      CANCELLED: { label: "İptal", className: "bg-red-100 text-red-700" }
    }
    const s = map[status] || { label: status, className: "bg-gray-100 text-gray-700" }
    return <Badge className={s.className}>{s.label}</Badge>
  }

  const getTypeBadge = (type: string) => {
    if (type === "GELEN") return <Badge className="bg-emerald-100 text-emerald-700"><ArrowRight className="h-3 w-3 mr-1" />Gelen</Badge>
    return <Badge className="bg-orange-100 text-orange-700"><ArrowLeft className="h-3 w-3 mr-1" />Giden</Badge>
  }

  const getPriorityBadge = (p: string) => {
    const map: Record<string, string> = { LOW: "Düşük", NORMAL: "Normal", HIGH: "Yüksek", URGENT: "Acil", CRITICAL: "Kritik" }
    const colors: Record<string, string> = { LOW: "bg-gray-100 text-gray-600", NORMAL: "bg-blue-50 text-blue-600", HIGH: "bg-orange-100 text-orange-600", URGENT: "bg-red-100 text-red-600", CRITICAL: "bg-red-200 text-red-800" }
    return <Badge className={colors[p] || "bg-gray-100"}>{map[p] || p}</Badge>
  }

  return (
    <div className="space-y-6 p-6">
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Truck className="h-6 w-6 text-green-600" />
              <div>
                <CardTitle>Sevkiyat Yönetimi ({stats.total || 0})</CardTitle>
                <p className="text-sm text-gray-500 mt-1">Gelen ve giden mal sevkiyatlarını yönetin</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={fetchShipments}>
                <RefreshCw className="h-4 w-4 mr-1" />Yenile
              </Button>
              <Link href="/dashboard/shipment/new">
                <Button size="sm" className="bg-green-600 hover:bg-green-700">
                  <Plus className="h-4 w-4 mr-1" />Yeni Sevkiyat
                </Button>
              </Link>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
              <Clock className="h-4 w-4 text-blue-600 mx-auto mb-1" />
              <div className="text-lg font-bold text-blue-700">{stats.planned || 0}</div>
              <div className="text-xs text-blue-600">Planlandı</div>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-center">
              <Truck className="h-4 w-4 text-yellow-600 mx-auto mb-1" />
              <div className="text-lg font-bold text-yellow-700">{stats.inTransit || 0}</div>
              <div className="text-xs text-yellow-600">Yolda</div>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
              <CheckCircle className="h-4 w-4 text-green-600 mx-auto mb-1" />
              <div className="text-lg font-bold text-green-700">{stats.delivered || 0}</div>
              <div className="text-xs text-green-600">Teslim</div>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-center">
              <ArrowRight className="h-4 w-4 text-emerald-600 mx-auto mb-1" />
              <div className="text-lg font-bold text-emerald-700">{stats.incoming || 0}</div>
              <div className="text-xs text-emerald-600">Gelen</div>
            </div>
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 text-center">
              <ArrowLeft className="h-4 w-4 text-orange-600 mx-auto mb-1" />
              <div className="text-lg font-bold text-orange-700">{stats.outgoing || 0}</div>
              <div className="text-xs text-orange-600">Giden</div>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3 mt-4">
            <div className="relative flex-1 min-w-[200px] max-w-[400px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input placeholder="Kod, cari, adres ara..." className="pl-9" value={search}
                onChange={e => { setSearch(e.target.value); setPagination(p => ({ ...p, page: 1 })) }} />
            </div>
            <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); setPagination(p => ({ ...p, page: 1 })) }}>
              <SelectTrigger className="w-[160px]"><SelectValue placeholder="Durum" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tüm Durumlar</SelectItem>
                <SelectItem value="PLANNED">Planlandı</SelectItem>
                <SelectItem value="IN_TRANSIT">Yolda</SelectItem>
                <SelectItem value="DELIVERED">Teslim Edildi</SelectItem>
                <SelectItem value="CANCELLED">İptal</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={v => { setTypeFilter(v); setPagination(p => ({ ...p, page: 1 })) }}>
              <SelectTrigger className="w-[140px]"><SelectValue placeholder="Tür" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tüm Türler</SelectItem>
                <SelectItem value="GELEN">Gelen Mal</SelectItem>
                <SelectItem value="GIDEN">Giden Mal</SelectItem>
              </SelectContent>
            </Select>
            {(search || statusFilter !== "ALL" || typeFilter !== "ALL") && (
              <Button variant="ghost" size="sm" onClick={() => { setSearch(""); setStatusFilter("ALL"); setTypeFilter("ALL") }}>Temizle</Button>
            )}
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-green-600" />
              <span className="ml-3 text-gray-500">Yükleniyor...</span>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-12 text-red-500">
              <AlertCircle className="h-8 w-8 mb-2" />
              <p>{error}</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={fetchShipments}>Tekrar Dene</Button>
            </div>
          ) : shipments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <Package className="h-12 w-12 mb-3" />
              <p className="text-lg font-medium">Sevkiyat bulunamadı</p>
              <p className="text-sm">Yeni sevkiyat oluşturmak için butona tıklayın</p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Kod</TableHead>
                    <TableHead>Tür</TableHead>
                    <TableHead>Cari</TableHead>
                    <TableHead>Çıkış / Varış</TableHead>
                    <TableHead>Tarih</TableHead>
                    <TableHead>Ağırlık</TableHead>
                    <TableHead>Öncelik</TableHead>
                    <TableHead>Durum</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shipments.map(s => (
                    <TableRow key={s.id} className="hover:bg-gray-50">
                      <TableCell className="font-medium text-green-700">{s.code}</TableCell>
                      <TableCell>{getTypeBadge(s.type)}</TableCell>
                      <TableCell>
                        <div className="font-medium text-sm">{s.cariler?.name || "-"}</div>
                        <div className="text-xs text-gray-400">{s.cariler?.code || ""}</div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{s.origin}</div>
                        <div className="text-xs text-gray-400">→ {s.destination}</div>
                      </TableCell>
                      <TableCell className="text-sm">
                        {s.departureDate ? new Date(s.departureDate).toLocaleDateString("tr-TR") : "-"}
                      </TableCell>
                      <TableCell className="text-sm">
                        {s.weight ? Number(s.weight).toLocaleString("tr-TR") + " kg" : "-"}
                      </TableCell>
                      <TableCell>{getPriorityBadge(s.priority || "NORMAL")}</TableCell>
                      <TableCell>{getStatusBadge(s.status)}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem><Eye className="h-4 w-4 mr-2" />Detay</DropdownMenuItem>
                            <DropdownMenuItem><Edit className="h-4 w-4 mr-2" />Düzenle</DropdownMenuItem>
                            <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(s.id)}>
                              <Trash2 className="h-4 w-4 mr-2" />Sil
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between mt-4 pt-4 border-t">
                  <span className="text-sm text-gray-500">
                    Toplam {pagination.totalCount} kayıt, Sayfa {pagination.page}/{pagination.totalPages}
                  </span>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" disabled={pagination.page <= 1}
                      onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}>Önceki</Button>
                    <Button variant="outline" size="sm" disabled={pagination.page >= pagination.totalPages}
                      onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}>Sonraki</Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
