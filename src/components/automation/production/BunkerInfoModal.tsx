"use client"

import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { X, Download, Upload, Printer, FileText } from "lucide-react"

interface BunkerData {
  bunkerNumber: number
  productName?: string
  dosagePercentage?: number
  protein: number
  fat: number
  ash: number
  moisture: number
  digestibility: number
  ffa: number
  peroxide: number
  tvbn: number
}

interface ExpectedAnalysis {
  protein: number
  fat: number
  ash: number
  moisture: number
  digestibility: number
  ffa: number
  peroxide: number
  tvbn: number
}

interface BunkerInfoModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  bunkerData: BunkerData[]
  onSave: (data: BunkerData[]) => void
  onLoadSavedData: () => void
}

export function BunkerInfoModal({
  open,
  onOpenChange,
  bunkerData,
  onSave,
  onLoadSavedData
}: BunkerInfoModalProps) {
  const [activeTab, setActiveTab] = useState<'bunker-info' | 'expected-analysis'>('bunker-info')
  const [localData, setLocalData] = useState<BunkerData[]>(bunkerData)

  const [expectedAnalysis] = useState<ExpectedAnalysis>({
    protein: 61.39,
    fat: 12.58,
    ash: 19.34,
    moisture: 6.98,
    digestibility: 94.51,
    ffa: 13.712,
    peroxide: 8.02,
    tvbn: 156.27
  })

  useEffect(() => {
    setLocalData(bunkerData)
  }, [bunkerData])

  const handleInputChange = (bunkerNumber: number, field: keyof Omit<BunkerData, 'bunkerNumber'>, value: string) => {
    setLocalData(prevData => 
      prevData.map(bunker => 
        bunker.bunkerNumber === bunkerNumber 
          ? { ...bunker, [field]: field === 'productName' ? value : (parseFloat(value) || 0) }
          : bunker
      )
    )
  }

  const handleSave = () => {
    onSave(localData)
    onOpenChange(false)
  }

  const handleReset = () => {
    setLocalData([
      { bunkerNumber: 1, productName: "", dosagePercentage: 0, protein: 0, fat: 0, ash: 0, moisture: 0, digestibility: 0, ffa: 0, peroxide: 0, tvbn: 0 },
      { bunkerNumber: 2, productName: "", dosagePercentage: 0, protein: 0, fat: 0, ash: 0, moisture: 0, digestibility: 0, ffa: 0, peroxide: 0, tvbn: 0 },
      { bunkerNumber: 3, productName: "", dosagePercentage: 0, protein: 0, fat: 0, ash: 0, moisture: 0, digestibility: 0, ffa: 0, peroxide: 0, tvbn: 0 },
      { bunkerNumber: 4, productName: "", dosagePercentage: 0, protein: 0, fat: 0, ash: 0, moisture: 0, digestibility: 0, ffa: 0, peroxide: 0, tvbn: 0 }
    ])
  }

  const handlePrintExpectedAnalysis = () => {
    const printContent = document.getElementById('expected-analysis-content')
    if (printContent) {
      const printWindow = window.open('', '_blank')
      printWindow?.document.write(`
        <html>
          <head>
            <title>Beklenen Analiz Değerleri</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; background: #f9f9f9; }
              .header { background: linear-gradient(135deg, #f97316, #ea580c); color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; text-align: center; }
              .header h1 { margin: 0; font-size: 24px; }
              .header p { margin: 5px 0 0 0; opacity: 0.9; font-size: 14px; }
              .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
              .card { background: white; border-radius: 8px; padding: 16px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); text-align: center; }
              .label { font-size: 14px; color: #666; margin-bottom: 8px; }
              .value { font-size: 28px; font-weight: bold; color: #333; }
              .protein { border-left: 4px solid #3b82f6; }
              .fat { border-left: 4px solid #10b981; }
              .ash { border-left: 4px solid #f97316; }
              .moisture { border-left: 4px solid #8b5cf6; }
              .digestibility { border-left: 4px solid #6366f1; }
              .ffa { border-left: 4px solid #ef4444; }
              .peroxide { border-left: 4px solid #eab308; }
              .tvbn { border-left: 4px solid #ec4899; }
              @media print { body { background: white; } }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Beklenen Analiz Değerleri</h1>
              <p>Bunker karışım oranlarına göre hesaplanan beklenen değerler</p>
            </div>
            <div class="grid">
              <div class="card protein">
                <div class="label">Protein</div>
                <div class="value">${expectedAnalysis.protein}%</div>
              </div>
              <div class="card fat">
                <div class="label">Yağ</div>
                <div class="value">${expectedAnalysis.fat}%</div>
              </div>
              <div class="card ash">
                <div class="label">Kül</div>
                <div class="value">${expectedAnalysis.ash}%</div>
              </div>
              <div class="card moisture">
                <div class="label">Nem</div>
                <div class="value">${expectedAnalysis.moisture}%</div>
              </div>
              <div class="card digestibility">
                <div class="label">Sindirilebilirlik</div>
                <div class="value">${expectedAnalysis.digestibility}%</div>
              </div>
              <div class="card ffa">
                <div class="label">FFA</div>
                <div class="value">${expectedAnalysis.ffa}%</div>
              </div>
              <div class="card peroxide">
                <div class="label">Peroksit</div>
                <div class="value">${expectedAnalysis.peroxide}</div>
              </div>
              <div class="card tvbn">
                <div class="label">TVBN</div>
                <div class="value">${expectedAnalysis.tvbn}</div>
              </div>
            </div>
          </body>
        </html>
      `)
      printWindow?.document.close()
      printWindow?.print()
    }
  }

  const bunkerColors = [
    { bg: "bg-blue-50", border: "border-blue-200", title: "text-blue-700", label: "text-blue-600" },
    { bg: "bg-green-50", border: "border-green-200", title: "text-green-700", label: "text-green-600" },
    { bg: "bg-yellow-50", border: "border-yellow-200", title: "text-yellow-700", label: "text-yellow-600" },
    { bg: "bg-red-50", border: "border-red-200", title: "text-red-700", label: "text-red-600" }
  ]

  const analysisFields = [
    { key: 'protein' as const, label: 'Protein (%)', placeholder: 'Protein' },
    { key: 'fat' as const, label: 'Yağ (%)', placeholder: 'Yağ' },
    { key: 'ash' as const, label: 'Kül (%)', placeholder: 'Kül' },
    { key: 'moisture' as const, label: 'Nem (%)', placeholder: 'Nem' },
    { key: 'digestibility' as const, label: 'Sindirilebilirlik (%)', placeholder: 'Sindirilebilirlik' },
    { key: 'ffa' as const, label: 'FFA (%)', placeholder: 'FFA' },
    { key: 'peroxide' as const, label: 'Peroksit (meq/kg)', placeholder: 'Peroksit' },
    { key: 'tvbn' as const, label: 'TVBN (mg/100g)', placeholder: 'TVBN' }
  ]

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50">
      <div className="fixed inset-0 bg-black/50 transition-opacity" onClick={() => onOpenChange(false)} />
      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4">
          <div className="w-full max-w-7xl bg-white rounded-lg shadow-xl transform transition-all">
            
            {/* Header with Tabs */}
            <div className="bg-blue-600 px-6 py-4 rounded-t-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <div className="bg-white p-1 rounded">
                      <div className="w-4 h-4 bg-blue-600 rounded"></div>
                    </div>
                    <h3 className="text-xl font-semibold text-white">Bunker Analiz Değerleri</h3>
                  </div>
                  
                  <div className="flex bg-blue-700 rounded-lg p-1">
                    <Button
                      variant={activeTab === 'bunker-info' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setActiveTab('bunker-info')}
                      className={`text-sm ${activeTab === 'bunker-info' ? 'bg-white text-blue-600 hover:bg-gray-100' : 'text-white hover:bg-blue-600'}`}
                    >
                      <FileText className="h-4 w-4 mr-2" />
                      Bunker Bilgileri
                    </Button>
                    <Button
                      variant={activeTab === 'expected-analysis' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setActiveTab('expected-analysis')}
                      className={`text-sm ${activeTab === 'expected-analysis' ? 'bg-white text-blue-600 hover:bg-gray-100' : 'text-white hover:bg-blue-600'}`}
                    >
                      <Printer className="h-4 w-4 mr-2" />
                      Beklenen Analiz
                    </Button>
                  </div>
                </div>
                
                <Button
                  variant="ghost" 
                  size="sm"
                  onClick={() => onOpenChange(false)}
                  className="text-white hover:bg-blue-700"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </div>
            
            {activeTab === 'bunker-info' && (
              <>
                {/* Description */}
                <div className="px-6 py-3 bg-blue-50 border-b">
                  <p className="text-blue-700 text-sm">
                    Otomatik hesaplamalar için her bunker analiz değerlerini güncelleyin, protein ve diğer hesaplamalar için kullanılacaktır.
                  </p>
                </div>
                
                {/* Content */}
                <div className="p-6">
                  <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {localData.map((bunker, index) => {
                      const colors = bunkerColors[index]
                      return (
                        <Card key={bunker.bunkerNumber} className={`${colors.bg} ${colors.border}`}>
                          <CardContent className="p-4">
                            {/* Bunker Title */}
                            <div className="mb-4">
                              <div className={`font-bold text-lg ${colors.title} flex items-center gap-2`}>
                                <div className={`w-3 h-3 rounded-full ${index === 0 ? 'bg-blue-600' : index === 1 ? 'bg-green-600' : index === 2 ? 'bg-yellow-600' : 'bg-red-600'}`}></div>
                                BUNKER-{bunker.bunkerNumber}
                              </div>
                            </div>

                            {/* Ürün İsmi */}
                            <div className="mb-4">
                              <Label className={`text-sm font-medium ${colors.label}`}>
                                Ürün İsmi
                              </Label>
                              <Input
                                type="text"
                                placeholder="Ürün ismi giriniz"
                                value={bunker.productName || ''}
                                onChange={(e) => handleInputChange(bunker.bunkerNumber, 'productName', e.target.value)}
                                className="mt-1 h-8 text-sm"
                              />
                            </div>

                            {/* Dozaj Yüzdesi */}
                            <div className="mb-4">
                              <Label className={`text-sm font-medium ${colors.label}`}>
                                Dozaj Yüzdesi (%)
                              </Label>
                              <Input
                                type="number"
                                step="0.01"
                                min="0"
                                max="100"
                                placeholder="Dozaj yüzdesi"
                                value={bunker.dosagePercentage || ''}
                                onChange={(e) => handleInputChange(bunker.bunkerNumber, 'dosagePercentage', e.target.value)}
                                className="mt-1 h-8 text-sm"
                              />
                            </div>

                            {/* Analiz Değerleri */}
                            <div className="space-y-3">
                              <h4 className={`font-semibold ${colors.title} text-sm`}>
                                Analiz Değerleri
                              </h4>
                              
                              {analysisFields.map((field) => (
                                <div key={field.key} className="space-y-1">
                                  <Label className={`text-xs ${colors.label}`}>
                                    {field.label}
                                  </Label>
                                  <Input
                                    type="number"
                                    step={field.key === 'ffa' ? '0.001' : '0.01'}
                                    min="0"
                                    value={bunker[field.key] || ''}
                                    onChange={(e) => handleInputChange(bunker.bunkerNumber, field.key, e.target.value)}
                                    placeholder={field.placeholder}
                                    className="h-8 text-sm"
                                  />
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      )
                    })}
                  </div>
                </div>
                
                {/* Footer */}
                <div className="bg-gray-50 px-6 py-4 rounded-b-lg flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={onLoadSavedData}>
                      <Upload className="h-4 w-4 mr-2" />
                      Kaydedilen Verileri Yükle
                    </Button>
                    <Button variant="outline" onClick={handleReset}>
                      Formu Sıfırla
                    </Button>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                      Kapat
                    </Button>
                    <Button onClick={handleSave} className="bg-green-600 hover:bg-green-700">
                      <Download className="h-4 w-4 mr-2" />
                      Tabloyu Aktar
                    </Button>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'expected-analysis' && (
              <>
                <div id="expected-analysis-content" className="p-6">
                  <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-6 rounded-lg mb-6">
                    <h3 className="text-2xl font-bold mb-2">Beklenen Analiz Değerleri</h3>
                    <p className="text-orange-100">Bunker karışım oranlarına göre hesaplanan beklenen değerler</p>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
                    <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 border-l-4 border-l-blue-600">
                      <CardContent className="p-6 text-center">
                        <div className="text-sm text-blue-600 font-medium mb-3">Protein</div>
                        <div className="text-3xl font-bold text-blue-700">{expectedAnalysis.protein}%</div>
                      </CardContent>
                    </Card>
                    
                    <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 border-l-4 border-l-green-600">
                      <CardContent className="p-6 text-center">
                        <div className="text-sm text-green-600 font-medium mb-3">Yağ</div>
                        <div className="text-3xl font-bold text-green-700">{expectedAnalysis.fat}%</div>
                      </CardContent>
                    </Card>
                    
                    <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200 border-l-4 border-l-orange-600">
                      <CardContent className="p-6 text-center">
                        <div className="text-sm text-orange-600 font-medium mb-3">Kül</div>
                        <div className="text-3xl font-bold text-orange-700">{expectedAnalysis.ash}%</div>
                      </CardContent>
                    </Card>
                    
                    <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 border-l-4 border-l-purple-600">
                      <CardContent className="p-6 text-center">
                        <div className="text-sm text-purple-600 font-medium mb-3">Nem</div>
                        <div className="text-3xl font-bold text-purple-700">{expectedAnalysis.moisture}%</div>
                      </CardContent>
                    </Card>
                    
                    <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100 border-indigo-200 border-l-4 border-l-indigo-600">
                      <CardContent className="p-6 text-center">
                        <div className="text-sm text-indigo-600 font-medium mb-3">Sindirilebilirlik</div>
                        <div className="text-3xl font-bold text-indigo-700">{expectedAnalysis.digestibility}%</div>
                      </CardContent>
                    </Card>
                    
                    <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200 border-l-4 border-l-red-600">
                      <CardContent className="p-6 text-center">
                        <div className="text-sm text-red-600 font-medium mb-3">FFA</div>
                        <div className="text-3xl font-bold text-red-700">{expectedAnalysis.ffa}%</div>
                      </CardContent>
                    </Card>
                    
                    <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200 border-l-4 border-l-yellow-600">
                      <CardContent className="p-6 text-center">
                        <div className="text-sm text-yellow-600 font-medium mb-3">Peroksit</div>
                        <div className="text-3xl font-bold text-yellow-700">{expectedAnalysis.peroxide}</div>
                      </CardContent>
                    </Card>
                    
                    <Card className="bg-gradient-to-br from-pink-50 to-pink-100 border-pink-200 border-l-4 border-l-pink-600">
                      <CardContent className="p-6 text-center">
                        <div className="text-sm text-pink-600 font-medium mb-3">TVBN</div>
                        <div className="text-3xl font-bold text-pink-700">{expectedAnalysis.tvbn}</div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
                
                <div className="bg-gray-50 px-6 py-4 rounded-b-lg flex items-center justify-between">
                  <Button 
                    variant="outline" 
                    onClick={handlePrintExpectedAnalysis}
                    className="flex items-center gap-2"
                  >
                    <Printer className="h-4 w-4" />
                    PDF/Yazdır
                  </Button>
                  
                  <Button variant="outline" onClick={() => onOpenChange(false)}>
                    Kapat
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}