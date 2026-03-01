"use client"

import React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface WarehouseOption {
  id: string
  name: string
  code: string
}

interface WarehouseSectionProps {
  departureWarehouseId: string
  setDepartureWarehouseId: (value: string) => void
  arrivalWarehouseId: string
  setArrivalWarehouseId: (value: string) => void
  warehouses: WarehouseOption[]
  errors?: {
    arrivalWarehouseId?: string
  }
}

export default function WarehouseSection({
  departureWarehouseId,
  setDepartureWarehouseId,
  arrivalWarehouseId,
  setArrivalWarehouseId,
  warehouses,
  errors = {}
}: WarehouseSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Depo Bilgileri</CardTitle>
        <CardDescription>Çıkış ve varış depolarını seçin</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="departure-warehouse">Çıkış Deposu</Label>
            <Select value={departureWarehouseId} onValueChange={setDepartureWarehouseId}>
              <SelectTrigger id="departure-warehouse">
                <SelectValue placeholder="Çıkış deposu seçin..." />
              </SelectTrigger>
              <SelectContent>
                {warehouses.map(w => (
                  <SelectItem key={w.id} value={w.id}>
                    {w.name} ({w.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="arrival-warehouse">
              Varış Deposu <span className="text-red-500">*</span>
            </Label>
            <Select value={arrivalWarehouseId} onValueChange={setArrivalWarehouseId}>
              <SelectTrigger 
                id="arrival-warehouse"
                className={errors.arrivalWarehouseId ? "border-red-500" : ""}
              >
                <SelectValue placeholder="Varış deposu seçin..." />
              </SelectTrigger>
              <SelectContent>
                {warehouses.map(w => (
                  <SelectItem key={w.id} value={w.id}>
                    {w.name} ({w.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.arrivalWarehouseId && (
              <p className="text-sm text-red-600 mt-1">{errors.arrivalWarehouseId}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
