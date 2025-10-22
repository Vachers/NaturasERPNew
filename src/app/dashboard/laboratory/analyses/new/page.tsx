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
import { 
  FlaskConical,
  TestTube,
  Microscope,
  TrendingUp,
  Plus,
  ArrowLeft,
  Calendar,
  Clock,
  User,
  Settings,
  FileText,
  AlertCircle,
  CheckCircle2
} from "lucide-react"
import Link from "next/link"

interface TestMethod {
  id: string
  name: string
  type: "fiziksel" | "kimyasal" | "mikrobiyolojik" | "spektroskopi"
  method: string
  estimatedDuration: number // minutes
  equipment: string[]
  description: string
}

interface Sample {
  id: string
  name: string
  batchNumber: string
  type: string
}

const mockTestMethods: TestMethod[] = [
  {
    id: "test-1",
    name: "Yoğunluk Testi",
    type: "fiziksel",
    method: "ASTM D792",
    estimatedDuration: 90,
    equipment: ["Pycnometer-01", "Pycnometer-02"],
    description: "Malzeme yoğunluğunu belirlemek için kullanılır"
  },
  {
    id: "test-2",
    name: "pH Değeri Ölçümü",
    type: "kimyasal",
    method: "ISO 976",
    estimatedDuration: 60,
    equipment: ["pH Meter-01", "pH Meter-02"],
    description: "Asitlik/bazlık seviyesini ölçer"
  },
  {
    id: "test-3",
    name: "FTIR Spektroskopi",
    type: "spektroskopi",
    method: "ASTM E1131",
    estimatedDuration: 120,
    equipment: ["FTIR-Spectrometer-01"],
    description: "Moleküler yapı analizi için infrared spektroskopi"
  },
  {
    id: "test-4",
    name: "Mikrobiyolojik Kontaminasyon",
    type: "mikrobiyolojik",
    method: "USP <61>",
    estimatedDuration: 1440, // 24 hours
    equipment: ["Incubator-01", "Incubator-02", "Laminar Flow"],
    description: "Mikroorganizma varlığını tespit eder"
  },
  {
    id: "test-5",
    name: "Viskozite Ölçümü",
    type: "fiziksel",
    method: "ASTM D445",
    estimatedDuration: 90,
    equipment: ["Viscometer-01", "Viscometer-02"],
    description: "Akışkanlık özelliklerini belirler"
  }
]

const mockSamples: Sample[] = [
  {
    id: "SMP-001",
    name: "Polimer Hammadde Batch A",
    batchNumber: "BTH-2024-001",
    type: "hammadde"
  },
  {
    id: "SMP-002", 
    name: "Bitmiş Ürün QC",
    batchNumber: "PRD-2024-025",
    type: "urun"
  },
  {
    id: "SMP-003",
    name: "Proses Kontrol Numunesi", 
    batchNumber: "PRC-2024-012",
    type: "proses"
  }
]

const mockAnalysts = [
  "Dr. Mehmet Yılmaz",
  "Dr. Fatma Kaya",
  "Dr. Ali Demir", 
  "Dr. Ayşe Özkan"
]

const getTestTypeIcon = (type: string) => {
  switch (type) {
    case "fiziksel": return <TestTube className="h-5 w-5 text-blue-600" />
    case "kimyasal": return <FlaskConical className="h-5 w-5 text-purple-600" />
    case "mikrobiyolojik": return <Microscope className="h-5 w-5 text-green-600" />
    case "spektroskopi": return <TrendingUp className="h-5 w-5 text-orange-600" />
    default: return <TestTube className="h-5 w-5 text-gray-600" />
  }
}

