"use client"

import React, { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Loader2, Package, TrendingUp, DollarSign, Clock, Download, RefreshCw, CheckSquare } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { ShipmentFiltersPanel } from "@/components/shipment/shipment-filters"
import type { ShipmentFilters, ShipmentDetail, ShipmentStatus, ReportSummary } from "@/types/shipment"

const statusColors: Record<ShipmentStatus, string> = {
  DRAFT: "bg-gray-100 text-gray-700 border-gray-200",
  PLANNED: "bg-blue-100 text-blue-700 border-blue-200",
  PENDING_APPROVAL: "bg-yellow-100 text-yellow-700 border-yellow-200",
  APPROVED: "bg-green-100 text-green-700 border-green-200",
  REJECTED: "bg-red-100 text-red-700 border-red-200",
  IN_TRANSIT: "bg-amber-100 text-amber-700 border-amber-200",
  DELAYED: "bg-orange-100 text-orange-700 border-orange-200",
  DELIVERED: "bg-emerald-100 text-emerald-700 border-emerald-200",
  CANCELLED: "bg-slate-100 text-slate-700 border-slate-200",
  INTEGRATION_ERROR: "bg-rose-100 text-rose-700 border-rose-200",
}

const statusLabels: Record<ShipmentStatus, string> = {
  DRAFT: "Taslak",
  PLANNED: "Planlandı",
  PENDING_APPROVAL: "Onay Bekliyor",
  APPROVED: "Onaylandı",
  REJECTED: "Reddedildi",
  IN_TRANSIT: "Yolda",
  DELAYED: "Gecikmiş",
  DELIVERED: "Teslim Edildi",
  CANCELLED: "İptal",
  INTEGRATION_ERROR: "Entegrasyon Hatası",
}

