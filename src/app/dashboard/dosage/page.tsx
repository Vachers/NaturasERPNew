"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Calculator,
  AlertTriangle,
  CheckCircle,
  FileText,
  Download,
  RefreshCw,
  Info,
  TrendingUp,
  Package,
  Beaker,
  Save,
  List,
} from "lucide-react"
import { Bunker, PRODUCT_PRESETS, ProductPreset } from "@/types/dosage"
import { 
  calculateDosageResults, 
  formatValue, 
  formatPercentage, 
  formatWeight,
  convertPercentagesToWeights,
  convertWeightsToPercentages,
} from "@/lib/dosage/calculation-engine"
import { toast } from "sonner"

// Başlangıç bunker durumu
const createInitialBunker = (number: number): Bunker => ({
  id: `bunker-${number}`,
  number,
  isActive: number <= 2, // İlk 2 bunker aktif
  product: null,
  productName: "", // Opsiyonel ürün ismi
  analysis: {
    protein: 0,
    fat: 0,
    ash: 0,
    moisture: 0,
    digestibility: 0,
    ffa: 0,
    peroxide: 0,
    tvbn: 0,
  },
  weight: 0,
  percentage: 0,
  inputMode: 'weight', // Varsayılan: kg girişi
  capacity: 5000,
  currentStock: 3000,
  notes: "",
})

