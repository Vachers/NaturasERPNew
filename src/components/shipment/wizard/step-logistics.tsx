"use client"

import React, { useState, useEffect } from "react"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { CalendarIcon, Truck } from "lucide-react"
import { format } from "date-fns"
import { tr } from "date-fns/locale"
import type { WizardState } from "./shipment-wizard"

interface StepLogisticsProps {
  wizardState: WizardState
  updateState: (updates: Partial<WizardState>) => void
}

interface Warehouse {
  id: string
  name: string
}

export default function StepLogistics({ wizardState, updateState }: StepLogisticsProps) {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [loadingWarehouses, setLoadingWarehouses] = useState(false)

  useEffect(() => {
    const fetchWarehouses = async () => {
      setLoadingWarehouses(true)
      try {
        const response = await fetch("/api/warehouses?limit=100")
        const data = await response.json()
        
        if (data.success && data.data) {
          setWarehouses(data.data.map((w: any) => ({
            id: w.id,
            name: w.name,
          })))
        }
      } catch (error) {
        console.error("Failed to fetch warehouses:", error)
      } finally {
        setLoadingWarehouses(false)
      }
    }

    fetchWarehouses()
  }, [])

  const handleVehicleInfoChange = (field: keyof NonNullable<WizardState["vehicleInfo"]>, value: string) => {
    const currentInfo = wizardState.vehicleInfo || { truckPlate: "" }
    updateState({
      vehicleInfo: {
        ...currentInfo,
        [field]: value || undefined
      } as WizardState["vehicleInfo"]
    })
  }

  const handleDepartureDateChange = (date: Date | undefined) => {
    if (date) {
      updateState({ departureDate: format(date, "yyyy-MM-dd") })
    }
  }

  const handleArrivalDateChange = (date: Date | undefined) => {
    if (date) {
      updateState({ arrivalDate: format(date, "yyyy-MM-dd") })
    } else {
      updateState({ arrivalDate: undefined })
    }
  }

  const departureDate = wizardState.departureDate ? new Date(wizardState.departureDate) : undefined
  const arrivalDate = wizardState.arrivalDate ? new Date(wizardState.arrivalDate) : undefined

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <Truck className="h-5 w-5 text-gray-600" />
        <h3 className="font-semibold text-lg">Lojistik Bilgileri</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="origin">Çıkış Noktası *</Label>
          <Input
            id="origin"
            placeholder="Örn: İstanbul Deposu"
            value={wizardState.origin}
            onChange={(e) => updateState({ origin: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="destination">Varış Noktası *</Label>
          <Input
            id="destination"
            placeholder="Örn: Ankara Şubesi"
            value={wizardState.destination}
            onChange={(e) => updateState({ destination: e.target.value })}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="warehouse">Varış Deposu *</Label>
        <Select
          value={wizardState.arrivalWarehouseId || ""}
          onValueChange={(value) => updateState({ arrivalWarehouseId: value || undefined })}
          disabled={loadingWarehouses}
        >
          <SelectTrigger>
            <SelectValue placeholder={loadingWarehouses ? "Yükleniyor..." : "Depo seçin"} />
          </SelectTrigger>
          <SelectContent>
            {warehouses.map((warehouse) => (
              <SelectItem key={warehouse.id} value={warehouse.id}>
                {warehouse.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Sevkiyat Tarihi *</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-start text-left font-normal"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {departureDate ? format(departureDate, "PPP", { locale: tr }) : "Tarih seçin"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={departureDate}
                onSelect={handleDepartureDateChange}
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="space-y-2">
          <Label>Beklenen Teslimat Tarihi (Opsiyonel)</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-start text-left font-normal"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {arrivalDate ? format(arrivalDate, "PPP", { locale: tr }) : "Tarih seçin"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={arrivalDate}
                onSelect={handleArrivalDateChange}
                disabled={(date) => departureDate ? date < departureDate : false}
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="paymentType">Ödeme Tipi *</Label>
        <Select
          value={wizardState.paymentType || "cash_on_delivery"}
          onValueChange={(value) => updateState({ paymentType: value as "paid" | "cash_on_delivery" })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Ödeme tipi seçin" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="cash_on_delivery">Karşı Ödemeli</SelectItem>
            <SelectItem value="paid">Ödemeli</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Vehicle Info Section - Always show when payment type is selected */}
      {wizardState.paymentType && (
        <div className="border rounded-lg p-4 space-y-4 bg-gray-50">
          <h4 className="font-semibold">Araç Bilgileri</h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="truckPlate">Çekici Plaka *</Label>
              <Input
                id="truckPlate"
                placeholder="Örn: 34 ABC 123"
                value={wizardState.vehicleInfo?.truckPlate || ""}
                onChange={(e) => handleVehicleInfoChange("truckPlate", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="trailerPlate">Dorse Plaka (Opsiyonel)</Label>
              <Input
                id="trailerPlate"
                placeholder="Örn: 34 XYZ 456"
                value={wizardState.vehicleInfo?.trailerPlate || ""}
                onChange={(e) => handleVehicleInfoChange("trailerPlate", e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="driverFullName">Sürücü Ad Soyad (Opsiyonel)</Label>
              <Input
                id="driverFullName"
                placeholder="Örn: Ahmet Yılmaz"
                value={wizardState.vehicleInfo?.driverFullName || ""}
                onChange={(e) => handleVehicleInfoChange("driverFullName", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="driverIdNumber">Sürücü TC Kimlik No (Opsiyonel)</Label>
              <Input
                id="driverIdNumber"
                placeholder="11 haneli TC kimlik no"
                maxLength={11}
                value={wizardState.vehicleInfo?.driverIdNumber || ""}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "")
                  handleVehicleInfoChange("driverIdNumber", value)
                }}
              />
            </div>
          </div>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-900">
        <p>
          <strong>Not:</strong> Çıkış noktası, varış noktası, varış deposu ve sevkiyat tarihi zorunludur. 
          {wizardState.paymentType === "cash_on_delivery" && " Karşı ödemeli sevkiyatlarda çekici plaka zorunludur."}
        </p>
      </div>
    </div>
  )
}