export default function ShipmentListPage() {
  const [shipments, setShipments] = useState<ShipmentDetail[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [showBulkModal, setShowBulkModal] = useState(false)
  const [bulkStatus, setBulkStatus] = useState<ShipmentStatus>("IN_TRANSIT")
  const [bulkProcessing, setBulkProcessing] = useState(false)
  const [summary, setSummary] = useState<ReportSummary | null>(null)
  const { toast } = useToast()

  const [filters, setFilters] = useState<ShipmentFilters>({
    page: 1,
    pageSize: 50,
    sortBy: 'departureDate',
    sortOrder: 'desc',
  })

  useEffect(() => {
    fetchShipments()
  }, [filters])

  const fetchShipments = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      
      // Map our filter keys to API parameter names
      if (filters.search) params.append('search', filters.search)
      if (filters.status) params.append('status', filters.status as string)
      if (filters.type) params.append('type', filters.type)
      if (filters.cariId) params.append('cariId', filters.cariId)
      if (filters.vehicleId) params.append('vehicleId', filters.vehicleId)
      if (filters.driverId) params.append('driverId', filters.driverId)
      if (filters.priority) params.append('priority', filters.priority)
      if (filters.warehouseId) params.append('warehouseId', filters.warehouseId)
      if (filters.month) params.append('month', String(filters.month))
      if (filters.year) params.append('year', String(filters.year))
      if (filters.dateFrom) params.append('startDate', new Date(filters.dateFrom).toISOString())
      if (filters.dateTo) params.append('endDate', new Date(filters.dateTo).toISOString())
      if (filters.costMin) params.append('minCost', String(filters.costMin))
      if (filters.costMax) params.append('maxCost', String(filters.costMax))
      if (filters.sortBy) params.append('sortBy', filters.sortBy)
      if (filters.sortOrder) params.append('sortOrder', filters.sortOrder)
      if (filters.page) params.append('page', String(filters.page))
      if (filters.pageSize) params.append('limit', String(filters.pageSize))

      const res = await fetch(`/api/shipments?${params.toString()}`)
      const data = await res.json()

      if (data.success) {
        setShipments(data.data || [])
        // Calculate summary from the data if not provided by API
        if (data.statistics) {
          setSummary(data.statistics)
        } else if (data.data && data.data.length > 0) {
          // Calculate summary locally
          const summary: ReportSummary = {
            totalShipments: data.data.length,
            totalWeight: data.data.reduce((sum: number, s: ShipmentDetail) => sum + (s.weight || 0), 0),
            totalCost: data.data.reduce((sum: number, s: ShipmentDetail) => sum + (s.cost || 0), 0),
            averageDeliveryTime: 0, // Would need delivery dates to calculate
          }
          setSummary(summary)
        }
      } else {
        toast({
          title: "Hata",
          description: data.error || "Veriler yüklenemedi",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Hata",
        description: "Sunucu hatası",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(shipments.map((s) => s.id))
    } else {
      setSelectedIds([])
    }
  }

  const handleSelectOne = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds([...selectedIds, id])
    } else {
      setSelectedIds(selectedIds.filter((sid) => sid !== id))
    }
  }

  const handleBulkStatusUpdate = async () => {
    if (selectedIds.length === 0) {
      toast({
        title: "Uyarı",
        description: "Lütfen en az bir sevkiyat seçin",
        variant: "destructive",
      })
      return
    }

    setBulkProcessing(true)
    try {
      const res = await fetch("/api/shipments/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shipmentIds: selectedIds,
          newStatus: bulkStatus,
        }),
      })

      const data = await res.json()

      if (data.success) {
        toast({
          title: "Başarılı",
          description: `${data.result.successCount} sevkiyat güncellendi`,
        })
        setShowBulkModal(false)
        setSelectedIds([])
        fetchShipments()
      } else {
        toast({
          title: "Hata",
          description: data.error || "Toplu işlem başarısız",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Hata",
        description: "Sunucu hatası",
        variant: "destructive",
      })
    } finally {
      setBulkProcessing(false)
    }
  }

  const handleExport = async (format: 'excel' | 'pdf') => {
    try {
      const params = new URLSearchParams()
      
      // Map our filter keys to API parameter names
      if (filters.search) params.append('search', filters.search)
      if (filters.status) params.append('status', filters.status as string)
      if (filters.type) params.append('type', filters.type)
      if (filters.cariId) params.append('cariId', filters.cariId)
      if (filters.vehicleId) params.append('vehicleId', filters.vehicleId)
      if (filters.driverId) params.append('driverId', filters.driverId)
      if (filters.priority) params.append('priority', filters.priority)
      if (filters.warehouseId) params.append('warehouseId', filters.warehouseId)
      if (filters.month) params.append('month', String(filters.month))
      if (filters.year) params.append('year', String(filters.year))
      if (filters.dateFrom) params.append('startDate', new Date(filters.dateFrom).toISOString())
      if (filters.dateTo) params.append('endDate', new Date(filters.dateTo).toISOString())
      if (filters.costMin) params.append('minCost', String(filters.costMin))
      if (filters.costMax) params.append('maxCost', String(filters.costMax))
      params.append('format', format)

      const res = await fetch(`/api/shipments/reports/export?${params.toString()}`)
      
      if (res.ok) {
        const blob = await res.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `sevkiyatlar-${new Date().toISOString().split('T')[0]}.${format === 'excel' ? 'xlsx' : 'pdf'}`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)

        toast({
          title: "Başarılı",
          description: `Rapor ${format.toUpperCase()} olarak indirildi`,
        })
      } else {
        toast({
          title: "Hata",
          description: "Dışa aktarma başarısız",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Hata",
        description: "Sunucu hatası",
        variant: "destructive",
      })
    }
  }

  const handleClearFilters = () => {
    setFilters({
      page: 1,
      pageSize: 50,
      sortBy: 'departureDate',
      sortOrder: 'desc',
    })
  }

  const handleSort = (field: string) => {
    setFilters({
      ...filters,
      sortBy: field,
      sortOrder: filters.sortBy === field && filters.sortOrder === 'asc' ? 'desc' : 'asc',
    })
  }

  const allSelected = shipments.length > 0 && selectedIds.length === shipments.length

  return (
    <div className="space-y-4 p-4 md:p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Sevkiyat Listesi</h1>
          <p className="text-sm text-gray-500">Tüm sevkiyatları görüntüleyin ve yönetin</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={fetchShipments} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Yenile
          </Button>
          <Link href="/dashboard/shipment/new">
            <Button size="sm" className="bg-green-600 hover:bg-green-700">
              <Package className="h-4 w-4 mr-2" />
              Yeni Sevkiyat
            </Button>
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Toplam Sevkiyat</p>
                  <p className="text-2xl font-bold mt-1">{summary.totalShipments}</p>
                </div>
                <Package className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Toplam Ağırlık</p>
                  <p className="text-2xl font-bold mt-1">{summary.totalWeight.toFixed(0)} kg</p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Toplam Maliyet</p>
                  <p className="text-2xl font-bold mt-1">
                    {summary.totalCost.toLocaleString("tr-TR", {
                      style: "currency",
                      currency: "TRY",
                    })}
                  </p>
                </div>
                <DollarSign className="h-8 w-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Ort. Teslimat Süresi</p>
                  <p className="text-2xl font-bold mt-1">{summary.averageDeliveryTime.toFixed(1)} gün</p>
                </div>
                <Clock className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <ShipmentFiltersPanel
        filters={filters}
        onFiltersChange={setFilters}
        onClearFilters={handleClearFilters}
      />

      {/* Bulk Actions */}
      {selectedIds.length > 0 && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckSquare className="h-5 w-5 text-green-600" />
                <span className="text-sm font-medium text-green-700">
                  {selectedIds.length} sevkiyat seçildi
                </span>
              </div>
              <Button
                size="sm"
                onClick={() => setShowBulkModal(true)}
                className="bg-green-600 hover:bg-green-700"
              >
                Toplu Durum Güncelle
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Table */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">
              {shipments.length} sevkiyat listeleniyor
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleExport('excel')}
                disabled={loading || shipments.length === 0}
              >
                <Download className="h-3.5 w-3.5 mr-1.5" />
                Excel
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleExport('pdf')}
                disabled={loading || shipments.length === 0}
              >
                <Download className="h-3.5 w-3.5 mr-1.5" />
                PDF
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-12">
                    <Checkbox
                      checked={allSelected}
                      onCheckedChange={handleSelectAll}
                    />
                  </TableHead>
                  <TableHead className="text-xs font-semibold">Sevkiyat Kodu</TableHead>
                  <TableHead className="text-xs font-semibold">Tür</TableHead>
                  <TableHead className="text-xs font-semibold">Cari</TableHead>
                  <TableHead className="text-xs font-semibold">Çıkış → Varış</TableHead>
                  <TableHead className="text-xs font-semibold">Tarih</TableHead>
                  <TableHead
                    className="text-xs font-semibold cursor-pointer hover:bg-muted"
                    onClick={() => handleSort('cost')}
                  >
                    Maliyet {filters.sortBy === 'cost' && (filters.sortOrder === 'asc' ? '↑' : '↓')}
                  </TableHead>
                  <TableHead className="text-xs font-semibold">Durum</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 8 }).map((_, j) => (
                        <TableCell key={j}>
                          <div className="h-4 bg-muted animate-pulse rounded w-full" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : shipments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-12">
                      <Package className="h-10 w-10 mx-auto mb-2 text-muted-foreground/30" />
                      <p className="text-sm text-muted-foreground">Sevkiyat bulunamadı</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  shipments.map((shipment) => (
                    <TableRow key={shipment.id} className="hover:bg-muted/50 transition-colors">
                      <TableCell>
                        <Checkbox
                          checked={selectedIds.includes(shipment.id)}
                          onCheckedChange={(checked) =>
                            handleSelectOne(shipment.id, checked as boolean)
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Link
                          href={`/dashboard/shipment/${shipment.id}`}
                          className="font-medium text-green-600 hover:underline"
                        >
                          {shipment.code}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            shipment.type === "GELEN"
                              ? "bg-green-50 text-green-700 border-green-200"
                              : "bg-orange-50 text-orange-700 border-orange-200"
                          }
                        >
                          {shipment.type === "GELEN" ? "Gelen" : "Giden"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">{shipment.cariName || "—"}</TableCell>
                      <TableCell className="text-sm">
                        {shipment.origin} → {shipment.destination}
                      </TableCell>
                      <TableCell className="text-sm">
                        {new Date(shipment.departureDate).toLocaleDateString("tr-TR")}
                      </TableCell>
                      <TableCell className="text-sm font-medium">
                        {shipment.cost
                          ? shipment.cost.toLocaleString("tr-TR", {
                              style: "currency",
                              currency: "TRY",
                            })
                          : "—"}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={statusColors[shipment.status]}>
                          {statusLabels[shipment.status]}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Status Update Modal */}
      <Dialog open={showBulkModal} onOpenChange={setShowBulkModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Toplu Durum Güncelleme</DialogTitle>
            <DialogDescription>
              {selectedIds.length} sevkiyatın durumunu güncellemek üzeresiniz
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-4">
            <div className="space-y-1.5">
              <Label className="text-xs">Yeni Durum</Label>
              <Select value={bulkStatus} onValueChange={(v) => setBulkStatus(v as ShipmentStatus)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PLANNED">Planlandı</SelectItem>
                  <SelectItem value="APPROVED">Onaylandı</SelectItem>
                  <SelectItem value="IN_TRANSIT">Yolda</SelectItem>
                  <SelectItem value="DELIVERED">Teslim Edildi</SelectItem>
                  <SelectItem value="CANCELLED">İptal</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowBulkModal(false)}
              disabled={bulkProcessing}
            >
              İptal
            </Button>
            <Button
              onClick={handleBulkStatusUpdate}
              disabled={bulkProcessing}
              className="bg-green-600 hover:bg-green-700"
            >
              {bulkProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Güncelleniyor...
                </>
              ) : (
                "Güncelle"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <label className={className}>{children}</label>
}
