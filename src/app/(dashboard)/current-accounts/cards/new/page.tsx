"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  ArrowLeft,
  Save,
  User,
  Building2,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  FileText,
  AlertCircle,
  CheckCircle,
  Globe,
  Hash,
  Calendar,
  DollarSign,
  Shield,
  Briefcase,
  Users,
  Package
} from "lucide-react"
import { cn } from "@/lib/utils"

const cariTypes = [
  { value: "customer", label: "Müşteri", icon: User },
  { value: "supplier", label: "Tedarikçi", icon: Package },
  { value: "both", label: "Müşteri & Tedarikçi", icon: Users },
  { value: "employee", label: "Personel", icon: Briefcase },
  { value: "other", label: "Diğer", icon: Building2 }
]

const currencies = [
  { value: "TRY", label: "₺ TRY", symbol: "₺" },
  { value: "USD", label: "$ USD", symbol: "$" },
  { value: "EUR", label: "€ EUR", symbol: "€" },
  { value: "GBP", label: "£ GBP", symbol: "£" }
]

export default function YeniCariKartPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  
  const [formData, setFormData] = useState({
    // Genel Bilgiler
    code: "",
    name: "",
    type: "customer",
    taxNumber: "",
    taxOffice: "",
    isActive: true,
    
    // İletişim Bilgileri
    phone: "",
    phone2: "",
    fax: "",
    email: "",
    website: "",
    address: "",
    city: "",
    district: "",
    postalCode: "",
    country: "Türkiye",
    
    // Mali Bilgiler
    currency: "TRY",
    creditLimit: 0,
    paymentTerm: 30,
    discountRate: 0,
    
    // Yetkili Bilgileri
    contactPerson: "",
    contactTitle: "",
    contactPhone: "",
    contactEmail: "",
    
    // Banka Bilgileri
    bankName: "",
    bankBranch: "",
    accountNumber: "",
    iban: "",
    
    // Notlar
    notes: "",
    internalNotes: ""
  })

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[field]
        return newErrors
      })
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (!formData.code.trim()) {
      newErrors.code = "Cari kodu zorunludur"
    }
    if (!formData.name.trim()) {
      newErrors.name = "Cari adı zorunludur"
    }
    if (!formData.type) {
      newErrors.type = "Cari tipi seçilmelidir"
    }
    if (formData.email && !formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      newErrors.email = "Geçerli bir e-posta adresi girin"
    }
    if (formData.taxNumber && formData.taxNumber.length !== 10 && formData.taxNumber.length !== 11) {
      newErrors.taxNumber = "Vergi numarası 10 veya 11 haneli olmalıdır"
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }
    
    setIsLoading(true)
    
    try {
      const res = await fetch('/api/current-accounts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      })
      
      if (!res.ok) {
        const error = await res.json()
        if (error.error?.includes('already exists')) {
          setErrors({ code: 'Bu cari kodu zaten kullanılıyor' })
        } else {
          throw new Error(error.error || 'Failed to create cari')
        }
        return
      }
      
      setShowSuccess(true)
      setTimeout(() => {
        router.push("/current-accounts/cards")
      }, 2000)
    } catch (error) {
      console.error("Error saving cari:", error)
      setErrors({ general: 'Kayıt sırasında bir hata oluştu' })
    } finally {
      setIsLoading(false)
    }
  }

  const generateCode = () => {
    const prefix = formData.type === "customer" ? "MUS" : 
                   formData.type === "supplier" ? "TED" :
                   formData.type === "employee" ? "PER" : "CAR"
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, "0")
    handleInputChange("code", `${prefix}-${random}`)
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.back()}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Yeni Cari Kart</h1>
            <p className="text-muted-foreground">
              Yeni müşteri, tedarikçi veya cari hesap ekleyin
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => router.back()}>
            İptal
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent mr-2" />
                Kaydediliyor...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Kaydet
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Success Alert */}
      {showSuccess && (
        <Alert className="bg-green-50 border-green-200">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            Cari kart başarıyla oluşturuldu! Yönlendiriliyorsunuz...
          </AlertDescription>
        </Alert>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <Tabs defaultValue="general" className="space-y-4">
          <TabsList>
            <TabsTrigger value="general">Genel Bilgiler</TabsTrigger>
            <TabsTrigger value="contact">İletişim</TabsTrigger>
            <TabsTrigger value="financial">Mali Bilgiler</TabsTrigger>
            <TabsTrigger value="bank">Banka Bilgileri</TabsTrigger>
            <TabsTrigger value="notes">Notlar</TabsTrigger>
          </TabsList>

          {/* Genel Bilgiler */}
          <TabsContent value="general">
            <Card>
              <CardHeader>
                <CardTitle>Genel Bilgiler</CardTitle>
                <CardDescription>
                  Cari hesabın temel bilgilerini girin
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Cari Tipi */}
                <div className="space-y-3">
                  <Label>Cari Tipi</Label>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {cariTypes.map((type) => (
                      <div
                        key={type.value}
                        onClick={() => handleInputChange("type", type.value)}
                        className={cn(
                          "flex flex-col items-center justify-center p-4 rounded-lg border-2 cursor-pointer transition-all",
                          formData.type === type.value
                            ? "border-primary bg-primary/5"
                            : "border-gray-200 hover:border-gray-300"
                        )}
                      >
                        <type.icon className={cn(
                          "h-6 w-6 mb-2",
                          formData.type === type.value ? "text-primary" : "text-gray-500"
                        )} />
                        <span className={cn(
                          "text-sm font-medium",
                          formData.type === type.value ? "text-primary" : "text-gray-700"
                        )}>
                          {type.label}
                        </span>
                      </div>
                    ))}
                  </div>
                  {errors.type && (
                    <p className="text-sm text-red-500">{errors.type}</p>
                  )}
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {/* Cari Kodu */}
                  <div className="space-y-2">
                    <Label htmlFor="code">
                      Cari Kodu <span className="text-red-500">*</span>
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        id="code"
                        value={formData.code}
                        onChange={(e) => handleInputChange("code", e.target.value)}
                        placeholder="MUS-001"
                        className={cn(errors.code && "border-red-500")}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={generateCode}
                      >
                        <Hash className="h-4 w-4" />
                      </Button>
                    </div>
                    {errors.code && (
                      <p className="text-sm text-red-500">{errors.code}</p>
                    )}
                  </div>

                  {/* Cari Adı */}
                  <div className="space-y-2">
                    <Label htmlFor="name">
                      Cari Adı <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleInputChange("name", e.target.value)}
                      placeholder="ABC Şirketi Ltd. Şti."
                      className={cn(errors.name && "border-red-500")}
                    />
                    {errors.name && (
                      <p className="text-sm text-red-500">{errors.name}</p>
                    )}
                  </div>

                  {/* Vergi Numarası */}
                  <div className="space-y-2">
                    <Label htmlFor="taxNumber">Vergi/TC No</Label>
                    <Input
                      id="taxNumber"
                      value={formData.taxNumber}
                      onChange={(e) => handleInputChange("taxNumber", e.target.value)}
                      placeholder="1234567890"
                      maxLength={11}
                      className={cn(errors.taxNumber && "border-red-500")}
                    />
                    {errors.taxNumber && (
                      <p className="text-sm text-red-500">{errors.taxNumber}</p>
                    )}
                  </div>

                  {/* Vergi Dairesi */}
                  <div className="space-y-2">
                    <Label htmlFor="taxOffice">Vergi Dairesi</Label>
                    <Input
                      id="taxOffice"
                      value={formData.taxOffice}
                      onChange={(e) => handleInputChange("taxOffice", e.target.value)}
                      placeholder="Kadıköy"
                    />
                  </div>
                </div>

                {/* Aktif Durumu */}
                <div className="flex items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <Label>Aktif Durum</Label>
                    <p className="text-sm text-muted-foreground">
                      Cari hesap aktif olarak işaretlensin mi?
                    </p>
                  </div>
                  <Switch
                    checked={formData.isActive}
                    onCheckedChange={(checked) => handleInputChange("isActive", checked)}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* İletişim Bilgileri */}
          <TabsContent value="contact">
            <Card>
              <CardHeader>
                <CardTitle>İletişim Bilgileri</CardTitle>
                <CardDescription>
                  İletişim ve adres bilgilerini girin
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  {/* Telefon */}
                  <div className="space-y-2">
                    <Label htmlFor="phone">
                      <Phone className="h-4 w-4 inline mr-2" />
                      Telefon
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => handleInputChange("phone", e.target.value)}
                      placeholder="+90 (216) 555-0123"
                    />
                  </div>

                  {/* Telefon 2 */}
                  <div className="space-y-2">
                    <Label htmlFor="phone2">
                      <Phone className="h-4 w-4 inline mr-2" />
                      Telefon 2
                    </Label>
                    <Input
                      id="phone2"
                      type="tel"
                      value={formData.phone2}
                      onChange={(e) => handleInputChange("phone2", e.target.value)}
                      placeholder="+90 (216) 555-0124"
                    />
                  </div>

                  {/* E-posta */}
                  <div className="space-y-2">
                    <Label htmlFor="email">
                      <Mail className="h-4 w-4 inline mr-2" />
                      E-posta
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      placeholder="info@example.com"
                      className={cn(errors.email && "border-red-500")}
                    />
                    {errors.email && (
                      <p className="text-sm text-red-500">{errors.email}</p>
                    )}
                  </div>

                  {/* Website */}
                  <div className="space-y-2">
                    <Label htmlFor="website">
                      <Globe className="h-4 w-4 inline mr-2" />
                      Website
                    </Label>
                    <Input
                      id="website"
                      type="url"
                      value={formData.website}
                      onChange={(e) => handleInputChange("website", e.target.value)}
                      placeholder="https://example.com"
                    />
                  </div>
                </div>

                <Separator />

                {/* Adres Bilgileri */}
                <div className="space-y-4">
                  <h3 className="font-medium flex items-center">
                    <MapPin className="h-4 w-4 mr-2" />
                    Adres Bilgileri
                  </h3>
                  
                  <div className="space-y-2">
                    <Label htmlFor="address">Adres</Label>
                    <Textarea
                      id="address"
                      value={formData.address}
                      onChange={(e) => handleInputChange("address", e.target.value)}
                      placeholder="Cadde, sokak, bina no..."
                      rows={3}
                    />
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <Label htmlFor="city">İl</Label>
                      <Input
                        id="city"
                        value={formData.city}
                        onChange={(e) => handleInputChange("city", e.target.value)}
                        placeholder="İstanbul"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="district">İlçe</Label>
                      <Input
                        id="district"
                        value={formData.district}
                        onChange={(e) => handleInputChange("district", e.target.value)}
                        placeholder="Kadıköy"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="postalCode">Posta Kodu</Label>
                      <Input
                        id="postalCode"
                        value={formData.postalCode}
                        onChange={(e) => handleInputChange("postalCode", e.target.value)}
                        placeholder="34700"
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Yetkili Bilgileri */}
                <div className="space-y-4">
                  <h3 className="font-medium flex items-center">
                    <User className="h-4 w-4 mr-2" />
                    Yetkili Kişi Bilgileri
                  </h3>
                  
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="contactPerson">Yetkili Adı</Label>
                      <Input
                        id="contactPerson"
                        value={formData.contactPerson}
                        onChange={(e) => handleInputChange("contactPerson", e.target.value)}
                        placeholder="Ad Soyad"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="contactTitle">Ünvan</Label>
                      <Input
                        id="contactTitle"
                        value={formData.contactTitle}
                        onChange={(e) => handleInputChange("contactTitle", e.target.value)}
                        placeholder="Satın Alma Müdürü"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="contactPhone">Telefon</Label>
                      <Input
                        id="contactPhone"
                        type="tel"
                        value={formData.contactPhone}
                        onChange={(e) => handleInputChange("contactPhone", e.target.value)}
                        placeholder="+90 (555) 123-4567"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="contactEmail">E-posta</Label>
                      <Input
                        id="contactEmail"
                        type="email"
                        value={formData.contactEmail}
                        onChange={(e) => handleInputChange("contactEmail", e.target.value)}
                        placeholder="yetkili@example.com"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Mali Bilgiler */}
          <TabsContent value="financial">
            <Card>
              <CardHeader>
                <CardTitle>Mali Bilgiler</CardTitle>
                <CardDescription>
                  Kredi limiti ve ödeme koşullarını belirleyin
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  {/* Para Birimi */}
                  <div className="space-y-2">
                    <Label htmlFor="currency">
                      <DollarSign className="h-4 w-4 inline mr-2" />
                      Para Birimi
                    </Label>
                    <Select
                      value={formData.currency}
                      onValueChange={(value) => handleInputChange("currency", value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {currencies.map((currency) => (
                          <SelectItem key={currency.value} value={currency.value}>
                            {currency.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Kredi Limiti */}
                  <div className="space-y-2">
                    <Label htmlFor="creditLimit">
                      <CreditCard className="h-4 w-4 inline mr-2" />
                      Kredi Limiti
                    </Label>
                    <Input
                      id="creditLimit"
                      type="number"
                      value={formData.creditLimit}
                      onChange={(e) => handleInputChange("creditLimit", parseFloat(e.target.value))}
                      placeholder="0"
                      min="0"
                    />
                  </div>

                  {/* Vade */}
                  <div className="space-y-2">
                    <Label htmlFor="paymentTerm">
                      <Calendar className="h-4 w-4 inline mr-2" />
                      Vade (Gün)
                    </Label>
                    <Input
                      id="paymentTerm"
                      type="number"
                      value={formData.paymentTerm}
                      onChange={(e) => handleInputChange("paymentTerm", parseInt(e.target.value))}
                      placeholder="30"
                      min="0"
                    />
                  </div>

                  {/* İskonto Oranı */}
                  <div className="space-y-2">
                    <Label htmlFor="discountRate">
                      <Shield className="h-4 w-4 inline mr-2" />
                      İskonto Oranı (%)
                    </Label>
                    <Input
                      id="discountRate"
                      type="number"
                      value={formData.discountRate}
                      onChange={(e) => handleInputChange("discountRate", parseFloat(e.target.value))}
                      placeholder="0"
                      min="0"
                      max="100"
                      step="0.01"
                    />
                  </div>
                </div>

                {/* Risk Analizi */}
                <div className="rounded-lg border bg-muted/50 p-4 space-y-3">
                  <h4 className="font-medium flex items-center">
                    <AlertCircle className="h-4 w-4 mr-2" />
                    Risk Değerlendirmesi
                  </h4>
                  <div className="grid gap-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Kredi Limiti:</span>
                      <span className="font-medium">
                        {currencies.find(c => c.value === formData.currency)?.symbol}
                        {formData.creditLimit.toLocaleString("tr-TR")}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Ödeme Vadesi:</span>
                      <span className="font-medium">{formData.paymentTerm} gün</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">İskonto Oranı:</span>
                      <span className="font-medium">%{formData.discountRate}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Banka Bilgileri */}
          <TabsContent value="bank">
            <Card>
              <CardHeader>
                <CardTitle>Banka Bilgileri</CardTitle>
                <CardDescription>
                  Banka hesap bilgilerini ekleyin
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="bankName">Banka Adı</Label>
                    <Input
                      id="bankName"
                      value={formData.bankName}
                      onChange={(e) => handleInputChange("bankName", e.target.value)}
                      placeholder="Örnek Bank"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bankBranch">Şube</Label>
                    <Input
                      id="bankBranch"
                      value={formData.bankBranch}
                      onChange={(e) => handleInputChange("bankBranch", e.target.value)}
                      placeholder="Kadıköy Şubesi"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="accountNumber">Hesap No</Label>
                    <Input
                      id="accountNumber"
                      value={formData.accountNumber}
                      onChange={(e) => handleInputChange("accountNumber", e.target.value)}
                      placeholder="1234567890"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="iban">IBAN</Label>
                    <Input
                      id="iban"
                      value={formData.iban}
                      onChange={(e) => handleInputChange("iban", e.target.value)}
                      placeholder="TR00 0000 0000 0000 0000 0000 00"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notlar */}
          <TabsContent value="notes">
            <Card>
              <CardHeader>
                <CardTitle>Notlar</CardTitle>
                <CardDescription>
                  Cari hesap hakkında ek notlar ekleyin
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="notes">
                    <FileText className="h-4 w-4 inline mr-2" />
                    Genel Notlar
                  </Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => handleInputChange("notes", e.target.value)}
                    placeholder="Bu alana cari hesap hakkında genel notlar girebilirsiniz..."
                    rows={4}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="internalNotes">
                    <Shield className="h-4 w-4 inline mr-2" />
                    Dahili Notlar (Gizli)
                  </Label>
                  <Textarea
                    id="internalNotes"
                    value={formData.internalNotes}
                    onChange={(e) => handleInputChange("internalNotes", e.target.value)}
                    placeholder="Bu alana sadece şirket içi personelin görebileceği notlar girebilirsiniz..."
                    rows={4}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </form>
    </div>
  )
}
