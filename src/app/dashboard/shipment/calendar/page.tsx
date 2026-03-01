"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader2, Calendar as CalendarIcon, Package, RefreshCw } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { ShipmentCalendar } from "@/components/shipment/shipment-calendar"
import type { CalendarEvent } from "@/types/shipment"
import { startOfMonth, endOfMonth, addMonths } from "date-fns"

export default function ShipmentCalendarPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState({
    startDate: startOfMonth(new Date()),
    endDate: endOfMonth(addMonths(new Date(), 1))
  })
  const { toast } = useToast()

  useEffect(() => {
    fetchCalendarData()
  }, [dateRange])

  const fetchCalendarData = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        startDate: dateRange.startDate.toISOString(),
        endDate: dateRange.endDate.toISOString()
      })

      const res = await fetch(`/api/shipments/calendar?${params.toString()}`)
      const data = await res.json()

      if (data.success) {
        setEvents(data.data || [])
      } else {
        toast({
          title: "Hata",
          description: data.error || "Takvim verileri yüklenemedi",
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

  const handleDateChange = (startDate: Date, endDate: Date) => {
    setDateRange({ startDate, endDate })
  }

  return (
    <div className="space-y-4 p-4 md:p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <CalendarIcon className="h-7 w-7" />
            Sevkiyat Takvimi
          </h1>
          <p className="text-sm text-gray-500">Sevkiyatları tarih bazlı görüntüleyin ve planlayın</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={fetchCalendarData} disabled={loading}>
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

      {/* Loading State */}
      {loading ? (
        <Card>
          <CardContent className="py-12">
            <div className="flex flex-col items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-gray-400 mb-2" />
              <p className="text-sm text-gray-500">Takvim verileri yükleniyor...</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <ShipmentCalendar events={events} onDateChange={handleDateChange} />
      )}
    </div>
  )
}
