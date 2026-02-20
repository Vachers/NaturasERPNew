"use client"

import React, { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Save, Package, BarChart3, Minus as MinusIcon, Loader2 } from "lucide-react"
import Link from "next/link"
import { useRouter, useParams } from "next/navigation"
import { toast } from "sonner"
import {
  BatchRow, calculateBatchRow, calculateProductionSummary,
  createEmptyBatchRow, formatPercentage, formatDeviation,
  formatProtein, getDeviationColor
} from "@/types/automation"

interface ProductionData {
  id: string
  code: string
  batchNumber: string
  date: string
  status: string
  notes: string | null
  bunker1Product: any
  bunker2Product: any
  bunker3Product: any
  bunker4Product: any
  batches: any[]
  bunkerData: any[]
}

export default function EditProductionPage() {
  const router = useRouter()
  const params = useParams()
  const productionId = params.id as string
  const inputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({})

  const [isLoading, setIsLoading] = useState(true)
  const [production, setProduction] = useState<ProductionData | null>(null)
  const [batches, setBatches] = useState<BatchRow[]>([])
  const [currentBatchNumber, setCurrentBatchNumber] = useState(1)
  const [notes, setNotes] = useState("")
  const [status, setStatus] = useState("PLANNING")
  const [isSaving, setIsSaving] = useState(false)

  // Bunker protein values from bunkerData
  const [bunkerProteins, setBunkerProteins] = useState<number[]>([0, 0, 0, 0])
  const [bunkerTargets, setBunkerTargets] = useState<number[]>([0, 0, 0, 0])
  const [bunkerCount, setBunkerCount] = useState(3)

  useEffect(() => {
    loadProduction()
  }, [productionId])

  const loadProduction = async () => {
    setIsLoading(true)
    try {
      const res = await fetch("/api/automation/production/" + productionId)
      const data = await res.json()
      if (!data.success) {
        toast.error(data.error || "Üretim kaydı bulunamadı")
        router.push("/dashboard/automation")
        return
      }

      const prod = data.data
      setProduction(prod)
      setNotes(prod.notes || "")
      setStatus(prod.status || "PLANNING")

      // Load bunker data
      const bData = prod.bunkerData || []
      const proteins = [0, 0, 0, 0]
      bData.forEach((bd: any) => {
        const idx = (bd.bunkerNumber || 1) - 1
        if (idx >= 0 && idx < 4) proteins[idx] = bd.protein || 0
      })
      setBunkerProteins(proteins)

      // Determine bunker count from product assignments
      const hasB4 = prod.bunker4Product && prod.bunker4Product.id
      setBunkerCount(hasB4 ? 4 : 3)

      // Convert existing batches to BatchRow format
      if (prod.batches && prod.batches.length > 0) {
        const loadedBatches: BatchRow[] = prod.batches.map((b: any) => ({
          id: b.id || crypto.randomUUID(),
          batchNumber: "BATCH-" + String(b.rowNumber || 1).padStart(3, "0"),
          timestamp: new Date(b.date || b.createdAt || Date.now()),
          bunker1Kg: b.bunker1Amount || 0,
          bunker2Kg: b.bunker2Amount || 0,
          bunker3Kg: b.bunker3Amount || 0,
          bunker4Kg: b.bunker4Amount || 0,
          bunker1Percentage: b.bunker1Percentage || 0,
          bunker2Percentage: b.bunker2Percentage || 0,
          bunker3Percentage: b.bunker3Percentage || 0,
          bunker4Percentage: b.bunker4Percentage || 0,
          bunker1Deviation: b.bunker1Sigma || 0,
          bunker2Deviation: b.bunker2Sigma || 0,
          bunker3Deviation: b.bunker3Sigma || 0,
          bunker4Deviation: b.bunker4Sigma || 0,
          totalKg: b.totalAmount || 0,
          averageProtein: b.totalProtein || 0,
        }))
        setBatches(loadedBatches)
        setCurrentBatchNumber(loadedBatches.length + 1)
      }
    } catch (error) {
      console.error("Load error:", error)
      toast.error("Üretim kaydı yüklenirken hata oluştu")
      router.push("/dashboard/automation")
    } finally {
      setIsLoading(false)
    }
  }

  const addNewBatch = () => {
    const batchNum = "BATCH-" + String(currentBatchNumber).padStart(3, "0")
    const newBatch = createEmptyBatchRow(batchNum)
    setBatches(prev => [...prev, newBatch])
    setCurrentBatchNumber(prev => prev + 1)
    setTimeout(() => {
      const firstInput = inputRefs.current[newBatch.id + "-0"]
      if (firstInput) firstInput.focus()
    }, 100)
  }

  const updateBatchWeight = (batchId: string, bunkerIndex: number, weight: number) => {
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
      const calculated = calculateBatchRow(weights, bunkerProteins, bunkerTargets)
      Object.assign(batch, calculated)
      newBatches[batchIdx] = batch
      return newBatches
    })
  }

  const handleKeyDown = (e: React.KeyboardEvent, batchId: string, bunkerIndex: number) => {
    if (e.key === "Enter") {
      e.preventDefault()
      if (bunkerIndex === bunkerCount - 1) {
        addNewBatch()
      } else {
        const nextInput = inputRefs.current[batchId + "-" + (bunkerIndex + 1)]
        if (nextInput) nextInput.focus()
      }
    }
  }

  const deleteBatch = (batchId: string) => {
    setBatches(prev => prev.filter(b => b.id !== batchId))
  }

  const handleSave = async () => {
    if (!production) return
    setIsSaving(true)
    try {
      // 1. Update production record
      const prodRes = await fetch("/api/automation/production/" + productionId, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes, status }),
      })
      const prodData = await prodRes.json()
      if (!prodData.success) {
        toast.error(prodData.error || "Güncelleme başarısız")
        setIsSaving(false)
        return
      }

      // 2. Delete old batches by productionId, then re-save
      await fetch("/api/automation/batches?productionId=" + productionId, { method: "DELETE" })

      // 3. Save current batches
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

      toast.success("Üretim güncellendi (" + savedCount + " batch)")
      router.push("/dashboard/automation")
    } catch (error) {
      console.error("Save error:", error)
      toast.error("Kayıt sırasında hata oluştu")
    } finally {
      setIsSaving(false)
    }
  }

  const getStatusLabel = (s: string) => {
    const map: Record<string, string> = {
      PLANNING: "Planlama", IN_PROGRESS: "Devam Ediyor", COMPLETED: "Tamamlandı", CANCELLED: "İptal",
    }
    return map[s] || s
  }

  const summary = batches.length > 0 ? calculateProductionSummary(batches) : null

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
        <span className="ml-3 text-gray-500">Yükleniyor...</span>
      </div>
    )
  }

  if (!production) {
    return (
      <div className="text-center py-12 text-gray-500">
        Üretim kaydı bulunamadı
      </div>
    )
  }

  const bunkerNames = [
    production.bunker1Product?.name || "Bunker 1",
    production.bunker2Product?.name || "Bunker 2",
    production.bunker3Product?.name || "Bunker 3",
    production.bunker4Product?.name || "Bunker 4",
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/automation">
            <Button variant="ghost" size="icon"><ArrowLeft className="h-5 w-5" /></Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Üretim Düzenle</h1>
            <p className="text-gray-600 mt-1">
              {production.code} - {production.date ? new Date(production.date).toLocaleDateString("tr-TR") : ""}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={handleSave} disabled={isSaving} className="gap-2">
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {isSaving ? "Kaydediliyor..." : "Kaydet"}
          </Button>
        </div>
      </div>

      {/* Üretim Bilgileri */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Package className="h-4 w-4 text-blue-600" />
              Üretim Bilgileri
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs text-gray-500">Üretim Kodu</Label>
                <p className="font-mono font-medium">{production.code}</p>
              </div>
              <div>
                <Label className="text-xs text-gray-500">Batch No</Label>
                <p className="font-medium">{production.batchNumber}</p>
              </div>
              <div>
                <Label className="text-xs text-gray-500">Tarih</Label>
                <p>{production.date ? new Date(production.date).toLocaleDateString("tr-TR") : "-"}</p>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-gray-500">Durum</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger className="h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PLANNING">Planlama</SelectItem>
                    <SelectItem value="IN_PROGRESS">Devam Ediyor</SelectItem>
                    <SelectItem value="COMPLETED">Tamamlandı</SelectItem>
                    <SelectItem value="CANCELLED">İptal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-gray-500">Notlar</Label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Üretim notları..." />
            </div>
            {/* Bunker ürün bilgileri */}
            <Separator />
            <div className="grid grid-cols-2 gap-2 text-xs">
              {bunkerNames.slice(0, bunkerCount).map((name, i) => (
                <div key={i} className="p-2 bg-gray-50 rounded border">
                  <div className="font-semibold">B{i + 1}: {name}</div>
                  {bunkerProteins[i] > 0 && <div className="text-gray-600">Protein: {bunkerProteins[i].toFixed(2)}%</div>}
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

      {/* Batch Tablosu */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Batch Kayıtları</CardTitle>
              <p className="text-sm text-gray-600 mt-1">Kg değerlerini girin, Enter ile yeni satır ekleyin</p>
            </div>
            <Button onClick={addNewBatch} size="sm" variant="outline">+ Yeni Batch</Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto border rounded-lg">
            <table className="w-full text-sm">
              <thead className="bg-gray-100 border-b-2">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold w-28">Batch No</th>
                  {bunkerNames.slice(0, bunkerCount).map((name, i) => (
                    <React.Fragment key={i}>
                      <th className="px-3 py-2 text-center font-semibold bg-blue-50 w-28">B{i + 1} kg</th>
                      <th className="px-3 py-2 text-center font-semibold bg-blue-50/50 w-20">B{i + 1} %</th>
                      <th className="px-3 py-2 text-center font-semibold bg-blue-50/30 w-24">Sapma</th>
                    </React.Fragment>
                  ))}
                  <th className="px-3 py-2 text-center font-semibold bg-green-50 w-28">Toplam kg</th>
                  <th className="px-3 py-2 text-center font-semibold bg-purple-50 w-28">Ort. Protein</th>
                  <th className="px-3 py-2 w-10"></th>
                </tr>
              </thead>
              <tbody>
                {batches.map((batch) => (
                  <tr key={batch.id} className="border-b hover:bg-gray-50">
                    <td className="px-3 py-2 font-mono text-xs font-medium">{batch.batchNumber}</td>
                    {/* Bunker 1 */}
                    <td className="px-3 py-2">
                      <input
                        ref={(el) => { inputRefs.current[batch.id + "-0"] = el }}
                        type="number"
                        value={batch.bunker1Kg || ""}
                        onChange={(e) => updateBatchWeight(batch.id, 0, parseFloat(e.target.value) || 0)}
                        onKeyDown={(e) => handleKeyDown(e, batch.id, 0)}
                        placeholder="0" step="0.01"
                        className="w-full px-2 py-1 border rounded text-center focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </td>
                    <td className="px-3 py-2 text-center font-mono text-xs">{formatPercentage(batch.bunker1Percentage)}</td>
                    <td className={"px-3 py-2 text-center font-mono text-xs font-medium " + getDeviationColor(batch.bunker1Deviation)}>
                      {formatDeviation(batch.bunker1Deviation)}
                    </td>
                    {/* Bunker 2 */}
                    <td className="px-3 py-2">
                      <input
                        ref={(el) => { inputRefs.current[batch.id + "-1"] = el }}
                        type="number"
                        value={batch.bunker2Kg || ""}
                        onChange={(e) => updateBatchWeight(batch.id, 1, parseFloat(e.target.value) || 0)}
                        onKeyDown={(e) => handleKeyDown(e, batch.id, 1)}
                        placeholder="0" step="0.01"
                        className="w-full px-2 py-1 border rounded text-center focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </td>
                    <td className="px-3 py-2 text-center font-mono text-xs">{formatPercentage(batch.bunker2Percentage)}</td>
                    <td className={"px-3 py-2 text-center font-mono text-xs font-medium " + getDeviationColor(batch.bunker2Deviation)}>
                      {formatDeviation(batch.bunker2Deviation)}
                    </td>
                    {/* Bunker 3 */}
                    <td className="px-3 py-2">
                      <input
                        ref={(el) => { inputRefs.current[batch.id + "-2"] = el }}
                        type="number"
                        value={batch.bunker3Kg || ""}
                        onChange={(e) => updateBatchWeight(batch.id, 2, parseFloat(e.target.value) || 0)}
                        onKeyDown={(e) => handleKeyDown(e, batch.id, 2)}
                        placeholder="0" step="0.01"
                        className="w-full px-2 py-1 border rounded text-center focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </td>
                    <td className="px-3 py-2 text-center font-mono text-xs">{formatPercentage(batch.bunker3Percentage)}</td>
                    <td className={"px-3 py-2 text-center font-mono text-xs font-medium " + getDeviationColor(batch.bunker3Deviation)}>
                      {formatDeviation(batch.bunker3Deviation)}
                    </td>
                    {/* Bunker 4 (conditional) */}
                    {bunkerCount === 4 && (
                      <>
                        <td className="px-3 py-2">
                          <input
                            ref={(el) => { inputRefs.current[batch.id + "-3"] = el }}
                            type="number"
                            value={batch.bunker4Kg || ""}
                            onChange={(e) => updateBatchWeight(batch.id, 3, parseFloat(e.target.value) || 0)}
                            onKeyDown={(e) => handleKeyDown(e, batch.id, 3)}
                            placeholder="0" step="0.01"
                            className="w-full px-2 py-1 border rounded text-center focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </td>
                        <td className="px-3 py-2 text-center font-mono text-xs">{formatPercentage(batch.bunker4Percentage || 0)}</td>
                        <td className={"px-3 py-2 text-center font-mono text-xs font-medium " + getDeviationColor(batch.bunker4Deviation || 0)}>
                          {formatDeviation(batch.bunker4Deviation || 0)}
                        </td>
                      </>
                    )}
                    <td className="px-3 py-2 text-center font-semibold text-sm">{batch.totalKg.toFixed(2)}</td>
                    <td className="px-3 py-2 text-center font-semibold text-sm text-purple-700">{formatProtein(batch.averageProtein)}</td>
                    <td className="px-3 py-2 text-center">
                      <button onClick={() => deleteBatch(batch.id)} className="p-1 hover:bg-red-100 rounded text-red-600">
                        <MinusIcon className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {batches.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              Henüz batch kaydı yok. Yukarıdaki butona tıklayarak yeni batch ekleyin.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
