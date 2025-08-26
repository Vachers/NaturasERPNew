"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { 
  Truck, 
  Search, 
  Filter, 
  Plus,
  Edit,
  Eye,
  MoreHorizontal,
  MapPin,
  Calendar,
  Package,
  Clock,
  CheckCircle,
  AlertCircle
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import Link from "next/link"

function SevkiyatListeleriContent() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")

  // Mock data
  const sevkiyatlar = [
    {
      id: 1,
      kod: "S2024-001",
      cariAdi: "ABC Tekstil A.Ş.",
      cariKodu: "C001",
      tip: "GİDEN",
      nereden: "İstanbul",
      nereye: "Ankara",
      plaka: "34 ABC 123",
      surucu: "Ahmet Yılmaz",
      cikisTarihi: "2024-01-15 08:00",
      varisTarihi: "2024-01-15 18:00",
      durum: "IN_TRANSIT",
      agirlik: 2500,
      hacim: 15,
      maliyet: 2500
    },
    {
      id: 2,
      kod: "S2024-002",
      cariAdi: "Makine Sanayi",
      cariKodu: "T001",
      tip: "GELEN",
      nereden: "İzmir",
      nereye: "İstanbul",
      plaka: "35 XYZ 789",
      surucu: "Mehmet Demir",
      cikisTarihi: "2024-01-14 10:00",
      varisTarihi: "2024-01-14 16:00",
      durum: "DELIVERED",
      agirlik: 3200,
      hacim: 20,
      maliyet: 3200
    },
    {
      id: 3,
      kod: "S2024-003",
      cariAdi: "XYZ İnşaat",
      cariKodu: "C002",
      tip: "GİDEN",
      nereden: "İstanbul",
      nereye: "Bursa",
      plaka: "16 DEF 456",
      surucu: "Mustafa Kaya",
      cikisTarihi: "2024-01-16 09:00",
      varisTarihi: "2024-01-16 14:00",
      durum: "PLANNED",
      agirlik: 1800,
      hacim: 12,
      maliyet: 1800
    },
    {
      id: 4,
      kod: "S2024-004",
      cariAdi: "Deri Konfeksiyon",
      cariKodu: "C003",
      tip: "GİDEN",
      nereden: "İstanbul",
      nereye: "Kocaeli",
      plaka: "41 GHI 012",
      surucu: "Ali Veli",
      cikisTarihi: "2024-01-13 07:00",
      varisTarihi: "2024-01-13 10:00",
      durum: "DELIVERED",
      agirlik: 800,
      hacim: 5,
      maliyet: 800
    },
    {
      id: 5,
      kod: "S2024-005",
      cariAdi: "Kimya Sanayi",
      cariKodu: "T002",
      tip: "GELEN",
      nereden: "Ankara",
      nereye: "İstanbul",
      plaka: "06 JKL 345",
      surucu: "Hüseyin Öztürk",
      cikisTarihi: "2024-01-12 14:00",
      varisTarihi: "2024-01-12 20:00",
      durum: "CANCELLED",
      agirlik: 4500,
      hacim: 25,
      maliyet: 0
    }
  ]

  const filteredSevkiyat = sevkiyatlar.filter(sevkiyat => {
    const matchesSearch = sevkiyat.cariAdi.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         sevkiyat.kod.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         sevkiyat.plaka.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filterType === "all" || sevkiyat.tip === filterType
    const matchesStatus = filterStatus === "all" || sevkiyat.durum === filterStatus
    
    return matchesSearch && matchesType && matchesStatus
  })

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

  const toplamAgirlik = filteredSevkiyat.reduce((sum, s) => sum + s.agirlik, 0)
  const ortalamaMaliyet = filteredSevkiyat.length > 0 ? 
    filteredSevkiyat.reduce((sum, s) => sum + s.maliyet, 0) / filteredSevkiyat.length : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sevkiyat Listeleri</h1>
          <p className="text-muted-foreground">
            Tüm sevkiyatları görüntüle ve yönet
          </p>
        </div>
        <Link href="/sevkiyat/yeni">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Sevkiyat
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Sevkiyat</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{filteredSevkiyat.length}</div>
            <p className="text-xs text-muted-foreground">
              {filteredSevkiyat.filter(s => s.durum === "IN_TRANSIT").length} aktif
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Ağırlık</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(toplamAgirlik / 1000).toFixed(1)} ton</div>
            <p className="text-xs text-muted-foreground">
              {toplamAgirlik.toLocaleString()} kg
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ortalama Maliyet</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₺{ortalamaMaliyet.toFixed(0)}</div>
            <p className="text-xs text-muted-foreground">
              Sevkiyat başına
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tamamlanan</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {filteredSevkiyat.filter(s => s.durum === "DELIVERED").length}
            </div>
            <p className="text-xs text-muted-foreground">
              Başarıyla teslim edildi
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filtreler */}
      <Card>
        <CardHeader>
          <CardTitle>Filtreler</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Cari, kod veya plaka ara..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select onValueChange={(value) => setFilterType(value)}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="Tür" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tümü</SelectItem>
                  <SelectItem value="GİDEN">Giden</SelectItem>
                  <SelectItem value="GELEN">Gelen</SelectItem>
                </SelectContent>
              </Select>
              <Select onValueChange={(value) => setFilterStatus(value)}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="Durum" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tümü</SelectItem>
                  <SelectItem value="PLANNED">Planlandı</SelectItem>
                  <SelectItem value="IN_TRANSIT">Yolda</SelectItem>
                  <SelectItem value="DELIVERED">Teslim Edildi</SelectItem>
                  <SelectItem value="CANCELLED">İptal</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sevkiyat Table */}
      <Card>
        <CardHeader>
          <CardTitle>Sevkiyatlar</CardTitle>
          <CardDescription>
            {filteredSevkiyat.length} sevkiyat bulundu
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Kod</TableHead>
                  <TableHead>Cari</TableHead>
                  <TableHead>Güzergah</TableHead>
                  <TableHead>Araç</TableHead>
                  <TableHead>Tarih</TableHead>
                  <TableHead>Ağırlık/Hacim</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead className="w-[100px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSevkiyat.map((sevkiyat) => (
                  <TableRow key={sevkiyat.id}>
                    <TableCell className="font-medium">{sevkiyat.kod}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{sevkiyat.cariAdi}</p>
                        <p className="text-sm text-muted-foreground">{sevkiyat.cariKodu}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <MapPin className="mr-1 h-3 w-3 text-muted-foreground" />
                        <span className="text-sm">
                          {sevkiyat.nereden} → {sevkiyat.nereye}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{sevkiyat.plaka}</p>
                        <p className="text-sm text-muted-foreground">{sevkiyat.surucu}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center text-sm">
                          <Calendar className="mr-1 h-3 w-3" />
                          <span>{sevkiyat.cikisTarihi.split(" ")[0]}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {sevkiyat.cikisTarihi.split(" ")[1]}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-right">
                        <p className="font-medium">{sevkiyat.agirlik.toLocaleString()} kg</p>
                        <p className="text-sm text-muted-foreground">{sevkiyat.hacim} m³</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getDurumColor(sevkiyat.durum)}>
                        <div className="flex items-center space-x-1">
                          {getDurumIcon(sevkiyat.durum)}
                          <span>{getDurumText(sevkiyat.durum)}</span>
                        </div>
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/sevkiyat/${sevkiyat.id}`}>
                              <Eye className="mr-2 h-4 w-4" />
                              Görüntüle
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/sevkiyat/${sevkiyat.id}/duzenle`}>
                              <Edit className="mr-2 h-4 w-4" />
                              Düzenle
                            </Link>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function SevkiyatListeleriPage() {
  return (
    <ProtectedRoute>
      <SevkiyatListeleriContent />
    </ProtectedRoute>
  )
}