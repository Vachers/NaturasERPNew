"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Beaker,
  Plus,
  Play,
  Pause,
  Square,
  Clock,
  Thermometer,
  Droplets,
  Zap,
  AlertTriangle,
  CheckCircle,
  Edit,
  Copy,
  Trash2,
  Download,
  Upload
} from "lucide-react"

interface Recipe {
  id: string
  name: string
  description: string
  status: "active" | "inactive" | "testing" | "archived"
  category: string
  totalTime: number // minutes
  temperature: number // celsius
  pressure: number // bar
  steps: RecipeStep[]
  lastModified: string
  createdBy: string
}

interface RecipeStep {
  id: string
  stepNumber: number
  action: string
  ingredient?: string
  amount?: number
  unit?: string
  duration: number // minutes
  temperature?: number
  pressure?: number
  notes: string
}

const mockRecipes: Recipe[] = [
  {
    id: "REC-001",
    name: "Polimer Base Karışımı",
    description: "Temel polimer hammadde karışımı için standart reçete",
    status: "active",
    category: "Polimer",
    totalTime: 120,
    temperature: 85,
    pressure: 2.5,
    steps: [
      {
        id: "STEP-001",
        stepNumber: 1,
        action: "Ön Isıtma",
        duration: 15,
        temperature: 60,
        notes: "Reaktörü yavaşça ısıt"
      },
      {
        id: "STEP-002", 
        stepNumber: 2,
        action: "Hammadde Ekleme",
        ingredient: "Polimer A",
        amount: 500,
        unit: "KG",
        duration: 10,
        temperature: 60,
        notes: "Yavaş karıştırarak ekle"
      },
      {
        id: "STEP-003",
        stepNumber: 3,
        action: "Karıştırma",
        duration: 45,
        temperature: 85,
        pressure: 2.5,
        notes: "Sürekli karıştır"
      }
    ],
    lastModified: "2024-01-20T10:30:00Z",
    createdBy: "Ahmet Yılmaz"
  },
  {
    id: "REC-002",
    name: "Kimyasal Çözücü Karışımı",
    description: "Endüstriyel çözücü üretimi için formül",
    status: "testing",
    category: "Kimyasal",
    totalTime: 90,
    temperature: 70,
    pressure: 1.8,
    steps: [
      {
        id: "STEP-004",
        stepNumber: 1,
        action: "Reaktör Hazırlama",
        duration: 5,
        temperature: 25,
        notes: "Reaktörü temizle ve kontrol et"
      },
      {
        id: "STEP-005",
        stepNumber: 2,
        action: "Çözücü A Ekleme", 
        ingredient: "Çözücü A",
        amount: 300,
        unit: "L",
        duration: 8,
        temperature: 25,
        notes: "Dikkatli ekle"
      }
    ],
    lastModified: "2024-01-19T14:15:00Z",
    createdBy: "Mehmet Kaya"
  },
  {
    id: "REC-003",
    name: "Katalizör Karışımı Premium",
    description: "Yüksek performanslı katalizör formülasyonu",
    status: "active",
    category: "Katalizör", 
    totalTime: 180,
    temperature: 95,
    pressure: 3.0,
    steps: [
      {
        id: "STEP-006",
        stepNumber: 1,
        action: "Ön Karıştırma",
        duration: 20,
        temperature: 40,
        notes: "Düşük hızda karıştır"
      }
    ],
    lastModified: "2024-01-18T09:45:00Z",
    createdBy: "Fatma Demir"
  }
]

const getStatusIcon = (status: string) => {
  switch (status) {
    case "active": return <CheckCircle className="h-4 w-4 text-green-600" />
    case "testing": return <Clock className="h-4 w-4 text-orange-600" />
    case "inactive": return <Pause className="h-4 w-4 text-gray-600" />
    case "archived": return <Square className="h-4 w-4 text-gray-400" />
    default: return <AlertTriangle className="h-4 w-4" />
  }
}

const getStatusBadge = (status: string) => {
  const variants = {
    active: "default",
    testing: "secondary",
    inactive: "outline", 
    archived: "secondary"
  } as const
  
  const labels = {
    active: "Aktif",
    testing: "Test",
    inactive: "Pasif",
    archived: "Arşiv"
  }
  
  return (
    <Badge variant={variants[status as keyof typeof variants] || "outline"}>
      {labels[status as keyof typeof labels]}
    </Badge>
  )
}

