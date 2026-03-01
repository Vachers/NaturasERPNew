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

interface Vehicle {
  id: string
  plate: string
  type: string
}

interface Driver {
  id: string
  name: string
  phone: string
}

interface LogisticCompany {
  id: string
  name: string
}

/**
 * Step 3: Logistics Information
 * Allows user to enter origin/destination, select vehicle, driver, logistics company, and dates
 * Requirements: 1.4
 */
export default function StepLogistics({ wizardState, updateState }: StepLogisticsProps) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [logisticCompanies, setLogisticCompanies] = useState<LogisticCompany[]>([])
  const [loadingVehicles, setLoadingVehicles] = useState(false)
  const [loadingDrivers, setLoadingDrivers] = useState(false)
  const [loadingCompanies, setLoadingCompanies] = useState(false)

  // Fetch vehicles
  useEffect(() => {
    const fetchVehicles = async () => {
      setLoadingVehicles(true)
      try {
        const response = await fetch("/api/vehicles?limit=100")
        const data = await response.json()
        
        if (data.success && data.data) {
          setVehicles(data.data.map((v: any) => ({
            id: v.id,
            plate: v.plate || v.truckPlate || "Bilinmiyor",
            type: v.type || "Araç",
          })))
        }
      } catch (error) {
        console.error("Failed to fetch vehicles:", error)
      } finally {
        setLoadingVehicles(false)
      }
    }

    fetchVehicles()
  }, [])

  // Fetch drivers
  useEffect(() => {
    const fetchDrivers = async () => {
      setLoadingDrivers(true)
      try {
        const response = await fetch("/api/drivers?limit=100")
        const data = await response.json()
        
        if (data.success && data.data) {
          setDrivers(data.data.map((d: any) => ({
            id: d.id,
            name: d.name || d.fullName || "Bilinmiyor",
            phone: d.phone || "",
          })))
        }
      } catch (error) {
        console.error("Failed to fetch drivers:", error)
      } finally {
        setLoadingDrivers(false)
      }
    }

    fetchDrivers()
  }, [])

  // Fetch logistics companies (from current accounts with type supplier/logistics)
  useEffect(() => {
    const fetchLogisticCompanies = async () => {
      setLoadingCompanies(true)
      try {
        const response = await fetch("/api/current-accounts?type=supplier&limit=100")
        const data = await response.json()
        
        if (data.success && data.data) {
          setLogisticCompanies(data.data.map((c: any) => ({
            id: c.id,
            name: c.name,
          })))
        }
      } catch (error) {
        console.error("Failed to fetch logistics companies:", error)
      } finally {
        setLoadingCompanies(false)
      }
    }

    fetchLogisticCompanies()
  }, [])

  const handleOriginChange = (value: string) => {
    updateState({ origin: value })
  }

  const handleDestinationChange = (value: string) => {
    updateState({ destination: value })
  }

  const handleVehicleChange = (value: string) => {
    updateState({ vehicleId: value || undefined })
  }

  const handleDriverChange = (value: string) => {
    updateState({ logisticDriverId: value || undefined })
  }

  const handleLogisticCompanyChange = (value: string) => {
    updateState({ logisticCompanyId: value || undefined })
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

      {/* Origin and Destination */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="origin">Çıkış Noktası *</Label>
          <Input
            id="origin"
            placeholder="Örn: İstanbul Deposu"
            value={wizardState.origin}
            onChange={(e) => handleOriginChange(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="destination">Varış Noktası *</Label>
          <Input
            id="destination"
            placeholder="Örn: Ankara Şubesi"
            value={wizardState.destination}
            onChange={(e) => handleDestinationChange(e.target.value)}
          />
        </div>
      </div>

      {/* Dates */}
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
                initialFocus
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
                initialFocus
                disabled={(date) => departureDate ? date < departureDate : false}
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Vehicle Selection */}
      <div className="space-y-2">
        <Label htmlFor="vehicle">Araç (Opsiyonel)</Label>
        <Select
          value={wizardState.vehicleId || ""}
          onValueChange={handleVehicleChange}
          disabled={loadingVehicles}
        >
          <SelectTrigger>
            <SelectValue placeholder={loadingVehicles ? "Yükleniyor..." : "Araç seçin"} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">Araç seçilmedi</SelectItem>
            {vehicles.map((vehicle) => (
              <SelectItem key={vehicle.id} value={vehicle.id}>
                {vehicle.plate} - {vehicle.type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Driver Selection */}
      <div className="space-y-2">
        <Label htmlFor="driver">Sürücü (Opsiyonel)</Label>
        <Select
          value={wizardState.logisticDriverId || ""}
          onValueChange={handleDriverChange}
          disabled={loadingDrivers}
        >
          <SelectTrigger>
            <SelectValue placeholder={loadingDrivers ? "Yükleniyor..." : "Sürücü seçin"} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">Sürücü seçilmedi</SelectItem>
            {drivers.map((driver) => (
              <SelectItem key={driver.id} value={driver.id}>
                {driver.name} {driver.phone && `(${driver.phone})`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Logistics Company Selection */}
      <div className="space-y-2">
        <Label htmlFor="logisticCompany">Lojistik Şirketi (Opsiyonel)</Label>
        <Select
          value={wizardState.logisticCompanyId || ""}
          onValueChange={handleLogisticCompanyChange}
          disabled={loadingCompanies}
        >
          <SelectTrigger>
            <SelectValue placeholder={loadingCompanies ? "Yükleniyor..." : "Lojistik şirketi seçin"} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">Lojistik şirketi seçilmedi</SelectItem>
            {logisticCompanies.map((company) => (
              <SelectItem key={company.id} value={company.id}>
                {company.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-900">
        <p>
          <strong>Not:</strong> Çıkış noktası, varış noktası ve sevkiyat tarihi zorunludur. 
          Araç, sürücü ve lojistik şirketi bilgileri opsiyoneldir ve daha sonra eklenebilir.
        </p>
      </div>
    </div>
  )
}
