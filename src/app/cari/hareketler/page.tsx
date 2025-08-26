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
  TrendingUp, 
  TrendingDown,
  Search, 
  Filter,
  Download,
  Calendar,
  FileText,
  Eye
} from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MoreHorizontal } from "lucide-react"

function CariHareketlerContent() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [dateRange, setDateRange] = useState("all")

  // Mock data
  const cariHareketleri = [
    {
      id: 1,
      cariKodu: "C001",
      cariAdi: "ABC Tekstil A.Ş.",
      tip: "BORÇ",
      aciklama: "Satış Faturası - 2024/001",
      tutar: 15000,
      tarih: "2024-01-15",
      reference: "FAT-2024-001",
      bakiye: 45000
    },
    {
      id: 2,
      cariKodu: "C002",
      cariAdi: "XYZ İnşaat Ltd. Şti.",
      tip: "ALACAK",
      aciklama: "Ödeme - Havale",
      tutar: 8500,
      tarih: "2024-01-14",
      reference: "ODEME-2024-001",
      bakiye: -15000
    },
    {
      id: 3,
      cariKodu: "T001",
      cariAdi: "Makine Sanayi",
      tip: "BORÇ",
      aciklama: "Alış Faturası - 2024/015",
      tutar: 25000,
      tarih: "2024-01-13",
      reference: "FAT-2024-015",
      bakiye: 85000
    },
    {
      id: 4,
      cariKodu: "C001",
      cariAdi: "ABC Tekstil A.Ş.",
      tip: "ALACAK",
      aciklama: "Çek Tahsili",
      tutar: 10000,
      tarih: "2024-01-12",
      reference: "CEK-2024-001",
      bakiye: 30000
    },
    {
      id: 5,
      cariKodu: "C003",
      cariAdi: "Deri Konfeksiyon",
      tip: "BORÇ",
      aciklama: "Satış İrsaliyesi",
      tutar: 7500,
      tarih: "2024-01-11",
      reference: "IRS-2024-001",
      bakiye: 7500
    },
    {
      id: 6,
      cariKodu: "T002",
      cariAdi: "Kimya Sanayi",
      tip: "ALACAK",
      aciklama: "İade Faturası",
      tutar: 5000,
      tarih: "2024-01-10",
      reference: "IADE-2024-001",
      bakiye: -5000
    }
  ]

  const filteredHareketler = cariHareketleri.filter(hareket => {
    const matchesSearch = hareket.cariAdi.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         hareket.cariKodu.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         hareket.aciklama.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterType === "all" || hareket.tip === filterType
    
    return matchesSearch && matchesFilter
  })

  const toplamBorc = filteredHareketler
    .filter(h => h.tip === "BORÇ")
    .reduce((sum, h) => sum + h.tutar, 0)
    
  const toplamAlacak = filteredHareketler
    .filter(h => h.tip === "ALACAK")
    .reduce((sum, h) => sum + h.tutar, 0)

  const netBakiye = toplamBorc - toplamAlacak

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cari Hareketleri</h1>
          <p className="text-muted-foreground">
            Borç ve alacak hareketlerini takip et
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Dışa Aktar
          </Button>
        </div>
      </div>

      {/* Özet Kartları */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Hareket</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{filteredHareketler.length}</div>
            <p className="text-xs text-muted-foreground">
              Toplam hareket sayısı
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Borç</CardTitle>
            <TrendingUp className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              ₺{toplamBorc.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Borç toplamı
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Alacak</CardTitle>
            <TrendingDown className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ₺{toplamAlacak.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Alacak toplamı
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Bakiye</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${netBakiye > 0 ? 'text-red-600' : netBakiye < 0 ? 'text-green-600' : ''}`}>
              ₺{Math.abs(netBakiye).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {netBakiye > 0 ? 'Borçlu' : netBakiye < 0 ? 'Alacaklı' : 'Dengeli'}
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
                  placeholder="Cari adı, kod veya açıklama ara..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select onValueChange={(value) => setFilterType(value)}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Tür" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tümü</SelectItem>
                  <SelectItem value="BORÇ">Borç</SelectItem>
                  <SelectItem value="ALACAK">Alacak</SelectItem>
                </SelectContent>
              </Select>
              <Select onValueChange={(value) => setDateRange(value)}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Tarih" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tümü</SelectItem>
                  <SelectItem value="today">Bugün</SelectItem>
                  <SelectItem value="week">Bu Hafta</SelectItem>
                  <SelectItem value="month">Bu Ay</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Hareketler Tablosu */}
      <Card>
        <CardHeader>
          <CardTitle>Cari Hareketleri</CardTitle>
          <CardDescription>
            {filteredHareketler.length} hareket bulundu
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tarih</TableHead>
                  <TableHead>Cari</TableHead>
                  <TableHead>Açıklama</TableHead>
                  <TableHead>Referans</TableHead>
                  <TableHead className="text-right">Tutar</TableHead>
                  <TableHead className="text-right">Bakiye</TableHead>
                  <TableHead className="w-[100px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredHareketler.map((hareket) => (
                  <TableRow key={hareket.id}>
                    <TableCell>
                      <div className="flex items-center">
                        <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                        <span>{hareket.tarih}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{hareket.cariAdi}</p>
                        <p className="text-sm text-muted-foreground">{hareket.cariKodu}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="max-w-xs">
                        <p className="truncate">{hareket.aciklama}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{hareket.reference}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end">
                        {hareket.tip === "BORÇ" ? (
                          <TrendingUp className="mr-1 h-4 w-4 text-red-500" />
                        ) : (
                          <TrendingDown className="mr-1 h-4 w-4 text-green-500" />
                        )}
                        <span className={`font-semibold ${hareket.tip === "BORÇ" ? 'text-red-600' : 'text-green-600'}`}>
                          {hareket.tip === "BORÇ" ? '+' : '-'}₺{hareket.tutar.toLocaleString()}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className={`font-semibold ${hareket.bakiye > 0 ? 'text-red-600' : hareket.bakiye < 0 ? 'text-green-600' : ''}`}>
                        ₺{Math.abs(hareket.bakiye).toLocaleString()}
                      </span>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Eye className="mr-2 h-4 w-4" />
                            Detayları Görüntüle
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

export default function CariHareketlerPage() {
  return (
    <ProtectedRoute>
      <CariHareketlerContent />
    </ProtectedRoute>
  )
}