const getTestTypeBadge = (type: string) => {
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
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[type as keyof typeof colors]}`}>
      {labels[type as keyof typeof labels] || type}
    </span>
  )
}

export default function NewAnalysisPage() {
  const [activeTab, setActiveTab] = useState("test-selection")
  const [selectedSample, setSelectedSample] = useState<string>("")
  const [selectedTest, setSelectedTest] = useState<string>("")
  const [selectedAnalyst, setSelectedAnalyst] = useState<string>("")
  const [selectedEquipment, setSelectedEquipment] = useState<string>("")
  const [priority, setPriority] = useState<string>("normal")
  const [specification, setSpecification] = useState<string>("")
  const [remarks, setRemarks] = useState<string>("")
  const [scheduledStart, setScheduledStart] = useState<string>("")

  const selectedTestMethod = mockTestMethods.find(t => t.id === selectedTest)
  const selectedSampleInfo = mockSamples.find(s => s.id === selectedSample)

  const handleSubmit = () => {
    // Here you would normally send the data to an API
    console.log({
      sample: selectedSample,
      test: selectedTest,
      analyst: selectedAnalyst,
      equipment: selectedEquipment,
      priority,
      specification,
      remarks,
      scheduledStart
    })
    
    // Show success message and redirect
    alert("Analiz başarıyla oluşturuldu!")
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/laboratory/analyses">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Geri
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Yeni Analiz</h1>
            <p className="text-gray-600 mt-1">
              Test analizi oluşturun ve parametrelerini belirleyin
            </p>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="test-selection">Test Seçimi</TabsTrigger>
          <TabsTrigger value="sample-info">Numune Bilgileri</TabsTrigger>
          <TabsTrigger value="parameters">Parametreler</TabsTrigger>
          <TabsTrigger value="review">Özet</TabsTrigger>
        </TabsList>

        {/* Test Selection Tab */}
        <TabsContent value="test-selection" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Test Metodu Seçimi</CardTitle>
              <CardDescription>
                Gerçekleştirmek istediğiniz test metodunu seçin
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {mockTestMethods.map((test) => (
                  <Card 
                    key={test.id}
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      selectedTest === test.id ? 'ring-2 ring-blue-500 bg-blue-50' : ''
                    }`}
                    onClick={() => setSelectedTest(test.id)}
                  >
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-3">
                        {getTestTypeIcon(test.type)}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold">{test.name}</h3>
                            {getTestTypeBadge(test.type)}
                          </div>
                          <div className="space-y-2 text-sm text-gray-600">
                            <div>
                              <span className="font-medium">Metod:</span> {test.method}
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                {test.estimatedDuration > 60 ? 
                                  `${Math.round(test.estimatedDuration / 60)} saat` : 
                                  `${test.estimatedDuration} dakika`
                                }
                              </div>
                              <div className="flex items-center gap-1">
                                <Settings className="h-4 w-4" />
                                {test.equipment.length} cihaz
                              </div>
                            </div>
                            <p className="text-xs">{test.description}</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sample Information Tab */}
        <TabsContent value="sample-info" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Numune Seçimi</CardTitle>
              <CardDescription>
                Test edilecek numune ile analiz sorumlusunu belirleyin
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="sample">Numune Seçimi</Label>
                    <Select value={selectedSample} onValueChange={setSelectedSample}>
                      <SelectTrigger>
                        <SelectValue placeholder="Numune seçin..." />
                      </SelectTrigger>
                      <SelectContent>
                        {mockSamples.map(sample => (
                          <SelectItem key={sample.id} value={sample.id}>
                            {sample.name} ({sample.batchNumber})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedSampleInfo && (
                    <Card className="bg-gray-50">
                      <CardContent className="pt-4">
                        <div className="space-y-2 text-sm">
                          <div>
                            <span className="font-medium">Batch:</span> {selectedSampleInfo.batchNumber}
                          </div>
                          <div>
                            <span className="font-medium">Tip:</span> {selectedSampleInfo.type}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="analyst">Analist</Label>
                    <Select value={selectedAnalyst} onValueChange={setSelectedAnalyst}>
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

                  {selectedTestMethod && (
                    <div>
                      <Label htmlFor="equipment">Cihaz</Label>
                      <Select value={selectedEquipment} onValueChange={setSelectedEquipment}>
                        <SelectTrigger>
                          <SelectValue placeholder="Cihaz seçin..." />
                        </SelectTrigger>
                        <SelectContent>
                          {selectedTestMethod.equipment.map(equipment => (
                            <SelectItem key={equipment} value={equipment}>
                              {equipment}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Parameters Tab */}
        <TabsContent value="parameters" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Test Parametreleri</CardTitle>
              <CardDescription>
                Test spesifikasyonlarını ve öncelik seviyesini belirleyin
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="priority">Öncelik</Label>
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

                  <div>
                    <Label htmlFor="scheduled-start">Planlanan Başlangıç</Label>
                    <Input
                      id="scheduled-start"
                      type="datetime-local"
                      value={scheduledStart}
                      onChange={(e) => setScheduledStart(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="specification">Spesifikasyon</Label>
                    <Input
                      id="specification"
                      placeholder="Örn: 0.92-0.98 g/cm³"
                      value={specification}
                      onChange={(e) => setSpecification(e.target.value)}
                    />
                  </div>

                  {selectedTestMethod && (
                    <Card className="bg-blue-50">
                      <CardContent className="pt-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Clock className="h-4 w-4 text-blue-600" />
                          <span className="font-medium text-blue-900">Tahmini Süre</span>
                        </div>
                        <p className="text-sm text-blue-800">
                          {selectedTestMethod.estimatedDuration > 60 ? 
                            `${Math.round(selectedTestMethod.estimatedDuration / 60)} saat` : 
                            `${selectedTestMethod.estimatedDuration} dakika`
                          }
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="remarks">Özel Notlar</Label>
                <Textarea
                  id="remarks"
                  placeholder="Analiz ile ilgili özel talimatlar veya notlar..."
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
              <CardTitle>Analiz Özeti</CardTitle>
              <CardDescription>
                Oluşturulacak analizin detaylarını kontrol edin
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {selectedTestMethod && selectedSampleInfo && selectedAnalyst ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="bg-gray-50">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg">Test Bilgileri</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <span className="font-medium">Test:</span> {selectedTestMethod.name}
                        </div>
                        <div>
                          <span className="font-medium">Metod:</span> {selectedTestMethod.method}
                        </div>
                        <div>
                          <span className="font-medium">Tip:</span> {getTestTypeBadge(selectedTestMethod.type)}
                        </div>
                        <div>
                          <span className="font-medium">Süre:</span> {
                            selectedTestMethod.estimatedDuration > 60 ? 
                              `${Math.round(selectedTestMethod.estimatedDuration / 60)} saat` : 
                              `${selectedTestMethod.estimatedDuration} dakika`
                          }
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-gray-50">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg">Numune Bilgileri</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <span className="font-medium">Numune:</span> {selectedSampleInfo.name}
                        </div>
                        <div>
                          <span className="font-medium">Batch:</span> {selectedSampleInfo.batchNumber}
                        </div>
                        <div>
                          <span className="font-medium">Analist:</span> {selectedAnalyst}
                        </div>
                        {selectedEquipment && (
                          <div>
                            <span className="font-medium">Cihaz:</span> {selectedEquipment}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>

                  <Card className="bg-gray-50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">Parametreler</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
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
                      {specification && (
                        <div>
                          <span className="font-medium">Spesifikasyon:</span> {specification}
                        </div>
                      )}
                      {scheduledStart && (
                        <div>
                          <span className="font-medium">Planlanan Başlangıç:</span> {
                            new Date(scheduledStart).toLocaleString('tr-TR')
                          }
                        </div>
                      )}
                      {remarks && (
                        <div>
                          <span className="font-medium">Notlar:</span>
                          <p className="mt-1 text-sm text-gray-600">{remarks}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <div className="flex items-center gap-4 pt-4 border-t">
                    <Button onClick={handleSubmit} className="flex-1">
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Analizi Oluştur
                    </Button>
                    <Link href="/dashboard/laboratuvar/analizler">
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
                        <p className="text-sm text-yellow-800">
                          Analizi oluşturmak için tüm sekmeleri tamamlayın.
                        </p>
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