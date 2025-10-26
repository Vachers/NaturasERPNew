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
import { Separator } from "@/components/ui/separator"
import { 
  FlaskConical,
  TestTube,
  Microscope,
  Plus,
  Save,
  ArrowLeft,
  Calendar,
  User,
  Clock,
  AlertTriangle,
  Info,
  Settings,
  FileText,
  Target,
  Zap,
  TrendingUp
} from "lucide-react"
import Link from "next/link"

interface TestMethod {
  id: string
  name: string
  category: "fiziksel" | "kimyasal" | "mikrobiyolojik" | "spektroskopi"
  duration: string
  equipment: string
  standards: string[]
  complexity: "basit" | "orta" | "karmaşık"
}

interface AnalysisTemplate {
  id: string
  name: string
  description: string
  methods: string[]
  estimatedTime: string
  priority: "low" | "normal" | "high" | "urgent"
}

const mockTestMethods: TestMethod[] = [
  {
    id: "TEST-001",
    name: "Yoğunluk Testi",
    category: "fiziksel",
    duration: "30 dakika",
    equipment: "Yoğunluk Ölçer",
    standards: ["ASTM D792", "ISO 1183"],
    complexity: "basit"
  },
  {
    id: "TEST-002", 
    name: "pH Değeri Ölçümü",
    category: "kimyasal",
    duration: "15 dakika",
    equipment: "pH Metre",
    standards: ["ASTM E70", "ISO 10523"],
    complexity: "basit"
  },
  {
    id: "TEST-003",
    name: "FTIR Spektroskopi",
    category: "spektroskopi",
    duration: "45 dakika", 
    equipment: "FTIR Spektrometresi",
    standards: ["ASTM E1131", "ISO 11844"],
    complexity: "karmaşık"
  },
  {
    id: "TEST-004",
    name: "Mikrobiyolojik Kontaminasyon",
    category: "mikrobiyolojik",
    duration: "72 saat",
    equipment: "İnkübatör, Mikroskop",
    standards: ["USP 71", "EP 2.6.12"],
    complexity: "karmaşık"
  },
  {
    id: "TEST-005",
    name: "Viskozite Ölçümü",
    category: "fiziksel",
    duration: "20 dakika",
    equipment: "Viskozimetre",
    standards: ["ASTM D445", "ISO 3104"],
    complexity: "orta"
  },
  {
    id: "TEST-006",
    name: "DSC Analizi",
    category: "fiziksel",
    duration: "60 dakika",
    equipment: "DSC Cihazı",
    standards: ["ASTM D3418", "ISO 11357"],
    complexity: "karmaşık"
  }
]

const mockAnalysisTemplates: AnalysisTemplate[] = [
  {
    id: "TEMP-001",
    name: "Hammadde Kalite Kontrolü",
    description: "Standart hammadde kabul testleri",
    methods: ["TEST-001", "TEST-002", "TEST-005"],
    estimatedTime: "2 saat",
    priority: "normal"
  },
  {
    id: "TEMP-002", 
    name: "Bitmiş Ürün Validasyonu",
    description: "Final ürün kalite onay testleri",
    methods: ["TEST-001", "TEST-003", "TEST-004", "TEST-006"],
    estimatedTime: "3 gün",
    priority: "high"
  },
  {
    id: "TEMP-003",
    name: "Hızlı Tarama",
    description: "Acil durum için hızlı kontrol testleri",
    methods: ["TEST-001", "TEST-002"],
    estimatedTime: "45 dakika",
    priority: "urgent"
  }
]

const getMethodIcon = (category: string) => {
  switch (category) {
    case "fiziksel": return <TestTube className="h-4 w-4 text-blue-600" />
    case "kimyasal": return <FlaskConical className="h-4 w-4 text-purple-600" />
    case "mikrobiyolojik": return <Microscope className="h-4 w-4 text-green-600" />
    case "spektroskopi": return <TrendingUp className="h-4 w-4 text-orange-600" />
    default: return <TestTube className="h-4 w-4 text-gray-600" />
  }
}

const getCategoryBadge = (category: string) => {
  const variants = {
    fiziksel: "default",
    kimyasal: "secondary", 
    mikrobiyolojik: "outline",
    spektroskopi: "destructive"
  } as const
  
  const labels = {
    fiziksel: "Fiziksel",
    kimyasal: "Kimyasal",
    mikrobiyolojik: "Mikrobiyolojik",
    spektroskopi: "Spektroskopi"
  }
  
  return (
    <Badge variant={variants[category as keyof typeof variants] || "outline"}>
      {labels[category as keyof typeof labels] || category}
    </Badge>
  )
}

const getComplexityBadge = (complexity: string) => {
  switch (complexity) {
    case "basit": return <Badge variant="default">Basit</Badge>
    case "orta": return <Badge variant="secondary">Orta</Badge>
    case "karmaşık": return <Badge variant="destructive">Karmaşık</Badge>
    default: return <Badge variant="outline">Bilinmeyen</Badge>
  }
}

