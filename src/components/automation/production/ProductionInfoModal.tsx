"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  Calendar,
  Package,
  Plus,
  FileText,
  Clock,
  X
} from "lucide-react"

interface ProductionInfoModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  batchNumber: string
  setBatchNumber: (value: string) => void
  productionDate: string
  setProductionDate: (value: string) => void
  bulkApplyDate: string
  setBulkApplyDate: (value: string) => void
  notes: string
  setNotes: (value: string) => void
  onBulkDateApply: () => void
  onAddRow: () => void
}

export function ProductionInfoModal({
  open,
  onOpenChange,
  batchNumber,
  setBatchNumber,
  productionDate,
  setProductionDate,
  bulkApplyDate,
  setBulkApplyDate,
  notes,
  setNotes,
  onBulkDateApply,
  onAddRow
}: ProductionInfoModalProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50">
      <div className="fixed inset-0 bg-black/50" onClick={() => onOpenChange(false)} />
      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white rounded-lg shadow-xl">
            
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <Package className="h-5 w-5 text-blue-600" />
                <h2 className="text-lg font-semibold text-gray-900">Üretim Bilgileri</h2>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => onOpenChange(false)}
                className="h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              
              {/* Batch ve Tarih Bilgileri */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Batch Numarası */}
                <div className="space-y-2">
                  <Label htmlFor="batchNumber" className="text-sm font-medium text-gray-700">
                    Batch Numarası
                  </Label>
                  <Input
                    id="batchNumber"
                    value={batchNumber}
                    onChange={(e) => setBatchNumber(e.target.value)}
                    placeholder="BATCH-20251022-001"
                    className="w-full"
                  />
                </div>

                {/* Üretim Tarihi */}
                <div className="space-y-2">
                  <Label htmlFor="productionDate" className="text-sm font-medium text-gray-700">
                    Üretim Tarihi
                  </Label>
                  <div className="relative">
                    <Input
                      id="productionDate"
                      type="date"
                      value={productionDate}
                      onChange={(e) => setProductionDate(e.target.value)}
                      className="w-full pl-10"
                    />
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  </div>
                </div>
              </div>

              {/* Toplu Tarih Uygula */}
              <Card className="border-orange-200 bg-orange-50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-orange-800 flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Toplu Tarih Uygula
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-end gap-3">
                    <div className="flex-1">
                      <Label htmlFor="bulkApplyDate" className="text-xs text-gray-600">
                        Tüm satirlara uygulanacak tarih
                      </Label>
                      <Input
                        id="bulkApplyDate"
                        type="date"
                        value={bulkApplyDate}
                        onChange={(e) => setBulkApplyDate(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <Button 
                      onClick={onBulkDateApply}
                      className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 text-sm"
                    >
                      Tarihi Uygula
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Hızlı İşlemler */}
              <Card className="border-green-200 bg-green-50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-green-800 flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Hızlı İşlemler
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Button 
                    onClick={onAddRow}
                    variant="outline"
                    className="w-full border-green-300 text-green-700 hover:bg-green-100"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Yeni Satır Ekle
                  </Button>
                </CardContent>
              </Card>

              {/* Üretim Notları */}
              <div className="space-y-2">
                <Label htmlFor="notes" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Üretim Notları
                </Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Opsiyonel notlar ve açıklamalar..."
                  rows={4}
                  className="w-full resize-none"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50 rounded-b-lg">
              <Button 
                variant="outline" 
                onClick={() => onOpenChange(false)}
                className="px-6"
              >
                İptal
              </Button>
              <Button 
                onClick={() => onOpenChange(false)}
                className="px-6 bg-blue-600 hover:bg-blue-700"
              >
                Tamam
              </Button>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}