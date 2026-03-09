"use client"

import React, { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Loader2 } from "lucide-react"
import { toast } from "sonner"
import type { ShipmentDetail } from "@/types/shipment"
import TabGeneral from "@/components/shipment/detail/tab-general"
import TabProducts from "@/components/shipment/detail/tab-products"
import TabLogistics from "@/components/shipment/detail/tab-logistics"
import TabDocuments from "@/components/shipment/detail/tab-documents"
import TabCost from "@/components/shipment/detail/tab-cost"
import TabTimeline from "@/components/shipment/detail/tab-timeline"
import TabIntegrationLogs from "@/components/shipment/detail/tab-integration-logs"

/**
 * Shipment Detail Page with 7-tab structure
 * Fetches shipment data from API and displays in organized tabs
 * 
 * Requirements: 5.1, 5.2
 */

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

export default function ShipmentDetailPage() {
  const params = useParams()
  const router = useRouter()
  const shipmentId = params.id as string

  const [loading, setLoading] = useState(true)
  const [shipment, setShipment] = useState<ShipmentDetail | null>(null)
  const [activeTab, setActiveTab] = useState("general")

  /**
   * Fetch shipment data from API
   */
  const fetchShipment = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/shipments/${shipmentId}`)
      const data = await response.json()

      if (data.success && data.data) {
        setShipment(data.data)
      } else {
        toast.error(data.error || "Sevkiyat bulunamadı")
        router.push("/dashboard/shipment")
      }
    } catch (error) {
      console.error("Fetch error:", error)
      toast.error("Sevkiyat yüklenirken hata oluştu")
    } finally {
      setLoading(false)
    }
  }

  /**
   * Reload shipment data (called after status changes, approvals, etc.)
   */
  const reloadShipment = () => {
    fetchShipment()
  }

  useEffect(() => {
    if (shipmentId) {
      fetchShipment()
    }
  }, [shipmentId])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    )
  }

  if (!shipment) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <p className="text-gray-500">Sevkiyat bulunamadı</p>
        <Button onClick={() => router.push("/dashboard/shipment")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Geri Dön
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push("/dashboard/shipment")}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Geri
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{shipment.code}</h1>
            <p className="text-sm text-gray-500">
              {shipment.type === "GELEN" ? "Gelen Mal" : "Giden Mal"} Sevkiyatı
            </p>
          </div>
        </div>
        <Badge className={STATUS_COLORS[shipment.status]}>
          {STATUS_LABELS[shipment.status] || shipment.status}
        </Badge>
      </div>

      {/* Tabs */}
      <Card>
        <CardHeader>
          <CardTitle>Sevkiyat Detayları</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-7 gap-1">
              <TabsTrigger value="general" className="text-xs sm:text-sm">Genel</TabsTrigger>
              <TabsTrigger value="products" className="text-xs sm:text-sm">Ürünler</TabsTrigger>
              <TabsTrigger value="logistics" className="text-xs sm:text-sm">Lojistik</TabsTrigger>
              <TabsTrigger value="documents" className="text-xs sm:text-sm">Belgeler</TabsTrigger>
              <TabsTrigger value="cost" className="text-xs sm:text-sm">Maliyet</TabsTrigger>
              <TabsTrigger value="timeline" className="text-xs sm:text-sm">Zaman</TabsTrigger>
              <TabsTrigger value="logs" className="text-xs sm:text-sm">Entegrasyon</TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="mt-6">
              <TabGeneral shipment={shipment} onReload={reloadShipment} />
            </TabsContent>

            <TabsContent value="products" className="mt-6">
              <TabProducts shipment={shipment} />
            </TabsContent>

            <TabsContent value="logistics" className="mt-6">
              <TabLogistics shipment={shipment} />
            </TabsContent>

            <TabsContent value="documents" className="mt-6">
              <TabDocuments shipment={shipment} />
            </TabsContent>

            <TabsContent value="cost" className="mt-6">
              <TabCost shipment={shipment} />
            </TabsContent>

            <TabsContent value="timeline" className="mt-6">
              <TabTimeline shipment={shipment} />
            </TabsContent>

            <TabsContent value="logs" className="mt-6">
              <TabIntegrationLogs shipmentId={shipment.id} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
