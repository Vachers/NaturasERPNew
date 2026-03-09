"use client"

import React, { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Loader2, Edit, Save, X, RefreshCw } from "lucide-react"
import { toast } from "sonner"
import type { ShipmentDetail } from "@/types/shipment"
import TabGeneral from "@/components/shipment/detail/tab-general"
import TabProducts from "@/components/shipment/detail/tab-products"
import TabLogistics from "@/components/shipment/detail/tab-logistics"
import TabDocuments from "@/components/shipment/detail/tab-documents"
import TabCost from "@/components/shipment/detail/tab-cost"
import TabTimeline from "@/components/shipment/detail/tab-timeline"
import TabIntegrationLogs from "@/components/shipment/detail/tab-integration-logs"

const STATUS_COLORS: Record<string, string> = {
  DRAFT: "bg-gray-100 text-gray-800 border-gray-300",
  PLANNED: "bg-blue-100 text-blue-800 border-blue-300",
  PENDING_APPROVAL: "bg-yellow-100 text-yellow-800 border-yellow-300",
  APPROVED: "bg-green-100 text-green-800 border-green-300",
  REJECTED: "bg-red-100 text-red-800 border-red-300",
  IN_TRANSIT: "bg-purple-100 text-purple-800 border-purple-300",
  DELAYED: "bg-orange-100 text-orange-800 border-orange-300",
  DELIVERED: "bg-emerald-100 text-emerald-800 border-emerald-300",
  CANCELLED: "bg-gray-100 text-gray-800 border-gray-300",
  INTEGRATION_ERROR: "bg-red-100 text-red-800 border-red-300",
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
  const [editMode, setEditMode] = useState(false)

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
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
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
    <div className="space-y-6 p-6">
      {/* Professional Header */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/dashboard/shipment")}
              className="mt-1"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-gray-900">{shipment.code}</h1>
                <Badge 
                  variant="outline" 
                  className={`${STATUS_COLORS[shipment.status]} border text-sm px-3 py-1`}
                >
                  {STATUS_LABELS[shipment.status] || shipment.status}
                </Badge>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <span className="font-medium">
                  {shipment.type === "GELEN" ? "📦 Gelen Mal" : "📤 Giden Mal"}
                </span>
                <span>•</span>
                <span>{shipment.cariName || "Cari bilgisi yok"}</span>
                <span>•</span>
                <span>
                  {new Date(shipment.createdAt).toLocaleDateString("tr-TR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={reloadShipment}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Yenile
            </Button>
            {!editMode ? (
              <Button
                size="sm"
                onClick={() => setEditMode(true)}
                disabled={shipment.status === "DELIVERED" || shipment.status === "CANCELLED"}
              >
                <Edit className="h-4 w-4 mr-2" />
                Düzenle
              </Button>
            ) : (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditMode(false)}
                >
                  <X className="h-4 w-4 mr-2" />
                  İptal
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    setEditMode(false)
                    reloadShipment()
                  }}
                >
                  <Save className="h-4 w-4 mr-2" />
                  Kaydet
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Card className="shadow-sm">
        <CardContent className="p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-7 h-auto p-1 bg-gray-100">
              <TabsTrigger value="general" className="data-[state=active]:bg-white">
                Genel Bilgiler
              </TabsTrigger>
              <TabsTrigger value="products" className="data-[state=active]:bg-white">
                Ürünler
              </TabsTrigger>
              <TabsTrigger value="logistics" className="data-[state=active]:bg-white">
                Lojistik
              </TabsTrigger>
              <TabsTrigger value="documents" className="data-[state=active]:bg-white">
                Belgeler
              </TabsTrigger>
              <TabsTrigger value="cost" className="data-[state=active]:bg-white">
                Maliyet
              </TabsTrigger>
              <TabsTrigger value="timeline" className="data-[state=active]:bg-white">
                Zaman Çizelgesi
              </TabsTrigger>
              <TabsTrigger value="logs" className="data-[state=active]:bg-white">
                Entegrasyon
              </TabsTrigger>
            </TabsList>

            <div className="mt-6">
              <TabsContent value="general" className="m-0">
                <TabGeneral shipment={shipment} onReload={reloadShipment} editMode={editMode} />
              </TabsContent>

              <TabsContent value="products" className="m-0">
                <TabProducts shipment={shipment} editMode={editMode} onReload={reloadShipment} />
              </TabsContent>

              <TabsContent value="logistics" className="m-0">
                <TabLogistics shipment={shipment} editMode={editMode} onReload={reloadShipment} />
              </TabsContent>

              <TabsContent value="documents" className="m-0">
                <TabDocuments shipment={shipment} editMode={editMode} onReload={reloadShipment} />
              </TabsContent>

              <TabsContent value="cost" className="m-0">
                <TabCost shipment={shipment} editMode={editMode} onReload={reloadShipment} />
              </TabsContent>

              <TabsContent value="timeline" className="m-0">
                <TabTimeline shipment={shipment} />
              </TabsContent>

              <TabsContent value="logs" className="m-0">
                <TabIntegrationLogs shipmentId={shipment.id} />
              </TabsContent>
            </div>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
