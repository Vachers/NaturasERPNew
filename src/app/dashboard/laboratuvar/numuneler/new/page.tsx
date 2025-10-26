"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { 
  TestTube,
  Package,
  ArrowLeft,
  Save,
  Plus,
  Calendar as CalendarIcon,
  MapPin,
  User,
  FileText,
  AlertTriangle,
  Info,
  Barcode,
  Thermometer,
  Weight,
  Clock,
  Building
} from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { tr } from "date-fns/locale"

interface SampleLocation {
  id: string
  name: string
  zone: string
  capacity: number
  temperature: string
  conditions: string[]
}

const mockLocations: SampleLocation[] = [
  {
    id: "LOC-001",
    name: "Lab Bölge A",
    zone: "Ana Laboratuvar",
    capacity: 150,
    temperature: "20-25°C",
    conditions: ["Kuru", "Karanlık", "İnert gaz"]
  },
  {
    id: "LOC-002",
    name: "Lab Bölge B", 
    zone: "Spektroskopi Lab",
    capacity: 80,
    temperature: "18-22°C",
    conditions: ["Titreşimsiz", "Kuru"]
  },
  {
    id: "LOC-003",
    name: "Lab Bölge C",
    zone: "Mikrobiyoloji Lab",
    capacity: 100,
    temperature: "4-8°C",
    conditions: ["Steril", "Soğuk"]
  },
  {
    id: "LOC-004",
    name: "Depo A",
    zone: "Genel Depo",
    capacity: 300,
    temperature: "15-30°C",
    conditions: ["Kuru", "Havalandırmalı"]
  }
]

interface Customer {
  id: string
  name: string
  code: string
  contact: string
  email: string
}

const mockCustomers: Customer[] = [
  {
    id: "CUST-001",
    name: "ABC Kimya Sanayi",
    code: "ABC-KIM",
    contact: "Ahmet Yılmaz",
    email: "ahmet@abckimya.com"
  },
  {
    id: "CUST-002",
    name: "XYZ Polimer Ltd.",
    code: "XYZ-POL",
    contact: "Fatma Kaya", 
    email: "fatma@xyzpolimer.com"
  },
  {
    id: "CUST-003",
    name: "DEF Plastik San.",
    code: "DEF-PLS",
    contact: "Mehmet Demir",
    email: "mehmet@defplastik.com"
  }
]

interface TestProtocol {
  id: string
  name: string
  methods: string[]
  estimatedTime: string
  cost: number
}

const mockProtocols: TestProtocol[] = [
  {
    id: "PROT-001",
    name: "Hammadde Standart Kontrol",
    methods: ["Yoğunluk", "pH", "Viskozite"],
    estimatedTime: "2-3 saat",
    cost: 450
  },
  {
    id: "PROT-002",
    name: "Bitmiş Ürün Validasyon",
    methods: ["FTIR", "DSC", "Mikrobiyoloji", "Yoğunluk"],
    estimatedTime: "2-3 gün",
    cost: 1200
  },
  {
    id: "PROT-003",
    name: "Hızlı Kalite Kontrolü",
    methods: ["pH", "Yoğunluk"],
    estimatedTime: "30-45 dakika",
    cost: 180
  }
]

