"use client"

import React from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PlusCircle, PackagePlus, Truck, Package, ArrowUpFromLine, ArrowDownToLine, Plus } from "lucide-react"

export default function NewShipmentPage() {
  const router = useRouter()

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Yeni Sevkiyat</h1>
          <p className="text-muted-foreground">
            Yeni sevkiyat oluşturun ve planlayın
          </p>
        </div>
        <Button onClick={() => router.push('/shipment/create')}>
          <Plus className="h-4 w-4 mr-2" />
          Yeni Sevkiyat Oluştur
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => router.push('/shipment/incoming')}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ArrowDownToLine className="h-5 w-5 text-blue-600" />
              Gelen Sevkiyat Oluştur
            </CardTitle>
            <CardDescription>
              Tedarikçilerinizden veya başka lokasyonlardan gelen yükler için
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>• Tedarikçiden gelen malzemeler</p>
              <p>• Şubeler arası transferler</p>
              <p>• İade ve değişim ürünleri</p>
            </div>
            <Button className="mt-4 w-full" variant="outline">
              <ArrowDownToLine className="h-4 w-4 mr-2" />
              Gelen Sevkiyat Oluştur
            </Button>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => router.push('/shipment/outgoing')}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ArrowUpFromLine className="h-5 w-5 text-indigo-600" />
              Giden Sevkiyat Oluştur
            </CardTitle>
            <CardDescription>
              Müşterilerinize veya başka lokasyonlara giden yükler için
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>• Müşteri siparişleri</p>
              <p>• Bayi teslimatları</p>
              <p>• Dağıtım merkezi sevkiyatları</p>
            </div>
            <Button className="mt-4 w-full" variant="outline">
              <ArrowUpFromLine className="h-4 w-4 mr-2" />
              Giden Sevkiyat Oluştur
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Hızlı Eylemler</CardTitle>
          <CardDescription>
            Sık kullanılan sevkiyat işlemleri
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <Button variant="outline" className="h-20 flex-col" onClick={() => router.push('/shipment/lists')}>
              <Package className="h-6 w-6 mb-2" />
              <span>Tüm Sevkiyatlar</span>
            </Button>
            <Button variant="outline" className="h-20 flex-col" onClick={() => router.push('/shipment/vehicles')}>
              <Truck className="h-6 w-6 mb-2" />
              <span>Araç Yönetimi</span>
            </Button>
            <Button variant="outline" className="h-20 flex-col" onClick={() => router.push('/shipment/drivers')}>
              <PlusCircle className="h-6 w-6 mb-2" />
              <span>Sürücü Yönetimi</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
