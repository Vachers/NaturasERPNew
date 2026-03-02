"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Filter, X } from "lucide-react"
import type { ShipmentFilters, ShipmentStatus, ShipmentType, ShipmentPriority } from "@/types/shipment"

interface ShipmentFiltersProps {
  filters: ShipmentFilters
  onFiltersChange: (filters: ShipmentFilters) => void
  onClearFilters: () => void
}

export function ShipmentFiltersPanel({ filters, onFiltersChange, onClearFilters }: ShipmentFiltersProps) {
  const updateFilter = (key: keyof ShipmentFilters, value: any) => {
    onFiltersChange({ ...filters, [key]: value })
  }

  const hasActiveFilters = Object.entries(filters).some(([key, value]) => {
    if (key === 'page' || key === 'pageSize' || key === 'sortBy' || key === 'sortOrder') return false
    return value !== undefined && value !== '' && value !== 'all'
  })

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Filter className="h-4 w-4" />
            Gelişmiş Filtreler
          </CardTitle>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearFilters}
              className="h-8 text-xs"
            >
              <X className="h-3 w-3 mr-1" />
              Temizle
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Row 1: Search, Status, Type */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Arama</Label>
            <Input
              placeholder="Sevkiyat kodu, cari..."
              value={filters.search || ''}
              onChange={(e) => updateFilter('search', e.target.value)}
              className="h-9"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Durum</Label>
            <Select
              value={filters.status as string || 'all'}
              onValueChange={(v) => updateFilter('status', v === 'all' ? undefined : v)}
            >
              <SelectTrigger className="h-9">
                <SelectValue placeholder="Tüm Durumlar" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                <SelectItem value="DRAFT">Taslak</SelectItem>
                <SelectItem value="PLANNED">Planlandı</SelectItem>
                <SelectItem value="PENDING_APPROVAL">Onay Bekliyor</SelectItem>
                <SelectItem value="APPROVED">Onaylandı</SelectItem>
                <SelectItem value="REJECTED">Reddedildi</SelectItem>
                <SelectItem value="IN_TRANSIT">Yolda</SelectItem>
                <SelectItem value="DELAYED">Gecikmiş</SelectItem>
                <SelectItem value="DELIVERED">Teslim Edildi</SelectItem>
                <SelectItem value="CANCELLED">İptal</SelectItem>
                <SelectItem value="INTEGRATION_ERROR">Entegrasyon Hatası</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Tür</Label>
            <Select
              value={filters.type || 'all'}
              onValueChange={(v) => updateFilter('type', v === 'all' ? undefined : v)}
            >
              <SelectTrigger className="h-9">
                <SelectValue placeholder="Tüm Türler" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Türler</SelectItem>
                <SelectItem value="GELEN">Gelen Mal</SelectItem>
                <SelectItem value="GIDEN">Giden Mal</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Row 2: Month, Year, Date Range */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Ay</Label>
            <Select
              value={filters.month?.toString() || 'all'}
              onValueChange={(v) => updateFilter('month', v === 'all' ? undefined : parseInt(v))}
            >
              <SelectTrigger className="h-9">
                <SelectValue placeholder="Tüm Aylar" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Aylar</SelectItem>
                <SelectItem value="1">Ocak</SelectItem>
                <SelectItem value="2">Şubat</SelectItem>
                <SelectItem value="3">Mart</SelectItem>
                <SelectItem value="4">Nisan</SelectItem>
                <SelectItem value="5">Mayıs</SelectItem>
                <SelectItem value="6">Haziran</SelectItem>
                <SelectItem value="7">Temmuz</SelectItem>
                <SelectItem value="8">Ağustos</SelectItem>
                <SelectItem value="9">Eylül</SelectItem>
                <SelectItem value="10">Ekim</SelectItem>
                <SelectItem value="11">Kasım</SelectItem>
                <SelectItem value="12">Aralık</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Yıl</Label>
            <Select
              value={filters.year?.toString() || 'all'}
              onValueChange={(v) => updateFilter('year', v === 'all' ? undefined : parseInt(v))}
            >
              <SelectTrigger className="h-9">
                <SelectValue placeholder="Tüm Yıllar" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Yıllar</SelectItem>
                <SelectItem value="2024">2024</SelectItem>
                <SelectItem value="2025">2025</SelectItem>
                <SelectItem value="2026">2026</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Başlangıç Tarihi</Label>
            <Input
              type="date"
              value={filters.dateFrom ? new Date(filters.dateFrom).toISOString().split('T')[0] : ''}
              onChange={(e) => updateFilter('dateFrom', e.target.value || undefined)}
              className="h-9"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Bitiş Tarihi</Label>
            <Input
              type="date"
              value={filters.dateTo ? new Date(filters.dateTo).toISOString().split('T')[0] : ''}
              onChange={(e) => updateFilter('dateTo', e.target.value || undefined)}
              className="h-9"
            />
          </div>
        </div>

        {/* Row 3: Priority, Cost Range */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Öncelik</Label>
            <Select
              value={filters.priority || 'all'}
              onValueChange={(v) => updateFilter('priority', v === 'all' ? undefined : v)}
            >
              <SelectTrigger className="h-9">
                <SelectValue placeholder="Tüm Öncelikler" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Öncelikler</SelectItem>
                <SelectItem value="LOW">Düşük</SelectItem>
                <SelectItem value="NORMAL">Normal</SelectItem>
                <SelectItem value="HIGH">Yüksek</SelectItem>
                <SelectItem value="URGENT">Acil</SelectItem>
                <SelectItem value="CRITICAL">Kritik</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Min. Maliyet (₺)</Label>
            <Input
              type="number"
              placeholder="0"
              value={filters.costMin || ''}
              onChange={(e) => updateFilter('costMin', e.target.value ? parseFloat(e.target.value) : undefined)}
              className="h-9"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Max. Maliyet (₺)</Label>
            <Input
              type="number"
              placeholder="0"
              value={filters.costMax || ''}
              onChange={(e) => updateFilter('costMax', e.target.value ? parseFloat(e.target.value) : undefined)}
              className="h-9"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