export default function NewSamplePage() {
  const [sampleName, setSampleName] = useState("")
  const [sampleType, setSampleType] = useState("")
  const [batchNumber, setBatchNumber] = useState("")
  const [selectedCustomer, setSelectedCustomer] = useState("")
  const [selectedLocation, setSelectedLocation] = useState("")
  const [selectedProtocol, setSelectedProtocol] = useState("")
  const [receivedDate, setReceivedDate] = useState<Date>()
  const [expiryDate, setExpiryDate] = useState<Date>()
  const [sampleAmount, setSampleAmount] = useState("")
  const [sampleUnit, setSampleUnit] = useState("")
  const [description, setDescription] = useState("")
  const [specialConditions, setSpecialConditions] = useState("")
  const [isUrgent, setIsUrgent] = useState(false)
  const [requiresCertificate, setRequiresCertificate] = useState(false)
  const [storageTemp, setStorageTemp] = useState("")
  const [handlingNotes, setHandlingNotes] = useState("")

  const generateBatchNumber = () => {
    const date = new Date()
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
    setBatchNumber(`BTH-${year}${month}${day}-${random}`)
  }

  const selectedLocationData = mockLocations.find(loc => loc.id === selectedLocation)
  const selectedCustomerData = mockCustomers.find(cust => cust.id === selectedCustomer)
  const selectedProtocolData = mockProtocols.find(prot => prot.id === selectedProtocol)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/laboratuvar/numuneler">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Yeni Numune</h1>
            <p className="text-gray-600 mt-1">
              Laboratuvar analizi için yeni numune kaydı oluşturun
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={generateBatchNumber}>
            <Barcode className="h-4 w-4 mr-2" />
            Batch No Üret
          </Button>
          <Button>
            <Save className="h-4 w-4 mr-2" />
            Numuneyi Kaydet
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sample Form */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="basic" className="space-y-4">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="basic">Temel Bilgiler</TabsTrigger>
              <TabsTrigger value="details">Detaylar</TabsTrigger>
              <TabsTrigger value="storage">Depolama</TabsTrigger>
              <TabsTrigger value="testing">Test Planı</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-6">
              {/* Basic Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TestTube className="h-5 w-5" />
                    Temel Bilgiler
                  </CardTitle>
                  <CardDescription>
                    Numune için temel tanımlama bilgilerini girin
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="sampleName">Numune Adı</Label>
                      <Input 
                        id="sampleName"
                        value={sampleName}
                        onChange={(e) => setSampleName(e.target.value)}
                        placeholder="Numune adını girin..." 
                      />
                    </div>
                    <div>
                      <Label htmlFor="sampleType">Numune Tipi</Label>
                      <Select value={sampleType} onValueChange={setSampleType}>
                        <SelectTrigger>
                          <SelectValue placeholder="Tip seçin..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="hammadde">Hammadde</SelectItem>
                          <SelectItem value="urun">Bitmiş Ürün</SelectItem>
                          <SelectItem value="proses">Proses Kontrol</SelectItem>
                          <SelectItem value="kalite_kontrol">Kalite Kontrol</SelectItem>
                          <SelectItem value="arge">AR-GE Numunesi</SelectItem>
                          <SelectItem value="referans">Referans Standard</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="batchNumber">Batch Numarası</Label>
                      <div className="flex gap-2">
                        <Input 
                          id="batchNumber"
                          value={batchNumber}
                          onChange={(e) => setBatchNumber(e.target.value)}
                          placeholder="BTH-YYYYMMDD-XXX"
                        />
                        <Button variant="outline" size="icon" onClick={generateBatchNumber}>
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="customer">Müşteri</Label>
                      <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                        <SelectTrigger>
                          <SelectValue placeholder="Müşteri seçin..." />
                        </SelectTrigger>
                        <SelectContent>
                          {mockCustomers.map((customer) => (
                            <SelectItem key={customer.id} value={customer.id}>
                              {customer.name} ({customer.code})
                            </SelectItem>
                          ))}
                          <SelectItem value="internal">İç Numune</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="amount">Miktar</Label>
                      <Input 
                        id="amount"
                        value={sampleAmount}
                        onChange={(e) => setSampleAmount(e.target.value)}
                        placeholder="0.0"
                        type="number"
                      />
                    </div>
                    <div>
                      <Label htmlFor="unit">Birim</Label>
                      <Select value={sampleUnit} onValueChange={setSampleUnit}>
                        <SelectTrigger>
                          <SelectValue placeholder="Birim" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="kg">kg</SelectItem>
                          <SelectItem value="g">g</SelectItem>
                          <SelectItem value="mg">mg</SelectItem>
                          <SelectItem value="l">L</SelectItem>
                          <SelectItem value="ml">mL</SelectItem>
                          <SelectItem value="piece">Adet</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Alındı Tarihi</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-full justify-start text-left font-normal">
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {receivedDate ? format(receivedDate, "dd.MM.yyyy", { locale: tr }) : "Tarih seçin"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={receivedDate}
                            onSelect={setReceivedDate}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="description">Açıklama</Label>
                    <Textarea 
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Numune hakkında detaylı açıklama..."
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="details" className="space-y-6">
              {/* Detailed Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Info className="h-5 w-5" />
                    Detaylı Bilgiler
                  </CardTitle>
                  <CardDescription>
                    Numune için ek detay bilgilerini girin
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Son Kullanma Tarihi</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-full justify-start text-left font-normal">
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {expiryDate ? format(expiryDate, "dd.MM.yyyy", { locale: tr }) : "Tarih seçin"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={expiryDate}
                            onSelect={setExpiryDate}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div>
                      <Label htmlFor="storageTemp">Depolama Sıcaklığı</Label>
                      <Select value={storageTemp} onValueChange={setStorageTemp}>
                        <SelectTrigger>
                          <SelectValue placeholder="Sıcaklık seçin..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="room">Oda sıcaklığı (20-25°C)</SelectItem>
                          <SelectItem value="cool">Serin (15-20°C)</SelectItem>
                          <SelectItem value="cold">Soğuk (4-8°C)</SelectItem>
                          <SelectItem value="frozen">Donmuş (-18°C)</SelectItem>
                          <SelectItem value="ultra_cold">Ultra soğuk (-80°C)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="specialConditions">Özel Koşullar</Label>
                    <Textarea 
                      id="specialConditions"
                      value={specialConditions}
                      onChange={(e) => setSpecialConditions(e.target.value)}
                      placeholder="Numune için özel saklama veya kullanım koşulları..."
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="handlingNotes">Kullanım Notları</Label>
                    <Textarea 
                      id="handlingNotes"
                      value={handlingNotes}
                      onChange={(e) => setHandlingNotes(e.target.value)}
                      placeholder="Numune ile çalışırken dikkat edilmesi gerekenler..."
                      rows={3}
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Switch 
                        id="urgent" 
                        checked={isUrgent}
                        onCheckedChange={setIsUrgent}
                      />
                      <Label htmlFor="urgent">Acil Numune</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch 
                        id="certificate" 
                        checked={requiresCertificate}
                        onCheckedChange={setRequiresCertificate}
                      />
                      <Label htmlFor="certificate">Sertifika Gerekli</Label>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="storage" className="space-y-6">
              {/* Storage Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Depolama Bilgileri
                  </CardTitle>
                  <CardDescription>
                    Numune depolama lokasyonu ve koşullarını belirleyin
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="location">Depolama Lokasyonu</Label>
                    <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                      <SelectTrigger>
                        <SelectValue placeholder="Lokasyon seçin..." />
                      </SelectTrigger>
                      <SelectContent>
                        {mockLocations.map((location) => (
                          <SelectItem key={location.id} value={location.id}>
                            {location.name} - {location.zone}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedLocationData && (
                    <Card className="bg-gray-50 border-gray-200">
                      <CardContent className="pt-4">
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2">
                            <Building className="h-4 w-4 text-gray-500" />
                            <span className="font-medium">Bölge:</span>
                            <span>{selectedLocationData.zone}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Package className="h-4 w-4 text-gray-500" />
                            <span className="font-medium">Kapasite:</span>
                            <span>{selectedLocationData.capacity} numune</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Thermometer className="h-4 w-4 text-gray-500" />
                            <span className="font-medium">Sıcaklık:</span>
                            <span>{selectedLocationData.temperature}</span>
                          </div>
                          <div className="flex items-start gap-2">
                            <AlertTriangle className="h-4 w-4 text-gray-500 mt-0.5" />
                            <span className="font-medium">Koşullar:</span>
                            <div className="flex flex-wrap gap-1">
                              {selectedLocationData.conditions.map((condition, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {condition}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="testing" className="space-y-6">
              {/* Testing Protocol */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Test Protokolü
                  </CardTitle>
                  <CardDescription>
                    Numune için uygulanacak test protokolünü seçin
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="protocol">Test Protokolü</Label>
                    <Select value={selectedProtocol} onValueChange={setSelectedProtocol}>
                      <SelectTrigger>
                        <SelectValue placeholder="Protokol seçin..." />
                      </SelectTrigger>
                      <SelectContent>
                        {mockProtocols.map((protocol) => (
                          <SelectItem key={protocol.id} value={protocol.id}>
                            {protocol.name}
                          </SelectItem>
                        ))}
                        <SelectItem value="custom">Özel Protokol</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedProtocolData && (
                    <Card className="bg-blue-50 border-blue-200">
                      <CardContent className="pt-4">
                        <div className="space-y-3">
                          <div>
                            <h4 className="font-medium text-sm mb-2">Test Yöntemleri:</h4>
                            <div className="flex flex-wrap gap-1">
                              {selectedProtocolData.methods.map((method, index) => (
                                <Badge key={index} variant="default" className="text-xs">
                                  {method}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4 text-blue-600" />
                              <span className="font-medium">Süre:</span>
                              <span>{selectedProtocolData.estimatedTime}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Weight className="h-4 w-4 text-blue-600" />
                              <span className="font-medium">Maliyet:</span>
                              <span>₺{selectedProtocolData.cost}</span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Summary Panel */}
        <div className="space-y-6">
          {/* Sample Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TestTube className="h-5 w-5" />
                Numune Özeti
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm">
                {sampleName && (
                  <div className="flex justify-between">
                    <span>Ad:</span>
                    <span className="font-medium">{sampleName}</span>
                  </div>
                )}
                {sampleType && (
                  <div className="flex justify-between">
                    <span>Tip:</span>
                    <Badge variant="outline">{sampleType}</Badge>
                  </div>
                )}
                {batchNumber && (
                  <div className="flex justify-between">
                    <span>Batch:</span>
                    <span className="font-medium">{batchNumber}</span>
                  </div>
                )}
                {sampleAmount && sampleUnit && (
                  <div className="flex justify-between">
                    <span>Miktar:</span>
                    <span>{sampleAmount} {sampleUnit}</span>
                  </div>
                )}
                {receivedDate && (
                  <div className="flex justify-between">
                    <span>Alınma:</span>
                    <span>{format(receivedDate, "dd.MM.yyyy")}</span>
                  </div>
                )}
              </div>

              {isUrgent && (
                <div className="p-2 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center gap-2 text-red-700 text-sm">
                    <AlertTriangle className="h-4 w-4" />
                    <span className="font-medium">Acil Numune</span>
                  </div>
                </div>
              )}

              {requiresCertificate && (
                <div className="p-2 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center gap-2 text-blue-700 text-sm">
                    <FileText className="h-4 w-4" />
                    <span className="font-medium">Sertifika Gerekli</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Customer Info */}
          {selectedCustomerData && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <User className="h-5 w-5" />
                  Müşteri Bilgisi
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Firma:</span>
                  <span className="font-medium">{selectedCustomerData.name}</span>
                </div>
                <div className="flex justify-between">
                  <span>Kod:</span>
                  <span>{selectedCustomerData.code}</span>
                </div>
                <div className="flex justify-between">
                  <span>İletişim:</span>
                  <span>{selectedCustomerData.contact}</span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Location Info */}
          {selectedLocationData && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <MapPin className="h-5 w-5" />
                  Depolama Bilgisi
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Lokasyon:</span>
                  <span className="font-medium">{selectedLocationData.name}</span>
                </div>
                <div className="flex justify-between">
                  <span>Bölge:</span>
                  <span>{selectedLocationData.zone}</span>
                </div>
                <div className="flex justify-between">
                  <span>Sıcaklık:</span>
                  <span>{selectedLocationData.temperature}</span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Hızlı İşlemler</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" size="sm" className="w-full justify-start" onClick={generateBatchNumber}>
                <Barcode className="h-4 w-4 mr-2" />
                Yeni Batch No
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start">
                <Plus className="h-4 w-4 mr-2" />
                Test Ekle
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start">
                <FileText className="h-4 w-4 mr-2" />
                Etiket Yazdır
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}