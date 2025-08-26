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
  Building2, 
  Save,
  X,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  User
} from "lucide-react"
import Link from "next/link"

function YeniCariContent() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    code: "",
    name: "",
    type: "",
    taxNumber: "",
    taxOffice: "",
    phone: "",
    email: "",
    website: "",
    address: "",
    contactPerson: "",
    creditLimit: "",
    notes: ""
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
      router.push("/cari/kartlar")
    } catch (error) {
      console.error("Cari kaydı başarısız:", error)
    } finally {
      setIsLoading(false)
    }
  }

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
          <h1 className="text-3xl font-bold tracking-tight">Yeni Cari Kartı</h1>
          <p className="text-muted-foreground">
            Yeni müşteri veya tedarikçi ekle
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Link href="/cari/kartlar">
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
                <Building2 className="mr-2 h-5 w-5" />
                Temel Bilgiler
              </CardTitle>
              <CardDescription>
                Cari hesabın temel bilgilerini girin
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="code">Cari Kodu</Label>
                  <Input
                    id="code"
                    placeholder="Otomatik oluşturulacak"
                    value={formData.code}
                    onChange={(e) => handleChange("code", e.target.value)}
                    disabled
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Cari Türü *</Label>
                  <Select onValueChange={(value) => handleChange("type", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Cari türü seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MÜŞTERİ">Müşteri</SelectItem>
                      <SelectItem value="TEDARİKÇİ">Tedarikçi</SelectItem>
                      <SelectItem value="PERSONEL">Personel</SelectItem>
                      <SelectItem value="DİĞER">Diğer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="name">Ünvan *</Label>
                <Input
                  id="name"
                  placeholder="Firma ünvanı veya adı"
                  value={formData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  required
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="taxNumber">Vergi No</Label>
                  <Input
                    id="taxNumber"
                    placeholder="Vergi numarası"
                    value={formData.taxNumber}
                    onChange={(e) => handleChange("taxNumber", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="taxOffice">Vergi Dairesi</Label>
                  <Input
                    id="taxOffice"
                    placeholder="Vergi dairesi"
                    value={formData.taxOffice}
                    onChange={(e) => handleChange("taxOffice", e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* İletişim Bilgileri */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Phone className="mr-2 h-5 w-5" />
                İletişim Bilgileri
              </CardTitle>
              <CardDescription>
                İletişim bilgilerini girin
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Telefon</Label>
                <Input
                  id="phone"
                  placeholder="Telefon numarası"
                  value={formData.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">E-posta</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="E-posta adresi"
                  value={formData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="website">Web Sitesi</Label>
                <Input
                  id="website"
                  placeholder="Web sitesi adresi"
                  value={formData.website}
                  onChange={(e) => handleChange("website", e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Adres</Label>
                <Textarea
                  id="address"
                  placeholder="Adres bilgileri"
                  value={formData.address}
                  onChange={(e) => handleChange("address", e.target.value)}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contactPerson">İlgili Kişi</Label>
                <Input
                  id="contactPerson"
                  placeholder="İlgili kişi adı"
                  value={formData.contactPerson}
                  onChange={(e) => handleChange("contactPerson", e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Finansal Bilgiler */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <CreditCard className="mr-2 h-5 w-5" />
              Finansal Bilgiler
            </CardTitle>
            <CardDescription>
              Finansal limit ve diğer bilgiler
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="creditLimit">Kredi Limiti</Label>
                <Input
                  id="creditLimit"
                  type="number"
                  placeholder="Kredi limiti"
                  value={formData.creditLimit}
                  onChange={(e) => handleChange("creditLimit", e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notlar */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="mr-2 h-5 w-5" />
              Notlar
            </CardTitle>
            <CardDescription>
              Ek notlar ve açıklamalar
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="notes">Notlar</Label>
              <Textarea
                id="notes"
                placeholder="Ek notlar..."
                value={formData.notes}
                onChange={(e) => handleChange("notes", e.target.value)}
                rows={4}
              />
            </div>
          </CardContent>
        </Card>

        {/* Önizleme */}
        {formData.name && (
          <Card>
            <CardHeader>
              <CardTitle>Önizleme</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold">{formData.name}</h3>
                    <p className="text-sm text-muted-foreground">{formData.code || "Otomatik"}</p>
                  </div>
                  {formData.type && (
                    <Badge className={getTypeColor(formData.type)}>
                      {formData.type}
                    </Badge>
                  )}
                </div>
                
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    {formData.taxNumber && (
                      <div className="flex items-center text-sm">
                        <span className="font-medium">Vergi No:</span>
                        <span className="ml-2">{formData.taxNumber}</span>
                      </div>
                    )}
                    {formData.phone && (
                      <div className="flex items-center text-sm">
                        <Phone className="mr-1 h-3 w-3" />
                        <span>{formData.phone}</span>
                      </div>
                    )}
                    {formData.email && (
                      <div className="flex items-center text-sm">
                        <Mail className="mr-1 h-3 w-3" />
                        <span>{formData.email}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    {formData.address && (
                      <div className="flex items-start text-sm">
                        <MapPin className="mr-1 h-3 w-3 mt-0.5" />
                        <span>{formData.address}</span>
                      </div>
                    )}
                    {formData.creditLimit && (
                      <div className="flex items-center text-sm">
                        <CreditCard className="mr-1 h-3 w-3" />
                        <span>Kredi Limiti: ₺{parseFloat(formData.creditLimit).toLocaleString()}</span>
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

export default function YeniCariPage() {
  return (
    <ProtectedRoute>
      <YeniCariContent />
    </ProtectedRoute>
  )
}