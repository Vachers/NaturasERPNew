"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { 
  Calendar, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  Zap,
  RotateCcw
} from "lucide-react"

interface BatchRow {
  id?: string
  rowNumber: number
  date: Date
  bunker1Amount: number
  bunker2Amount: number
  bunker3Amount: number
  bunker4Amount: number
  bunker1Percentage: number
  bunker2Percentage: number
  bunker3Percentage: number
  bunker4Percentage: number
  bunker1Sigma: number
  bunker2Sigma: number
  bunker3Sigma: number
  bunker4Sigma: number
  totalAmount: number
  totalProtein: number
}

interface DateApplyButtonProps {
  batchRows: BatchRow[]
  onDateApply: (date: Date) => void
  className?: string
}

export function DateApplyButton({ 
  batchRows, 
  onDateApply,
  className = ""
}: DateApplyButtonProps) {
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  )
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)

  // Format date for display
  const formatDateForDisplay = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  // Get current date range in batch rows
  const getDateRange = () => {
    if (batchRows.length === 0) return { min: null, max: null, unique: 0 }
    
    const dates = batchRows.map(row => row.date.toDateString())
    const uniqueDates = new Set(dates)
    const sortedDates = batchRows.map(row => row.date).sort((a, b) => a.getTime() - b.getTime())
    
    return {
      min: sortedDates[0],
      max: sortedDates[sortedDates.length - 1],
      unique: uniqueDates.size
    }
  }

  const dateRange = getDateRange()

  // Handle date application
  const handleDateApply = () => {
    if (!selectedDate) return
    
    const newDate = new Date(selectedDate)
    onDateApply(newDate)
    setShowConfirmDialog(false)
  }

  // Handle today button
  const handleTodayClick = () => {
    const today = new Date().toISOString().split('T')[0]
    setSelectedDate(today)
  }

  // Handle yesterday button
  const handleYesterdayClick = () => {
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    setSelectedDate(yesterday.toISOString().split('T')[0])
  }

  // Count rows that would be affected
  const getAffectedRowsCount = () => {
    if (!selectedDate) return 0
    
    const targetDate = new Date(selectedDate).toDateString()
    return batchRows.filter(row => row.date.toDateString() !== targetDate).length
  }

  const affectedRows = getAffectedRowsCount()

  return (
    <>
      <Card className={`border-blue-200 ${className}`}>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-blue-700">
            <Calendar className="h-4 w-4" />
            Tarih Uygula
          </CardTitle>
          <div className="text-sm text-gray-600">
            Tüm satırlara aynı tarihi otomatik olarak uygula
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Current Status */}
          {dateRange.min && (
            <div className="bg-gray-50 rounded-lg p-3 text-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600">Mevcut Durum:</span>
                <Badge variant="outline">
                  {dateRange.unique === 1 ? 'Tek Tarih' : `${dateRange.unique} Farklı Tarih`}
                </Badge>
              </div>
              {dateRange.unique > 1 ? (
                <div className="text-xs text-gray-500">
                  {dateRange.min.toLocaleDateString('tr-TR')} - {dateRange.max.toLocaleDateString('tr-TR')}
                </div>
              ) : (
                <div className="text-xs text-gray-500">
                  Tümü: {dateRange.min.toLocaleDateString('tr-TR')}
                </div>
              )}
            </div>
          )}

          {/* Date Selection */}
          <div className="space-y-2">
            <Label htmlFor="apply-date" className="text-sm font-medium">
              Uygulanacak Tarih
            </Label>
            <Input
              id="apply-date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full"
            />
          </div>

          {/* Quick Actions */}
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handleTodayClick}
              className="flex-1 text-xs"
            >
              <Clock className="h-3 w-3 mr-1" />
              Bugün
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleYesterdayClick}
              className="flex-1 text-xs"
            >
              <RotateCcw className="h-3 w-3 mr-1" />
              Dün
            </Button>
          </div>

          <Separator />

          {/* Apply Button */}
          <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
            <DialogTrigger asChild>
              <Button 
                className="w-full" 
                disabled={!selectedDate || batchRows.length === 0}
              >
                <Zap className="h-4 w-4 mr-2" />
                Tarih Uygula
                {affectedRows > 0 && (
                  <Badge className="ml-2 bg-white text-blue-600">
                    {affectedRows} satır
                  </Badge>
                )}
              </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-orange-500" />
                  Tarih Uygulama Onayı
                </DialogTitle>
                <DialogDescription>
                  Seçilen tarih tüm batch satırlarına uygulanacak. Bu işlem geri alınamaz.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600 mb-1">
                      {formatDateForDisplay(selectedDate)}
                    </div>
                    <div className="text-sm text-blue-600">
                      Bu tarih tüm satırlara uygulanacak
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Toplam satır sayısı:</span>
                  <Badge>{batchRows.length}</Badge>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Etkilenecek satır:</span>
                  <Badge variant={affectedRows > 0 ? "default" : "secondary"}>
                    {affectedRows}
                  </Badge>
                </div>

                {affectedRows === 0 && (
                  <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 p-2 rounded">
                    <CheckCircle className="h-4 w-4" />
                    Tüm satırlar zaten bu tarihe sahip
                  </div>
                )}
              </div>

              <DialogFooter className="flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => setShowConfirmDialog(false)}
                >
                  İptal
                </Button>
                <Button 
                  onClick={handleDateApply}
                  disabled={affectedRows === 0}
                >
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Uygula
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Info */}
          <div className="text-xs text-gray-500 text-center">
            {batchRows.length > 0 ? (
              `${batchRows.length} satır bulunamakta`
            ) : (
              'Henüz batch satırı eklenmemiş'
            )}
          </div>
        </CardContent>
      </Card>
    </>
  )
}