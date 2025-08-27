"use client"

import React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PlusCircle, PackagePlus } from "lucide-react"

export default function NewShipmentPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Yeni Sevkiyat</h1>
        <p className="text-muted-foreground">
          Yeni sevkiyat oluşturun ve planlayın
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PackagePlus className="h-5 w-5" />
            Yeni Sevkiyat Oluştur
          </CardTitle>
          <CardDescription>
            Bu sayfa henüz geliştirme aşamasında
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <PlusCircle className="h-16 w-16 text-muted-foreground mb-4" />
          <p className="text-lg text-muted-foreground">Yakında eklenecek...</p>
        </CardContent>
      </Card>
    </div>
  )
}