export default function AutomationMixingPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null)

  const filteredRecipes = mockRecipes.filter(recipe => {
    const matchesSearch = recipe.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         recipe.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === "all" || recipe.category === selectedCategory
    
    return matchesSearch && matchesCategory
  })

  const recipeStats = {
    total: mockRecipes.length,
    active: mockRecipes.filter(r => r.status === "active").length,
    testing: mockRecipes.filter(r => r.status === "testing").length,
    inactive: mockRecipes.filter(r => r.status === "inactive").length
  }

  const categories = Array.from(new Set(mockRecipes.map(r => r.category)))

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Karışım Reçeteleri</h1>
          <p className="text-gray-600 mt-1">
            Otomasyon sistemleri için karışım reçetelerini yönetin
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            İçe Aktar
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Dışa Aktar
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Yeni Reçete
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Reçete</p>
                <p className="text-2xl font-bold text-gray-900">{recipeStats.total}</p>
              </div>
              <Beaker className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Aktif</p>
                <p className="text-2xl font-bold text-green-600">{recipeStats.active}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Test Aşaması</p>
                <p className="text-2xl font-bold text-orange-600">{recipeStats.testing}</p>
              </div>
              <Clock className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pasif</p>
                <p className="text-2xl font-bold text-gray-600">{recipeStats.inactive}</p>
              </div>
              <Pause className="h-8 w-8 text-gray-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recipe List */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Beaker className="h-5 w-5" />
                  Reçete Listesi ({filteredRecipes.length})
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Reçete ara..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-64"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredRecipes.map((recipe) => (
                  <div 
                    key={recipe.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedRecipe?.id === recipe.id 
                        ? "border-blue-500 bg-blue-50" 
                        : "border-gray-200 hover:bg-gray-50"
                    }`}
                    onClick={() => setSelectedRecipe(recipe)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start gap-3">
                        {getStatusIcon(recipe.status)}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-medium text-gray-900">{recipe.name}</h3>
                            <Badge variant="outline" className="text-xs">
                              {recipe.category}
                            </Badge>
                            {getStatusBadge(recipe.status)}
                          </div>
                          <p className="text-sm text-gray-600 mb-2">
                            {recipe.description}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {recipe.totalTime} dk
                            </div>
                            <div className="flex items-center gap-1">
                              <Thermometer className="h-3 w-3" />
                              {recipe.temperature}°C
                            </div>
                            <div className="flex items-center gap-1">
                              <Droplets className="h-3 w-3" />
                              {recipe.pressure} Bar
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm">
                          <Play className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    
                    <div className="text-xs text-gray-500 border-t pt-2">
                      Son güncelleme: {new Date(recipe.lastModified).toLocaleDateString('tr-TR')} - {recipe.createdBy}
                    </div>
                  </div>
                ))}
                
                {filteredRecipes.length === 0 && (
                  <div className="text-center py-12">
                    <Beaker className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Reçete bulunamadı</h3>
                    <p className="text-gray-600 mb-4">
                      Arama kriterlerinize uygun reçete bulunmuyor.
                    </p>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Yeni Reçete Oluştur
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recipe Details */}
        <div>
          {selectedRecipe ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Beaker className="h-5 w-5" />
                  Reçete Detayları
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">{selectedRecipe.name}</h3>
                  <p className="text-sm text-gray-600 mb-3">{selectedRecipe.description}</p>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Durum:</span>
                      {getStatusBadge(selectedRecipe.status)}
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Kategori:</span>
                      <Badge variant="outline">{selectedRecipe.category}</Badge>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Süre:</span>
                      <span>{selectedRecipe.totalTime} dakika</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Sıcaklık:</span>
                      <span>{selectedRecipe.temperature}°C</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Basınç:</span>
                      <span>{selectedRecipe.pressure} Bar</span>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <h4 className="font-medium text-gray-900 mb-3">Reçete Adımları</h4>
                    <div className="space-y-3">
                      {selectedRecipe.steps.map((step) => (
                        <div key={step.id} className="p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline" className="text-xs">
                              Adım {step.stepNumber}
                            </Badge>
                            <span className="font-medium text-sm">{step.action}</span>
                          </div>
                          {step.ingredient && (
                            <div className="text-xs text-gray-600 mb-1">
                              {step.ingredient}: {step.amount} {step.unit}
                            </div>
                          )}
                          <div className="flex items-center gap-4 text-xs text-gray-500 mb-2">
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {step.duration} dk
                            </div>
                            {step.temperature && (
                              <div className="flex items-center gap-1">
                                <Thermometer className="h-3 w-3" />
                                {step.temperature}°C
                              </div>
                            )}
                          </div>
                          {step.notes && (
                            <p className="text-xs text-gray-600">{step.notes}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t pt-4 space-y-2">
                    <Button className="w-full" size="sm">
                      <Play className="h-4 w-4 mr-2" />
                      Reçeteyi Başlat
                    </Button>
                    <div className="grid grid-cols-2 gap-2">
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4 mr-2" />
                        Düzenle
                      </Button>
                      <Button variant="outline" size="sm">
                        <Copy className="h-4 w-4 mr-2" />
                        Kopyala
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-12">
                  <Beaker className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Reçete Seçin</h3>
                  <p className="text-gray-600">
                    Detayları görüntülemek için sol taraftan bir reçete seçin
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}