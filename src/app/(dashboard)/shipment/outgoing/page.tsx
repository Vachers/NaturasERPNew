"use client"

import React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, ArrowUpFromLine } from "lucide-react"

export default function OutgoingShipmentsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Giden Sevkiyatlar</h1>
        <p className="text-muted-foreground">
          Giden sevkiyatlarınızı takip edin ve yönetin
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowUpFromLine className="h-5 w-5" />
            Giden Sevkiyatlar
          </CardTitle>
          <CardDescription>
            Bu sayfa henüz geliştirme aşamasında
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Package className="h-16 w-16 text-muted-foreground mb-4" />
          <p className="text-lg text-muted-foreground">Yakında eklenecek...</p>
        </CardContent>
      </Card>
    </div>
  )
}
