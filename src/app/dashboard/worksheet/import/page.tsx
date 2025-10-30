"use client"

import React, { useState, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Upload, 
  FileSpreadsheet, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  File, 
  Download,
  Eye,
  Trash2,
  RefreshCcw,
  Activity
} from 'lucide-react'

export default function ImportPage() {
  const [files, setFiles] = useState<File[]>([])
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isUploading, setIsUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)

  const supportedFormats = [
    { format: '.xlsx', description: 'Excel 2007+ dosyaları', supported: true },
    { format: '.xls', description: 'Excel 97-2003 dosyaları', supported: true },
    { format: '.csv', description: 'Comma Separated Values', supported: true },
    { format: '.tsv', description: 'Tab Separated Values', supported: false },
    { format: '.ods', description: 'OpenDocument Spreadsheet', supported: false }
  ]

  const recentImports = [
    {
      id: '1',
      fileName: 'Satış_Verileri_Q1.xlsx',
      uploadDate: '2025-01-22 14:30',
      status: 'success',
      worksheetCount: 3,
      rowCount: 1250,
      size: '2.4 MB'
    },
    {
      id: '2',
      fileName: 'Stok_Raporu_Ocak.xlsx',
      uploadDate: '2025-01-20 09:15',
      status: 'success',
      worksheetCount: 2,
      rowCount: 890,
      size: '1.8 MB'
    },
    {
      id: '3',
      fileName: 'Personel_Listesi.csv',
      uploadDate: '2025-01-18 16:45',
      status: 'partial',
      worksheetCount: 1,
      rowCount: 156,
      size: '45 KB'
    },
    {
      id: '4',
      fileName: 'Bozuk_Dosya.xlsx',
      uploadDate: '2025-01-15 11:20',
      status: 'failed',
      worksheetCount: 0,
      rowCount: 0,
      size: '890 KB'
    }
  ]

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFiles = Array.from(e.dataTransfer.files)
      setFiles(prev => [...prev, ...droppedFiles])
    }
  }, [])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files)
      setFiles(prev => [...prev, ...selectedFiles])
    }
  }

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const startUpload = () => {
    if (files.length === 0) return
    
    setIsUploading(true)
    setUploadProgress(0)
    
    // Simulated upload progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          setIsUploading(false)
          return 100
        }
        return prev + 10
      })
    }, 200)
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'failed': return <XCircle className="h-4 w-4 text-red-500" />
      case 'partial': return <AlertCircle className="h-4 w-4 text-yellow-500" />
      default: return <File className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success': return <Badge className="bg-green-50 text-green-700">Başarılı</Badge>
      case 'failed': return <Badge variant="destructive">Başarısız</Badge>
      case 'partial': return <Badge className="bg-yellow-50 text-yellow-700">Kısmi</Badge>
      default: return <Badge variant="outline">Bekliyor</Badge>
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Excel'den İçe Aktar</h1>
          <p className="text-muted-foreground">
            Excel dosyalarınızı worksheet formatına dönüştürün
          </p>
        </div>
        <Badge variant="outline" className="bg-blue-50 text-blue-700">
          <FileSpreadsheet className="h-4 w-4 mr-1" />
          Excel Uyumlu
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Section */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Dosya Yükle</CardTitle>
            <CardDescription>
              Excel dosyalarınızı sürükle-bırak yapın veya seçin
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Drag & Drop Area */}
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragActive 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <div className="space-y-2">
                <p className="text-lg font-medium">
                  Dosyaları buraya sürükleyin
                </p>
                <p className="text-sm text-gray-500">
                  veya bilgisayarınızdan seçin
                </p>
                <Input
                  type="file"
                  multiple
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="file-upload"
                />
                <Label htmlFor="file-upload">
                  <Button variant="outline" className="cursor-pointer">
                    <File className="h-4 w-4 mr-2" />
                    Dosya Seç
                  </Button>
                </Label>
              </div>
            </div>

            {/* File List */}
            {files.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium">Seçilen Dosyalar ({files.length})</h4>
                {files.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <FileSpreadsheet className="h-5 w-5 text-green-600" />
                      <div>
                        <p className="text-sm font-medium">{file.name}</p>
                        <p className="text-xs text-gray-500">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {/* Upload Progress */}
            {isUploading && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Yükleniyor...</span>
                  <span className="text-sm text-gray-500">{uploadProgress}%</span>
                </div>
                <Progress value={uploadProgress} className="h-2" />
              </div>
            )}

            {/* Upload Button */}
            <Button 
              onClick={startUpload}
              disabled={files.length === 0 || isUploading}
              className="w-full"
              size="lg"
            >
              <Upload className="h-4 w-4 mr-2" />
              {isUploading ? 'Yükleniyor...' : `${files.length} Dosyayı Yükle`}
            </Button>
          </CardContent>
        </Card>

        {/* Supported Formats */}
        <Card>
          <CardHeader>
            <CardTitle>Desteklenen Formatlar</CardTitle>
            <CardDescription>
              İçe aktarabileceğiniz dosya türleri
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {supportedFormats.map((format) => (
                <div
                  key={format.format}
                  className={`flex items-center justify-between p-3 rounded-lg ${
                    format.supported ? 'bg-green-50' : 'bg-gray-50'
                  }`}
                >
                  <div>
                    <p className="font-medium text-sm">{format.format}</p>
                    <p className="text-xs text-gray-500">{format.description}</p>
                  </div>
                  {format.supported ? (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  ) : (
                    <XCircle className="h-4 w-4 text-gray-400" />
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Import History */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>İçe Aktarım Geçmişi</CardTitle>
              <CardDescription>
                Son yüklenen dosyalarınız ve durumları
              </CardDescription>
            </div>
            <Button variant="outline" size="sm">
              <RefreshCcw className="h-4 w-4 mr-2" />
              Yenile
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentImports.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  {getStatusIcon(item.status)}
                  <div>
                    <p className="font-medium">{item.fileName}</p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
                      <span>{item.uploadDate}</span>
                      <span>{item.worksheetCount} sayfa</span>
                      <span>{item.rowCount.toLocaleString()} satır</span>
                      <span>{item.size}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {getStatusBadge(item.status)}
                  {item.status === 'success' && (
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4 mr-1" />
                      Görüntüle
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Important Notes */}
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          <strong>Önemli Notlar:</strong>
          <ul className="list-disc list-inside mt-2 space-y-1 text-sm">
            <li>Maksimum dosya boyutu: 50 MB</li>
            <li>Formüller otomatik olarak worksheet formatına dönüştürülür</li>
            <li>Grafik ve resimler desteklenmez</li>
            <li>Parola korumalı dosyalar yüklenemez</li>
          </ul>
        </AlertDescription>
      </Alert>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Upload className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium">Bu Ay Yüklenen</p>
                <p className="text-2xl font-bold text-blue-600">24</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium">Başarılı İçe Aktarım</p>
                <p className="text-2xl font-bold text-green-600">
                  {recentImports.filter(i => i.status === 'success').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Activity className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm font-medium">İşlenen Satır</p>
                <p className="text-2xl font-bold text-purple-600">
                  {recentImports.reduce((sum, i) => sum + i.rowCount, 0).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <FileSpreadsheet className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm font-medium">Toplam Sayfa</p>
                <p className="text-2xl font-bold text-orange-600">
                  {recentImports.reduce((sum, i) => sum + i.worksheetCount, 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}