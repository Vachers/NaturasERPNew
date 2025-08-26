"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { 
  Truck, 
  Save,
  X,
  MapPin,
  Calendar,
  Package,
  User,
  Phone,
  Navigation
} from "lucide-react"
import Link from "next/link"

function YeniSevkiyatContent() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    cariId: "",
    tip: "",
    nereden: "",
    nereye: "",
    vehicleId: "",
    cikisTarihi: "",
    varisTarihi: "",
    agirlik: "",
    hacim: "",
    maliyet: "",
    surucu: "",
    surucuTelefon: "",
    notlar: ""
  })

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Burada API call yapılacak
      await new Promise(resolve => setTimeout(resolve, 1000)) // Simülasyon
      
      // Başarılı kayıt
      router.push("/sevkiyat/listeler")
    } catch (error) {
      console.error("Sevkiyat kaydı başarısız:", error)
    } finally {
      setIsLoading(false)
    }
  }

  // Mock data for selects
  const cariler = [
    { id: "1", name: "ABC Tekstil A.Ş.", kod: "C001" },
    { id: "2", name: "XYZ İnşaat Ltd. Şti.", kod: "C002" },
    { id: "3", name: "Makine Sanayi", kod: "T001" }
  ]

  const araclar = [
    { id: "1", plaka: "34 ABC 123", surucu: "Ahmet Yılmaz" },
    { id: "2", plaka: "35 XYZ 789", surucu: "Mehmet Demir" },
    { id: "3", plaka: "16 DEF 456", surucu: "Mustafa Kaya" }
  ]

  const selectedCari = cariler.find(c => c.id === formData.cariId)
  const selectedArac = araclar.find(a => a.id === formData.vehicleId)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Yeni Sevkiyat</h1>
          <p className="text-muted-foreground">
            Yeni sevkiyat kaydı oluştur
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Link href="/sevkiyat/listeler">
            <Button variant="outline">
              <X className="mr-2 h-4 w-4" />
              İptal
            </Button>
          </Link>
          <Button onClick={handleSubmit} disabled={isLoading}>
            <Save className="mr-2 h-4 w-4" />
            {isLoading ? "Kaydediliyor..." : "Kaydet"}
          </Button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          {/* Temel Bilgiler */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Truck className="mr-2 h-5 w-5" />
                Temel Bilgiler
              </CardTitle>
              <CardDescription>
                Sevkiyatın temel bilgilerini girin
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="tip">Sevkiyat Tipi *</Label>
                  <Select onValueChange={(value) => handleChange("tip", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sevkiyat tipi seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="GİDEN">Giden</SelectItem>
                      <SelectItem value="GELEN">Gelen</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cariId">Cari *</Label>
                  <Select onValueChange={(value) => handleChange("cariId", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Cari seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      {cariler.map(cari => (
                        <SelectItem key={cari.id} value={cari.id}>
                          {cari.kod} - {cari.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="nereden">Nereden *</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="nereden"
                      placeholder="Başlangıç noktası"
                      value={formData.nereden}
                      onChange={(e) => handleChange("nereden", e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nereye">Nereye *</Label>
                  <div className="relative">
                    <Navigation className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="nereye"
                      placeholder="Varış noktası"
                      value={formData.nereye}
                      onChange={(e) => handleChange("nereye", e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="cikisTarihi">Çıkış Tarihi *</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="cikisTarihi"
                      type="datetime-local"
                      value={formData.cikisTarihi}
                      onChange={(e) => handleChange("cikisTarihi", e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="varisTarihi">Varış Tarihi *</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="varisTarihi"
                      type="datetime-local"
                      value={formData.varisTarihi}
                      onChange={(e) => handleChange("varisTarihi", e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Araç Bilgileri */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Truck className="mr-2 h-5 w-5" />
                Araç Bilgileri
              </CardTitle>
              <CardDescription>
                Taşıma aracı ve sürücü bilgileri
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="vehicleId">Araç *</Label>
                <Select onValueChange={(value) => handleChange("vehicleId", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Araç seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {araclar.map(arac => (
                      <SelectItem key={arac.id} value={arac.id}>
                        {arac.plaka} - {arac.surucu}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="surucu">Sürücü</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="surucu"
                      placeholder="Sürücü adı"
                      value={formData.surucu || (selectedArac?.surucu || "")}
                      onChange={(e) => handleChange("surucu", e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="surucuTelefon">Sürücü Telefon</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="surucuTelefon"
                      placeholder="Telefon numarası"
                      value={formData.surucuTelefon}
                      onChange={(e) => handleChange("surucuTelefon", e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Yük Bilgileri */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Package className="mr-2 h-5 w-5" />
              Yük Bilgileri
            </CardTitle>
            <CardDescription>
              Yük ağırlığı, hacim ve maliyet bilgileri
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="agirlik">Ağırlık (kg) *</Label>
                <Input
                  id="agirlik"
                  type="number"
                  placeholder="Ağırlık"
                  value={formData.agirlik}
                  onChange={(e) => handleChange("agirlik", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="hacim">Hacim (m³)</Label>
                <Input
                  id="hacim"
                  type="number"
                  placeholder="Hacim"
                  value={formData.hacim}
                  onChange={(e) => handleChange("hacim", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maliyet">Maliyet (₺)</Label>
                <Input
                  id="maliyet"
                  type="number"
                  placeholder="Maliyet"
                  value={formData.maliyet}
                  onChange={(e) => handleChange("maliyet", e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notlar */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <MapPin className="mr-2 h-5 w-5" />
              Notlar
            </CardTitle>
            <CardDescription>
              Ek notlar ve açıklamalar
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="notlar">Notlar</Label>
              <Textarea
                id="notlar"
                placeholder="Ek notlar..."
                value={formData.notlar}
                onChange={(e) => handleChange("notlar", e.target.value)}
                rows={4}
              />
            </div>
          </CardContent>
        </Card>

        {/* Önizleme */}
        {(formData.tip || selectedCari || selectedArac) && (
          <Card>
            <CardHeader>
              <CardTitle>Önizleme</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold">
                      {formData.tip} Sevkiyat
                    </h3>
                    {selectedCari && (
                      <p className="text-sm text-muted-foreground">
                        {selectedCari.kod} - {selectedCari.name}
                      </p>
                    )}
                  </div>
                  {formData.tip && (
                    <Badge variant={formData.tip === "GİDEN" ? "default" : "secondary"}>
                      {formData.tip}
                    </Badge>
                  )}
                </div>
                
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <div className="flex items-center text-sm">
                      <MapPin className="mr-1 h-3 w-3" />
                      <span>{formData.nereden} → {formData.nereye}</span>
                    </div>
                    {selectedArac && (
                      <div className="flex items-center text-sm">
                        <Truck className="mr-1 h-3 w-3" />
                        <span>{selectedArac.plaka} - {selectedArac.surucu}</span>
                      </div>
                    )}
                    {formData.cikisTarihi && (
                      <div className="flex items-center text-sm">
                        <Calendar className="mr-1 h-3 w-3" />
                        <span>Çıkış: {new Date(formData.cikisTarihi).toLocaleString()}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    {formData.agirlik && (
                      <div className="flex items-center text-sm">
                        <Package className="mr-1 h-3 w-3" />
                        <span>Ağırlık: {formData.agirlik} kg</span>
                      </div>
                    )}
                    {formData.hacim && (
                      <div className="flex items-center text-sm">
                        <Package className="mr-1 h-3 w-3" />
                        <span>Hacim: {formData.hacim} m³</span>
                      </div>
                    )}
                    {formData.maliyet && (
                      <div className="flex items-center text-sm">
                        <span>Maliyet: ₺{parseFloat(formData.maliyet).toLocaleString()}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </form>
    </div>
  )
}

export default function YeniSevkiyatPage() {
  return (
    <ProtectedRoute>
      <YeniSevkiyatContent />
    </ProtectedRoute>
  )
}