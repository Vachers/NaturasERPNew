"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { 
  Save, 
  Plus, 
  Settings, 
  Calendar,
  BarChart3,
  Package,
  Beaker,
  AlertTriangle,
  CheckCircle,
  Clock
} from "lucide-react"
import { BunkerGrid } from "@/components/automation/production/BunkerGrid"
import { ExcelDataGrid } from "@/components/automation/production/ExcelDataGrid"
import { BunkerInfoModal } from "@/components/automation/production/BunkerInfoModal"
import { ProductionInfoModal } from "@/components/automation/production/ProductionInfoModal"

interface Product {
  id: string
  code: string
  name: string
  unit: string
  stock?: number
}

interface BunkerStatus {
  product?: Product
  isActive: boolean
}

interface BunkerData {
  bunkerNumber: number
  protein: number
  fat: number
  ash: number
  moisture: number
  digestibility: number
  ffa: number
  peroxide: number
  tvbn: number
}

interface BatchRow {
  id?: string
  rowNumber: number
  date: Date
  bunker1Amount: number
  bunker2Amount: number
  bunker3Amount: number
  bunker4Amount: number
  bunker1Percentage: number
  bunker2Percentage: number
  bunker3Percentage: number
  bunker4Percentage: number
  bunker1Sigma: number
  bunker2Sigma: number
  bunker3Sigma: number
  bunker4Sigma: number
  totalAmount: number
  totalProtein: number
}

