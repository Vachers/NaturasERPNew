"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { 
  Package, 
  Plus, 
  Search,
  Edit,
  Copy,
  Trash2,
  Eye,
  BookOpen,
  Beaker,
  Scale,
  Clock
} from "lucide-react"

export default function ProductionRecipesPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")

  const recipes = [
    {
      id: "RCP-001",
      name: "Premium Karışım A Reçetesi",
      code: "PKA-RCP",
      category: "Premium",
      version: "v2.1",
      status: "ACTIVE",
      targetQuantity: 1000,
      unit: "kg",
      totalCost: 4500.00,
      prepTime: 30,
      mixTime: 120,
      restTime: 60,
      totalTime: 210,
      yield: 95.5,
      createdDate: "2024-01-15",
      updatedDate: "2024-01-20",
      createdBy: "Ahmet Yılmaz",
      materials: [
        { id: 1, code: "HM-001", name: "Temel Hammadde A", quantity: 500, unit: "kg", percentage: 50, cost: 2000 },
        { id: 2, code: "HM-002", name: "Temel Hammadde B", quantity: 300, unit: "kg", percentage: 30, cost: 1500 },
        { id: 3, code: "KT-001", name: "Katkı Maddesi C", quantity: 150, unit: "kg", percentage: 15, cost: 750 },
        { id: 4, code: "KT-002", name: "Özel Katkı D", quantity: 50, unit: "kg", percentage: 5, cost: 250 }
      ],
      steps: [
        { id: 1, order: 1, description: "Temel hammadde A'yı ön karıştırıcıya ekle", duration: 10, temperature: null, notes: "Yavaş karıştırma" },
        { id: 2, order: 2, description: "Temel hammadde B'yi ekle ve karıştır", duration: 15, temperature: null, notes: "Orta hız karıştırma" },
        { id: 3, order: 3, description: "Katkı maddelerini sırasıyla ekle", duration: 20, temperature: 45, notes: "Sıcaklığı kontrol et" },
        { id: 4, order: 4, description: "Yüksek hızda final karıştırma", duration: 30, temperature: 50, notes: "Homojen karışım sağla" },
        { id: 5, order: 5, description: "Kalite kontrol numunesi al", duration: 5, temperature: null, notes: "Lab analizi için" }
      ]
    },
    {
      id: "RCP-002", 
      name: "Standart Karışım B Reçetesi",
      code: "SKB-RCP",
      category: "Standart",
      version: "v1.3",
      status: "ACTIVE",
      targetQuantity: 500,
      unit: "kg",
      totalCost: 1800.00,
      prepTime: 20,
      mixTime: 90,
      restTime: 45,
      totalTime: 155,
      yield: 92.0,
      createdDate: "2024-01-10",
      updatedDate: "2024-01-18",
      createdBy: "Mehmet Demir",
      materials: [
        { id: 1, code: "HM-003", name: "Standart Hammadde A", quantity: 300, unit: "kg", percentage: 60, cost: 900 },
        { id: 2, code: "HM-004", name: "Standart Hammadde B", quantity: 150, unit: "kg", percentage: 30, cost: 600 },
        { id: 3, code: "KT-003", name: "Standart Katkı", quantity: 50, unit: "kg", percentage: 10, cost: 300 }
      ],
      steps: [
        { id: 1, order: 1, description: "Tüm hammaddeleri karıştır", duration: 30, temperature: null, notes: "Düşük hız" },
        { id: 2, order: 2, description: "Katkıları ekle", duration: 15, temperature: 40, notes: "Sıcaklık kontrolü" },
        { id: 3, order: 3, description: "Final karıştırma", duration: 45, temperature: 45, notes: "Homojenlik kontrol" }
      ]
    },
    {
      id: "RCP-003",
      name: "Özel Formül C Reçetesi",
      code: "OFC-RCP",
      category: "Özel",
      version: "v1.0",
      status: "DRAFT",
      targetQuantity: 250,
      unit: "kg",
      totalCost: 3200.00,
      prepTime: 45,
      mixTime: 150,
      restTime: 90,
      totalTime: 285,
      yield: 89.5,
      createdDate: "2024-01-22",
      updatedDate: "2024-01-22",
      createdBy: "Ali Kaya",
      materials: [
        { id: 1, code: "HM-005", name: "Özel Hammadde X", quantity: 150, unit: "kg", percentage: 60, cost: 2400 },
        { id: 2, code: "KT-004", name: "Premium Katkı Y", quantity: 100, unit: "kg", percentage: 40, cost: 800 }
      ],
      steps: [
        { id: 1, order: 1, description: "Özel hazırlık süreci", duration: 45, temperature: null, notes: "Dikkatli işlem" },
        { id: 2, order: 2, description: "Kontrollü karıştırma", duration: 60, temperature: 55, notes: "Yüksek sıcaklık" },
        { id: 3, order: 3, description: "Final işlem", duration: 45, temperature: 50, notes: "Son kontrol" }
      ]
    }
  ]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return <Badge className="bg-green-100 text-green-800">Aktif</Badge>
      case "DRAFT":
        return <Badge className="bg-yellow-100 text-yellow-800">Taslak</Badge>
      case "ARCHIVED":
        return <Badge className="bg-gray-100 text-gray-800">Arşivlendi</Badge>
      case "TESTING":
        return <Badge className="bg-blue-100 text-blue-800">Test</Badge>
      default:
        return <Badge variant="outline">Bilinmiyor</Badge>
    }
  }

  const filteredRecipes = recipes.filter(recipe => {
    const matchesSearch = 
      recipe.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      recipe.code.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = categoryFilter === "all" || recipe.category === categoryFilter
    const matchesStatus = statusFilter === "all" || recipe.status === statusFilter
    return matchesSearch && matchesCategory && matchesStatus
  })

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Üretim Reçeteleri</h1>
          <p className="text-gray-600 mt-1">Ürün reçetelerini yönetin ve takip edin</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Yeni Reçete Oluştur
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Toplam Reçete</p>
                <p className="text-2xl font-bold text-blue-600">{recipes.length}</p>
                <p className="text-xs text-gray-500">Kayıtlı</p>
              </div>
              <BookOpen className="h-8 w-8 text-blue-600 opacity-20" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Aktif Reçete</p>
                <p className="text-2xl font-bold text-green-600">
                  {recipes.filter(r => r.status === "ACTIVE").length}
                </p>
                <p className="text-xs text-gray-500">Kullanımda</p>
              </div>
              <Beaker className="h-8 w-8 text-green-600 opacity-20" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Taslak</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {recipes.filter(r => r.status === "DRAFT").length}
                </p>
                <p className="text-xs text-gray-500">Geliştirme</p>
              </div>
              <Edit className="h-8 w-8 text-yellow-600 opacity-20" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Ortalama Verim</p>
                <p className="text-2xl font-bold text-purple-600">
                  {(recipes.reduce((sum, r) => sum + r.yield, 0) / recipes.length).toFixed(1)}%
                </p>
                <p className="text-xs text-gray-500">Verimlilik</p>
              </div>
              <Scale className="h-8 w-8 text-purple-600 opacity-20" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Reçete adı veya kodu ile ara..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Kategoriler</SelectItem>
                <SelectItem value="Premium">Premium</SelectItem>
                <SelectItem value="Standart">Standart</SelectItem>
                <SelectItem value="Özel">Özel</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Durum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                <SelectItem value="ACTIVE">Aktif</SelectItem>
                <SelectItem value="DRAFT">Taslak</SelectItem>
                <SelectItem value="ARCHIVED">Arşivlendi</SelectItem>
                <SelectItem value="TESTING">Test</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Recipes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredRecipes.map((recipe) => (
          <Card key={recipe.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    {recipe.name}
                  </CardTitle>
                  <CardDescription>{recipe.code} - {recipe.version}</CardDescription>
                </div>
                {getStatusBadge(recipe.status)}
              </div>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="summary" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="summary">Özet</TabsTrigger>
                  <TabsTrigger value="materials">Malzemeler</TabsTrigger>
                  <TabsTrigger value="steps">Adımlar</TabsTrigger>
                </TabsList>
                
                <TabsContent value="summary" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Hedef Miktar</p>
                      <p className="font-medium">{recipe.targetQuantity.toLocaleString()} {recipe.unit}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Toplam Maliyet</p>
                      <p className="font-medium">₺{recipe.totalCost.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Toplam Süre</p>
                      <p className="font-medium">{recipe.totalTime} dk</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Verim</p>
                      <p className="font-medium">{recipe.yield}%</p>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Süre Dağılımı</p>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Hazırlık: {recipe.prepTime} dk</span>
                        <span>{((recipe.prepTime / recipe.totalTime) * 100).toFixed(0)}%</span>
                      </div>
                      <Progress value={(recipe.prepTime / recipe.totalTime) * 100} className="h-1" />
                      
                      <div className="flex justify-between text-sm">
                        <span>Karıştırma: {recipe.mixTime} dk</span>
                        <span>{((recipe.mixTime / recipe.totalTime) * 100).toFixed(0)}%</span>
                      </div>
                      <Progress value={(recipe.mixTime / recipe.totalTime) * 100} className="h-1" />
                      
                      <div className="flex justify-between text-sm">
                        <span>Bekleme: {recipe.restTime} dk</span>
                        <span>{((recipe.restTime / recipe.totalTime) * 100).toFixed(0)}%</span>
                      </div>
                      <Progress value={(recipe.restTime / recipe.totalTime) * 100} className="h-1" />
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="materials" className="space-y-3">
                  <div className="space-y-2">
                    {recipe.materials.map((material) => (
                      <div key={material.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-sm">{material.name}</p>
                          <p className="text-xs text-gray-500">{material.code}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-sm">
                            {material.quantity} {material.unit}
                          </p>
                          <p className="text-xs text-gray-500">
                            {material.percentage}% - ₺{material.cost}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>
                
                <TabsContent value="steps" className="space-y-3">
                  <div className="space-y-3">
                    {recipe.steps.map((step) => (
                      <div key={step.id} className="border-l-4 border-blue-200 pl-4 py-2">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-sm">Adım {step.order}</span>
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <Clock className="h-3 w-3" />
                            {step.duration} dk
                            {step.temperature && (
                              <>
                                <span>•</span>
                                {step.temperature}°C
                              </>
                            )}
                          </div>
                        </div>
                        <p className="text-sm text-gray-700 mb-1">{step.description}</p>
                        {step.notes && (
                          <p className="text-xs text-gray-500 italic">Not: {step.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
              
              <div className="flex gap-2 mt-4 pt-4 border-t">
                <Button variant="outline" size="sm">
                  <Eye className="h-4 w-4 mr-1" />
                  Detay
                </Button>
                <Button variant="outline" size="sm">
                  <Edit className="h-4 w-4 mr-1" />
                  Düzenle
                </Button>
                <Button variant="outline" size="sm">
                  <Copy className="h-4 w-4 mr-1" />
                  Kopyala
                </Button>
                {recipe.status !== "ACTIVE" && (
                  <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                    <Trash2 className="h-4 w-4 mr-1" />
                    Sil
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredRecipes.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Reçete bulunamadı</h3>
            <p className="text-gray-600 mb-4">Arama kriterlerinize uygun reçete bulunmamaktadır.</p>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              İlk Reçeteyi Oluşturun
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}