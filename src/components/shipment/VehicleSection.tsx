"use client"

import React, { useState } from "react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import VehicleAutocomplete from "./VehicleAutocomplete"
import { VehicleRecord } from "@/types/shipment"

interface VehicleSectionProps {
  truckPlate: string
  setTruckPlate: (value: string) => void
  trailerPlate: string
  setTrailerPlate: (value: string) => void
  driverFullName: string
  setDriverFullName: (value: string) => void
  driverIdNumber: string
  setDriverIdNumber: (value: string) => void
  errors?: {
    driverIdNumber?: string
  }
}

export default function VehicleSection({
  truckPlate,
  setTruckPlate,
  trailerPlate,
  setTrailerPlate,
  driverFullName,
  setDriverFullName,
  driverIdNumber,
  setDriverIdNumber,
  errors = {}
}: VehicleSectionProps) {
  const [driverIdError, setDriverIdError] = useState<string>("")

  // Handle vehicle selection from autocomplete
  const handleVehicleSelect = (vehicle: VehicleRecord) => {
    setTruckPlate(vehicle.truckPlate)
    setTrailerPlate(vehicle.trailerPlate || "")
    setDriverFullName(vehicle.driverFullName || "")
    setDriverIdNumber(vehicle.driverIdNumber || "")
    setDriverIdError("")
  }

  // Validate driver ID number (11 digits)
  const handleDriverIdChange = (value: string) => {
    setDriverIdNumber(value)
    
    if (value && !/^\d{11}$/.test(value)) {
      setDriverIdError("TC Kimlik No 11 haneli olmalıdır")
    } else {
      setDriverIdError("")
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Araç Bilgileri</CardTitle>
        <CardDescription>Çekici, dorse ve sürücü bilgilerini girin</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Truck Plate with Autocomplete */}
          <div className="space-y-2">
            <Label htmlFor="truck-plate">Çekici Plaka</Label>
            <VehicleAutocomplete
              field="truck_plate"
              value={truckPlate}
              onChange={setTruckPlate}
              onSelect={handleVehicleSelect}
              placeholder="Çekici plaka girin..."
            />
          </div>

          {/* Trailer Plate with Autocomplete */}
          <div className="space-y-2">
            <Label htmlFor="trailer-plate">Dorse Plaka</Label>
            <VehicleAutocomplete
              field="trailer_plate"
              value={trailerPlate}
              onChange={setTrailerPlate}
              onSelect={handleVehicleSelect}
              placeholder="Dorse plaka girin..."
            />
          </div>

          {/* Driver Full Name */}
          <div className="space-y-2">
            <Label htmlFor="driver-name">Sürücü Adı Soyadı</Label>
            <Input
              id="driver-name"
              value={driverFullName}
              onChange={(e) => setDriverFullName(e.target.value)}
              placeholder="Sürücü adı soyadı girin..."
            />
          </div>

          {/* Driver ID Number */}
          <div className="space-y-2">
            <Label htmlFor="driver-id">Sürücü TC Kimlik No</Label>
            <Input
              id="driver-id"
              value={driverIdNumber}
              onChange={(e) => handleDriverIdChange(e.target.value)}
              placeholder="11 haneli TC kimlik no..."
              maxLength={11}
              aria-invalid={!!(driverIdError || errors.driverIdNumber)}
            />
            {(driverIdError || errors.driverIdNumber) && (
              <p className="text-sm text-destructive mt-1">
                {driverIdError || errors.driverIdNumber}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
