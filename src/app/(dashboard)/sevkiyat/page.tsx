"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { 
  Truck, 
  MapPin,
  Calendar,
  TrendingUp,
  TrendingDown,
  Plus,
  Search,
  Filter,
  Download,
  Package,
  Clock,
  CheckCircle,
  AlertCircle
} from "lucide-react"
import Link from "next/link"

function SevkiyatContent() {
  // Mock data
  const sevkiyatStats = {
    toplamSevkiyat: 156,
    aktifSevkiyat: 45,
    tamamlanan: 98,
    iptalEdilen: 13,
    gidenSevkiyat: 89,
    gelenSevkiyat: 67
  }

  const sonSevkiyatlar = [
    {
      id: 1,
      kod: "S2024-001",
      cariAdi: "ABC Tekstil A.Ş.",
      tip: "GİDEN",
      nereden: "İstanbul",
      nereye: "Ankara",
      durum: "IN_TRANSIT",
      tarih: "2024-01-15"
    },
    {
      id: 2,
      kod: "S2024-002",
      cariAdi: "Makine Sanayi",
      tip: "GELEN",
      nereden: "İzmir",
      nereye: "İstanbul",
      durum: "DELIVERED",
      tarih: "2024-01-14"
    },
    {
      id: 3,
      kod: "S2024-003",
      cariAdi: "XYZ İnşaat",
      tip: "GİDEN",
      nereden: "İstanbul",
      nereye: "Bursa",
      durum: "PLANNED",
      tarih: "2024-01-16"
    }
  ]

  const getDurumColor = (durum: string) => {
    switch (durum) {
      case "PLANNED": return "bg-blue-100 text-blue-800"
      case "IN_TRANSIT": return "bg-yellow-100 text-yellow-800"
      case "DELIVERED": return "bg-green-100 text-green-800"
      case "CANCELLED": return "bg-red-100 text-red-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  const getDurumIcon = (durum: string) => {
    switch (durum) {
      case "PLANNED": return <Clock className="h-4 w-4" />
      case "IN_TRANSIT": return <Truck className="h-4 w-4" />
      case "DELIVERED": return <CheckCircle className="h-4 w-4" />
      case "CANCELLED": return <AlertCircle className="h-4 w-4" />
      default: return <Clock className="h-4 w-4" />
    }
  }

  const getDurumText = (durum: string) => {
    switch (durum) {
      case "PLANNED": return "Planlandı"
      case "IN_TRANSIT": return "Yolda"
      case "DELIVERED": return "Teslim Edildi"
      case "CANCELLED": return "İptal Edildi"
      default: return durum
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sevkiyat Yönetimi</h1>
          <p className="text-muted-foreground">
            Gelen ve giden sevkiyatları takip et
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Dışa Aktar
          </Button>
          <Link href="/sevkiyat/yeni">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Yeni Sevkiyat
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Sevkiyat</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sevkiyatStats.toplamSevkiyat}</div>
            <p className="text-xs text-muted-foreground">
              {sevkiyatStats.aktifSevkiyat} aktif
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Giden Sevkiyat</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sevkiyatStats.gidenSevkiyat}</div>
            <p className="text-xs text-muted-foreground">
              Müşteri sevkiyatları
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gelen Sevkiyat</CardTitle>
            <TrendingDown className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sevkiyatStats.gelenSevkiyat}</div>
            <p className="text-xs text-muted-foreground">
              Tedarikçi sevkiyatları
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tamamlanan</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sevkiyatStats.tamamlanan}</div>
            <p className="text-xs text-muted-foreground">
              Başarıyla tamamlanan
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
        <Link href="/sevkiyat/listeler">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Truck className="mr-2 h-5 w-5" />
                Sevkiyat Listeleri
              </CardTitle>
              <CardDescription>
                Tüm sevkiyatları görüntüle
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>

        <Link href="/sevkiyat/giden">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="mr-2 h-5 w-5" />
                Giden Sevkiyatlar
              </CardTitle>
              <CardDescription>
                Müşteri sevkiyatları
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>

        <Link href="/sevkiyat/gelen">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingDown className="mr-2 h-5 w-5" />
                Gelen Sevkiyatlar
              </CardTitle>
              <CardDescription>
                Tedarikçi sevkiyatları
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>

        <Link href="/sevkiyat/araclar">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Package className="mr-2 h-5 w-5" />
                Araç Bilgileri
              </CardTitle>
              <CardDescription>
                Araç filosunu yönet
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>

        <Link href="/sevkiyat/raporlar">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Download className="mr-2 h-5 w-5" />
                Sevkiyat Raporları
              </CardTitle>
              <CardDescription>
                Detaylı raporlar oluştur
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>
      </div>

      {/* Son Sevkiyatlar */}
      <Card>
        <CardHeader>
          <CardTitle>Son Sevkiyatlar</CardTitle>
          <CardDescription>
            Son sevkiyat hareketlerini görüntüle
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {sonSevkiyatlar.map((sevkiyat) => (
              <div key={sevkiyat.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Badge className={getDurumColor(sevkiyat.durum)}>
                      <div className="flex items-center space-x-1">
                        {getDurumIcon(sevkiyat.durum)}
                        <span>{getDurumText(sevkiyat.durum)}</span>
                      </div>
                    </Badge>
                    <div>
                      <p className="font-medium">{sevkiyat.kod} - {sevkiyat.cariAdi}</p>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <div className="flex items-center">
                          <MapPin className="mr-1 h-3 w-3" />
                          <span>{sevkiyat.nereden} → {sevkiyat.nereye}</span>
                        </div>
                        <div className="flex items-center">
                          <Calendar className="mr-1 h-3 w-3" />
                          <span>{sevkiyat.tarih}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant={sevkiyat.tip === "GİDEN" ? "default" : "secondary"}>
                    {sevkiyat.tip}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function SevkiyatPage() {
  return (
    <ProtectedRoute>
      <SevkiyatContent />
    </ProtectedRoute>
  )
}