"use client"

import React, { useState, useEffect } from "react"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { CalendarIcon, Truck, CheckCircle2 } from "lucide-react"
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

interface DriverRecord {
  id: string
  fullName: string
  idNumber?: string
  phone?: string
  truckPlate?: string
  trailerPlate?: string
}

export default function StepLogistics({ wizardState, updateState }: StepLogisticsProps) {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [loadingWarehouses, setLoadingWarehouses] = useState(false)
  const [foundDriver, setFoundDriver] = useState<DriverRecord | null>(null)
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null)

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

  // Auto-search driver when any field is entered
  const searchDriver = async (searchValue: string, searchField: string) => {
    if (!searchValue || searchValue.length < 3) {
      setFoundDriver(null)
      return
    }

    try {
      const response = await fetch(`/api/logistics/drivers?search=${encodeURIComponent(searchValue)}`)
      const data = await response.json()
      
      if (data.success && data.data && data.data.length > 0) {
        // Find exact or partial match
        const match = data.data.find((driver: any) => {
          const normalizedSearch = searchValue.toLowerCase().trim()
          
          if (searchField === 'truckPlate' && driver.truckPlate) {
            return driver.truckPlate.toLowerCase().includes(normalizedSearch)
          }
          if (searchField === 'trailerPlate' && driver.trailerPlate) {
            return driver.trailerPlate.toLowerCase().includes(normalizedSearch)
          }
          if (searchField === 'driverFullName' && driver.fullName) {
            return driver.fullName.toLowerCase().includes(normalizedSearch)
          }
          if (searchField === 'driverIdNumber' && driver.idNumber) {
            return driver.idNumber.includes(normalizedSearch)
          }
          if (searchField === 'driverPhone' && driver.phone) {
            const cleanPhone = driver.phone.replace(/\D/g, '')
            return cleanPhone.includes(normalizedSearch)
          }
          return false
        })

        if (match) {
          setFoundDriver({
            id: match.id,
            fullName: match.fullName,
            idNumber: match.idNumber,
            phone: match.phone,
            truckPlate: match.truckPlate,
            trailerPlate: match.trailerPlate
          })
        } else {
          setFoundDriver(null)
        }
      } else {
        setFoundDriver(null)
      }
    } catch (error) {
      console.error("Failed to search driver:", error)
      setFoundDriver(null)
    }
  }

  // Auto-fill all fields when driver is found
  const autoFillDriverInfo = (driver: DriverRecord) => {
    const currentInfo = wizardState.vehicleInfo || { truckPlate: "" }
    
    updateState({
      vehicleInfo: {
        ...currentInfo,
        truckPlate: driver.truckPlate || currentInfo.truckPlate,
        trailerPlate: driver.trailerPlate || currentInfo.trailerPlate,
        driverFullName: driver.fullName || currentInfo.driverFullName,
        driverIdNumber: driver.idNumber || currentInfo.driverIdNumber,
        driverPhone: driver.phone ? driver.phone.replace(/\D/g, '').slice(-10) : currentInfo.driverPhone
      } as WizardState["vehicleInfo"]
    })
  }

  // Watch for found driver and auto-fill
  useEffect(() => {
    if (foundDriver) {
      autoFillDriverInfo(foundDriver)
    }
  }, [foundDriver])

  const handleVehicleInfoChange = (field: keyof NonNullable<WizardState["vehicleInfo"]>, value: string) => {
    const currentInfo = wizardState.vehicleInfo || { truckPlate: "" }
    updateState({
      vehicleInfo: {
        ...currentInfo,
        [field]: value || undefined
      } as WizardState["vehicleInfo"]
    })

    // Debounced search when user types
    if (searchTimeout) {
      clearTimeout(searchTimeout)
    }

    const timeout = setTimeout(() => {
      if (value && value.length >= 3) {
        searchDriver(value, field)
      } else {
        setFoundDriver(null)
      }
    }, 500) // Wait 500ms after user stops typing

    setSearchTimeout(timeout)
  }

  const handleDepartureDateChange = (date: Date | undefined) => {
    if (date) {
      updateState({ departureDate: format(date, "yyyy-MM-dd") })
    }
  }

  const handleArrivalDateChange = (date: Date | undefined) => {
    if (date) {
      // If time is already set, preserve it; otherwise set to current time
      const existingDate = wizardState.arrivalDate ? new Date(wizardState.arrivalDate) : new Date()
      date.setHours(existingDate.getHours())
      date.setMinutes(existingDate.getMinutes())
      updateState({ arrivalDate: date.toISOString() })
    } else {
      updateState({ arrivalDate: undefined })
    }
  }

  const handleArrivalTimeChange = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number)
    const date = arrivalDate ? new Date(arrivalDate) : (departureDate ? new Date(departureDate) : new Date())
    date.setHours(hours)
    date.setMinutes(minutes)
    updateState({ arrivalDate: date.toISOString() })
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
          <div className="flex gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="flex-1 justify-start text-left font-normal"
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
                  disabled={(date) => {
                    // For incoming shipments, allow same day delivery
                    // Only disable dates before departure date
                    if (!departureDate) return false
                    const depDate = new Date(departureDate)
                    depDate.setHours(0, 0, 0, 0)
                    const checkDate = new Date(date)
                    checkDate.setHours(0, 0, 0, 0)
                    return checkDate < depDate
                  }}
                />
              </PopoverContent>
            </Popover>
            <Input
              type="time"
              className="w-32"
              value={arrivalDate ? format(arrivalDate, "HH:mm") : ""}
              onChange={(e) => handleArrivalTimeChange(e.target.value)}
              placeholder="Saat"
            />
          </div>
          <p className="text-xs text-gray-500">Gelen sevkiyatlarda aynı gün teslim edilebilir</p>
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
          <div className="flex items-center justify-between">
            <h4 className="font-semibold">Araç Bilgileri</h4>
            {foundDriver && (
              <div className="flex items-center gap-2 text-green-600 text-sm">
                <CheckCircle2 className="h-4 w-4" />
                <span>Kayıtlı şöför bulundu - bilgiler otomatik dolduruldu</span>
              </div>
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="truckPlate">Çekici Plaka *</Label>
              <Input
                id="truckPlate"
                placeholder="Örn: 34 ABC 123"
                value={wizardState.vehicleInfo?.truckPlate || ""}
                onChange={(e) => handleVehicleInfoChange("truckPlate", e.target.value)}
                className={foundDriver ? "border-green-500 bg-green-50" : ""}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="trailerPlate">Dorse Plaka (Opsiyonel)</Label>
              <Input
                id="trailerPlate"
                placeholder="Örn: 34 XYZ 456"
                value={wizardState.vehicleInfo?.trailerPlate || ""}
                onChange={(e) => handleVehicleInfoChange("trailerPlate", e.target.value)}
                className={foundDriver ? "border-green-500 bg-green-50" : ""}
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
                className={foundDriver ? "border-green-500 bg-green-50" : ""}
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
                className={foundDriver ? "border-green-500 bg-green-50" : ""}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="driverPhone">Sürücü Telefon (Opsiyonel)</Label>
            <div className="flex gap-2">
              <Input
                id="driverPhone"
                placeholder="5xx xxx xx xx"
                maxLength={10}
                value={wizardState.vehicleInfo?.driverPhone || ""}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "")
                  handleVehicleInfoChange("driverPhone", value)
                }}
                className={`flex-1 ${foundDriver ? "border-green-500 bg-green-50" : ""}`}
              />
              {wizardState.vehicleInfo?.driverPhone && wizardState.vehicleInfo.driverPhone.length === 10 && (
                <Button
                  type="button"
                  variant="outline"
                  className="bg-green-50 hover:bg-green-100 text-green-700 border-green-300"
                  onClick={() => {
                    const phone = wizardState.vehicleInfo?.driverPhone
                    if (phone) {
                      window.open(`https://wa.me/90${phone}`, '_blank')
                    }
                  }}
                >
                  <svg className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                  </svg>
                  WhatsApp
                </Button>
              )}
            </div>
            <p className="text-xs text-gray-500">Format: +90 5xx xxx xx xx</p>
          </div>

          {foundDriver && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-900">
              <p>
                <strong>✓ Kayıtlı şöför bulundu!</strong> Bilgiler otomatik olarak dolduruldu. 
                Gerekirse düzenleyebilir veya olduğu gibi devam edebilirsiniz.
              </p>
            </div>
          )}

          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={foundDriver !== null}
            onClick={async () => {
              const info = wizardState.vehicleInfo
              
              if (!info) {
                alert("Araç bilgileri girilmedi")
                return
              }

              // Vehicle info is optional, can be added later
              if (info.truckPlate && !info.driverFullName) {
                alert("Çekici plaka girildiğinde sürücü adı da girilmelidir")
                return
              }

              try {
                const response = await fetch("/api/logistics/drivers", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    fullName: info.driverFullName,
                    idNumber: info.driverIdNumber,
                    phone: info.driverPhone ? `+90${info.driverPhone}` : undefined,
                    truckPlate: info.truckPlate,
                    trailerPlate: info.trailerPlate,
                    isActive: true
                  })
                })

                const data = await response.json()
                if (data.success) {
                  alert("✅ Şoför bilgileri kaydedildi!")
                  setFoundDriver(data.data) // Mark as found to prevent duplicate saves
                } else {
                  alert("❌ Kayıt başarısız: " + (data.error || "Bilinmeyen hata"))
                }
              } catch (error) {
                console.error("Error saving driver:", error)
                alert("❌ Kayıt sırasında hata oluştu")
              }
            }}
          >
            {foundDriver ? "✓ Şoför Zaten Kayıtlı" : "💾 Araç Bilgilerini Kaydet"}
          </Button>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-900">
        <p>
          <strong>Not:</strong> Çıkış noktası, varış noktası, varış deposu ve sevkiyat tarihi zorunludur. 
          Araç bilgileri opsiyoneldir ve sonradan eklenebilir.
        </p>
      </div>
    </div>
  )
}
