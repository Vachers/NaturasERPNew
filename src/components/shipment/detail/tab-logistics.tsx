"use client"

import React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Truck, MapPin, Calendar, User, Building2 } from "lucide-react"
import type { ShipmentDetail } from "@/types/shipment"

/**
 * Logistics Tab Component
 * Displays vehicle, driver, logistics company info
 * Shows origin/destination points and dates
 * 
 * Requirements: 5.2
 */

interface TabLogisticsProps {
  shipment: ShipmentDetail
  editMode?: boolean
  onReload?: () => void
}

const URGENCY_LABELS: Record<string, string> = {
  STANDARD: "Standart",
  EXPRESS: "Ekspres",
  SAME_DAY: "Aynı Gün",
  IMMEDIATE: "Acil",
}

export default function TabLogistics({ shipment, editMode = false, onReload }: TabLogisticsProps) {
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
      {/* Route Information */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 mb-6">
            <MapPin className="h-5 w-5 text-gray-500" />
            <h3 className="font-semibold text-lg">Rota Bilgileri</h3>
          </div>

          <div className="space-y-6">
            {/* Origin */}
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                <MapPin className="h-6 w-6 text-green-600" />
              </div>
              <div className="flex-1">
                <Label className="text-sm text-gray-500">Çıkış Noktası</Label>
                <p className="font-medium text-lg mt-1">{shipment.origin}</p>
                <p className="text-sm text-gray-500 mt-1">
                  {formatDate(shipment.departureDate)}
                </p>
              </div>
            </div>

            {/* Route Line */}
            <div className="ml-6 border-l-2 border-dashed border-gray-300 h-8"></div>

            {/* Destination */}
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                <MapPin className="h-6 w-6 text-blue-600" />
              </div>
              <div className="flex-1">
                <Label className="text-sm text-gray-500">Varış Noktası</Label>
                <p className="font-medium text-lg mt-1">{shipment.destination}</p>
                {shipment.arrivalDate && (
                  <p className="text-sm text-gray-500 mt-1">
                    {formatDate(shipment.arrivalDate)}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Urgency Level */}
          <div className="mt-6 pt-6 border-t">
            <Label className="text-sm text-gray-500">Aciliyet Seviyesi</Label>
            <div className="mt-2">
              <Badge variant="outline" className="text-base">
                {URGENCY_LABELS[shipment.urgencyLevel] || shipment.urgencyLevel}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Vehicle Information */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 mb-6">
            <Truck className="h-5 w-5 text-gray-500" />
            <h3 className="font-semibold text-lg">Araç Bilgileri</h3>
          </div>

          {(shipment as any).truckPlate || (shipment as any).driverFullName ? (
            <div className="grid grid-cols-2 gap-6">
              {(shipment as any).truckPlate && (
                <div>
                  <Label className="text-sm text-gray-500">Çekici Plaka</Label>
                  <p className="font-medium mt-1">{(shipment as any).truckPlate}</p>
                </div>
              )}
              {(shipment as any).trailerPlate && (
                <div>
                  <Label className="text-sm text-gray-500">Dorse Plaka</Label>
                  <p className="font-medium mt-1">{(shipment as any).trailerPlate}</p>
                </div>
              )}
              {(shipment as any).driverFullName && (
                <div>
                  <Label className="text-sm text-gray-500">Sürücü Adı</Label>
                  <p className="font-medium mt-1">{(shipment as any).driverFullName}</p>
                </div>
              )}
              {(shipment as any).driverIdNumber && (
                <div>
                  <Label className="text-sm text-gray-500">TC Kimlik No</Label>
                  <p className="font-medium mt-1">{(shipment as any).driverIdNumber}</p>
                </div>
              )}
              {(shipment as any).driverPhone && (
                <div>
                  <Label className="text-sm text-gray-500">Telefon</Label>
                  <p className="font-medium mt-1">{(shipment as any).driverPhone}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Truck className="h-12 w-12 mx-auto mb-3 text-gray-400" />
              <p>Araç bilgisi girilmemiş</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Driver Information */}
      {(shipment.logisticDriverId || shipment.logisticDriverName) && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-6">
              <User className="h-5 w-5 text-gray-500" />
              <h3 className="font-semibold text-lg">Sürücü Bilgileri</h3>
            </div>

            <div className="grid grid-cols-2 gap-6">
              {shipment.logisticDriverId && (
                <div>
                  <Label className="text-sm text-gray-500">Sürücü ID</Label>
                  <p className="font-medium mt-1">{shipment.logisticDriverId}</p>
                </div>
              )}
              {shipment.logisticDriverName && (
                <div>
                  <Label className="text-sm text-gray-500">Sürücü Adı</Label>
                  <p className="font-medium mt-1">{shipment.logisticDriverName}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Logistics Company Information */}
      {(shipment.logisticCompanyId || shipment.logisticCompanyName) && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-6">
              <Building2 className="h-5 w-5 text-gray-500" />
              <h3 className="font-semibold text-lg">Lojistik Şirketi</h3>
            </div>

            <div className="grid grid-cols-2 gap-6">
              {shipment.logisticCompanyId && (
                <div>
                  <Label className="text-sm text-gray-500">Şirket ID</Label>
                  <p className="font-medium mt-1">{shipment.logisticCompanyId}</p>
                </div>
              )}
              {shipment.logisticCompanyName && (
                <div>
                  <Label className="text-sm text-gray-500">Şirket Adı</Label>
                  <p className="font-medium mt-1">{shipment.logisticCompanyName}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Special Instructions */}
      {shipment.specialInstructions && (
        <Card>
          <CardContent className="pt-6">
            <Label className="text-sm text-gray-500">Özel Talimatlar</Label>
            <p className="text-sm mt-2 text-gray-700 whitespace-pre-wrap">
              {shipment.specialInstructions}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Dates Summary */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 mb-6">
            <Calendar className="h-5 w-5 text-gray-500" />
            <h3 className="font-semibold text-lg">Tarih Özeti</h3>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <Label className="text-sm text-gray-500">Sevk Tarihi</Label>
              <p className="font-medium mt-1">{formatDate(shipment.departureDate)}</p>
            </div>

            {shipment.arrivalDate && (
              <div>
                <Label className="text-sm text-gray-500">Varış Tarihi</Label>
                <p className="font-medium mt-1">{formatDate(shipment.arrivalDate)}</p>
              </div>
            )}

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
                {shipment.expectedDeliveryDate && (
                  <Badge
                    className={
                      new Date(shipment.actualDeliveryDate) <=
                      new Date(shipment.expectedDeliveryDate)
                        ? "bg-green-100 text-green-800 mt-2"
                        : "bg-red-100 text-red-800 mt-2"
                    }
                  >
                    {new Date(shipment.actualDeliveryDate) <=
                    new Date(shipment.expectedDeliveryDate)
                      ? "Zamanında"
                      : "Gecikmeli"}
                  </Badge>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
