"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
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
import { Textarea } from "@/components/ui/textarea"
import { CheckCircle, XCircle, RefreshCw, AlertCircle } from "lucide-react"
import { toast } from "sonner"
import type { ShipmentDetail, ShipmentStatus } from "@/types/shipment"
import { VALID_TRANSITIONS } from "@/types/shipment"

/**
 * General Information Tab Component
 * Displays shipment basic info, status badge, cari info, production link
 * Provides status change, approval/rejection buttons
 * 
 * Requirements: 5.2, 3.3, 3.4, 13.2
 */

interface TabGeneralProps {
  shipment: ShipmentDetail
  onReload: () => void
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

export default function TabGeneral({ shipment, onReload }: TabGeneralProps) {
  const [statusChanging, setStatusChanging] = useState(false)
  const [showStatusDialog, setShowStatusDialog] = useState(false)
  const [newStatus, setNewStatus] = useState<ShipmentStatus | "">("")
  const [showApprovalDialog, setShowApprovalDialog] = useState(false)
  const [approvalAction, setApprovalAction] = useState<"approve" | "reject">("approve")
  const [approvalNotes, setApprovalNotes] = useState("")
  const [processing, setProcessing] = useState(false)

  // Get valid status transitions for current status
  const validTransitions = VALID_TRANSITIONS[shipment.status] || []

  /**
   * Handle status change
   */
  const handleStatusChange = async () => {
    if (!newStatus) return

    setStatusChanging(true)
    try {
      const response = await fetch(`/api/shipments/${shipment.id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          newStatus: newStatus,
          userId: "system" // TODO: Get from auth context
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

  /**
   * Handle approval/rejection
   */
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
      {/* Status and Actions */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <Label className="text-sm text-gray-500">Durum</Label>
              <div className="flex items-center gap-2 mt-1">
                <Badge className="text-base">
                  {STATUS_LABELS[shipment.status] || shipment.status}
                </Badge>
                {shipment.status === "INTEGRATION_ERROR" && (
                  <AlertCircle className="h-5 w-5 text-red-500" />
                )}
              </div>
            </div>

            <div className="flex gap-2">
              {/* Status Change Button */}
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

              {/* Approval Buttons */}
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

          {/* Rejection Reason */}
          {shipment.rejectionReason && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <Label className="text-sm font-medium text-red-900">Red Nedeni</Label>
              <p className="text-sm text-red-700 mt-1">{shipment.rejectionReason}</p>
            </div>
          )}

          {/* Basic Information Grid */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <Label className="text-sm text-gray-500">Sevkiyat Kodu</Label>
              <p className="font-medium mt-1">{shipment.code}</p>
            </div>

            <div>
              <Label className="text-sm text-gray-500">Tür</Label>
              <p className="font-medium mt-1">
                {shipment.type === "GELEN" ? "Gelen Mal" : "Giden Mal"}
              </p>
            </div>

            <div>
              <Label className="text-sm text-gray-500">
                {shipment.type === "GELEN" ? "Tedarikçi" : "Müşteri"}
              </Label>
              <p className="font-medium mt-1">{shipment.cariName || shipment.cariId}</p>
            </div>

            <div>
              <Label className="text-sm text-gray-500">Öncelik</Label>
              <p className="font-medium mt-1">
                {PRIORITY_LABELS[shipment.priority] || shipment.priority}
              </p>
            </div>

            <div>
              <Label className="text-sm text-gray-500">Çıkış Noktası</Label>
              <p className="font-medium mt-1">{shipment.origin}</p>
            </div>

            <div>
              <Label className="text-sm text-gray-500">Varış Noktası</Label>
              <p className="font-medium mt-1">{shipment.destination}</p>
            </div>

            <div>
              <Label className="text-sm text-gray-500">Sevk Tarihi</Label>
              <p className="font-medium mt-1">{formatDate(shipment.departureDate)}</p>
            </div>

            <div>
              <Label className="text-sm text-gray-500">Varış Tarihi</Label>
              <p className="font-medium mt-1">{formatDate(shipment.arrivalDate)}</p>
            </div>

            {shipment.expectedDeliveryDate && (
              <div>
                <Label className="text-sm text-gray-500">Beklenen Teslimat</Label>
                <p className="font-medium mt-1">
                  {formatDate(shipment.expectedDeliveryDate)}
                </p>
              </div>
            )}

            {shipment.actualDeliveryDate && (
              <div>
                <Label className="text-sm text-gray-500">Gerçek Teslimat</Label>
                <p className="font-medium mt-1">
                  {formatDate(shipment.actualDeliveryDate)}
                </p>
              </div>
            )}

            {shipment.weight && (
              <div>
                <Label className="text-sm text-gray-500">Toplam Ağırlık</Label>
                <p className="font-medium mt-1">{shipment.weight} kg</p>
              </div>
            )}

            {shipment.volume && (
              <div>
                <Label className="text-sm text-gray-500">Toplam Hacim</Label>
                <p className="font-medium mt-1">{shipment.volume} m³</p>
              </div>
            )}

            {shipment.productionId && (
              <div className="col-span-2">
                <Label className="text-sm text-gray-500">Bağlı Üretim Emri</Label>
                <p className="font-medium mt-1 text-blue-600">
                  {shipment.productionId}
                </p>
              </div>
            )}

            {shipment.notes && (
              <div className="col-span-2">
                <Label className="text-sm text-gray-500">Notlar</Label>
                <p className="text-sm mt-1 text-gray-700">{shipment.notes}</p>
              </div>
            )}
          </div>

          {/* Approval Info */}
          {shipment.isApproved && (
            <div className="mt-6 pt-6 border-t">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label className="text-sm text-gray-500">Onaylayan</Label>
                  <p className="font-medium mt-1">{shipment.approvedBy || "-"}</p>
                </div>
                <div>
                  <Label className="text-sm text-gray-500">Onay Tarihi</Label>
                  <p className="font-medium mt-1">{formatDate(shipment.approvedAt)}</p>
                </div>
              </div>
            </div>
          )}

          {/* Creation Info */}
          <div className="mt-6 pt-6 border-t">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label className="text-sm text-gray-500">Oluşturan</Label>
                <p className="font-medium mt-1">{shipment.createdBy || "-"}</p>
              </div>
              <div>
                <Label className="text-sm text-gray-500">Oluşturma Tarihi</Label>
                <p className="font-medium mt-1">{formatDate(shipment.createdAt)}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Status Change Dialog */}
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

      {/* Approval Dialog */}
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