export default function DosagePage() {
  const [bunkers, setBunkers] = useState<Bunker[]>([
    createInitialBunker(1),
    createInitialBunker(2),
    createInitialBunker(3),
    createInitialBunker(4),
  ])

  const [results, setResults] = useState(calculateDosageResults(bunkers))
  const [autoCalculate, setAutoCalculate] = useState(true)
  const [totalTargetWeight, setTotalTargetWeight] = useState<number>(1000) // Öntanımlı 1000 kg
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [showListDialog, setShowListDialog] = useState(false)
  const [recipeName, setRecipeName] = useState("")
  const [recipeDescription, setRecipeDescription] = useState("")
  const [savedRecipes, setSavedRecipes] = useState<any[]>([])
  const [isSaving, setIsSaving] = useState(false)
  const [isLoadingRecipes, setIsLoadingRecipes] = useState(false)

  // Otomatik hesaplama - infinite loop'u önlemek için sadece hesaplama yap
  useEffect(() => {
    if (autoCalculate) {
      const convertedBunkers = convertPercentagesToWeights(bunkers, totalTargetWeight || undefined)
      const newResults = calculateDosageResults(convertedBunkers)
      setResults(newResults)
    }
  }, [bunkers, autoCalculate, totalTargetWeight])

  // Bunker aktif/pasif değiştirme
  const toggleBunkerActive = (bunkerId: string) => {
    setBunkers(prev =>
      prev.map(b =>
        b.id === bunkerId ? { ...b, isActive: !b.isActive } : b
      )
    )
  }

  // Ürün ismi güncelleme
  const updateProductName = (bunkerId: string, name: string) => {
    setBunkers(prev =>
      prev.map(b =>
        b.id === bunkerId ? { ...b, productName: name } : b
      )
    )
  }

  // Bunker ağırlığı güncelleme
  const updateBunkerWeight = (bunkerId: string, weight: number) => {
    const totalWeight = bunkers.reduce((sum, b) => b.isActive && b.id !== bunkerId ? sum + b.weight : sum, 0) + weight
    
    setBunkers(prev =>
      prev.map(b => {
        if (b.id === bunkerId) {
          const newPercentage = totalWeight > 0 ? (weight / totalWeight) * 100 : 0
          return { 
            ...b, 
            weight: Math.round(weight * 100) / 100, // 2 ondalık
            percentage: Math.round(newPercentage * 100) / 100 // 2 ondalık
          }
        }
        // Diğer bunkerlerin yüzdesini güncelle
        if (b.isActive && totalWeight > 0) {
          const newPercentage = (b.weight / totalWeight) * 100
          return { 
            ...b, 
            percentage: Math.round(newPercentage * 100) / 100 // 2 ondalık
          }
        }
        return b
      })
    )
  }

  // Bunker yüzdesi güncelleme - diğer bunkerleri de ayarla
  const updateBunkerPercentage = (bunkerId: string, percentage: number) => {
    const clampedPercentage = Math.round(Math.max(0, Math.min(100, percentage)) * 100) / 100 // 2 ondalık
    
    setBunkers(prev => {
      const activeBunkers = prev.filter(b => b.isActive)
      const targetBunker = prev.find(b => b.id === bunkerId)
      
      if (!targetBunker || activeBunkers.length <= 1) {
        // Tek bunker varsa veya bunker bulunamadıysa sadece kendini güncelle
        const baseWeight = totalTargetWeight || prev.reduce((sum, b) => b.isActive ? sum + b.weight : sum, 0)
        const newWeight = baseWeight > 0 ? (clampedPercentage / 100) * baseWeight : 0
        
        return prev.map(b =>
          b.id === bunkerId 
            ? { 
                ...b, 
                percentage: clampedPercentage, 
                weight: Math.round(newWeight * 100) / 100 // 2 ondalık
              } 
            : b
        )
      }
      
      // Diğer aktif bunkerlerin toplam yüzdesini hesapla
      const otherActiveBunkers = activeBunkers.filter(b => b.id !== bunkerId)
      const remainingPercentage = 100 - clampedPercentage
      
      // Diğer bunkerlerin mevcut toplam yüzdesi
      const othersTotalPercentage = otherActiveBunkers.reduce((sum, b) => sum + b.percentage, 0)
      
      // Toplam hedef ağırlık
      const baseWeight = totalTargetWeight || prev.reduce((sum, b) => b.isActive ? sum + b.weight : sum, 0)
      
      return prev.map(b => {
        if (b.id === bunkerId) {
          // Değiştirilen bunker
          const newWeight = baseWeight > 0 ? (clampedPercentage / 100) * baseWeight : 0
          return { 
            ...b, 
            percentage: clampedPercentage, 
            weight: Math.round(newWeight * 100) / 100 // 2 ondalık
          }
        } else if (b.isActive && otherActiveBunkers.some(ob => ob.id === b.id)) {
          // Diğer aktif bunkerler - orantılı olarak ayarla
          let newPercentage = 0
          if (othersTotalPercentage > 0) {
            // Mevcut oranlarına göre dağıt
            newPercentage = (b.percentage / othersTotalPercentage) * remainingPercentage
          } else {
            // Eşit dağıt
            newPercentage = remainingPercentage / otherActiveBunkers.length
          }
          newPercentage = Math.round(newPercentage * 100) / 100 // 2 ondalık
          const newWeight = baseWeight > 0 ? (newPercentage / 100) * baseWeight : 0
          return { 
            ...b, 
            percentage: newPercentage, 
            weight: Math.round(newWeight * 100) / 100 // 2 ondalık
          }
        }
        return b
      })
    })
  }

  // Giriş modunu değiştir
  const toggleInputMode = (bunkerId: string) => {
    setBunkers(prev =>
      prev.map(b =>
        b.id === bunkerId 
          ? { ...b, inputMode: b.inputMode === 'weight' ? 'percentage' : 'weight' } 
          : b
      )
    )
  }

  // Analiz değeri güncelleme
  const updateAnalysisValue = (
    bunkerId: string,
    field: keyof Bunker["analysis"],
    value: number
  ) => {
    setBunkers(prev =>
      prev.map(b =>
        b.id === bunkerId
          ? {
              ...b,
              analysis: {
                ...b.analysis,
                [field]: Math.max(0, value),
              },
            }
          : b
      )
    )
  }

  // Ürün preset uygulama
  const applyProductPreset = (bunkerId: string, presetId: string) => {
    const preset = PRODUCT_PRESETS.find(p => p.id === presetId)
    if (!preset) return

    setBunkers(prev =>
      prev.map(b =>
        b.id === bunkerId
          ? {
              ...b,
              product: {
                id: preset.id,
                name: preset.name,
                code: `${preset.id.toUpperCase()}-001`,
                type: preset.type,
                category: preset.category,
              },
              analysis: { ...preset.defaultValues },
            }
          : b
      )
    )

    toast.success(`${preset.name} ürünü Bunker ${bunkers.find(b => b.id === bunkerId)?.number}'e uygulandı`)
  }

  // Manuel hesaplama
  const handleManualCalculate = () => {
    const convertedBunkers = convertPercentagesToWeights(bunkers, totalTargetWeight || undefined)
    const newResults = calculateDosageResults(convertedBunkers)
    setResults(newResults)
    toast.success("Hesaplama tamamlandı")
  }

  // Tümünü sıfırla
  const handleReset = () => {
    setBunkers([
      createInitialBunker(1),
      createInitialBunker(2),
      createInitialBunker(3),
      createInitialBunker(4),
    ])
    toast.info("Tüm değerler sıfırlandı")
  }

  // Rapor oluştur
  const handleGenerateReport = () => {
    if (!results.calculationDetails.isValid) {
      toast.error("Rapor oluşturmak için önce hataları düzeltin")
      return
    }
    toast.success("Rapor oluşturuluyor...")
    // TODO: Rapor oluşturma işlemi
  }

  // Reçete kaydet
  const handleSaveRecipe = async () => {
    if (!recipeName.trim()) {
      toast.error("Lütfen reçete adı girin")
      return
    }

    if (!results.calculationDetails.isValid) {
      toast.error("Geçersiz hesaplama sonuçları kaydedilemez")
      return
    }

    setIsSaving(true)
    try {
      const response = await fetch("/api/dosage/saved-recipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: recipeName,
          description: recipeDescription,
          bunkers: bunkers.filter(b => b.isActive),
          totalWeight: totalTargetWeight,
          results,
        }),
      })

      if (!response.ok) throw new Error("Kaydetme başarısız")

      const data = await response.json()
      toast.success("Reçete başarıyla kaydedildi")
      setShowSaveDialog(false)
      setRecipeName("")
      setRecipeDescription("")
    } catch (error) {
      console.error("Save error:", error)
      toast.error("Reçete kaydedilirken hata oluştu")
    } finally {
      setIsSaving(false)
    }
  }

  // Kaydedilmiş reçeteleri yükle
  const loadSavedRecipes = async () => {
    setIsLoadingRecipes(true)
    try {
      const response = await fetch("/api/dosage/saved-recipes")
      if (!response.ok) throw new Error("Yükleme başarısız")
      
      const data = await response.json()
      setSavedRecipes(data.recipes || [])
    } catch (error) {
      console.error("Load error:", error)
      toast.error("Reçeteler yüklenirken hata oluştu")
    } finally {
      setIsLoadingRecipes(false)
    }
  }

  // Liste dialogu açıldığında reçeteleri yükle
  useEffect(() => {
    if (showListDialog) {
      loadSavedRecipes()
    }
  }, [showListDialog])

  // Reçeteyi bunker'lara yükle
  const loadRecipeIntoBunkers = (recipe: any) => {
    // targetProduct alanında JSON olarak saklanan bunker verilerini oku
    let savedBunkers: any[] = []
    try {
      if (recipe.targetProduct) {
        savedBunkers = JSON.parse(recipe.targetProduct)
      }
    } catch (e) {
      // JSON parse hatası — eski format olabilir
    }

    if (savedBunkers.length > 0) {
      // Kaydedilmiş bunker verilerini yükle
      setBunkers(prev => prev.map((bunker, idx) => {
        const saved = savedBunkers.find((sb: any) => sb.number === bunker.number)
        if (!saved) return { ...bunker, isActive: false }
        return {
          ...bunker,
          isActive: true,
          product: saved.product || null,
          productName: saved.productName || "",
          weight: saved.weight || 0,
          percentage: saved.percentage || 0,
          analysis: saved.analysis || bunker.analysis,
        }
      }))
    } else {
      // Eski kayıtlar — sadece temel bilgileri yükle
      if (recipe.batchSize) setTotalTargetWeight(recipe.batchSize)
    }

    if (recipe.batchSize) setTotalTargetWeight(recipe.batchSize)
    setShowListDialog(false)
    toast.success(`"${recipe.name}" reçetesi yüklendi`)
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dozajlama Simülasyonu</h1>
          <p className="text-gray-600 mt-1">
            4 Bunker Karışım Hesaplama ve Analiz Sistemi
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={handleGenerateReport}
            disabled={!results.calculationDetails.isValid}
            className="gap-2"
          >
            <Download className="h-4 w-4" />
            PDF Rapor
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowListDialog(true)}
            className="gap-2"
          >
            <List className="h-4 w-4" />
            Kaydedilenler
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowSaveDialog(true)}
            className="gap-2"
            disabled={!results.calculationDetails.isValid}
          >
            <Save className="h-4 w-4" />
            Kaydet
          </Button>
          <div className="flex items-center gap-2 border-l pl-3">
            <Label htmlFor="auto-calc" className="text-sm">Otomatik Hesaplama</Label>
            <Switch
              id="auto-calc"
              checked={autoCalculate}
              onCheckedChange={setAutoCalculate}
            />
          </div>
          <Button variant="outline" onClick={handleReset}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Sıfırla
          </Button>
          {!autoCalculate && (
            <Button onClick={handleManualCalculate}>
              <Calculator className="h-4 w-4 mr-2" />
              Hesapla
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Sol Taraf - Bunkerlar */}
        <div className="xl:col-span-2 space-y-6">
          {bunkers.map((bunker) => (
            <Card
              key={bunker.id}
              className={`transition-all ${
                bunker.isActive
                  ? "border-green-200 bg-green-50/30"
                  : "border-gray-200 bg-gray-50/30 opacity-60"
              }`}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-white ${
                        bunker.isActive ? "bg-green-600" : "bg-gray-400"
                      }`}
                    >
                      {bunker.number}
                    </div>
                    <div>
                      <CardTitle className="text-lg">Bunker {bunker.number}</CardTitle>
                      <CardDescription>
                        {bunker.product?.name || "Ürün seçilmedi"}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={bunker.isActive ? "default" : "secondary"}>
                      {bunker.isActive ? "Aktif" : "Pasif"}
                    </Badge>
                    <Switch
                      checked={bunker.isActive}
                      onCheckedChange={() => toggleBunkerActive(bunker.id)}
                    />
                  </div>
                </div>
              </CardHeader>

              {bunker.isActive && (
                <CardContent className="space-y-4">
                  {/* Ürün Seçimi, Ürün İsmi, Miktar ve Oran - Tek Satırda */}
                  <div className="grid grid-cols-1 lg:grid-cols-4 gap-3">
                    <div className="space-y-2">
                      <Label className="text-sm">Ürün Seçimi</Label>
                      <Select
                        value={bunker.product?.id || ""}
                        onValueChange={(value) => applyProductPreset(bunker.id, value)}
                      >
                        <SelectTrigger className="h-10">
                          <SelectValue placeholder="Ürün seçin..." />
                        </SelectTrigger>
                        <SelectContent>
                          {PRODUCT_PRESETS.map((preset) => (
                            <SelectItem key={preset.id} value={preset.id}>
                              <div className="flex items-center gap-2">
                                <Package className="h-4 w-4" />
                                <div>
                                  <div className="font-medium">{preset.name}</div>
                                  <div className="text-xs text-gray-500">{preset.type}</div>
                                </div>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm">Ürün İsmi (Opsiyonel)</Label>
                      <Input
                        type="text"
                        value={bunker.productName || ""}
                        onChange={(e) => updateProductName(bunker.id, e.target.value)}
                        placeholder="Ürün ismi girin..."
                        className="h-10"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm">Miktar (kg)</Label>
                      <Input
                        type="number"
                        value={bunker.weight || ""}
                        onChange={(e) =>
                          updateBunkerWeight(bunker.id, parseFloat(e.target.value) || 0)
                        }
                        placeholder="0"
                        min="0"
                        step="0.01"
                        className="h-10"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm">Oran (%)</Label>
                      <Input
                        type="number"
                        value={bunker.percentage || ""}
                        onChange={(e) =>
                          updateBunkerPercentage(bunker.id, parseFloat(e.target.value) || 0)
                        }
                        placeholder="0"
                        min="0"
                        max="100"
                        step="0.01"
                        className="h-10"
                      />
                    </div>
                  </div>
                  
                  <p className="text-xs text-gray-500">
                    Mevcut Stok: {bunker.currentStock} kg
                  </p>

                  <Separator />

                  {/* Analiz Değerleri */}
                  <div>
                    <Label className="text-sm font-semibold mb-3 flex items-center gap-2">
                      <Beaker className="h-4 w-4" />
                      Analiz Değerleri
                    </Label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-2">
                      <div className="space-y-1">
                        <Label className="text-xs">Protein (%)</Label>
                        <Input
                          type="number"
                          value={bunker.analysis.protein || ""}
                          onChange={(e) =>
                            updateAnalysisValue(
                              bunker.id,
                              "protein",
                              parseFloat(e.target.value) || 0
                            )
                          }
                          step="0.1"
                          min="0"
                          max="100"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs">Yağ (%)</Label>
                        <Input
                          type="number"
                          value={bunker.analysis.fat || ""}
                          onChange={(e) =>
                            updateAnalysisValue(
                              bunker.id,
                              "fat",
                              parseFloat(e.target.value) || 0
                            )
                          }
                          step="0.1"
                          min="0"
                          max="100"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs">Kül (%)</Label>
                        <Input
                          type="number"
                          value={bunker.analysis.ash || ""}
                          onChange={(e) =>
                            updateAnalysisValue(
                              bunker.id,
                              "ash",
                              parseFloat(e.target.value) || 0
                            )
                          }
                          step="0.1"
                          min="0"
                          max="100"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs">Nem (%)</Label>
                        <Input
                          type="number"
                          value={bunker.analysis.moisture || ""}
                          onChange={(e) =>
                            updateAnalysisValue(
                              bunker.id,
                              "moisture",
                              parseFloat(e.target.value) || 0
                            )
                          }
                          step="0.1"
                          min="0"
                          max="100"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs">Sindirilebilirlik (%)</Label>
                        <Input
                          type="number"
                          value={bunker.analysis.digestibility || ""}
                          onChange={(e) =>
                            updateAnalysisValue(
                              bunker.id,
                              "digestibility",
                              parseFloat(e.target.value) || 0
                            )
                          }
                          step="0.1"
                          min="0"
                          max="100"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs">FFA (%)</Label>
                        <Input
                          type="number"
                          value={bunker.analysis.ffa || ""}
                          onChange={(e) =>
                            updateAnalysisValue(
                              bunker.id,
                              "ffa",
                              parseFloat(e.target.value) || 0
                            )
                          }
                          step="0.1"
                          min="0"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs">Peroksit (meq/kg)</Label>
                        <Input
                          type="number"
                          value={bunker.analysis.peroxide || ""}
                          onChange={(e) =>
                            updateAnalysisValue(
                              bunker.id,
                              "peroxide",
                              parseFloat(e.target.value) || 0
                            )
                          }
                          step="0.1"
                          min="0"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs">TVBN (mg/100g)</Label>
                        <Input
                          type="number"
                          value={bunker.analysis.tvbn || ""}
                          onChange={(e) =>
                            updateAnalysisValue(
                              bunker.id,
                              "tvbn",
                              parseFloat(e.target.value) || 0
                            )
                          }
                          step="0.1"
                          min="0"
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          ))}
        </div>

        {/* Sağ Taraf - Sonuçlar */}
        <div className="space-y-6">
          {/* Toplam Hedef Ağırlık */}
          <Card className="border-blue-200 bg-blue-50/30">
            <CardContent className="pt-6">
              <div className="space-y-2">
                <Label htmlFor="total-target" className="text-sm font-medium flex items-center gap-2">
                  <Info className="h-4 w-4 text-blue-600" />
                  Toplam Hedef Ağırlık
                </Label>
                <Input
                  id="total-target"
                  type="number"
                  value={totalTargetWeight || ""}
                  onChange={(e) => setTotalTargetWeight(parseFloat(e.target.value) || 0)}
                  placeholder="1000"
                  className="h-10"
                />
                <p className="text-xs text-gray-600">
                  Yüzde değerleri bu ağırlığa göre hesaplanır
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Özet */}
          <Card className="border-green-200 bg-gradient-to-br from-green-50 to-emerald-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-600" />
                Karışım Özeti
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Aktif Bunker:</span>
                <span className="font-bold text-lg">{results.activeBunkers}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Toplam Ağırlık:</span>
                <span className="font-bold text-lg text-green-600">
                  {formatWeight(results.totalWeight)}
                </span>
              </div>
              <Separator />
              <div className="space-y-2">
                {results.bunkerContributions.map((contrib) => (
                  <div key={contrib.bunkerId} className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      Bunker {contrib.bunkerNumber}:
                    </span>
                    <span className="font-medium">
                      {formatPercentage(contrib.percentage)}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Ağırlıklı Ortalama Sonuçlar */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5 text-blue-600" />
                Çıktı Ürün Analizi
              </CardTitle>
              <CardDescription>Ağırlıklı ortalama değerler</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <div className="text-xs text-gray-600 mb-1">Protein</div>
                  <div className="text-lg font-bold text-blue-600">
                    {formatPercentage(results.weightedAverages.protein)}
                  </div>
                </div>

                <div className="p-3 bg-orange-50 rounded-lg">
                  <div className="text-xs text-gray-600 mb-1">Yağ</div>
                  <div className="text-lg font-bold text-orange-600">
                    {formatPercentage(results.weightedAverages.fat)}
                  </div>
                </div>

                <div className="p-3 bg-gray-100 rounded-lg">
                  <div className="text-xs text-gray-600 mb-1">Kül</div>
                  <div className="text-lg font-bold text-gray-700">
                    {formatPercentage(results.weightedAverages.ash)}
                  </div>
                </div>

                <div className="p-3 bg-cyan-50 rounded-lg">
                  <div className="text-xs text-gray-600 mb-1">Nem</div>
                  <div className="text-lg font-bold text-cyan-600">
                    {formatPercentage(results.weightedAverages.moisture)}
                  </div>
                </div>

                <div className="p-3 bg-green-50 rounded-lg">
                  <div className="text-xs text-gray-600 mb-1">Sindirilebilirlik</div>
                  <div className="text-lg font-bold text-green-600">
                    {formatPercentage(results.weightedAverages.digestibility)}
                  </div>
                </div>

                <div className="p-3 bg-yellow-50 rounded-lg">
                  <div className="text-xs text-gray-600 mb-1">FFA</div>
                  <div className="text-lg font-bold text-yellow-600">
                    {formatPercentage(results.weightedAverages.ffa)}
                  </div>
                </div>

                <div className="p-3 bg-red-50 rounded-lg">
                  <div className="text-xs text-gray-600 mb-1">Peroksit</div>
                  <div className="text-lg font-bold text-red-600">
                    {formatValue(results.weightedAverages.peroxide)} meq/kg
                  </div>
                </div>

                <div className="p-3 bg-purple-50 rounded-lg">
                  <div className="text-xs text-gray-600 mb-1">TVBN</div>
                  <div className="text-lg font-bold text-purple-600">
                    {formatValue(results.weightedAverages.tvbn)} mg/100g
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Uyarılar ve Hatalar */}
          {results.calculationDetails.errors.length > 0 && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <div className="font-semibold mb-2">Hatalar:</div>
                <ul className="list-disc list-inside space-y-1">
                  {results.calculationDetails.errors.map((error, idx) => (
                    <li key={idx} className="text-sm">{error}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          {results.calculationDetails.warnings.length > 0 && (
            <Alert className="border-yellow-200 bg-yellow-50">
              <Info className="h-4 w-4 text-yellow-600" />
              <AlertDescription>
                <div className="font-semibold mb-2 text-yellow-800">Uyarılar:</div>
                <ul className="list-disc list-inside space-y-1">
                  {results.calculationDetails.warnings.map((warning, idx) => (
                    <li key={idx} className="text-sm text-yellow-700">{warning}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          {/* Durum */}
          {results.calculationDetails.isValid && (
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                Hesaplama başarılı! Tüm değerler geçerli.
              </AlertDescription>
            </Alert>
          )}
        </div>
      </div>

      {/* Kaydet Dialog */}
      <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reçete Kaydet</DialogTitle>
            <DialogDescription>
              Bu dozajlama reçetesini kaydedin ve daha sonra kullanın
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="recipe-name">Reçete Adı *</Label>
              <Input
                id="recipe-name"
                value={recipeName}
                onChange={(e) => setRecipeName(e.target.value)}
                placeholder="Örn: Standart Yem Karışımı"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="recipe-description">Açıklama</Label>
              <Textarea
                id="recipe-description"
                value={recipeDescription}
                onChange={(e) => setRecipeDescription(e.target.value)}
                placeholder="Reçete hakkında notlar..."
                rows={3}
              />
            </div>
            <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
              <div className="font-medium mb-1">Kaydedilecek Bilgiler:</div>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>Aktif bunker sayısı: {results.activeBunkers}</li>
                <li>Toplam ağırlık: {results.totalWeight} kg</li>
                <li>Protein: {results.weightedAverages.protein.toFixed(2)}%</li>
                <li>Yağ: {results.weightedAverages.fat.toFixed(2)}%</li>
              </ul>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowSaveDialog(false)}
              disabled={isSaving}
            >
              İptal
            </Button>
            <Button onClick={handleSaveRecipe} disabled={isSaving}>
              {isSaving ? "Kaydediliyor..." : "Kaydet"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Liste Dialog */}
      <Dialog open={showListDialog} onOpenChange={setShowListDialog}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Kaydedilmiş Reçeteler</DialogTitle>
            <DialogDescription>
              Daha önce kaydettiğiniz dozajlama reçetelerini görüntüleyin
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            {isLoadingRecipes ? (
              <div className="text-center py-8 text-gray-500">
                Yükleniyor...
              </div>
            ) : savedRecipes.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                Henüz kaydedilmiş reçete yok
              </div>
            ) : (
              <div className="space-y-3">
                {savedRecipes.map((recipe) => (
                  <Card key={recipe.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-gray-900">{recipe.name}</h3>
                            <Badge variant="outline" className="text-xs">
                              {recipe.code}
                            </Badge>
                          </div>
                          {recipe.description && (
                            <p className="text-sm text-gray-600 mb-2">{recipe.description}</p>
                          )}
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span>Toplam: {recipe.batchSize} kg</span>
                            {recipe.targetProtein && (
                              <span>Protein: {recipe.targetProtein.toFixed(2)}%</span>
                            )}
                            {recipe.targetFat && (
                              <span>Yağ: {recipe.targetFat.toFixed(2)}%</span>
                            )}
                            <span>
                              {new Date(recipe.createdAt).toLocaleDateString("tr-TR")}
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => loadRecipeIntoBunkers(recipe)}
                          >
                            Yükle
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowListDialog(false)}>
              Kapat
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
