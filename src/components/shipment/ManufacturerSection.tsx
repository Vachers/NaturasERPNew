"use client"

import React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface ManufacturerSectionProps {
  manufacturerName: string
  manufacturerCompany: string
  onManufacturerNameChange: (value: string) => void
  onManufacturerCompanyChange: (value: string) => void
}

export default function ManufacturerSection({
  manufacturerName,
  manufacturerCompany,
  onManufacturerNameChange,
  onManufacturerCompanyChange
}: ManufacturerSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Üretici Bilgileri</CardTitle>
        <CardDescription>Ürünlerin üreticisi ile ilgili bilgileri girin</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="manufacturer-name">Üretici Adı</Label>
            <Input
              id="manufacturer-name"
              placeholder="Üretici adını girin..."
              value={manufacturerName}
              onChange={(e) => onManufacturerNameChange(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="manufacturer-company">Üretici Firma</Label>
            <Input
              id="manufacturer-company"
              placeholder="Üretici firma adını girin..."
              value={manufacturerCompany}
              onChange={(e) => onManufacturerCompanyChange(e.target.value)}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
