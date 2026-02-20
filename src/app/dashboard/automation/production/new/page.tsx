"use client"

import React, { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, Save, Settings, Package, BarChart3, Minus as MinusIcon } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  ProductionSetup, BatchRow, BunkerConfig, calculateBatchRow, calculateProductionSummary,
  createEmptyBatchRow, generateProductionCode, formatPercentage, formatDeviation,
  formatProtein, getDeviationColor
} from "@/types/automation"

export default function NewProductionPage() {
  const router = useRouter()
  const inputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({})
  const [showSetupDialog, setShowSetupDialog] = useState(true)
  const [isSetupComplete, setIsSetupComplete] = useState(false)
  const [productionCode, setProductionCode] = useState("")
  const [productionDate, setProductionDate] = useState(new Date().toISOString().split("T")[0])
  const [bunkerCount, setBunkerCount] = useState<number>(3)
  const [bunker1Product, setBunker1Product] = useState("")
  const [bunker1Protein, setBunker1Protein] = useState<number>(0)
  const [bunker1Target, setBunker1Target] = useState<number>(0)
  const [bunker2Product, setBunker2Product] = useState("")
  const [bunker2Protein, setBunker2Protein] = useState<number>(0)
  const [bunker2Target, setBunker2Target] = useState<number>(0)
  const [bunker3Product, setBunker3Product] = useState("")
  const [bunker3Protein, setBunker3Protein] = useState<number>(0)
  const [bunker3Target, setBunker3Target] = useState<number>(0)
  const [bunker4Product, setBunker4Product] = useState("")
  const [bunker4Protein, setBunker4Protein] = useState<number>(0)
  const [bunker4Target, setBunker4Target] = useState<number>(0)
  const [setup, setSetup] = useState<ProductionSetup | null>(null)
  const [batches, setBatches] = useState<BatchRow[]>([])
  const [currentBatchNumber, setCurrentBatchNumber] = useState(1)
  const [productionSequence, setProductionSequence] = useState(1)

  useEffect(() => {
    const code = generateProductionCode(new Date(productionDate), productionSequence)
    setProductionCode(code)
  }, [productionDate, productionSequence])

  useEffect(() => {
    if (isSetupComplete && batches.length === 0) {
      addNewBatch()
    }
  }, [isSetupComplete])

  const isSetupValid = () => {
    if (!productionCode || !productionDate) return false
    if (!bunker1Product || bunker1Protein === 0 || bunker1Target === 0) return false
    if (!bunker2Product || bunker2Protein === 0 || bunker2Target === 0) return false
    if (!bunker3Product || bunker3Protein === 0 || bunker3Target === 0) return false
    if (bunkerCount === 4 && (!bunker4Product || bunker4Protein === 0 || bunker4Target === 0)) return false
    const totalTarget = bunker1Target + bunker2Target + bunker3Target + (bunkerCount === 4 ? bunker4Target : 0)
    if (Math.abs(totalTarget - 100) > 0.01) {
      toast.error("Hedef yüzdelerin toplamı %100 olmalıdır")
      return false
    }
    return true
  }

  const handleCompleteSetup = () => {
    if (!isSetupValid()) return
    const bunkers: BunkerConfig[] = [
      { bunkerNumber: 1, productName: bunker1Product, proteinValue: bunker1Protein, targetPercentage: bunker1Target },
      { bunkerNumber: 2, productName: bunker2Product, proteinValue: bunker2Protein, targetPercentage: bunker2Target },
      { bunkerNumber: 3, productName: bunker3Product, proteinValue: bunker3Protein, targetPercentage: bunker3Target },
    ]
    if (bunkerCount === 4) {
      bunkers.push({ bunkerNumber: 4, productName: bunker4Product, proteinValue: bunker4Protein, targetPercentage: bunker4Target })
    }
    const newSetup: ProductionSetup = { productionCode, productionDate, bunkerCount, bunkers }
    setSetup(newSetup)
    setIsSetupComplete(true)
    setShowSetupDialog(false)
    toast.success("Üretim kurulumu tamamlandı")
  }

  const addNewBatch = () => {
    const batchNumber = `BATCH-${String(currentBatchNumber).padStart(3, "0")}`
    const newBatch = createEmptyBatchRow(batchNumber)
    setBatches(prev => [...prev, newBatch])
    setCurrentBatchNumber(prev => prev + 1)
    setTimeout(() => {
      const firstInput = inputRefs.current[`${newBatch.id}-0`]
      if (firstInput) firstInput.focus()
    }, 100)
  }

  const updateBatchWeight = (batchId: string, bunkerIndex: number, weight: number) => {
    if (!setup) return
    setBatches(prev => {
      const batchIdx = prev.findIndex(b => b.id === batchId)
      if (batchIdx === -1) return prev
      const newBatches = [...prev]
      const batch = { ...newBatches[batchIdx] }
      const weights = [
        bunkerIndex === 0 ? weight : batch.bunker1Kg,
        bunkerIndex === 1 ? weight : batch.bunker2Kg,
        bunkerIndex === 2 ? weight : batch.bunker3Kg,
        bunkerIndex === 3 ? weight : (batch.bunker4Kg || 0),
      ]
      const proteins = setup.bunkers.map(b => b.proteinValue)
      const targets = setup.bunkers.map(b => b.targetPercentage)
      const calculated = calculateBatchRow(weights, proteins, targets)
      Object.assign(batch, calculated)
      newBatches[batchIdx] = batch
      return newBatches
    })
  }

  const handleKeyDown = (e: React.KeyboardEvent, batchId: string, bunkerIndex: number) => {
    if (e.key === "Enter") {
      e.preventDefault()
      if (bunkerIndex === setup!.bunkerCount - 1) {
        addNewBatch()
      } else {
        const nextInput = inputRefs.current[`${batchId}-${bunkerIndex + 1}`]
        if (nextInput) nextInput.focus()
      }
    }
  }

  const deleteBatch = (batchId: string) => {
    setBatches(prev => prev.filter(b => b.id !== batchId))
  }

  const handleSave = async () => {
    if (!setup || batches.length === 0) {
      toast.error("En az bir batch girişi yapmalısınız")
      return
    }

    try {
      // 1. Create production record
      const prodRes = await fetch("/api/automation/production", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          batchNumber: setup.productionCode,
          date: new Date(setup.productionDate).toISOString(),
          notes: `Bunker sayısı: ${setup.bunkerCount}`,
        }),
      })
      const prodData = await prodRes.json()
      if (!prodData.success) {
        toast.error(prodData.error || "Üretim kaydı oluşturulamadı")
        return
      }

      const productionId = prodData.data.id

      // 2. Save each batch
      let savedCount = 0
      for (let i = 0; i < batches.length; i++) {
        const batch = batches[i]
        const batchRes = await fetch("/api/automation/batches", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productionId,
            rowNumber: i + 1,
            date: batch.timestamp.toISOString(),
            bunker1Amount: batch.bunker1Kg || 0,
            bunker2Amount: batch.bunker2Kg || 0,
            bunker3Amount: batch.bunker3Kg || 0,
            bunker4Amount: batch.bunker4Kg || 0,
          }),
        })
        const batchData = await batchRes.json()
        if (batchData.success) savedCount++
      }

      toast.success(`Üretim kaydedildi (${savedCount} batch)`)
      router.push("/dashboard/automation")
    } catch (error) {
      console.error("Save error:", error)
      toast.error("Kayıt sırasında hata oluştu")
    }
  }

  const summary = batches.length > 0 ? calculateProductionSummary(batches) : null

  return (
    <div className="space-y-6">
      <Dialog open={showSetupDialog} onOpenChange={setShowSetupDialog}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Üretim Kurulumu</DialogTitle>
            <DialogDescription>Bunker bilgileri ve hedef yüzdeleri girin (Toplam %100 olmalı)</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>Üretim Kodu</Label>
                <Input value={productionCode} readOnly className="font-mono bg-gray-50" />
              </div>
              <div className="space-y-2">
                <Label>Üretim Tarihi *</Label>
                <Input type="date" value={productionDate} onChange={(e) => setProductionDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Sıra No *</Label>
                <Input 
                  type="number" 
                  value={productionSequence} 
                  onChange={(e) => setProductionSequence(parseInt(e.target.value) || 1)} 
                  min="1"
                  placeholder="1"
                />
              </div>
              <div className="space-y-2">
                <Label>Bunker Sayısı *</Label>
                <Select value={String(bunkerCount)} onValueChange={(value) => setBunkerCount(Number(value))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2">2 Bunker</SelectItem>
                    <SelectItem value="3">3 Bunker</SelectItem>
                    <SelectItem value="4">4 Bunker</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Separator />
            <div className="grid grid-cols-1 gap-3">
              <div className="grid grid-cols-4 gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="space-y-2">
                  <Label className="text-xs">Bunker 1 - Ürün *</Label>
                  <Input value={bunker1Product} onChange={(e) => setBunker1Product(e.target.value)} placeholder="Mısır" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">Protein (%) *</Label>
                  <Input type="number" value={bunker1Protein || ""} onChange={(e) => setBunker1Protein(parseFloat(e.target.value) || 0)} step="0.01" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">Hedef (%) *</Label>
                  <Input type="number" value={bunker1Target || ""} onChange={(e) => setBunker1Target(parseFloat(e.target.value) || 0)} step="0.01" />
                </div>
                <div className="flex items-end">
                  <Badge className="bg-blue-100 text-blue-700">B1</Badge>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="space-y-2">
                  <Label className="text-xs">Bunker 2 - Ürün *</Label>
                  <Input value={bunker2Product} onChange={(e) => setBunker2Product(e.target.value)} placeholder="Soya" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">Protein (%) *</Label>
                  <Input type="number" value={bunker2Protein || ""} onChange={(e) => setBunker2Protein(parseFloat(e.target.value) || 0)} step="0.01" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">Hedef (%) *</Label>
                  <Input type="number" value={bunker2Target || ""} onChange={(e) => setBunker2Target(parseFloat(e.target.value) || 0)} step="0.01" />
                </div>
                <div className="flex items-end">
                  <Badge className="bg-green-100 text-green-700">B2</Badge>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="space-y-2">
                  <Label className="text-xs">Bunker 3 - Ürün *</Label>
                  <Input value={bunker3Product} onChange={(e) => setBunker3Product(e.target.value)} placeholder="Kepek" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">Protein (%) *</Label>
                  <Input type="number" value={bunker3Protein || ""} onChange={(e) => setBunker3Protein(parseFloat(e.target.value) || 0)} step="0.01" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">Hedef (%) *</Label>
                  <Input type="number" value={bunker3Target || ""} onChange={(e) => setBunker3Target(parseFloat(e.target.value) || 0)} step="0.01" />
                </div>
                <div className="flex items-end">
                  <Badge className="bg-purple-100 text-purple-700">B3</Badge>
                </div>
              </div>
              {bunkerCount === 4 && (
                <div className="grid grid-cols-4 gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="space-y-2">
                    <Label className="text-xs">Bunker 4 - Ürün *</Label>
                    <Input value={bunker4Product} onChange={(e) => setBunker4Product(e.target.value)} placeholder="Balık Unu" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Protein (%) *</Label>
                    <Input type="number" value={bunker4Protein || ""} onChange={(e) => setBunker4Protein(parseFloat(e.target.value) || 0)} step="0.01" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Hedef (%) *</Label>
                    <Input type="number" value={bunker4Target || ""} onChange={(e) => setBunker4Target(parseFloat(e.target.value) || 0)} step="0.01" />
                  </div>
                  <div className="flex items-end">
                    <Badge className="bg-orange-100 text-orange-700">B4</Badge>
                  </div>
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleCompleteSetup} disabled={!isSetupValid()} className="w-full">
              Kurulumu Tamamla ve Veri Girişine Başla
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/automation">
            <Button variant="ghost" size="icon"><ArrowLeft className="h-5 w-5" /></Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Batch Veri Girişi</h1>
            <p className="text-gray-600 mt-1">
              {setup?.productionCode} - {setup && new Date(setup.productionDate).toLocaleDateString("tr-TR")}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => setShowSetupDialog(true)} className="gap-2">
            <Settings className="h-4 w-4" />Kurulum
          </Button>
          <Button onClick={handleSave} disabled={!isSetupComplete || batches.length === 0} className="gap-2">
            <Save className="h-4 w-4" />Kaydet
          </Button>
        </div>
      </div>

      {!isSetupComplete ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12 text-gray-500">
              <Settings className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p>Lütfen önce üretim kurulumunu tamamlayın</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="border-blue-200 bg-blue-50/30">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Package className="h-4 w-4 text-blue-600" />
                  Bunker Bilgileri
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {setup?.bunkers.map((bunker) => (
                    <div key={bunker.bunkerNumber} className="p-2 bg-white rounded border">
                      <div className="font-semibold text-gray-900">B{bunker.bunkerNumber}: {bunker.productName}</div>
                      <div className="text-gray-600">Protein: {bunker.proteinValue.toFixed(2)}%</div>
                      <div className="text-blue-700 font-medium">Hedef: {bunker.targetPercentage.toFixed(2)}%</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {summary && (
              <Card className="border-green-200 bg-gradient-to-br from-green-50 to-emerald-50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-green-600" />
                    Üretim Özeti
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <div className="text-gray-600">Toplam Batch</div>
                      <div className="text-lg font-bold">{summary.totalBatches}</div>
                    </div>
                    <div>
                      <div className="text-gray-600">Toplam Üretim</div>
                      <div className="text-lg font-bold text-green-700">{summary.grandTotalKg.toLocaleString()} kg</div>
                    </div>
                    <div>
                      <div className="text-gray-600">Ort. Batch</div>
                      <div className="font-medium">{summary.averageBatchWeight.toLocaleString()} kg</div>
                    </div>
                    <div>
                      <div className="text-gray-600">Genel Ort. Protein</div>
                      <div className="font-bold text-purple-700">{formatProtein(summary.overallAverageProtein)}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Batch Kayıtları - Excel Veri Girişi</CardTitle>
              <p className="text-sm text-gray-600">Sadece kg değerlerini girin. Enter tuşu ile yeni satır açılır.</p>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto border rounded-lg">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100 border-b-2">
                    <tr>
                      <th className="px-3 py-2 text-left font-semibold w-32">Batch No</th>
                      <th className="px-3 py-2 text-left font-semibold w-40">Tarih-Saat</th>
                      {setup?.bunkers.map((bunker) => (
                        <React.Fragment key={bunker.bunkerNumber}>
                          <th className="px-3 py-2 text-center font-semibold bg-blue-50 w-28">B{bunker.bunkerNumber} kg</th>
                          <th className="px-3 py-2 text-center font-semibold bg-blue-50/50 w-24">B{bunker.bunkerNumber} %</th>
                          <th className="px-3 py-2 text-center font-semibold bg-blue-50/30 w-28">Sapma</th>
                        </React.Fragment>
                      ))}
                      <th className="px-3 py-2 text-center font-semibold bg-green-50 w-32">Toplam kg</th>
                      <th className="px-3 py-2 text-center font-semibold bg-purple-50 w-32">Ort. Protein</th>
                      <th className="px-3 py-2 w-12"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {batches.map((batch) => (
                      <tr key={batch.id} className="border-b hover:bg-gray-50">
                        <td className="px-3 py-2 font-mono text-xs font-medium">{batch.batchNumber}</td>
                        <td className="px-3 py-2 text-xs text-gray-600">{batch.timestamp.toLocaleString("tr-TR")}</td>
                        <td className="px-3 py-2">
                          <input
                            ref={(el) => { inputRefs.current[`${batch.id}-0`] = el }}
                            type="number"
                            value={batch.bunker1Kg || ""}
                            onChange={(e) => updateBatchWeight(batch.id, 0, parseFloat(e.target.value) || 0)}
                            onKeyDown={(e) => handleKeyDown(e, batch.id, 0)}
                            placeholder="0"
                            step="0.01"
                            className="w-full px-2 py-1 border rounded text-center focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </td>
                        <td className="px-3 py-2 text-center font-mono text-xs">{formatPercentage(batch.bunker1Percentage)}</td>
                        <td className={`px-3 py-2 text-center font-mono text-xs font-medium ${getDeviationColor(batch.bunker1Deviation)}`}>
                          {formatDeviation(batch.bunker1Deviation)}
                        </td>
                        <td className="px-3 py-2">
                          <input
                            ref={(el) => { inputRefs.current[`${batch.id}-1`] = el }}
                            type="number"
                            value={batch.bunker2Kg || ""}
                            onChange={(e) => updateBatchWeight(batch.id, 1, parseFloat(e.target.value) || 0)}
                            onKeyDown={(e) => handleKeyDown(e, batch.id, 1)}
                            placeholder="0"
                            step="0.01"
                            className="w-full px-2 py-1 border rounded text-center focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </td>
                        <td className="px-3 py-2 text-center font-mono text-xs">{formatPercentage(batch.bunker2Percentage)}</td>
                        <td className={`px-3 py-2 text-center font-mono text-xs font-medium ${getDeviationColor(batch.bunker2Deviation)}`}>
                          {formatDeviation(batch.bunker2Deviation)}
                        </td>
                        <td className="px-3 py-2">
                          <input
                            ref={(el) => { inputRefs.current[`${batch.id}-2`] = el }}
                            type="number"
                            value={batch.bunker3Kg || ""}
                            onChange={(e) => updateBatchWeight(batch.id, 2, parseFloat(e.target.value) || 0)}
                            onKeyDown={(e) => handleKeyDown(e, batch.id, 2)}
                            placeholder="0"
                            step="0.01"
                            className="w-full px-2 py-1 border rounded text-center focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </td>
                        <td className="px-3 py-2 text-center font-mono text-xs">{formatPercentage(batch.bunker3Percentage)}</td>
                        <td className={`px-3 py-2 text-center font-mono text-xs font-medium ${getDeviationColor(batch.bunker3Deviation)}`}>
                          {formatDeviation(batch.bunker3Deviation)}
                        </td>
                        {setup?.bunkerCount === 4 && (
                          <>
                            <td className="px-3 py-2">
                              <input
                                ref={(el) => { inputRefs.current[`${batch.id}-3`] = el }}
                                type="number"
                                value={batch.bunker4Kg || ""}
                                onChange={(e) => updateBatchWeight(batch.id, 3, parseFloat(e.target.value) || 0)}
                                onKeyDown={(e) => handleKeyDown(e, batch.id, 3)}
                                placeholder="0"
                                step="0.01"
                                className="w-full px-2 py-1 border rounded text-center focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              />
                            </td>
                            <td className="px-3 py-2 text-center font-mono text-xs">{formatPercentage(batch.bunker4Percentage || 0)}</td>
                            <td className={`px-3 py-2 text-center font-mono text-xs font-medium ${getDeviationColor(batch.bunker4Deviation || 0)}`}>
                              {formatDeviation(batch.bunker4Deviation || 0)}
                            </td>
                          </>
                        )}
                        <td className="px-3 py-2 text-center font-semibold text-sm">{batch.totalKg.toFixed(2)}</td>
                        <td className="px-3 py-2 text-center font-semibold text-sm text-purple-700">{formatProtein(batch.averageProtein)}</td>
                        <td className="px-3 py-2 text-center">
                          <button
                            onClick={() => deleteBatch(batch.id)}
                            className="p-1 hover:bg-red-100 rounded text-red-600"
                          >
                            <MinusIcon className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200 text-sm text-blue-800">
                <strong>İpucu:</strong> Sadece kg değerlerini girin. Enter tuşuna basarak yeni batch ekleyin. Yüzde ve sapma değerleri otomatik hesaplanır.
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
