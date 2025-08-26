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
  Building2, 
  Search, 
  Filter, 
  Plus,
  Edit,
  Eye,
  MoreHorizontal,
  Phone,
  Mail,
  MapPin,
  TrendingUp,
  TrendingDown
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Link from "next/link"

function CariKartlariContent() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState("all")

  // Mock data
  const cariKartlari = [
    {
      id: 1,
      code: "C001",
      name: "ABC Tekstil A.Ş.",
      type: "MÜŞTERİ",
      taxNumber: "1234567890",
      taxOffice: "Vergi Dairesi",
      phone: "0212 123 45 67",
      email: "info@abctekstil.com",
      address: "İstanbul, Türkiye",
      creditLimit: 100000,
      currentDebt: 45000,
      isActive: true
    },
    {
      id: 2,
      code: "C002", 
      name: "XYZ İnşaat Ltd. Şti.",
      type: "MÜŞTERİ",
      taxNumber: "0987654321",
      taxOffice: "Vergi Dairesi",
      phone: "0216 987 65 43",
      email: "info@xyzinsaat.com",
      address: "Ankara, Türkiye",
      creditLimit: 50000,
      currentDebt: -15000,
      isActive: true
    },
    {
      id: 3,
      code: "T001",
      name: "Makine Sanayi",
      type: "TEDARİKÇİ",
      taxNumber: "1122334455",
      taxOffice: "Vergi Dairesi",
      phone: "0232 456 78 90",
      email: "info@makinesanayi.com",
      address: "İzmir, Türkiye",
      creditLimit: 200000,
      currentDebt: 85000,
      isActive: true
    },
    {
      id: 4,
      code: "C003",
      name: "Deri Konfeksiyon",
      type: "MÜŞTERİ",
      taxNumber: "5544332211",
      taxOffice: "Vergi Dairesi",
      phone: "0212 111 22 33",
      email: "info@derikonfeksiyon.com",
      address: "İstanbul, Türkiye",
      creditLimit: 75000,
      currentDebt: 0,
      isActive: false
    }
  ]

  const filteredCari = cariKartlari.filter(cari => {
    const matchesSearch = cari.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         cari.code.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterType === "all" || 
                          (filterType === "active" && cari.isActive) ||
                          (filterType === "passive" && !cari.isActive) ||
                          (filterType === cari.type)
    
    return matchesSearch && matchesFilter
  })

  const getTypeColor = (type: string) => {
    switch (type) {
      case "MÜŞTERİ": return "bg-blue-100 text-blue-800"
      case "TEDARİKÇİ": return "bg-green-100 text-green-800"
      case "PERSONEL": return "bg-purple-100 text-purple-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cari Kart Listesi</h1>
          <p className="text-muted-foreground">
            Tüm cari hesapları görüntüle ve yönet
          </p>
        </div>
        <Link href="/cari/kartlar/yeni">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Cari Kartı
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Cari</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{cariKartlari.length}</div>
            <p className="text-xs text-muted-foreground">
              {cariKartlari.filter(c => c.isActive).length} aktif
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Müşteri</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {cariKartlari.filter(c => c.type === "MÜŞTERİ").length}
            </div>
            <p className="text-xs text-muted-foreground">
              Toplam müşteri sayısı
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tedarikçi</CardTitle>
            <TrendingDown className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {cariKartlari.filter(c => c.type === "TEDARİKÇİ").length}
            </div>
            <p className="text-xs text-muted-foreground">
              Toplam tedarikçi sayısı
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Borç</CardTitle>
            <Building2 className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              ₺{cariKartlari.reduce((sum, c) => sum + Math.max(0, c.currentDebt), 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Alacaklı bakiye toplamı
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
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
                  placeholder="Cari adı veya kodu ara..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant={filterType === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterType("all")}
              >
                Tümü
              </Button>
              <Button
                variant={filterType === "active" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterType("active")}
              >
                Aktif
              </Button>
              <Button
                variant={filterType === "MÜŞTERİ" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterType("MÜŞTERİ")}
              >
                Müşteri
              </Button>
              <Button
                variant={filterType === "TEDARİKÇİ" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterType("TEDARİKÇİ")}
              >
                Tedarikçi
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cari Table */}
      <Card>
        <CardHeader>
          <CardTitle>Cari Kartları</CardTitle>
          <CardDescription>
            {filteredCari.length} cari hesap bulundu
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Kod</TableHead>
                  <TableHead>Ünvan</TableHead>
                  <TableHead>Tür</TableHead>
                  <TableHead>İletişim</TableHead>
                  <TableHead>Bakiye</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead className="w-[100px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCari.map((cari) => (
                  <TableRow key={cari.id}>
                    <TableCell className="font-medium">{cari.code}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{cari.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {cari.taxNumber} / {cari.taxOffice}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getTypeColor(cari.type)}>
                        {cari.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center text-sm">
                          <Phone className="mr-1 h-3 w-3" />
                          {cari.phone}
                        </div>
                        <div className="flex items-center text-sm">
                          <Mail className="mr-1 h-3 w-3" />
                          {cari.email}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-right">
                        <p className={`font-semibold ${cari.currentDebt > 0 ? 'text-red-600' : cari.currentDebt < 0 ? 'text-green-600' : ''}`}>
                          ₺{Math.abs(cari.currentDebt).toLocaleString()}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Limit: ₺{cari.creditLimit?.toLocaleString()}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={cari.isActive ? "default" : "secondary"}>
                        {cari.isActive ? "Aktif" : "Pasif"}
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
                            <Link href={`/cari/kartlar/${cari.id}`}>
                              <Eye className="mr-2 h-4 w-4" />
                              Görüntüle
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/cari/kartlar/${cari.id}/duzenle`}>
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

export default function CariKartlariPage() {
  return (
    <ProtectedRoute>
      <CariKartlariContent />
    </ProtectedRoute>
  )
}