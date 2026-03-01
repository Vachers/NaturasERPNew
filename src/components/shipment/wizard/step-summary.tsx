"use client"

import React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Edit, Package, Truck, DollarSign, FileText, CheckCircle } from "lucide-react"
import type { WizardState } from "./shipment-wizard"

interface StepSummaryProps {
  wizardState: WizardState
  onEditStep: (step: number) => void
}

/**
 * Step 5: Summary and Confirmation
 * Shows a summary of all entered information with ability to go back and edit
 * Requirements: 1.5
 */
export default function StepSummary({ wizardState, onEditStep }: StepSummaryProps) {
  const totalCost = wizardState.costItems.reduce((sum, item) => sum + item.amount, 0)
  const totalQuantity = wizardState.items.reduce((sum, item) => sum + item.quantity, 0)
  const totalAmount = wizardState.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0)

  const priorityLabels: Record<string, string> = {
    LOW: "Düşük",
    NORMAL: "Normal",
    HIGH: "Yüksek",
    URGENT: "Acil",
    CRITICAL: "Kritik",
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <CheckCircle className="h-6 w-6 text-green-600" />
        <h3 className="font-semibold text-xl">Sevkiyat Özeti</h3>
      </div>

      <p className="text-gray-600">
        Lütfen aşağıdaki bilgileri kontrol edin. Düzenleme yapmak için ilgili bölümün "Düzenle" butonuna tıklayın.
      </p>

      {/* Step 1: Type and Cari */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Tür ve Cari Bilgileri
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={() => onEditStep(1)}>
            <Edit className="h-4 w-4 mr-1" />
            Düzenle
          </Button>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-sm text-gray-500">Sevkiyat Türü:</span>
              <div className="font-medium">
                <Badge variant={wizardState.type === "GELEN" ? "default" : "secondary"}>
                  {wizardState.type === "GELEN" ? "Gelen Mal" : "Giden Mal"}
                </Badge>
              </div>
            </div>
            <div>
              <span className="text-sm text-gray-500">Öncelik:</span>
              <div className="font-medium">
                <Badge 
                  variant={
                    wizardState.priority === "CRITICAL" || wizardState.priority === "URGENT" 
                      ? "destructive" 
                      : "outline"
                  }
                >
                  {priorityLabels[wizardState.priority] || wizardState.priority}
                </Badge>
              </div>
            </div>
          </div>
          <div>
            <span className="text-sm text-gray-500">
              {wizardState.type === "GELEN" ? "Tedarikçi:" : "Müşteri:"}
            </span>
            <div className="font-medium">{wizardState.cariId || "Seçilmedi"}</div>
          </div>
        </CardContent>
      </Card>

      {/* Step 2: Products */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Package className="h-4 w-4" />
            Ürünler ({wizardState.items.length})
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={() => onEditStep(2)}>
            <Edit className="h-4 w-4 mr-1" />
            Düzenle
          </Button>
        </CardHeader>
        <CardContent>
          {wizardState.items.length === 0 ? (
            <p className="text-sm text-gray-500">Henüz ürün eklenmedi</p>
          ) : (
            <div className="space-y-3">
              <div className="max-h-[200px] overflow-y-auto space-y-2">
                {wizardState.items.map((item, idx) => (
                  <div key={item.id} className="flex justify-between items-center border-b pb-2">
                    <div>
                      <div className="font-medium">{item.productName}</div>
                      <div className="text-sm text-gray-500">
                        {item.quantity} {item.unit} × {item.unitPrice.toFixed(2)} ₺
                      </div>
                    </div>
                    <div className="font-semibold">
                      {(item.quantity * item.unitPrice).toFixed(2)} ₺
                    </div>
                  </div>
                ))}
              </div>
              <div className="bg-gray-50 rounded p-3 grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm text-gray-600">Toplam Miktar:</span>
                  <div className="font-semibold">{totalQuantity.toFixed(2)}</div>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Toplam Tutar:</span>
                  <div className="font-semibold text-green-600">{totalAmount.toFixed(2)} ₺</div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Step 3: Logistics */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Truck className="h-4 w-4" />
            Lojistik Bilgileri
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={() => onEditStep(3)}>
            <Edit className="h-4 w-4 mr-1" />
            Düzenle
          </Button>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-sm text-gray-500">Çıkış Noktası:</span>
              <div className="font-medium">{wizardState.origin || "Belirtilmedi"}</div>
            </div>
            <div>
              <span className="text-sm text-gray-500">Varış Noktası:</span>
              <div className="font-medium">{wizardState.destination || "Belirtilmedi"}</div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-sm text-gray-500">Sevkiyat Tarihi:</span>
              <div className="font-medium">{wizardState.departureDate || "Belirtilmedi"}</div>
            </div>
            <div>
              <span className="text-sm text-gray-500">Beklenen Teslimat:</span>
              <div className="font-medium">{wizardState.arrivalDate || "Belirtilmedi"}</div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div>
              <span className="text-sm text-gray-500">Ödeme Tipi:</span>
              <div className="font-medium">
                {wizardState.paymentType === "paid" ? "Ödemeli" : "Karşı Ödemeli"}
              </div>
            </div>
            {wizardState.vehicleInfo?.truckPlate && (
              <div>
                <span className="text-sm text-gray-500">Çekici Plaka:</span>
                <div className="font-medium">{wizardState.vehicleInfo.truckPlate}</div>
              </div>
            )}
          </div>
          {wizardState.vehicleInfo && (
            <div className="grid grid-cols-2 gap-4 pt-2">
              {wizardState.vehicleInfo.trailerPlate && (
                <div>
                  <span className="text-sm text-gray-500">Dorse Plaka:</span>
                  <div className="font-medium">{wizardState.vehicleInfo.trailerPlate}</div>
                </div>
              )}
              {wizardState.vehicleInfo.driverFullName && (
                <div>
                  <span className="text-sm text-gray-500">Sürücü:</span>
                  <div className="font-medium">{wizardState.vehicleInfo.driverFullName}</div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Step 4: Documents and Cost */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            Maliyet ve Ek Bilgiler
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={() => onEditStep(4)}>
            <Edit className="h-4 w-4 mr-1" />
            Düzenle
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {wizardState.costItems.length > 0 ? (
            <div className="space-y-2">
              <div className="text-sm font-medium">Maliyet Kalemleri:</div>
              <div className="max-h-[150px] overflow-y-auto space-y-1">
                {wizardState.costItems.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm border-b pb-1">
                    <span className="text-gray-600">{item.costType}</span>
                    <span className="font-medium">{item.amount.toFixed(2)} ₺</span>
                  </div>
                ))}
              </div>
              <div className="bg-green-50 rounded p-2 flex justify-between font-semibold">
                <span>Toplam Maliyet:</span>
                <span className="text-green-700">{totalCost.toFixed(2)} ₺</span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-500">Maliyet kalemi eklenmedi</p>
          )}
          
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div>
              <span className="text-sm text-gray-500">Ağırlık:</span>
              <div className="font-medium">{wizardState.weight ? `${wizardState.weight} kg` : "Belirtilmedi"}</div>
            </div>
            <div>
              <span className="text-sm text-gray-500">Hacim:</span>
              <div className="font-medium">{wizardState.volume ? `${wizardState.volume} m³` : "Belirtilmedi"}</div>
            </div>
          </div>

          {wizardState.notes && (
            <div>
              <span className="text-sm text-gray-500">Notlar:</span>
              <div className="text-sm bg-gray-50 rounded p-2 mt-1">{wizardState.notes}</div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Final Confirmation Message */}
      <Card className="border-green-200 bg-green-50">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-green-900">Sevkiyat oluşturmaya hazır</p>
              <p className="text-sm text-green-700 mt-1">
                Tüm bilgileri kontrol ettiyseniz, "Kaydet" butonuna tıklayarak sevkiyatı oluşturabilirsiniz.
                {(wizardState.priority === "URGENT" || wizardState.priority === "CRITICAL") && (
                  <span className="block mt-1 font-medium">
                    ⚠️ Bu sevkiyat öncelik seviyesi nedeniyle otomatik olarak onay sürecine girecektir.
                  </span>
                )}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