const getPriorityBadge = (priority: string) => {
  switch (priority) {
    case "low": return <Badge variant="outline">Düşük</Badge>
    case "normal": return <Badge variant="default">Normal</Badge>
    case "high": return <Badge variant="secondary">Yüksek</Badge>
    case "urgent": return <Badge variant="destructive">Acil</Badge>
    default: return <Badge variant="outline">Normal</Badge>
  }
}

export default function NewAnalysisPage() {
  const [selectedSample, setSelectedSample] = useState("")
  const [selectedTemplate, setSelectedTemplate] = useState("")
  const [selectedMethods, setSelectedMethods] = useState<string[]>([])
  const [analysisName, setAnalysisName] = useState("")
  const [description, setDescription] = useState("")
  const [priority, setPriority] = useState("normal")
  const [assignedAnalyst, setAssignedAnalyst] = useState("")
  const [dueDate, setDueDate] = useState("")
  const [isUrgent, setIsUrgent] = useState(false)
  const [specialInstructions, setSpecialInstructions] = useState("")

  const handleMethodToggle = (methodId: string) => {
    setSelectedMethods(prev => 
      prev.includes(methodId)
        ? prev.filter(id => id !== methodId)
        : [...prev, methodId]
    )
  }

  const handleTemplateSelect = (templateId: string) => {
    const template = mockAnalysisTemplates.find(t => t.id === templateId)
    if (template) {
      setSelectedTemplate(templateId)
      setAnalysisName(template.name)
      setDescription(template.description)
      setSelectedMethods(template.methods)
      setPriority(template.priority)
    }
  }

  const selectedMethodsData = mockTestMethods.filter(m => selectedMethods.includes(m.id))
  const totalEstimatedTime = selectedMethodsData.reduce((total, method) => {
    const hours = parseInt(method.duration) || 1
    return total + hours
  }, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/laboratuvar/analizler">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Yeni Analiz</h1>
            <p className="text-gray-600 mt-1">
              Yeni laboratuvar analizi oluşturun ve testleri planlayın
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <FileText className="h-4 w-4 mr-2" />
            Şablon Kaydet
          </Button>
          <Button>
            <Save className="h-4 w-4 mr-2" />
            Analizi Oluştur
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Analysis Form */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="basic" className="space-y-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="basic">Temel Bilgiler</TabsTrigger>
              <TabsTrigger value="methods">Test Yöntemleri</TabsTrigger>
              <TabsTrigger value="settings">Ayarlar</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-6">
              {/* Basic Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Info className="h-5 w-5" />
                    Temel Bilgiler
                  </CardTitle>
                  <CardDescription>
                    Analiz için gerekli temel bilgileri girin
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="analysisName">Analiz Adı</Label>
                      <Input 
                        id="analysisName"
                        value={analysisName}
                        onChange={(e) => setAnalysisName(e.target.value)}
                        placeholder="Analiz adını girin..." 
                      />
                    </div>
                    <div>
                      <Label htmlFor="sample">Numune Seçin</Label>
                      <Select value={selectedSample} onValueChange={setSelectedSample}>
                        <SelectTrigger>
                          <SelectValue placeholder="Numune seçin..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="SMP-001">Polimer Hammadde Batch A</SelectItem>
                          <SelectItem value="SMP-002">Bitmiş Ürün QC</SelectItem>
                          <SelectItem value="SMP-003">Proses Kontrol Numunesi</SelectItem>
                          <SelectItem value="SMP-004">Kalite Kontrol Testi</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="description">Açıklama</Label>
                    <Textarea 
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Analiz açıklaması..."
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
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
                      <Label htmlFor="analyst">Sorumlu Analist</Label>
                      <Select value={assignedAnalyst} onValueChange={setAssignedAnalyst}>
                        <SelectTrigger>
                          <SelectValue placeholder="Analist seçin..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="mehmet.yilmaz">Dr. Mehmet Yılmaz</SelectItem>
                          <SelectItem value="fatma.kaya">Dr. Fatma Kaya</SelectItem>
                          <SelectItem value="ali.demir">Dr. Ali Demir</SelectItem>
                          <SelectItem value="ayse.ozkan">Dr. Ayşe Özkan</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="dueDate">Tamamlanma Tarihi</Label>
                    <Input 
                      id="dueDate"
                      type="datetime-local"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Templates */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Analiz Şablonları
                  </CardTitle>
                  <CardDescription>
                    Hazır şablonlar ile hızlı analiz oluşturun
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 gap-3">
                    {mockAnalysisTemplates.map((template) => (
                      <div 
                        key={template.id}
                        className={`p-3 border rounded-lg cursor-pointer transition-colors hover:bg-gray-50 ${
                          selectedTemplate === template.id ? 'border-blue-500 bg-blue-50' : ''
                        }`}
                        onClick={() => handleTemplateSelect(template.id)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium">{template.name}</h4>
                          <div className="flex items-center gap-2">
                            {getPriorityBadge(template.priority)}
                            <Badge variant="outline" className="text-xs">
                              <Clock className="h-3 w-3 mr-1" />
                              {template.estimatedTime}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{template.description}</p>
                        <div className="text-xs text-gray-500">
                          {template.methods.length} test yöntemi içerir
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="methods" className="space-y-6">
              {/* Test Methods Selection */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Test Yöntemleri ({selectedMethods.length} seçili)
                  </CardTitle>
                  <CardDescription>
                    Analiz için gerekli test yöntemlerini seçin
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 gap-4">
                    {mockTestMethods.map((method) => (
                      <div 
                        key={method.id}
                        className={`p-4 border rounded-lg cursor-pointer transition-colors hover:bg-gray-50 ${
                          selectedMethods.includes(method.id) ? 'border-blue-500 bg-blue-50' : ''
                        }`}
                        onClick={() => handleMethodToggle(method.id)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            {getMethodIcon(method.category)}
                            <h4 className="font-medium">{method.name}</h4>
                          </div>
                          <div className="flex items-center gap-2">
                            {getCategoryBadge(method.category)}
                            {getComplexityBadge(method.complexity)}
                          </div>
                        </div>
                        
                        <div className="text-sm text-gray-600 space-y-1">
                          <div className="flex items-center gap-4">
                            <span>⏱️ Süre: {method.duration}</span>
                            <span>🔧 Ekipman: {method.equipment}</span>
                          </div>
                          <div>
                            <span>📋 Standartlar: {method.standards.join(", ")}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="settings" className="space-y-6">
              {/* Advanced Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    Gelişmiş Ayarlar
                  </CardTitle>
                  <CardDescription>
                    Analiz için ek ayarları yapılandırın
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center space-x-2">
                    <Switch 
                      id="urgent" 
                      checked={isUrgent}
                      onCheckedChange={setIsUrgent}
                    />
                    <Label htmlFor="urgent">Acil Analiz</Label>
                  </div>

                  <Separator />

                  <div>
                    <Label htmlFor="instructions">Özel Talimatlar</Label>
                    <Textarea 
                      id="instructions"
                      value={specialInstructions}
                      onChange={(e) => setSpecialInstructions(e.target.value)}
                      placeholder="Analistler için özel talimatlar..."
                      rows={4}
                    />
                  </div>

                  <div className="space-y-3">
                    <Label>Bildirim Ayarları</Label>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Switch id="notify-start" />
                        <Label htmlFor="notify-start">Analiz başladığında bildir</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch id="notify-complete" defaultChecked />
                        <Label htmlFor="notify-complete">Analiz tamamlandığında bildir</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch id="notify-delay" />
                        <Label htmlFor="notify-delay">Gecikme durumunda bildir</Label>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Summary Panel */}
        <div className="space-y-6">
          {/* Analysis Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FlaskConical className="h-5 w-5" />
                Analiz Özeti
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Seçili Test Sayısı:</span>
                  <Badge>{selectedMethods.length}</Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Tahmini Süre:</span>
                  <Badge variant="outline">{totalEstimatedTime}+ saat</Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Öncelik:</span>
                  {getPriorityBadge(priority)}
                </div>
                {isUrgent && (
                  <div className="flex items-center gap-2 p-2 bg-red-50 rounded text-sm text-red-800">
                    <Zap className="h-4 w-4" />
                    Acil analiz işaretlendi
                  </div>
                )}
              </div>

              <Separator />

              {selectedMethodsData.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Seçili Testler:</Label>
                  <div className="space-y-1">
                    {selectedMethodsData.map((method) => (
                      <div key={method.id} className="flex items-center gap-2 text-xs">
                        {getMethodIcon(method.category)}
                        <span className="flex-1">{method.name}</span>
                        <span className="text-gray-500">{method.duration}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Hızlı İşlemler</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" size="sm" className="w-full justify-start">
                <Plus className="h-4 w-4 mr-2" />
                Yeni Test Yöntemi Ekle
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start">
                <FileText className="h-4 w-4 mr-2" />
                Analiz Şablonu Kaydet
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start">
                <User className="h-4 w-4 mr-2" />
                Analist Ata
              </Button>
            </CardContent>
          </Card>

          {/* Warnings */}
          {selectedMethods.length === 0 && (
            <Card className="border-yellow-200 bg-yellow-50">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 text-yellow-800">
                  <AlertTriangle className="h-4 w-4" />
                  <span className="text-sm font-medium">Uyarı</span>
                </div>
                <p className="text-sm text-yellow-700 mt-1">
                  En az bir test yöntemi seçmelisiniz.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}