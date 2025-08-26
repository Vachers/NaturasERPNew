"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { 
  FileText, 
  Download, 
  TrendingUp, 
  TrendingDown,
  Users,
  Building2,
  Calendar,
  Filter,
  BarChart3,
  PieChart
} from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RechartsPieChart, Pie, Cell, LineChart, Line } from "recharts"

function CariRaporlariContent() {
  // Mock data for charts
  const aylikBorcAlacak = [
    { ay: "Ocak", borc: 450000, alacak: 320000 },
    { ay: "Şubat", borc: 380000, alacak: 410000 },
    { ay: "Mart", borc: 520000, alacak: 380000 },
    { ay: "Nisan", borc: 480000, alacak: 450000 },
    { ay: "Mayıs", borc: 550000, alacak: 420000 },
    { ay: "Haziran", borc: 620000, alacak: 580000 }
  ]

  const cariDagilimi = [
    { name: "Müşteri", value: 65, color: "#8884d8" },
    { name: "Tedarikçi", value: 25, color: "#82ca9d" },
    { name: "Personel", value: 7, color: "#ffc658" },
    { name: "Diğer", value: 3, color: "#ff7c7c" }
  ]

  const riskAnalizi = [
    { cari: "ABC Tekstil", bakiye: 45000, limit: 100000, risk: "Düşük" },
    { cari: "XYZ İnşaat", bakiye: 85000, limit: 50000, risk: "Yüksek" },
    { cari: "Makine Sanayi", bakiye: 25000, limit: 200000, risk: "Düşük" },
    { cari: "Deri Konfeksiyon", bakiye: 7500, limit: 75000, risk: "Düşük" },
    { cari: "Kimya Sanayi", bakiye: 95000, limit: 80000, risk: "Orta" }
  ]

  const yaslandirma = [
    { gun: "0-30", adet: 45, tutar: 1250000 },
    { gun: "31-60", adet: 28, tutar: 850000 },
    { gun: "61-90", adet: 15, tutar: 450000 },
    { gun: "90+", adet: 8, tutar: 320000 }
  ]

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case "Düşük": return "bg-green-100 text-green-800"
      case "Orta": return "bg-yellow-100 text-yellow-800"
      case "Yüksek": return "bg-red-100 text-red-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cari Raporları</h1>
          <p className="text-muted-foreground">
            Detaylı cari analizleri ve raporları
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline">
            <Filter className="mr-2 h-4 w-4" />
            Filtrele
          </Button>
          <Button>
            <Download className="mr-2 h-4 w-4" />
            Rapor İndir
          </Button>
        </div>
      </div>

      {/* Özet Kartları */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Cari</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,234</div>
            <p className="text-xs text-muted-foreground">
              1,180 aktif, 54 pasif
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Borç</CardTitle>
            <TrendingUp className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">₺2.85M</div>
            <p className="text-xs text-muted-foreground">
              Alacaklı bakiye
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Alacak</CardTitle>
            <TrendingDown className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">₺1.95M</div>
            <p className="text-xs text-muted-foreground">
              Borçlu bakiye
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Bakiye</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">₺900K</div>
            <p className="text-xs text-muted-foreground">
              Net alacaklı
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Grafikler */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="mr-2 h-5 w-5" />
              Aylık Borç/Alacak Analizi
            </CardTitle>
            <CardDescription>
              Son 6 aylık borç ve alacak hareketleri
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={aylikBorcAlacak}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="ay" />
                <YAxis />
                <Tooltip formatter={(value) => [`₺${value.toLocaleString()}`, ""]} />
                <Bar dataKey="borc" fill="#ef4444" name="Borç" />
                <Bar dataKey="alacak" fill="#22c55e" name="Alacak" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <PieChart className="mr-2 h-5 w-5" />
              Cari Dağılımı
            </CardTitle>
            <CardDescription>
              Cari hesap türlerine göre dağılım
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsPieChart>
                <Pie
                  data={cariDagilimi}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {cariDagilimi.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </RechartsPieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Risk Analizi ve Yaşlandırma */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="mr-2 h-5 w-5" />
              Risk Analizi
            </CardTitle>
            <CardDescription>
              Kredi limiti aşımı risk analizi
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {riskAnalizi.map((cari, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium">{cari.cari}</p>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      <span>Bakiye: ₺{cari.bakiye.toLocaleString()}</span>
                      <span>Limit: ₺{cari.limit.toLocaleString()}</span>
                    </div>
                  </div>
                  <Badge className={getRiskColor(cari.risk)}>
                    {cari.risk}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="mr-2 h-5 w-5" />
              Yaşlandırma Analizi
            </CardTitle>
            <CardDescription>
              Borçların vadeye göre dağılımı
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {yaslandirma.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">{item.gun} gün</p>
                    <p className="text-sm text-muted-foreground">{item.adet} adet</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">₺{item.tutar.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">
                      {((item.tutar / yaslandirma.reduce((sum, y) => sum + y.tutar, 0)) * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Rapor Listesi */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="mr-2 h-5 w-5" />
            Hazır Raporlar
          </CardTitle>
          <CardDescription>
            Önceden hazırlanmış cari raporları
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Cari Ekstre</CardTitle>
                <CardDescription>
                  Belirtilen tarih aralığında cari hareketleri
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" variant="outline">
                  <Download className="mr-2 h-4 w-4" />
                  İndir
                </Button>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Bakiye Listesi</CardTitle>
                <CardDescription>
                  Tüm cari hesapların güncel bakiyeleri
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" variant="outline">
                  <Download className="mr-2 h-4 w-4" />
                  İndir
                </Button>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Risk Raporu</CardTitle>
                <CardDescription>
                  Kredi limiti aşımı ve risk analizi
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" variant="outline">
                  <Download className="mr-2 h-4 w-4" />
                  İndir
                </Button>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Yaşlandırma</CardTitle>
                <CardDescription>
                  Vadeye göre borç yaşlandırma raporu
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" variant="outline">
                  <Download className="mr-2 h-4 w-4" />
                  İndir
                </Button>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Cari Analiz</CardTitle>
                <CardDescription>
                  Detaylı cari analizi ve istatistikler
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" variant="outline">
                  <Download className="mr-2 h-4 w-4" />
                  İndir
                </Button>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Ödeme Planı</CardTitle>
                <CardDescription>
                  Yapılacak ödemelerin planı
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" variant="outline">
                  <Download className="mr-2 h-4 w-4" />
                  İndir
                </Button>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function CariRaporlariPage() {
  return (
    <ProtectedRoute>
      <CariRaporlariContent />
    </ProtectedRoute>
  )
}