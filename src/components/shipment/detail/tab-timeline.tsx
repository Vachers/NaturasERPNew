"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock, User, Loader2 } from "lucide-react"
import { toast } from "sonner"
import type { ShipmentDetail, ShipmentTrackingDetail } from "@/types/shipment"

/**
 * Timeline Tab Component
 * Displays chronological status change list
 * Shows date, time, user, old/new status information
 * 
 * Requirements: 5.3, 5.4
 */

interface TabTimelineProps {
  shipment: ShipmentDetail
}

const STATUS_LABELS: Record<string, string> = {
  DRAFT: "Taslak",
  PLANNED: "Planlandı",
  PENDING_APPROVAL: "Onay Bekliyor",
  APPROVED: "Onaylandı",
  REJECTED: "Reddedildi",
  IN_TRANSIT: "Yolda",
  DELAYED: "Gecikmiş",
  DELIVERED: "Teslim Edildi",
  CANCELLED: "İptal Edildi",
  INTEGRATION_ERROR: "Entegrasyon Hatası",
}

const STATUS_COLORS: Record<string, string> = {
  DRAFT: "bg-gray-500",
  PLANNED: "bg-blue-500",
  PENDING_APPROVAL: "bg-yellow-500",
  APPROVED: "bg-green-500",
  REJECTED: "bg-red-500",
  IN_TRANSIT: "bg-purple-500",
  DELAYED: "bg-orange-500",
  DELIVERED: "bg-green-600",
  CANCELLED: "bg-gray-600",
  INTEGRATION_ERROR: "bg-red-600",
}

export default function TabTimeline({ shipment }: TabTimelineProps) {
  const [timeline, setTimeline] = useState<ShipmentTrackingDetail[]>([])
  const [loading, setLoading] = useState(true)

  /**
   * Fetch timeline data from API
   */
  const fetchTimeline = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/shipments/${shipment.id}/timeline`)
      const data = await response.json()

      if (data.success && data.data) {
        // Sort by timestamp descending (newest first)
        const sortedTimeline = data.data.sort(
          (a: ShipmentTrackingDetail, b: ShipmentTrackingDetail) =>
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        )
        setTimeline(sortedTimeline)
      } else {
        console.error("Failed to fetch timeline:", data.error)
      }
    } catch (error) {
      console.error("Fetch timeline error:", error)
      toast.error("Zaman çizelgesi yüklenirken hata oluştu")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTimeline()
  }, [shipment.id])

  const formatDateTime = (timestamp: string) => {
    const date = new Date(timestamp)
    return {
      date: date.toLocaleDateString("tr-TR", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      time: date.toLocaleTimeString("tr-TR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (timeline.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center py-12 text-gray-500">
            <Clock className="h-12 w-12 mb-4 text-gray-400" />
            <p>Henüz zaman çizelgesi kaydı bulunmuyor</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Timeline */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200"></div>

            {/* Timeline Items */}
            <div className="space-y-8">
              {timeline.map((item, index) => {
                const { date, time } = formatDateTime(item.timestamp)
                const isFirst = index === 0
                const isLast = index === timeline.length - 1

                return (
                  <div key={item.id} className="relative flex gap-6">
                    {/* Timeline Dot */}
                    <div className="relative z-10 flex-shrink-0">
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center ${
                          isFirst
                            ? "bg-green-500"
                            : isLast
                            ? "bg-gray-400"
                            : "bg-blue-500"
                        }`}
                      >
                        <Clock className="h-6 w-6 text-white" />
                      </div>
                    </div>

                    {/* Timeline Content */}
                    <div className="flex-1 pb-8">
                      <div className="bg-white border rounded-lg p-4 shadow-sm">
                        {/* Header */}
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <Badge className={STATUS_COLORS[item.status]}>
                              {STATUS_LABELS[item.status] || item.status}
                            </Badge>
                            {isFirst && (
                              <Badge className="ml-2 bg-green-100 text-green-800">
                                Güncel
                              </Badge>
                            )}
                          </div>
                          <div className="text-right text-sm text-gray-500">
                            <div className="font-medium">{date}</div>
                            <div>{time}</div>
                          </div>
                        </div>

                        {/* Description */}
                        {item.description && (
                          <p className="text-gray-700 mb-3">{item.description}</p>
                        )}

                        {/* Location */}
                        {item.address && (
                          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                            <span className="font-medium">Konum:</span>
                            <span>{item.address}</span>
                          </div>
                        )}

                        {/* Coordinates */}
                        {item.latitude && item.longitude && (
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <span>Koordinatlar:</span>
                            <code className="bg-gray-100 px-2 py-1 rounded">
                              {item.latitude.toFixed(6)}, {item.longitude.toFixed(6)}
                            </code>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Timeline Summary */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-500">Toplam Kayıt</p>
              <p className="text-2xl font-bold mt-1">{timeline.length}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">İlk Kayıt</p>
              <p className="text-sm font-medium mt-1">
                {timeline.length > 0
                  ? formatDateTime(timeline[timeline.length - 1].timestamp).date
                  : "-"}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Son Güncelleme</p>
              <p className="text-sm font-medium mt-1">
                {timeline.length > 0 ? formatDateTime(timeline[0].timestamp).date : "-"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Status History */}
      <Card>
        <CardContent className="pt-6">
          <h3 className="font-semibold text-lg mb-4">Durum Geçmişi</h3>
          <div className="flex flex-wrap gap-2">
            {Array.from(new Set(timeline.map((t) => t.status))).map((status) => (
              <Badge key={status} variant="outline" className="text-sm">
                {STATUS_LABELS[status] || status}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
