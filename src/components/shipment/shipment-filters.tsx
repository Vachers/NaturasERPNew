"use client"

import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Filter, X, ChevronDown, ChevronUp } from "lucide-react"
import type { ShipmentFilters, ShipmentStatus, ShipmentType, ShipmentPriority } from "@/types/shipment"

interface ShipmentFiltersProps {
  filters: ShipmentFilters
  onFiltersChange: (filters: ShipmentFilters) => void
  onClearFilters: () => void
}

export function ShipmentFiltersPanel({ filters, onFiltersChange, onClearFilters }: ShipmentFiltersProps) {
  const [showAdvanced, setShowAdvanced] = useState(false)
  
  const updateFilter = (key: keyof ShipmentFilters, value: any) => {
    onFiltersChange({ ...filters, [key]: value })
  }

  const hasActiveFilters = Object.entries(filters).some(([key, value]) => {
    if (key === 'page' || key === 'pageSize' || key === 'sortBy' || key === 'sortOrder') return false
    return value !== undefined && value !== '' && value !== 'all'
  })

  return (
    <Card className="border-gray-200">
      <CardContent className="pt-4 pb-3">
        {/* Quick Filters - Always Visible */}
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <div className="md:col-span-2">
              <Input
                placeholder="🔍 Sevkiyat kodu veya cari ara..."
                value={filters.search || ''}
                onChange={(e) => updateFilter('search', e.target.value)}
                className="h-9 border-gray-300"
              />
            </div>
            <div>
              <Select
                value={filters.status as string || 'all'}
                onValueChange={(v) => updateFilter('status', v === 'all' ? undefined : v)}
              >
                <SelectTrigger className="h-9 border-gray-300">
                  <SelectValue placeholder="Durum" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm Durumlar</SelectItem>
                  <SelectItem value="PLANNED">Planlandı</SelectItem>
                  <SelectItem value="IN_TRANSIT">Yolda</SelectItem>
                  <SelectItem value="DELIVERED">Teslim Edildi</SelectItem>
                  <SelectItem value="DELAYED">Gecikmiş</SelectItem>
                  <SelectItem value="CANCELLED">İptal</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Select
                value={filters.type || 'all'}
                onValueChange={(v) => updateFilter('type', v === 'all' ? undefined : v)}
              >
                <SelectTrigger className="h-9 border-gray-300">
                  <SelectValue placeholder="Tür" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm Türler</SelectItem>
                  <SelectItem value="GELEN">Gelen Mal</SelectItem>
                  <SelectItem value="GIDEN">Giden Mal</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="h-9 flex-1 border-gray-300"
              >
                <Filter className="h-3.5 w-3.5 mr-1.5" />
                Gelişmiş
                {showAdvanced ? <ChevronUp className="h-3.5 w-3.5 ml-1.5" /> : <ChevronDown className="h-3.5 w-3.5 ml-1.5" />}
              </Button>
              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClearFilters}
                  className="h-9 px-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>

          {/* Advanced Filters - Collapsible */}
          {showAdvanced && (
            <div className="pt-3 border-t space-y-3 animate-in slide-in-from-top-2">
              {/* Row 1: Month, Year */}
              <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
                <div className="md:col-span-1">
                  <Label className="text-xs text-gray-600 mb-1.5 block">Ay</Label>
                  <Select
                    value={filters.month?.toString() || 'all'}
                    onValueChange={(v) => updateFilter('month', v === 'all' ? undefined : parseInt(v))}
                  >
                    <SelectTrigger className="h-9 border-gray-300">
                      <SelectValue placeholder="Ay" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tümü</SelectItem>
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
                <div className="md:col-span-1">
                  <Label className="text-xs text-gray-600 mb-1.5 block">Yıl</Label>
                  <Select
                    value={filters.year?.toString() || 'all'}
                    onValueChange={(v) => updateFilter('year', v === 'all' ? undefined : parseInt(v))}
                  >
                    <SelectTrigger className="h-9 border-gray-300">
                      <SelectValue placeholder="Yıl" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tümü</SelectItem>
                      <SelectItem value="2024">2024</SelectItem>
                      <SelectItem value="2025">2025</SelectItem>
                      <SelectItem value="2026">2026</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-2">
                  <Label className="text-xs text-gray-600 mb-1.5 block">Başlangıç Tarihi</Label>
                  <Input
                    type="date"
                    value={filters.dateFrom ? new Date(filters.dateFrom).toISOString().split('T')[0] : ''}
                    onChange={(e) => updateFilter('dateFrom', e.target.value || undefined)}
                    className="h-9 border-gray-300"
                  />
                </div>
                <div className="md:col-span-2">
                  <Label className="text-xs text-gray-600 mb-1.5 block">Bitiş Tarihi</Label>
                  <Input
                    type="date"
                    value={filters.dateTo ? new Date(filters.dateTo).toISOString().split('T')[0] : ''}
                    onChange={(e) => updateFilter('dateTo', e.target.value || undefined)}
                    className="h-9 border-gray-300"
                  />
                </div>
              </div>

              {/* Row 2: Priority, Cost Range */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <Label className="text-xs text-gray-600 mb-1.5 block">Öncelik</Label>
                  <Select
                    value={filters.priority || 'all'}
                    onValueChange={(v) => updateFilter('priority', v === 'all' ? undefined : v)}
                  >
                    <SelectTrigger className="h-9 border-gray-300">
                      <SelectValue placeholder="Öncelik" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tümü</SelectItem>
                      <SelectItem value="LOW">Düşük</SelectItem>
                      <SelectItem value="NORMAL">Normal</SelectItem>
                      <SelectItem value="HIGH">Yüksek</SelectItem>
                      <SelectItem value="URGENT">Acil</SelectItem>
                      <SelectItem value="CRITICAL">Kritik</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs text-gray-600 mb-1.5 block">Min. Maliyet (₺)</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={filters.costMin || ''}
                    onChange={(e) => updateFilter('costMin', e.target.value ? parseFloat(e.target.value) : undefined)}
                    className="h-9 border-gray-300"
                  />
                </div>
                <div>
                  <Label className="text-xs text-gray-600 mb-1.5 block">Max. Maliyet (₺)</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={filters.costMax || ''}
                    onChange={(e) => updateFilter('costMax', e.target.value ? parseFloat(e.target.value) : undefined)}
                    className="h-9 border-gray-300"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
