"use client"

import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  Download, 
  FileSpreadsheet, 
  Settings, 
  CheckCircle, 
  Clock, 
  Eye,
  Calendar,
  Filter,
  Grid3X3,
  BarChart3,
  Users,
  Zap
} from 'lucide-react'

export default function ExportPage() {
  const [selectedWorksheets, setSelectedWorksheets] = useState<string[]>([])
  const [exportFormat, setExportFormat] = useState('xlsx')
  const [includeFormulas, setIncludeFormulas] = useState(true)
  const [includeFormatting, setIncludeFormatting] = useState(true)

  const availableWorksheets = [
    {
      id: '1',
      name: 'Q1 Satış Analizi',
      sheets: 3,
      rows: 1250,
      lastModified: '2025-01-22',
      category: 'Satış',
      icon: BarChart3,
      size: '2.1 MB'
    },
    {
      id: '2',
      name: 'Stok Durum Raporu',
      sheets: 2,
      rows: 890,
      lastModified: '2025-01-20',
      category: 'Operasyon',
      icon: Grid3X3,
      size: '1.8 MB'
    },
    {
      id: '3',
      name: 'Personel Performans',
      sheets: 4,
      rows: 156,
      lastModified: '2025-01-18',
      category: 'İK',
      icon: Users,
      size: '450 KB'
    },
    {
      id: '4',
      name: 'Üretim Planı Mart',
      sheets: 5,
      rows: 2100,
      lastModified: '2025-01-15',
      category: 'Üretim',
      icon: Zap,
      size: '3.2 MB'
    }
  ]

  const exportHistory = [
    {
      id: '1',
      fileName: 'Satış_Analizi_Q1_2025.xlsx',
      worksheetName: 'Q1 Satış Analizi',
      exportDate: '2025-01-22 16:30',
      format: 'Excel (.xlsx)',
      status: 'completed',
      size: '2.1 MB',
      downloadCount: 3
    },
    {
      id: '2',
      fileName: 'Stok_Raporu_20250120.csv',
      worksheetName: 'Stok Durum Raporu',
      exportDate: '2025-01-20 14:15',
      format: 'CSV',
      status: 'completed',
      size: '890 KB',
      downloadCount: 1
    },
    {
      id: '3',
      fileName: 'Personel_Data_Export.xlsx',
      worksheetName: 'Personel Performans',
      exportDate: '2025-01-18 10:45',
      format: 'Excel (.xlsx)',
      status: 'processing',
      size: '0 KB',
      downloadCount: 0
    }
  ]

  const exportFormats = [
    { 
      value: 'xlsx', 
      label: 'Excel (.xlsx)', 
      description: 'Excel 2007+ formatı, formül ve biçimlendirme destekli',
      recommended: true
    },
    { 
      value: 'xls', 
      label: 'Excel (.xls)', 
      description: 'Eski Excel formatı, uyumluluk için',
      recommended: false
    },
    { 
      value: 'csv', 
      label: 'CSV', 
      description: 'Comma-separated values, sadece veri',
      recommended: false
    },
    { 
      value: 'pdf', 
      label: 'PDF', 
      description: 'Yazdırma ve görüntüleme için',
      recommended: false
    }
  ]

  const handleWorksheetSelect = (worksheetId: string, checked: boolean) => {
    if (checked) {
      setSelectedWorksheets(prev => [...prev, worksheetId])
    } else {
      setSelectedWorksheets(prev => prev.filter(id => id !== worksheetId))
    }
  }

  const handleSelectAll = () => {
    if (selectedWorksheets.length === availableWorksheets.length) {
      setSelectedWorksheets([])
    } else {
      setSelectedWorksheets(availableWorksheets.map(w => w.id))
    }
  }

  const handleExport = () => {
    console.log('Exporting worksheets:', {
      worksheets: selectedWorksheets,
      format: exportFormat,
      options: {
        includeFormulas,
        includeFormatting
      }
    })
    // TODO: Implement export logic
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-50 text-green-700">Tamamlandı</Badge>
      case 'processing':
        return <Badge className="bg-blue-50 text-blue-700">İşleniyor</Badge>
      case 'failed':
        return <Badge variant="destructive">Başarısız</Badge>
      default:
        return <Badge variant="outline">Bilinmiyor</Badge>
    }
  }

  const selectedFormat = exportFormats.find(f => f.value === exportFormat)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Excel'e Dışa Aktar</h1>
          <p className="text-muted-foreground">
            Worksheetlerinizi Excel dosyası olarak indirin
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="bg-green-50 text-green-700">
            <Download className="h-4 w-4 mr-1" />
            {availableWorksheets.length} Worksheet
          </Badge>
          <Badge variant="outline" className="bg-blue-50 text-blue-700">
            <FileSpreadsheet className="h-4 w-4 mr-1" />
            Excel Uyumlu
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Worksheet Selection */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Worksheet Seçimi</CardTitle>
                <CardDescription>
                  Dışa aktarmak istediğiniz worksheetleri seçin
                </CardDescription>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleSelectAll}
              >
                {selectedWorksheets.length === availableWorksheets.length ? 'Hiçbirini Seçme' : 'Tümünü Seç'}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {availableWorksheets.map((worksheet) => (
                <div
                  key={worksheet.id}
                  className={`flex items-center space-x-4 p-4 border rounded-lg transition-colors ${
                    selectedWorksheets.includes(worksheet.id) 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Checkbox
                    id={worksheet.id}
                    checked={selectedWorksheets.includes(worksheet.id)}
                    onCheckedChange={(checked) => 
                      handleWorksheetSelect(worksheet.id, checked as boolean)
                    }
                  />
                  <div className="flex items-center space-x-3 flex-1">
                    <div className="p-2 rounded-lg bg-gray-100">
                      <worksheet.icon className="h-5 w-5 text-gray-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <Label htmlFor={worksheet.id} className="font-medium cursor-pointer">
                          {worksheet.name}
                        </Label>
                        <Badge variant="secondary">{worksheet.category}</Badge>
                      </div>
                      <div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
                        <span>{worksheet.sheets} sayfa</span>
                        <span>{worksheet.rows.toLocaleString()} satır</span>
                        <span>{worksheet.size}</span>
                        <span className="flex items-center space-x-1">
                          <Calendar className="h-3 w-3" />
                          <span>{worksheet.lastModified}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Export Options */}
        <Card>
          <CardHeader>
            <CardTitle>Dışa Aktarım Ayarları</CardTitle>
            <CardDescription>
              Format ve seçenekleri belirleyin
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Format Selection */}
            <div className="space-y-2">
              <Label>Dosya Formatı</Label>
              <Select value={exportFormat} onValueChange={setExportFormat}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {exportFormats.map((format) => (
                    <SelectItem key={format.value} value={format.value}>
                      <div className="flex items-center space-x-2">
                        <span>{format.label}</span>
                        {format.recommended && (
                          <Badge variant="secondary" className="text-xs">Önerilen</Badge>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedFormat && (
                <p className="text-xs text-gray-500">
                  {selectedFormat.description}
                </p>
              )}
            </div>

            {/* Export Options */}
            <div className="space-y-3">
              <Label>Dışa Aktarım Seçenekleri</Label>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="include-formulas"
                  checked={includeFormulas}
                  onCheckedChange={(checked) => setIncludeFormulas(checked as boolean)}
                  disabled={exportFormat === 'csv'}
                />
                <Label htmlFor="include-formulas" className="text-sm">
                  Formülleri dahil et
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="include-formatting"
                  checked={includeFormatting}
                  onCheckedChange={(checked) => setIncludeFormatting(checked as boolean)}
                  disabled={exportFormat === 'csv'}
                />
                <Label htmlFor="include-formatting" className="text-sm">
                  Biçimlendirmeyi dahil et
                </Label>
              </div>
            </div>

            {/* File Name */}
            <div className="space-y-2">
              <Label htmlFor="filename">Dosya Adı</Label>
              <Input
                id="filename"
                placeholder="worksheet_export_2025"
                defaultValue={`worksheet_export_${new Date().toISOString().split('T')[0]}`}
              />
            </div>

            {/* Export Button */}
            <Button 
              onClick={handleExport}
              disabled={selectedWorksheets.length === 0}
              className="w-full"
              size="lg"
            >
              <Download className="h-4 w-4 mr-2" />
              {selectedWorksheets.length > 0 
                ? `${selectedWorksheets.length} Worksheet İndir`
                : 'Worksheet Seçin'
              }
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Export History */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Dışa Aktarım Geçmişi</CardTitle>
              <CardDescription>
                Son indirilen dosyalarınız
              </CardDescription>
            </div>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filtrele
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {exportHistory.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <FileSpreadsheet className="h-8 w-8 text-green-600" />
                  <div>
                    <p className="font-medium">{item.fileName}</p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
                      <span>Kaynak: {item.worksheetName}</span>
                      <span className="flex items-center space-x-1">
                        <Clock className="h-3 w-3" />
                        <span>{item.exportDate}</span>
                      </span>
                      <span>{item.format}</span>
                      {item.size !== '0 KB' && <span>{item.size}</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {getStatusBadge(item.status)}
                  {item.status === 'completed' && (
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline" className="text-xs">
                        {item.downloadCount} kez indirildi
                      </Badge>
                      <Button variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-1" />
                        İndir
                      </Button>
                    </div>
                  )}
                  {item.status === 'processing' && (
                    <div className="flex items-center space-x-1 text-blue-600">
                      <div className="h-2 w-2 bg-blue-600 rounded-full animate-pulse" />
                      <span className="text-xs">İşleniyor...</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Important Notes */}
      <Alert>
        <Settings className="h-4 w-4" />
        <AlertDescription>
          <strong>Dışa Aktarım Notları:</strong>
          <ul className="list-disc list-inside mt-2 space-y-1 text-sm">
            <li>Excel formatı (.xlsx) tüm formül ve biçimlendirmeleri korur</li>
            <li>CSV formatı sadece veri aktarımı yapar, formüller kaybolur</li>
            <li>PDF formatı yazdırma için optimize edilmiştir</li>
            <li>Büyük dosyalar için işlem süresi uzayabilir</li>
          </ul>
        </AlertDescription>
      </Alert>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Download className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium">Bu Ay İndirilen</p>
                <p className="text-2xl font-bold text-blue-600">18</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium">Başarılı Dışa Aktarım</p>
                <p className="text-2xl font-bold text-green-600">
                  {exportHistory.filter(e => e.status === 'completed').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <FileSpreadsheet className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm font-medium">Toplam Worksheet</p>
                <p className="text-2xl font-bold text-purple-600">{availableWorksheets.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm font-medium">Toplam Veri Satırı</p>
                <p className="text-2xl font-bold text-orange-600">
                  {availableWorksheets.reduce((sum, w) => sum + w.rows, 0).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}