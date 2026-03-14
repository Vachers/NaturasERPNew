"use client"

import React, { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, ArrowLeft, Save, User, Truck, Phone, Mail, MapPin, Award, Calendar } from "lucide-react"
import { toast } from "sonner"

interface Driver {
  id: string
  fullName: string
  idNumber: string | null
  phone: string
  phoneSecondary: string | null
  email: string | null
  address: string | null
  licenseNumber: string | null
  licenseType: string | null
  licenseExpiryDate: string | null
  srcNumber: string | null
  srcExpiryDate: string | null
  truckPlate: string | null
  trailerPlate: string | null
  isActive: boolean
  rating: number
  totalTrips: number
  notes: string | null
}

interface Shipment {
  id: string
  code: string
  type: string
  departureDate: string
  origin: string
  destination: string
  status: string
  truckPlate: string | null
  trailerPlate: string | null
  cariName: string | null
}

export default function DriverDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [driver, setDriver] = useState<Driver | null>(null)
  const [shipments, setShipments] = useState<Shipment[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchDriver()
  }, [id])

  const fetchDriver = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/logistics/drivers/${id}`)
      const data = await res.json()
      
      if (data.success) {
        setDriver(data.data.driver)
        setShipments(data.data.shipments)
      } else {
        toast.error("Şoför bulunamadı")
        router.push("/dashboard/logistics/drivers")
      }
    } catch (error) {
      console.error("Error fetching driver:", error)
      toast.error("Şoför bilgileri alınamadı")
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!driver) return

    setSaving(true)
    try {
      const res = await fetch(`/api/logistics/drivers/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(driver)
      })

      const data = await res.json()
      
      if (data.success) {
        toast.success("Şoför bilgileri güncellendi")
        fetchDriver()
      } else {
        toast.error(data.error || "Güncelleme başarısız")
      }
    } catch (error) {
      console.error("Error saving driver:", error)
      toast.error("Kaydetme sırasında hata oluştu")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    )
  }

  if (!driver) {
    return null
  }

  return (
    <div className="space-y-4 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push("/dashboard/logistics/drivers")}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Geri
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{driver.fullName}</h1>
            <p className="text-sm text-gray-500">Şoför Detayları</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="destructive" 
            onClick={async () => {
              if (confirm('Bu şoförü silmek istediğinizden emin misiniz?')) {
                try {
                  const res = await fetch(`/api/logistics/drivers/${id}`, { method: 'DELETE' })
                  const data = await res.json()
                  if (data.success) {
                    toast.success('Şoför silindi')
                    router.push('/dashboard/logistics/drivers')
                  } else {
                    toast.error(data.error || 'Silme başarısız')
                  }
                } catch (error) {
                  toast.error('Silme sırasında hata oluştu')
                }
              }
            }}
          >
            Sil
          </Button>
          <Button onClick={handleSave} disabled={saving} className="bg-green-600 hover:bg-green-700">
            {saving ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Kaydet
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Toplam Sefer</p>
                <p className="text-2xl font-bold mt-1">{shipments.length}</p>
              </div>
              <Truck className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Değerlendirme</p>
                <p className="text-2xl font-bold mt-1">
                  {typeof driver.rating === 'number' ? driver.rating.toFixed(1) : '0.0'} / 5.0
                </p>
              </div>
              <Award className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Durum</p>
                <Badge className={driver.isActive ? "bg-green-500 mt-2" : "bg-gray-500 mt-2"}>
                  {driver.isActive ? "Aktif" : "Pasif"}
                </Badge>
              </div>
              <User className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="info" className="w-full">
        <TabsList>
          <TabsTrigger value="info">Bilgiler</TabsTrigger>
          <TabsTrigger value="shipments">Sevkiyatlar ({shipments.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="info" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Kişisel Bilgiler</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Ad Soyad *</Label>
                  <Input
                    id="fullName"
                    value={driver.fullName}
                    onChange={(e) => setDriver({ ...driver, fullName: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="idNumber">TC Kimlik No</Label>
                  <Input
                    id="idNumber"
                    maxLength={11}
                    value={driver.idNumber || ""}
                    onChange={(e) => setDriver({ ...driver, idNumber: e.target.value.replace(/\D/g, "") })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Telefon *</Label>
                  <Input
                    id="phone"
                    value={driver.phone}
                    onChange={(e) => setDriver({ ...driver, phone: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phoneSecondary">İkinci Telefon</Label>
                  <Input
                    id="phoneSecondary"
                    value={driver.phoneSecondary || ""}
                    onChange={(e) => setDriver({ ...driver, phoneSecondary: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">E-posta</Label>
                  <Input
                    id="email"
                    type="email"
                    value={driver.email || ""}
                    onChange={(e) => setDriver({ ...driver, email: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="isActive">Durum</Label>
                  <Select
                    value={driver.isActive ? "true" : "false"}
                    onValueChange={(value) => setDriver({ ...driver, isActive: value === "true" })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">Aktif</SelectItem>
                      <SelectItem value="false">Pasif</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Adres</Label>
                <Textarea
                  id="address"
                  rows={2}
                  value={driver.address || ""}
                  onChange={(e) => setDriver({ ...driver, address: e.target.value })}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Araç Bilgileri</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="truckPlate">Çekici Plaka</Label>
                  <Input
                    id="truckPlate"
                    placeholder="34 ABC 123"
                    value={driver.truckPlate || ""}
                    onChange={(e) => setDriver({ ...driver, truckPlate: e.target.value.toUpperCase() })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="trailerPlate">Dorse Plaka</Label>
                  <Input
                    id="trailerPlate"
                    placeholder="34 XYZ 456"
                    value={driver.trailerPlate || ""}
                    onChange={(e) => setDriver({ ...driver, trailerPlate: e.target.value.toUpperCase() })}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Ehliyet ve Belgeler</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="licenseNumber">Ehliyet No</Label>
                  <Input
                    id="licenseNumber"
                    value={driver.licenseNumber || ""}
                    onChange={(e) => setDriver({ ...driver, licenseNumber: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="licenseType">Ehliyet Sınıfı</Label>
                  <Select
                    value={driver.licenseType || ""}
                    onValueChange={(value) => setDriver({ ...driver, licenseType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="B">B</SelectItem>
                      <SelectItem value="C">C</SelectItem>
                      <SelectItem value="CE">CE</SelectItem>
                      <SelectItem value="D">D</SelectItem>
                      <SelectItem value="DE">DE</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="licenseExpiryDate">Ehliyet Bitiş Tarihi</Label>
                  <Input
                    id="licenseExpiryDate"
                    type="date"
                    value={driver.licenseExpiryDate || ""}
                    onChange={(e) => setDriver({ ...driver, licenseExpiryDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="srcNumber">SRC Belge No</Label>
                  <Input
                    id="srcNumber"
                    value={driver.srcNumber || ""}
                    onChange={(e) => setDriver({ ...driver, srcNumber: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="srcExpiryDate">SRC Bitiş Tarihi</Label>
                  <Input
                    id="srcExpiryDate"
                    type="date"
                    value={driver.srcExpiryDate || ""}
                    onChange={(e) => setDriver({ ...driver, srcExpiryDate: e.target.value })}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Notlar</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                rows={4}
                placeholder="Şoför hakkında notlar..."
                value={driver.notes || ""}
                onChange={(e) => setDriver({ ...driver, notes: e.target.value })}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="shipments">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Sevkiyat Geçmişi</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Kod</TableHead>
                      <TableHead>Tür</TableHead>
                      <TableHead>Tarih</TableHead>
                      <TableHead>Güzergah</TableHead>
                      <TableHead>Cari</TableHead>
                      <TableHead>Araç</TableHead>
                      <TableHead>Durum</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {shipments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-12">
                          <Truck className="h-10 w-10 mx-auto mb-2 text-gray-300" />
                          <p className="text-sm text-gray-500">Henüz sevkiyat kaydı yok</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      shipments.map((shipment) => (
                        <TableRow 
                          key={shipment.id} 
                          className="hover:bg-muted/50 cursor-pointer"
                          onClick={() => router.push(`/dashboard/shipment/${shipment.id}`)}
                        >
                          <TableCell className="font-medium">{shipment.code}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className={
                              shipment.type === "GELEN" 
                                ? "bg-blue-50 text-blue-700 border-blue-200" 
                                : "bg-orange-50 text-orange-700 border-orange-200"
                            }>
                              {shipment.type}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {new Date(shipment.departureDate).toLocaleDateString('tr-TR')}
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div>{shipment.origin}</div>
                              <div className="text-gray-500">→ {shipment.destination}</div>
                            </div>
                          </TableCell>
                          <TableCell>{shipment.cariName || "-"}</TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div>{shipment.truckPlate}</div>
                              {shipment.trailerPlate && (
                                <div className="text-gray-500">{shipment.trailerPlate}</div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{shipment.status}</Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
