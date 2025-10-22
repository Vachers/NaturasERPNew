"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"
import { 
  TestTube,
  Package,
  User,
  MapPin,
  Calendar,
  Thermometer,
  Droplets,
  ArrowLeft,
  Plus,
  CheckCircle2,
  AlertCircle,
  Building2,
  FileText,
  Clock,
  Scale
} from "lucide-react"
import Link from "next/link"

interface TestRequest {
  id: string
  name: string
  category: "fiziksel" | "kimyasal" | "mikrobiyolojik" | "spektroskopi"
  estimatedDuration: number // minutes
  required: boolean
}

const mockTestRequests: TestRequest[] = [
  {
    id: "test-1",
    name: "Yoğunluk Testi",
    category: "fiziksel",
    estimatedDuration: 90,
    required: false
  },
  {
    id: "test-2",
    name: "pH Değeri Ölçümü",
    category: "kimyasal",
    estimatedDuration: 60,
    required: true
  },
  {
    id: "test-3",
    name: "FTIR Spektroskopi",
    category: "spektroskopi",
    estimatedDuration: 120,
    required: false
  },
  {
    id: "test-4",
    name: "Mikrobiyolojik Kontaminasyon",
    category: "mikrobiyolojik",
    estimatedDuration: 1440,
    required: false
  },
  {
    id: "test-5",
    name: "Viskozite Ölçümü",
    category: "fiziksel",
    estimatedDuration: 90,
    required: false
  },
  {
    id: "test-6",
    name: "Nem Analizi",
    category: "kimyasal",
    estimatedDuration: 180,
    required: false
  },
  {
    id: "test-7",
    name: "NMR Spektroskopi",
    category: "spektroskopi",
    estimatedDuration: 240,
    required: false
  },
  {
    id: "test-8",
    name: "GC-MS Analizi",
    category: "kimyasal",
    estimatedDuration: 300,
    required: false
  }
]

const mockCustomers = [
  "ABC Kimya Sanayi",
  "XYZ Sanayi A.Ş.",
  "DEF Teknoloji",
  "Petro Kimya Ltd.",
  "Global Polymer Co."
]

const mockSuppliers = [
  "PetroKimya Ltd.",
  "Hammadde Tedarik A.Ş.",
  "Kimya Sanayi Ltd.",
  "İthalat İhracat Co.",
  "Uluslararası Kimya"
]

const mockAnalysts = [
  "Dr. Mehmet Yılmaz",
  "Dr. Fatma Kaya",
  "Dr. Ali Demir",
  "Dr. Ayşe Özkan",
  "Dr. Cemil Arslan"
]

const storageLocations = [
  "Lab Bölge A - Raf 1",
  "Lab Bölge A - Raf 2",
  "Lab Bölge B - Raf 1",
  "Lab Bölge B - Raf 2",
  "Lab Bölge B - Raf 3",
  "Lab Bölge C - Raf 1",
  "Karantina Bölgesi",
  "Soğuk Hava Deposu",
  "Buzdolabı (+4°C)"
]

