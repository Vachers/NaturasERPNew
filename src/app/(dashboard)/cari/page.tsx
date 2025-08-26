"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { 
  Building2, 
  Users, 
  TrendingUp, 
  TrendingDown,
  Plus,
  Search,
  Filter,
  Download
} from "lucide-react"
import Link from "next/link"

function CariContent() {
  // Mock data
  const cariStats = {
    toplamCari: 1234,
    aktifCari: 1180,
    pasifCari: 54,
    toplamBorc: 2850000,
    toplamAlacak: 1950000,
    netBakiye: 900000
  }

  const sonHareketler = [
    {
      id: 1,
      cariAdi: "ABC Tekstil A.Ş.",
      tip: "Borç",
      tutar: 15000,
      tarih: "2024-01-15",
      aciklama: "Satış Faturası"
    },
    {
      id: 2,
      cariAdi: "XYZ İnşaat Ltd. Şti.",
      tip: "Alacak",
      tutar: 8500,
      tarih: "2024-01-14",
      aciklama: "Ödeme Alındı"
    },
    {
      id: 3,
      cariAdi: "Makine Sanayi",
      tip: "Borç",
      tutar: 25000,
      tarih: "2024-01-13",
      aciklama: "Alış Faturası"
    }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cari Bilgiler</h1>
          <p className="text-muted-foreground">
            Müşteri ve tedarikçi yönetimi
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Dışa Aktar
          </Button>
          <Link href="/cari/kartlar/yeni">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Yeni Cari
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Cari</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{cariStats.toplamCari.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {cariStats.aktifCari} aktif, {cariStats.pasifCari} pasif
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Borç</CardTitle>
            <TrendingUp className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₺{cariStats.toplamBorc.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Toplam alacaklı bakiye
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Alacak</CardTitle>
            <TrendingDown className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₺{cariStats.toplamAlacak.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Toplam borçlu bakiye
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Bakiye</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${cariStats.netBakiye > 0 ? 'text-green-600' : 'text-red-600'}`}>
              ₺{cariStats.netBakiye.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {cariStats.netBakiye > 0 ? 'Alacaklı' : 'Borçlu'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Link href="/cari/kartlar">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Building2 className="mr-2 h-5 w-5" />
                Cari Kart Listesi
              </CardTitle>
              <CardDescription>
                Tüm cari hesapları görüntüle ve yönet
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>

        <Link href="/cari/hareketler">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="mr-2 h-5 w-5" />
                Cari Hareketler
              </CardTitle>
              <CardDescription>
                Borç ve alacak hareketlerini takip et
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>

        <Link href="/cari/raporlar">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Download className="mr-2 h-5 w-5" />
                Cari Raporları
              </CardTitle>
              <CardDescription>
                Detaylı cari raporları oluştur
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>
      </div>

      {/* Son Hareketler */}
      <Card>
        <CardHeader>
          <CardTitle>Son Cari Hareketleri</CardTitle>
          <CardDescription>
            Son cari hareketleri görüntüle
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {sonHareketler.map((hareket) => (
              <div key={hareket.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Badge variant={hareket.tip === 'Borç' ? 'destructive' : 'default'}>
                      {hareket.tip}
                    </Badge>
                    <div>
                      <p className="font-medium">{hareket.cariAdi}</p>
                      <p className="text-sm text-muted-foreground">{hareket.aciklama}</p>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-semibold ${hareket.tip === 'Borç' ? 'text-red-600' : 'text-green-600'}`}>
                    {hareket.tip === 'Borç' ? '+' : '-'}₺{hareket.tutar.toLocaleString()}
                  </p>
                  <p className="text-sm text-muted-foreground">{hareket.tarih}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function CariPage() {
  return (
    <ProtectedRoute>
      <CariContent />
    </ProtectedRoute>
  )
}