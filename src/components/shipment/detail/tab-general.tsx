"use client"

import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { CheckCircle, XCircle, RefreshCw, AlertCircle, Calendar, MapPin, User, Package } from "lucide-react"
import { toast } from "sonner"
import type { ShipmentDetail, ShipmentStatus } from "@/types/shipment"
import { VALID_TRANSITIONS } from "@/types/shipment"

interface TabGeneralProps {
  shipment: ShipmentDetail
  onReload: () => void
  editMode?: boolean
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

const PRIORITY_LABELS: Record<string, string> = {
  LOW: "Düşük",
  NORMAL: "Normal",
  HIGH: "Yüksek",
  URGENT: "Acil",
  CRITICAL: "Kritik",
}

export default function TabGeneral({ shipment, onReload, editMode = false }: TabGeneralProps) {
  const [statusChanging, setStatusChanging] = useState(false)
  const [showStatusDialog, setShowStatusDialog] = useState(false)
  const [newStatus, setNewStatus] = useState<ShipmentStatus | "">("")
  const [showApprovalDialog, setShowApprovalDialog] = useState(false)
  const [approvalAction, setApprovalAction] = useState<"approve" | "reject">("approve")
  const [approvalNotes, setApprovalNotes] = useState("")
  const [processing, setProcessing] = useState(false)
  
  // Edit form state
  const [formData, setFormData] = useState({
    origin: shipment.origin,
    destination: shipment.destination,
    priority: shipment.priority,
    notes: shipment.notes || "",
    weight: shipment.weight || 0,
    volume: shipment.volume || 0,
  })

  useEffect(() => {
    setFormData({
      origin: shipment.origin,
      destination: shipment.destination,
      priority: shipment.priority,
      notes: shipment.notes || "",
      weight: shipment.weight || 0,
      volume: shipment.volume || 0,
    })
  }, [shipment])

  const validTransitions = VALID_TRANSITIONS[shipment.status] || []

  const handleStatusChange = async () => {
    if (!newStatus) return

    setStatusChanging(true)
    try {
      const response = await fetch(`/api/shipments/${shipment.id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          newStatus: newStatus,
          userId: "system"
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast.success("Durum başarıyla güncellendi")
        setShowStatusDialog(false)
        setNewStatus("")
        onReload()
      } else {
        toast.error(data.error || "Durum güncellenemedi")
      }
    } catch (error) {
      console.error("Status change error:", error)
      toast.error("Sunucu hatası oluştu")
    } finally {
      setStatusChanging(false)
    }
  }

  const handleApproval = async () => {
    setProcessing(true)
    try {
      const response = await fetch(`/api/shipments/${shipment.id}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: approvalAction,
          notes: approvalNotes || undefined,
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast.success(
          approvalAction === "approve"
            ? "Sevkiyat onaylandı"
            : "Sevkiyat reddedildi"
        )
        setShowApprovalDialog(false)
        setApprovalNotes("")
        onReload()
      } else {
        toast.error(data.error || "İşlem başarısız")
      }
    } catch (error) {
      console.error("Approval error:", error)
      toast.error("Sunucu hatası oluştu")
    } finally {
      setProcessing(false)
    }
  }

  const handleSave = async () => {
    try {
      const response = await fetch(`/api/shipments/${shipment.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (data.success) {
        toast.success("Değişiklikler kaydedildi")
        onReload()
      } else {
        toast.error(data.error || "Kaydetme başarısız")
      }
    } catch (error) {
      console.error("Save error:", error)
      toast.error("Sunucu hatası oluştu")
    }
  }

  const formatDate = (date: string | null | undefined) => {
    if (!date) return "-"
    return new Date(date).toLocaleDateString("tr-TR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className="space-y-6">
      {/* Status Actions Card */}
      <Card className="border-l-4 border-l-blue-500">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <RefreshCw className="h-5 w-5" />
            Durum Yönetimi
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div>
                <Label className="text-xs text-gray-500 uppercase tracking-wide">Mevcut Durum</Label>
                <div className="mt-1">
                  <Badge className="text-sm px-3 py-1">
                    {STATUS_LABELS[shipment.status] || shipment.status}
                  </Badge>
                </div>
              </div>
              {shipment.status === "INTEGRATION_ERROR" && (
                <AlertCircle className="h-6 w-6 text-red-500" />
              )}
            </div>

            <div className="flex gap-2">
              {validTransitions.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowStatusDialog(true)}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Durum Değiştir
                </Button>
              )}

              {shipment.status === "PENDING_APPROVAL" && (
                <>
                  <Button
                    size="sm"
                    className="bg-green-600 hover:bg-green-700"
                    onClick={() => {
                      setApprovalAction("approve")
                      setShowApprovalDialog(true)
                    }}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Onayla
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                      setApprovalAction("reject")
                      setShowApprovalDialog(true)
                    }}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Reddet
                  </Button>
                </>
              )}
            </div>
          </div>

          {shipment.rejectionReason && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mt-4">
              <Label className="text-sm font-medium text-red-900">Red Nedeni</Label>
              <p className="text-sm text-red-700 mt-1">{shipment.rejectionReason}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Basic Information */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Package className="h-5 w-5" />
            Temel Bilgiler
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-xs text-gray-500 uppercase tracking-wide">Sevkiyat Kodu</Label>
              <p className="font-mono font-bold text-lg">{shipment.code}</p>
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-gray-500 uppercase tracking-wide">Sevkiyat Türü</Label>
              <Badge variant="outline" className="text-sm">
                {shipment.type === "GELEN" ? "📦 Gelen Mal" : "📤 Giden Mal"}
              </Badge>
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-gray-500 uppercase tracking-wide">
                {shipment.type === "GELEN" ? "Tedarikçi" : "Müşteri"}
              </Label>
              <p className="font-medium">{shipment.cariName || shipment.cariId}</p>
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-gray-500 uppercase tracking-wide">Öncelik</Label>
              {editMode ? (
                <Select
                  value={formData.priority}
                  onValueChange={(val) => setFormData({ ...formData, priority: val as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LOW">Düşük</SelectItem>
                    <SelectItem value="NORMAL">Normal</SelectItem>
                    <SelectItem value="HIGH">Yüksek</SelectItem>
                    <SelectItem value="URGENT">Acil</SelectItem>
                    <SelectItem value="CRITICAL">Kritik</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <p className="font-medium">{PRIORITY_LABELS[shipment.priority] || shipment.priority}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Location & Dates */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Konum ve Tarihler
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-xs text-gray-500 uppercase tracking-wide">Çıkış Noktası</Label>
              {editMode ? (
                <Input
                  value={formData.origin}
                  onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                />
              ) : (
                <p className="font-medium">{shipment.origin}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-gray-500 uppercase tracking-wide">Varış Noktası</Label>
              {editMode ? (
                <Input
                  value={formData.destination}
                  onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                />
              ) : (
                <p className="font-medium">{shipment.destination}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-gray-500 uppercase tracking-wide flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                Sevk Tarihi
              </Label>
              <p className="font-medium">{formatDate(shipment.departureDate)}</p>
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-gray-500 uppercase tracking-wide flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                Varış Tarihi
              </Label>
              <p className="font-medium">{formatDate(shipment.arrivalDate)}</p>
            </div>

            {shipment.expectedDeliveryDate && (
              <div className="space-y-2">
                <Label className="text-xs text-gray-500 uppercase tracking-wide">Beklenen Teslimat</Label>
                <p className="font-medium">{formatDate(shipment.expectedDeliveryDate)}</p>
              </div>
            )}

            {shipment.actualDeliveryDate && (
              <div className="space-y-2">
                <Label className="text-xs text-gray-500 uppercase tracking-wide">Gerçek Teslimat</Label>
                <p className="font-medium text-green-600">{formatDate(shipment.actualDeliveryDate)}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Physical Properties */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Fiziksel Özellikler</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-xs text-gray-500 uppercase tracking-wide">Toplam Ağırlık (kg)</Label>
              {editMode ? (
                <Input
                  type="number"
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: parseFloat(e.target.value) || 0 })}
                />
              ) : (
                <p className="font-medium">{shipment.weight ? `${shipment.weight} kg` : "-"}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-gray-500 uppercase tracking-wide">Toplam Hacim (m³)</Label>
              {editMode ? (
                <Input
                  type="number"
                  value={formData.volume}
                  onChange={(e) => setFormData({ ...formData, volume: parseFloat(e.target.value) || 0 })}
                />
              ) : (
                <p className="font-medium">{shipment.volume ? `${shipment.volume} m³` : "-"}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notes */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Notlar</CardTitle>
        </CardHeader>
        <CardContent>
          {editMode ? (
            <Textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={4}
              placeholder="Sevkiyat notları..."
            />
          ) : (
            <p className="text-sm text-gray-700 whitespace-pre-wrap">
              {shipment.notes || "Not bulunmuyor"}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Approval & Creation Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {shipment.isApproved && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                Onay Bilgileri
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-xs text-gray-500 uppercase tracking-wide">Onaylayan</Label>
                <p className="font-medium mt-1">{shipment.approvedBy || "-"}</p>
              </div>
              <div>
                <Label className="text-xs text-gray-500 uppercase tracking-wide">Onay Tarihi</Label>
                <p className="font-medium mt-1">{formatDate(shipment.approvedAt)}</p>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <User className="h-5 w-5" />
              Oluşturma Bilgileri
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-xs text-gray-500 uppercase tracking-wide">Oluşturan</Label>
              <p className="font-medium mt-1">{shipment.createdBy || "-"}</p>
            </div>
            <div>
              <Label className="text-xs text-gray-500 uppercase tracking-wide">Oluşturma Tarihi</Label>
              <p className="font-medium mt-1">{formatDate(shipment.createdAt)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {editMode && (
        <div className="flex justify-end">
          <Button onClick={handleSave}>
            Değişiklikleri Kaydet
          </Button>
        </div>
      )}

      {/* Dialogs */}
      <AlertDialog open={showStatusDialog} onOpenChange={setShowStatusDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Durum Değiştir</AlertDialogTitle>
            <AlertDialogDescription>
              Sevkiyat durumunu değiştirmek istediğinize emin misiniz?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-4">
            <Label>Yeni Durum</Label>
            <Select value={newStatus} onValueChange={(val) => setNewStatus(val as ShipmentStatus)}>
              <SelectTrigger className="mt-2">
                <SelectValue placeholder="Durum seçin" />
              </SelectTrigger>
              <SelectContent>
                {validTransitions.map((status) => (
                  <SelectItem key={status} value={status}>
                    {STATUS_LABELS[status] || status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={statusChanging}>İptal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleStatusChange}
              disabled={!newStatus || statusChanging}
            >
              {statusChanging ? "Güncelleniyor..." : "Güncelle"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showApprovalDialog} onOpenChange={setShowApprovalDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {approvalAction === "approve" ? "Sevkiyatı Onayla" : "Sevkiyatı Reddet"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {approvalAction === "approve"
                ? "Bu sevkiyatı onaylamak istediğinize emin misiniz?"
                : "Bu sevkiyatı reddetmek istediğinize emin misiniz?"}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-4">
            <Label>
              {approvalAction === "approve" ? "Notlar (Opsiyonel)" : "Red Nedeni"}
            </Label>
            <Textarea
              value={approvalNotes}
              onChange={(e) => setApprovalNotes(e.target.value)}
              placeholder={
                approvalAction === "approve"
                  ? "Onay notları..."
                  : "Red nedenini açıklayın..."
              }
              className="mt-2"
              rows={3}
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={processing}>İptal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleApproval}
              disabled={processing || (approvalAction === "reject" && !approvalNotes)}
              className={
                approvalAction === "approve"
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-red-600 hover:bg-red-700"
              }
            >
              {processing
                ? "İşleniyor..."
                : approvalAction === "approve"
                ? "Onayla"
                : "Reddet"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