const getTestCategoryBadge = (category: string) => {
  const colors = {
    fiziksel: "bg-blue-100 text-blue-800",
    kimyasal: "bg-purple-100 text-purple-800",
    mikrobiyolojik: "bg-green-100 text-green-800",
    spektroskopi: "bg-orange-100 text-orange-800"
  }
  
  const labels = {
    fiziksel: "Fiziksel",
    kimyasal: "Kimyasal",
    mikrobiyolojik: "Mikrobiyolojik",
    spektroskopi: "Spektroskopi"
  }
  
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[category as keyof typeof colors]}`}>
      {labels[category as keyof typeof labels] || category}
    </span>
  )
}

export default function NewSamplePage() {
  const [activeTab, setActiveTab] = useState("basic-info")
  
  // Basic Info State
  const [sampleName, setSampleName] = useState("")
  const [sampleType, setSampleType] = useState("")
  const [batchNumber, setBatchNumber] = useState("")
  const [customer, setCustomer] = useState("")
  const [supplier, setSupplier] = useState("")
  const [priority, setPriority] = useState("normal")
  
  // Physical Properties State
  const [quantity, setQuantity] = useState("")
  const [unit, setUnit] = useState("kg")
  const [temperature, setTemperature] = useState("23")
  const [humidity, setHumidity] = useState("45")
  const [sampleCondition, setSampleCondition] = useState("good")
  const [storageLocation, setStorageLocation] = useState("")
  const [storageConditions, setStorageConditions] = useState("")
  
  // Test Requests State
  const [selectedTests, setSelectedTests] = useState<string[]>([])
  const [assignedAnalyst, setAssignedAnalyst] = useState("")
  const [retentionPeriod, setRetentionPeriod] = useState("90")
  
  // Additional Info State
  const [remarks, setRemarks] = useState("")
  const [urgentReason, setUrgentReason] = useState("")

  const handleTestToggle = (testId: string) => {
    setSelectedTests(prev => 
      prev.includes(testId) 
        ? prev.filter(id => id !== testId)
        : [...prev, testId]
    )
  }

  const selectedTestsDetails = mockTestRequests.filter(test => selectedTests.includes(test.id))
  const totalEstimatedTime = selectedTestsDetails.reduce((acc, test) => acc + test.estimatedDuration, 0)
  const requiredTests = mockTestRequests.filter(test => test.required)
  const allRequiredSelected = requiredTests.every(test => selectedTests.includes(test.id))

  const handleSubmit = () => {
    // Here you would normally send the data to an API
    const sampleData = {
      sampleName,
      sampleType,
      batchNumber,
      customer,
      supplier,
      priority,
      quantity,
      unit,
      temperature,
      humidity,
      sampleCondition,
      storageLocation,
      storageConditions,
      selectedTests,
      assignedAnalyst,
      retentionPeriod,
      remarks,
      urgentReason
    }
    
    console.log('Sample Data:', sampleData)
    alert("Numune başarıyla kaydedildi!")
  }

  const isFormValid = sampleName && sampleType && batchNumber && storageLocation && selectedTests.length > 0 && allRequiredSelected

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/laboratory/samples">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Geri
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Yeni Numune Kaydı</h1>
            <p className="text-gray-600 mt-1">
              Laboratuvar numunesi bilgilerini girin ve test taleplerini belirleyin
            </p>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="basic-info">Temel Bilgiler</TabsTrigger>
          <TabsTrigger value="physical-properties">Fiziksel Özellikler</TabsTrigger>
          <TabsTrigger value="test-requests">Test Talepleri</TabsTrigger>
          <TabsTrigger value="review">Özet</TabsTrigger>
        </TabsList>

        {/* Basic Info Tab */}
        <TabsContent value="basic-info" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Numune Temel Bilgileri</CardTitle>
              <CardDescription>
                Numune hakkında temel bilgileri girin
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="sampleName">Numune Adı *</Label>
                    <Input
                      id="sampleName"
                      placeholder="Numune adını girin..."
                      value={sampleName}
                      onChange={(e) => setSampleName(e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="sampleType">Numune Tipi *</Label>
                    <Select value={sampleType} onValueChange={setSampleType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Tip seçin..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="hammadde">Hammadde</SelectItem>
                        <SelectItem value="urun">Bitmiş Ürün</SelectItem>
                        <SelectItem value="proses">Proses Kontrol</SelectItem>
                        <SelectItem value="kalite_kontrol">Kalite Kontrol</SelectItem>
                        <SelectItem value="musteri_numune">Müşteri Numunesi</SelectItem>
                        <SelectItem value="iade">İade Numunesi</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="batchNumber">Batch Numarası *</Label>
                    <Input
                      id="batchNumber"
                      placeholder="BTH-2024-XXX"
                      value={batchNumber}
                      onChange={(e) => setBatchNumber(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="customer">Müşteri</Label>
                    <Select value={customer} onValueChange={setCustomer}>
                      <SelectTrigger>
                        <SelectValue placeholder="Müşteri seçin..." />
                      </SelectTrigger>
                      <SelectContent>
                        {mockCustomers.map(cust => (
                          <SelectItem key={cust} value={cust}>{cust}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="supplier">Tedarikçi</Label>
                    <Select value={supplier} onValueChange={setSupplier}>
                      <SelectTrigger>
                        <SelectValue placeholder="Tedarikçi seçin..." />
                      </SelectTrigger>
                      <SelectContent>
                        {mockSuppliers.map(supp => (
                          <SelectItem key={supp} value={supp}>{supp}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="priority">Öncelik Seviyesi</Label>
                    <Select value={priority} onValueChange={setPriority}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Düşük</SelectItem>
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="high">Yüksek</SelectItem>
                        <SelectItem value="urgent">Acil</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {priority === "urgent" && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <Label htmlFor="urgentReason" className="text-red-900 font-medium">
                    Aciliyet Nedeni
                  </Label>
                  <Textarea
                    id="urgentReason"
                    placeholder="Neden bu numune acil öncelikte işlenmeli?"
                    value={urgentReason}
                    onChange={(e) => setUrgentReason(e.target.value)}
                    className="mt-2 border-red-300 focus:border-red-500"
                    rows={3}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Physical Properties Tab */}
        <TabsContent value="physical-properties" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Fiziksel Özellikler ve Saklama</CardTitle>
              <CardDescription>
                Numune miktarı, koşulları ve saklama bilgilerini girin
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <Label htmlFor="quantity">Miktar</Label>
                      <Input
                        id="quantity"
                        type="number"
                        placeholder="0"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                      />
                    </div>
                    <div className="w-24">
                      <Label htmlFor="unit">Birim</Label>
                      <Select value={unit} onValueChange={setUnit}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="kg">kg</SelectItem>
                          <SelectItem value="g">g</SelectItem>
                          <SelectItem value="L">L</SelectItem>
                          <SelectItem value="ml">ml</SelectItem>
                          <SelectItem value="adet">adet</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="temperature" className="flex items-center gap-2">
                        <Thermometer className="h-4 w-4" />
                        Sıcaklık (°C)
                      </Label>
                      <Input
                        id="temperature"
                        type="number"
                        value={temperature}
                        onChange={(e) => setTemperature(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="humidity" className="flex items-center gap-2">
                        <Droplets className="h-4 w-4" />
                        Nem (%)
                      </Label>
                      <Input
                        id="humidity"
                        type="number"
                        value={humidity}
                        onChange={(e) => setHumidity(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="sampleCondition">Numune Durumu</Label>
                    <Select value={sampleCondition} onValueChange={setSampleCondition}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="good">İyi</SelectItem>
                        <SelectItem value="damaged">Hasarlı</SelectItem>
                        <SelectItem value="contaminated">Kontamine</SelectItem>
                        <SelectItem value="expired">Süresi Geçmiş</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="storageLocation">Saklama Yeri *</Label>
                    <Select value={storageLocation} onValueChange={setStorageLocation}>
                      <SelectTrigger>
                        <SelectValue placeholder="Konum seçin..." />
                      </SelectTrigger>
                      <SelectContent>
                        {storageLocations.map(location => (
                          <SelectItem key={location} value={location}>
                            {location}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="storageConditions">Saklama Koşulları</Label>
                    <Textarea
                      id="storageConditions"
                      placeholder="Özel saklama talimatları..."
                      value={storageConditions}
                      onChange={(e) => setStorageConditions(e.target.value)}
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="retentionPeriod">Saklama Süresi (gün)</Label>
                    <Input
                      id="retentionPeriod"
                      type="number"
                      value={retentionPeriod}
                      onChange={(e) => setRetentionPeriod(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Test Requests Tab */}
        <TabsContent value="test-requests" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Test Talepleri</CardTitle>
              <CardDescription>
                Numune üzerinde gerçekleştirilecek testleri seçin
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="assignedAnalyst">Sorumlu Analist</Label>
                  <Select value={assignedAnalyst} onValueChange={setAssignedAnalyst}>
                    <SelectTrigger>
                      <SelectValue placeholder="Analist seçin..." />
                    </SelectTrigger>
                    <SelectContent>
                      {mockAnalysts.map(analyst => (
                        <SelectItem key={analyst} value={analyst}>
                          {analyst}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {totalEstimatedTime > 0 && (
                  <Card className="bg-blue-50 border-blue-200">
                    <CardContent className="pt-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Clock className="h-4 w-4 text-blue-600" />
                        <span className="font-medium text-blue-900">Tahmini Toplam Süre</span>
                      </div>
                      <p className="text-blue-800">
                        {totalEstimatedTime > 60 
                          ? `${Math.round(totalEstimatedTime / 60)} saat` 
                          : `${totalEstimatedTime} dakika`}
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>

              {!allRequiredSelected && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-yellow-900">Zorunlu Testler</p>
                    <p className="text-yellow-800 text-sm">
                      Kırmızı yıldızlı (*) testler zorunludur ve seçilmelidir.
                    </p>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Mevcut Testler</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {mockTestRequests.map((test) => (
                    <Card key={test.id} className={`cursor-pointer transition-all ${
                      selectedTests.includes(test.id) ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:shadow-md'
                    }`}>
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3 flex-1">
                            <Checkbox
                              checked={selectedTests.includes(test.id)}
                              onCheckedChange={() => handleTestToggle(test.id)}
                              disabled={test.required}
                            />
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h5 className="font-medium">
                                  {test.name}
                                  {test.required && <span className="text-red-500">*</span>}
                                </h5>
                                {getTestCategoryBadge(test.category)}
                              </div>
                              <div className="text-sm text-gray-600">
                                <div className="flex items-center gap-4">
                                  <div className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {test.estimatedDuration > 60 
                                      ? `${Math.round(test.estimatedDuration / 60)} saat`
                                      : `${test.estimatedDuration} dakika`}
                                  </div>
                                  {test.required && (
                                    <Badge variant="destructive" className="text-xs">
                                      Zorunlu
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="remarks">Özel Notlar</Label>
                <Textarea
                  id="remarks"
                  placeholder="Test gereksinimleri, özel talimatlar veya notlar..."
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Review Tab */}
        <TabsContent value="review" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Numune Özeti</CardTitle>
              <CardDescription>
                Kaydedilecek numune bilgilerini kontrol edin
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {isFormValid ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="bg-gray-50">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <TestTube className="h-5 w-5" />
                          Temel Bilgiler
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3 text-sm">
                        <div><span className="font-medium">Numune:</span> {sampleName}</div>
                        <div><span className="font-medium">Tip:</span> {sampleType}</div>
                        <div><span className="font-medium">Batch:</span> {batchNumber}</div>
                        {customer && <div><span className="font-medium">Müşteri:</span> {customer}</div>}
                        {supplier && <div><span className="font-medium">Tedarikçi:</span> {supplier}</div>}
                        <div>
                          <span className="font-medium">Öncelik:</span>
                          <Badge className="ml-2" variant={
                            priority === 'urgent' ? 'destructive' :
                            priority === 'high' ? 'secondary' : 'outline'
                          }>
                            {priority === 'urgent' ? 'Acil' :
                             priority === 'high' ? 'Yüksek' :
                             priority === 'normal' ? 'Normal' : 'Düşük'}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-gray-50">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Package className="h-5 w-5" />
                          Fiziksel Özellikler
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3 text-sm">
                        <div><span className="font-medium">Miktar:</span> {quantity} {unit}</div>
                        <div><span className="font-medium">Sıcaklık:</span> {temperature}°C</div>
                        <div><span className="font-medium">Nem:</span> {humidity}%</div>
                        <div><span className="font-medium">Durum:</span> {sampleCondition}</div>
                        <div><span className="font-medium">Saklama:</span> {storageLocation}</div>
                        <div><span className="font-medium">Saklama Süresi:</span> {retentionPeriod} gün</div>
                      </CardContent>
                    </Card>
                  </div>

                  <Card className="bg-gray-50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <FileText className="h-5 w-5" />
                        Test Talepleri ({selectedTests.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {selectedTestsDetails.map((test) => (
                          <div key={test.id} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                            <div>
                              <span className="font-medium">{test.name}</span>
                              {test.required && <span className="text-red-500 ml-1">*</span>}
                            </div>
                            <div className="text-sm text-gray-600">
                              {test.estimatedDuration > 60 
                                ? `${Math.round(test.estimatedDuration / 60)}h`
                                : `${test.estimatedDuration}dk`}
                            </div>
                          </div>
                        ))}
                      </div>
                      {assignedAnalyst && (
                        <div className="mt-4 pt-4 border-t">
                          <span className="font-medium">Sorumlu Analist:</span> {assignedAnalyst}
                        </div>
                      )}
                      <div className="mt-2">
                        <span className="font-medium">Toplam Tahmini Süre:</span> {
                          totalEstimatedTime > 60 
                            ? `${Math.round(totalEstimatedTime / 60)} saat`
                            : `${totalEstimatedTime} dakika`
                        }
                      </div>
                    </CardContent>
                  </Card>

                  <div className="flex items-center gap-4 pt-4 border-t">
                    <Button onClick={handleSubmit} className="flex-1">
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Numune Kaydını Tamamla
                    </Button>
                    <Link href="/dashboard/laboratory/samples">
                      <Button variant="outline">
                        İptal
                      </Button>
                    </Link>
                  </div>
                </div>
              ) : (
                <Card className="bg-yellow-50 border-yellow-200">
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <AlertCircle className="h-5 w-5 text-yellow-600" />
                      <div>
                        <p className="font-medium text-yellow-900">Eksik Bilgiler</p>
                        <p className="text-sm text-yellow-800 mt-1">
                          Numune kaydını tamamlamak için aşağıdaki bilgiler gerekli:
                        </p>
                        <ul className="list-disc list-inside text-sm text-yellow-800 mt-2 space-y-1">
                          {!sampleName && <li>Numune adı</li>}
                          {!sampleType && <li>Numune tipi</li>}
                          {!batchNumber && <li>Batch numarası</li>}
                          {!storageLocation && <li>Saklama yeri</li>}
                          {selectedTests.length === 0 && <li>En az bir test seçimi</li>}
                          {!allRequiredSelected && <li>Tüm zorunlu testlerin seçimi</li>}
                        </ul>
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
  )
}