export default function NewAutomationProductionPage() {
  // State management
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [expectedAnalysisModalOpen, setExpectedAnalysisModalOpen] = useState(false)
  const [productionInfoModalOpen, setProductionInfoModalOpen] = useState(false)
  
  // Production data
  const [batchNumber, setBatchNumber] = useState("")
  const [productionDate, setProductionDate] = useState(new Date().toISOString().split('T')[0])
  const [bulkApplyDate, setBulkApplyDate] = useState(new Date().toISOString().split('T')[0])
  const [notes, setNotes] = useState("")
  
  // Bunker selections
  const [selectedProducts, setSelectedProducts] = useState<{
    bunker1?: Product
    bunker2?: Product
    bunker3?: Product
    bunker4?: Product
  }>({})

  // Bunker statuses (active/inactive)
  const [bunkerStatuses, setBunkerStatuses] = useState<{
    bunker1: BunkerStatus
    bunker2: BunkerStatus
    bunker3: BunkerStatus
    bunker4: BunkerStatus
  }>({
    bunker1: { isActive: true },
    bunker2: { isActive: true },
    bunker3: { isActive: true },
    bunker4: { isActive: true }
  })
  
  // Bunker analysis data
  const [bunkerAnalysisData, setBunkerAnalysisData] = useState<BunkerData[]>([
    { bunkerNumber: 1, protein: 0, fat: 0, ash: 0, moisture: 0, digestibility: 0, ffa: 0, peroxide: 0, tvbn: 0 },
    { bunkerNumber: 2, protein: 0, fat: 0, ash: 0, moisture: 0, digestibility: 0, ffa: 0, peroxide: 0, tvbn: 0 },
    { bunkerNumber: 3, protein: 0, fat: 0, ash: 0, moisture: 0, digestibility: 0, ffa: 0, peroxide: 0, tvbn: 0 },
    { bunkerNumber: 4, protein: 0, fat: 0, ash: 0, moisture: 0, digestibility: 0, ffa: 0, peroxide: 0, tvbn: 0 }
  ])
  
  // Excel data
  const [batchRows, setBatchRows] = useState<BatchRow[]>([
    {
      rowNumber: 1,
      date: new Date(),
      bunker1Amount: 0,
      bunker2Amount: 0,
      bunker3Amount: 0,
      bunker4Amount: 0,
      bunker1Percentage: 0,
      bunker2Percentage: 0,
      bunker3Percentage: 0,
      bunker4Percentage: 0,
      bunker1Sigma: 0,
      bunker2Sigma: 0,
      bunker3Sigma: 0,
      bunker4Sigma: 0,
      totalAmount: 0,
      totalProtein: 0
    }
  ])
  
  // Modal states
  const [bunkerInfoModalOpen, setBunkerInfoModalOpen] = useState(false)
  
  // Available products (this would come from API)
  const [availableProducts, setAvailableProducts] = useState<Product[]>([
    { id: "1", code: "HM-001", name: "Temel Hammadde A", unit: "kg", stock: 15000 },
    { id: "2", code: "HM-002", name: "Temel Hammadde B", unit: "kg", stock: 12000 },
    { id: "3", code: "KT-001", name: "Katkı Maddesi C", unit: "kg", stock: 8000 },
    { id: "4", code: "KT-002", name: "Özel Katkı D", unit: "kg", stock: 5000 },
    { id: "5", code: "PRO-001", name: "Protein Kaynağı", unit: "kg", stock: 3000 },
  ])

  // Generate batch number on load
  useEffect(() => {
    const generateBatchNumber = async () => {
      try {
        const response = await fetch('/api/automation/production/batch-number')
        const data = await response.json()
        setBatchNumber(data.batchNumber)
      } catch (error) {
        console.error('Error generating batch number:', error)
        // Fallback to local generation
        const today = new Date()
        const dateStr = today.toISOString().split('T')[0].replace(/-/g, '')
        setBatchNumber(`BATCH-${dateStr}-001`)
      }
    }
    generateBatchNumber()
  }, [])

  // Handle product selection for bunkers
  const handleProductSelect = (bunkerNumber: number, product: Product | null) => {
    setSelectedProducts(prev => ({
      ...prev,
      [`bunker${bunkerNumber}`]: product || undefined
    }))
    
    // Update bunker status
    setBunkerStatuses(prev => ({
      ...prev,
      [`bunker${bunkerNumber}`]: {
        ...prev[`bunker${bunkerNumber}` as keyof typeof prev],
        product: product || undefined
      }
    }))
  }

  // Handle bunker active/inactive status
  const handleBunkerStatusChange = (bunkerNumber: number, isActive: boolean) => {
    setBunkerStatuses(prev => ({
      ...prev,
      [`bunker${bunkerNumber}`]: {
        ...prev[`bunker${bunkerNumber}` as keyof typeof prev],
        isActive
      }
    }))
  }

  // Handle batch data updates
  const handleBatchDataUpdate = (updatedRows: BatchRow[]) => {
    setBatchRows(updatedRows)
  }

  // Handle bunker analysis data update
  const handleBunkerAnalysisUpdate = (data: BunkerData[]) => {
    setBunkerAnalysisData(data)
    // Recalculate protein values for all rows
    recalculateProteinValues(data)
  }

  // Recalculate protein values based on bunker analysis
  const recalculateProteinValues = (analysisData: BunkerData[]) => {
    setBatchRows(prevRows => 
      prevRows.map(row => {
        const totalAmount = row.bunker1Amount + row.bunker2Amount + row.bunker3Amount + row.bunker4Amount
        if (totalAmount === 0) {
          return { ...row, totalProtein: 0 }
        }

        const bunker1Data = analysisData.find(d => d.bunkerNumber === 1)
        const bunker2Data = analysisData.find(d => d.bunkerNumber === 2)
        const bunker3Data = analysisData.find(d => d.bunkerNumber === 3)
        const bunker4Data = analysisData.find(d => d.bunkerNumber === 4)

        const weightedProtein = 
          (row.bunker1Amount * (bunker1Data?.protein || 0)) +
          (row.bunker2Amount * (bunker2Data?.protein || 0)) +
          (row.bunker3Amount * (bunker3Data?.protein || 0)) +
          (row.bunker4Amount * (bunker4Data?.protein || 0))

        const totalProtein = weightedProtein / totalAmount

        return {
          ...row,
          totalProtein: Math.round(totalProtein * 100) / 100
        }
      })
    )
  }

  // Handle bulk date apply to all rows
  const handleBulkDateApply = () => {
    const selectedDate = new Date(bulkApplyDate)
    setBatchRows(prevRows =>
      prevRows.map(row => ({
        ...row,
        date: new Date(selectedDate)
      }))
    )
  }

  // Add new row with date copying from previous row
  const handleAddRow = () => {
    const newRowNumber = Math.max(...batchRows.map(r => r.rowNumber)) + 1
    const lastRow = batchRows[batchRows.length - 1]
    const newRow: BatchRow = {
      rowNumber: newRowNumber,
      date: lastRow ? new Date(lastRow.date) : new Date(), // Copy date from last row
      bunker1Amount: 0,
      bunker2Amount: 0,
      bunker3Amount: 0,
      bunker4Amount: 0,
      bunker1Percentage: 0,
      bunker2Percentage: 0,
      bunker3Percentage: 0,
      bunker4Percentage: 0,
      bunker1Sigma: 0,
      bunker2Sigma: 0,
      bunker3Sigma: 0,
      bunker4Sigma: 0,
      totalAmount: 0,
      totalProtein: 0
    }
    setBatchRows(prev => [...prev, newRow])
  }

  // Save production
  const handleSave = async () => {
    setSaving(true)
    try {
      // Here you would make API calls to save the production data
      console.log('Saving production:', {
        batchNumber,
        productionDate,
        selectedProducts,
        bunkerAnalysisData,
        batchRows,
        notes
      })
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      // Show success message or redirect
      alert('Otomasyon üretimi başarıyla kaydedildi!')
      
    } catch (error) {
      console.error('Error saving production:', error)
      alert('Kaydetme sırasında hata oluştu!')
    } finally {
      setSaving(false)
    }
  }

  // Calculate summary statistics
  const totalRows = batchRows.length
  const totalAmount = batchRows.reduce((sum, row) => sum + row.totalAmount, 0)
  const averageProtein = totalRows > 0 ? batchRows.reduce((sum, row) => sum + row.totalProtein, 0) / totalRows : 0

  console.log('NewAutomationProductionPage rendering...', {
    selectedProducts,
    bunkerStatuses,
    availableProducts: availableProducts.length,
    batchRows: batchRows.length,
    bunkerAnalysisData: bunkerAnalysisData.length
  })

  return (
    <div className="space-y-4">
      {/* Header - Referans sayfaya uygun basit tasarım */}
      <div className="flex items-center justify-between border-b border-gray-200 pb-4">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Yeni Otomasyon Üretimi</h1>
          <p className="text-sm text-gray-500 mt-1">
            Otomasyon verilerinizi girin ve batch takibi yapın
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => setProductionInfoModalOpen(true)} className="text-xs">
            <Package className="h-4 w-4 mr-1" />
            Üretim Bilgileri
          </Button>
          <Button size="sm" variant="outline" onClick={() => setBunkerInfoModalOpen(true)} className="text-xs">
            <Settings className="h-4 w-4 mr-1" />
            Bunker Bilgileri
          </Button>
          <Button size="sm" onClick={handleSave} disabled={saving} className="text-xs bg-blue-600 hover:bg-blue-700">
            {saving ? (
              <>
                <Clock className="h-3 w-3 mr-1 animate-spin" />
                Kaydediliyor...
              </>
            ) : (
              <>
                <Save className="h-3 w-3 mr-1" />
                Kaydet
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Bunker Konfigürasyonu */}
      <BunkerGrid
        selectedProducts={selectedProducts}
        bunkerStatuses={bunkerStatuses}
        availableProducts={availableProducts}
        onProductSelect={handleProductSelect}
        onBunkerStatusChange={handleBunkerStatusChange}
      />

      {/* Otomasyon Verileri Tablosu */}
      <ExcelDataGrid
        batchRows={batchRows}
        bunkerAnalysisData={bunkerAnalysisData}
        onDataUpdate={handleBatchDataUpdate}
        onAddRow={handleAddRow}
      />

      {/* Summary Cards - Alt kısımda özet kartları */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
          <div className="text-center">
            <div className="text-sm text-gray-600">Toplam Satır</div>
            <div className="text-2xl font-bold text-blue-600">{totalRows}</div>
          </div>
        </div>
        
        <div className="bg-green-50 p-4 rounded-lg border border-green-100">
          <div className="text-center">
            <div className="text-sm text-gray-600">Toplam Miktar</div>
            <div className="text-2xl font-bold text-green-600">{totalAmount.toFixed(1)} kg</div>
          </div>
        </div>
        
        <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
          <div className="text-center">
            <div className="text-sm text-gray-600">Ortalama Protein</div>
            <div className="text-2xl font-bold text-purple-600">{averageProtein.toFixed(1)}%</div>
          </div>
        </div>
        
        <div className="bg-orange-50 p-4 rounded-lg border border-orange-100 cursor-pointer hover:bg-orange-100 transition-colors" 
             onClick={() => setExpectedAnalysisModalOpen(true)}>
          <div className="text-center">
            <div className="text-sm text-orange-600">Beklenen</div>
            <div className="text-xl font-bold text-orange-600">Analizler</div>
            <div className="text-xs text-gray-500">Tıklayın</div>
          </div>
        </div>
      </div>

      {/* Bunker Info Modal */}
      <BunkerInfoModal
        open={bunkerInfoModalOpen}
        onOpenChange={setBunkerInfoModalOpen}
        bunkerData={bunkerAnalysisData}
        onSave={handleBunkerAnalysisUpdate}
        onLoadSavedData={() => {
          // Load saved bunker analysis data from API
          console.log('Loading saved bunker data...')
        }}
      />

      {/* Production Info Modal */}
      <ProductionInfoModal
        open={productionInfoModalOpen}
        onOpenChange={setProductionInfoModalOpen}
        batchNumber={batchNumber}
        setBatchNumber={setBatchNumber}
        productionDate={productionDate}
        setProductionDate={setProductionDate}
        bulkApplyDate={bulkApplyDate}
        setBulkApplyDate={setBulkApplyDate}
        notes={notes}
        setNotes={setNotes}
        onBulkDateApply={handleBulkDateApply}
        onAddRow={handleAddRow}
      />

      {/* Expected Analysis Modal */}
      {expectedAnalysisModalOpen && (
        <ExpectedAnalysisModal
          open={expectedAnalysisModalOpen}
          onOpenChange={setExpectedAnalysisModalOpen}
          batchRows={batchRows}
          bunkerAnalysisData={bunkerAnalysisData}
        />
      )}
    </div>
  )
}

// Expected Analysis Modal Component
function ExpectedAnalysisModal({
  open,
  onOpenChange,
  batchRows,
  bunkerAnalysisData
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  batchRows: BatchRow[]
  bunkerAnalysisData: BunkerData[]
}) {
  // Calculate expected values for all nutrients
  const calculateExpectedValues = () => {
    const totalWeight = batchRows.reduce((sum, row) => sum + row.totalAmount, 0)
    if (totalWeight === 0) return null

    let totalProtein = 0, totalFat = 0, totalAsh = 0, totalMoisture = 0
    let totalDigestibility = 0, totalFFA = 0, totalPeroxide = 0, totalTVBN = 0

    batchRows.forEach(row => {
      const bunker1Data = bunkerAnalysisData.find(d => d.bunkerNumber === 1) || { protein: 0, fat: 0, ash: 0, moisture: 0, digestibility: 0, ffa: 0, peroxide: 0, tvbn: 0 }
      const bunker2Data = bunkerAnalysisData.find(d => d.bunkerNumber === 2) || { protein: 0, fat: 0, ash: 0, moisture: 0, digestibility: 0, ffa: 0, peroxide: 0, tvbn: 0 }
      const bunker3Data = bunkerAnalysisData.find(d => d.bunkerNumber === 3) || { protein: 0, fat: 0, ash: 0, moisture: 0, digestibility: 0, ffa: 0, peroxide: 0, tvbn: 0 }
      const bunker4Data = bunkerAnalysisData.find(d => d.bunkerNumber === 4) || { protein: 0, fat: 0, ash: 0, moisture: 0, digestibility: 0, ffa: 0, peroxide: 0, tvbn: 0 }

      totalProtein += (row.bunker1Amount * bunker1Data.protein + row.bunker2Amount * bunker2Data.protein + row.bunker3Amount * bunker3Data.protein + row.bunker4Amount * bunker4Data.protein)
      totalFat += (row.bunker1Amount * bunker1Data.fat + row.bunker2Amount * bunker2Data.fat + row.bunker3Amount * bunker3Data.fat + row.bunker4Amount * bunker4Data.fat)
      totalAsh += (row.bunker1Amount * bunker1Data.ash + row.bunker2Amount * bunker2Data.ash + row.bunker3Amount * bunker3Data.ash + row.bunker4Amount * bunker4Data.ash)
      totalMoisture += (row.bunker1Amount * bunker1Data.moisture + row.bunker2Amount * bunker2Data.moisture + row.bunker3Amount * bunker3Data.moisture + row.bunker4Amount * bunker4Data.moisture)
      totalDigestibility += (row.bunker1Amount * bunker1Data.digestibility + row.bunker2Amount * bunker2Data.digestibility + row.bunker3Amount * bunker3Data.digestibility + row.bunker4Amount * bunker4Data.digestibility)
      totalFFA += (row.bunker1Amount * bunker1Data.ffa + row.bunker2Amount * bunker2Data.ffa + row.bunker3Amount * bunker3Data.ffa + row.bunker4Amount * bunker4Data.ffa)
      totalPeroxide += (row.bunker1Amount * bunker1Data.peroxide + row.bunker2Amount * bunker2Data.peroxide + row.bunker3Amount * bunker3Data.peroxide + row.bunker4Amount * bunker4Data.peroxide)
      totalTVBN += (row.bunker1Amount * bunker1Data.tvbn + row.bunker2Amount * bunker2Data.tvbn + row.bunker3Amount * bunker3Data.tvbn + row.bunker4Amount * bunker4Data.tvbn)
    })

    return {
      protein: (totalProtein / totalWeight).toFixed(2),
      fat: (totalFat / totalWeight).toFixed(2),
      ash: (totalAsh / totalWeight).toFixed(2),
      moisture: (totalMoisture / totalWeight).toFixed(2),
      digestibility: (totalDigestibility / totalWeight).toFixed(2),
      ffa: (totalFFA / totalWeight).toFixed(3),
      peroxide: (totalPeroxide / totalWeight).toFixed(2),
      tvbn: (totalTVBN / totalWeight).toFixed(2)
    }
  }

  const expectedValues = calculateExpectedValues()

  return (
    <div className={`fixed inset-0 z-50 ${open ? 'block' : 'hidden'}`}>
      <div className="fixed inset-0 bg-black/50 transition-opacity" onClick={() => onOpenChange(false)} />
      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4">
          <div className="w-full max-w-4xl bg-white rounded-lg shadow-xl transform transition-all">
            <div className="bg-orange-600 px-6 py-4 rounded-t-lg">
              <h3 className="text-xl font-semibold text-white">Beklenen Analiz Değerleri</h3>
              <p className="text-orange-100 mt-1">Bunker karışım oranlarına göre hesaplanan beklenen değerler</p>
            </div>
            
            <div className="p-6">
              {expectedValues ? (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="p-4 text-center">
                      <h4 className="font-semibold text-blue-700">Protein</h4>
                      <p className="text-2xl font-bold text-blue-800">{expectedValues.protein}%</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <h4 className="font-semibold text-green-700">Yağ</h4>
                      <p className="text-2xl font-bold text-green-800">{expectedValues.fat}%</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <h4 className="font-semibold text-yellow-700">Kül</h4>
                      <p className="text-2xl font-bold text-yellow-800">{expectedValues.ash}%</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <h4 className="font-semibold text-purple-700">Nem</h4>
                      <p className="text-2xl font-bold text-purple-800">{expectedValues.moisture}%</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <h4 className="font-semibold text-indigo-700">Sindirilebilirlik</h4>
                      <p className="text-2xl font-bold text-indigo-800">{expectedValues.digestibility}%</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <h4 className="font-semibold text-red-700">FFA</h4>
                      <p className="text-2xl font-bold text-red-800">{expectedValues.ffa}%</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <h4 className="font-semibold text-orange-700">Peroksit</h4>
                      <p className="text-2xl font-bold text-orange-800">{expectedValues.peroxide}</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <h4 className="font-semibold text-pink-700">TVBN</h4>
                      <p className="text-2xl font-bold text-pink-800">{expectedValues.tvbn}</p>
                    </CardContent>
                  </Card>
                </div>
              ) : (
                <div className="text-center py-8">
                  <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">Hesaplama için veri yetersiz</h3>
                  <p className="text-gray-600">Beklenen analiz değerlerini hesaplamak için batch verilerini girin.</p>
                </div>
              )}
            </div>
            
            <div className="bg-gray-50 px-6 py-4 rounded-b-lg flex justify-end">
              <Button onClick={() => onOpenChange(false)}>
                Kapat
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}