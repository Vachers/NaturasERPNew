"use client"

import React, { useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Truck, MapPin } from "lucide-react"
import Link from "next/link"
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek, addWeeks, subWeeks, addDays, subDays } from "date-fns"
import { tr } from "date-fns/locale"
import type { CalendarEvent, ShipmentStatus } from "@/types/shipment"

const statusColors: Record<ShipmentStatus, string> = {
  DRAFT: "bg-gray-500",
  PLANNED: "bg-blue-500",
  PENDING_APPROVAL: "bg-yellow-500",
  APPROVED: "bg-green-500",
  REJECTED: "bg-red-500",
  IN_TRANSIT: "bg-amber-500",
  DELAYED: "bg-orange-500",
  DELIVERED: "bg-emerald-500",
  CANCELLED: "bg-slate-500",
  INTEGRATION_ERROR: "bg-rose-500",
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

type ViewMode = "daily" | "weekly" | "monthly"

interface ShipmentCalendarProps {
  events: CalendarEvent[]
  onDateChange?: (startDate: Date, endDate: Date) => void
}

export function ShipmentCalendar({ events, onDateChange }: ShipmentCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [viewMode, setViewMode] = useState<ViewMode>("monthly")

  const { startDate, endDate, displayDates } = useMemo(() => {
    let start: Date
    let end: Date
    let dates: Date[]

    switch (viewMode) {
      case "daily":
        start = currentDate
        end = currentDate
        dates = [currentDate]
        break
      case "weekly":
        start = startOfWeek(currentDate, { weekStartsOn: 1 })
        end = endOfWeek(currentDate, { weekStartsOn: 1 })
        dates = eachDayOfInterval({ start, end })
        break
      case "monthly":
      default:
        start = startOfMonth(currentDate)
        end = endOfMonth(currentDate)
        const monthStart = startOfWeek(start, { weekStartsOn: 1 })
        const monthEnd = endOfWeek(end, { weekStartsOn: 1 })
        dates = eachDayOfInterval({ start: monthStart, end: monthEnd })
        break
    }

    return { startDate: start, endDate: end, displayDates: dates }
  }, [currentDate, viewMode])

  const eventsGroupedByDate = useMemo(() => {
    const grouped: Record<string, CalendarEvent[]> = {}
    events.forEach((event) => {
      const dateKey = format(new Date(event.date), "yyyy-MM-dd")
      if (!grouped[dateKey]) {
        grouped[dateKey] = []
      }
      grouped[dateKey].push(event)
    })
    return grouped
  }, [events])

  const handlePrevious = () => {
    switch (viewMode) {
      case "daily":
        setCurrentDate(subDays(currentDate, 1))
        break
      case "weekly":
        setCurrentDate(subWeeks(currentDate, 1))
        break
      case "monthly":
        setCurrentDate(subMonths(currentDate, 1))
        break
    }
  }

  const handleNext = () => {
    switch (viewMode) {
      case "daily":
        setCurrentDate(addDays(currentDate, 1))
        break
      case "weekly":
        setCurrentDate(addWeeks(currentDate, 1))
        break
      case "monthly":
        setCurrentDate(addMonths(currentDate, 1))
        break
    }
  }

  const handleToday = () => {
    setCurrentDate(new Date())
  }

  const getDateTitle = () => {
    switch (viewMode) {
      case "daily":
        return format(currentDate, "d MMMM yyyy, EEEE", { locale: tr })
      case "weekly":
        return `${format(startDate, "d MMM", { locale: tr })} - ${format(endDate, "d MMM yyyy", { locale: tr })}`
      case "monthly":
        return format(currentDate, "MMMM yyyy", { locale: tr })
    }
  }

  return (
    <div className="space-y-4">
      {/* Header Controls */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handlePrevious}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={handleToday}>
                Bugün
              </Button>
              <Button variant="outline" size="sm" onClick={handleNext}>
                <ChevronRight className="h-4 w-4" />
              </Button>
              <div className="ml-4 text-lg font-semibold">{getDateTitle()}</div>
            </div>
            <Select value={viewMode} onValueChange={(v) => setViewMode(v as ViewMode)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Günlük</SelectItem>
                <SelectItem value="weekly">Haftalık</SelectItem>
                <SelectItem value="monthly">Aylık</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Calendar View */}
      {viewMode === "monthly" && (
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-7 gap-2">
              {/* Day Headers */}
              {["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"].map((day) => (
                <div key={day} className="text-center text-sm font-semibold text-gray-600 py-2">
                  {day}
                </div>
              ))}
              
              {/* Calendar Days */}
              {displayDates.map((date) => {
                const dateKey = format(date, "yyyy-MM-dd")
                const dayEvents = eventsGroupedByDate[dateKey] || []
                const isCurrentMonth = date.getMonth() === currentDate.getMonth()
                const isToday = isSameDay(date, new Date())

                return (
                  <div
                    key={dateKey}
                    className={`min-h-24 border rounded-lg p-2 ${
                      isCurrentMonth ? "bg-white" : "bg-gray-50"
                    } ${isToday ? "ring-2 ring-blue-500" : ""}`}
                  >
                    <div className={`text-sm font-medium mb-1 ${isToday ? "text-blue-600" : ""}`}>
                      {format(date, "d")}
                    </div>
                    <div className="space-y-1">
                      {dayEvents.slice(0, 3).map((event) => (
                        <Link
                          key={event.id}
                          href={`/dashboard/shipment/${event.shipmentId}`}
                          className="block"
                        >
                          <div
                            className={`text-xs px-1.5 py-0.5 rounded text-white truncate ${
                              statusColors[event.status as ShipmentStatus]
                            }`}
                          >
                            {event.code}
                          </div>
                        </Link>
                      ))}
                      {dayEvents.length > 3 && (
                        <div className="text-xs text-gray-500 px-1.5">
                          +{dayEvents.length - 3} daha
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {viewMode === "weekly" && (
        <div className="grid grid-cols-7 gap-4">
          {displayDates.map((date) => {
            const dateKey = format(date, "yyyy-MM-dd")
            const dayEvents = eventsGroupedByDate[dateKey] || []
            const isToday = isSameDay(date, new Date())

            return (
              <Card key={dateKey} className={isToday ? "ring-2 ring-blue-500" : ""}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">
                    {format(date, "EEE d", { locale: tr })}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {dayEvents.map((event) => (
                    <Link
                      key={event.id}
                      href={`/dashboard/shipment/${event.shipmentId}`}
                      className="block"
                    >
                      <div className="p-2 border rounded hover:bg-gray-50 transition-colors">
                        <div
                          className={`text-xs px-2 py-0.5 rounded text-white inline-block mb-1 ${
                            statusColors[event.status as ShipmentStatus]
                          }`}
                        >
                          {statusLabels[event.status as ShipmentStatus]}
                        </div>
                        <div className="text-sm font-medium">{event.code}</div>
                        <div className="text-xs text-gray-600">{event.cariName}</div>
                      </div>
                    </Link>
                  ))}
                  {dayEvents.length === 0 && (
                    <div className="text-xs text-gray-400 text-center py-4">
                      Sevkiyat yok
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {viewMode === "daily" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5" />
              {format(currentDate, "d MMMM yyyy", { locale: tr })} - Sevkiyatlar
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {eventsGroupedByDate[format(currentDate, "yyyy-MM-dd")]?.map((event) => (
                <Link
                  key={event.id}
                  href={`/dashboard/shipment/${event.shipmentId}`}
                  className="block"
                >
                  <div className="p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="font-semibold text-lg">{event.code}</div>
                        <div className="text-sm text-gray-600">{event.cariName}</div>
                      </div>
                      <Badge
                        variant="outline"
                        className={`${statusColors[event.status as ShipmentStatus]} text-white border-0`}
                      >
                        {statusLabels[event.status as ShipmentStatus]}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {event.origin} → {event.destination}
                      </div>
                      {event.vehiclePlate && (
                        <div className="flex items-center gap-1">
                          <Truck className="h-4 w-4" />
                          {event.vehiclePlate}
                        </div>
                      )}
                      {event.driverName && (
                        <div className="text-sm">Sürücü: {event.driverName}</div>
                      )}
                    </div>
                  </div>
                </Link>
              )) || (
                <div className="text-center py-12 text-gray-500">
                  <CalendarIcon className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                  <p>Bu tarihte sevkiyat bulunmuyor</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Legend */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Durum Renkleri</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-blue-500" />
              <span className="text-sm">Planlandı</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-amber-500" />
              <span className="text-sm">Yolda</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-emerald-500" />
              <span className="text-sm">Teslim Edildi</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-slate-500" />
              <span className="text-sm">İptal</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
