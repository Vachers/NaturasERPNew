"use client"

import React, { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Save, 
  Download, 
  Share2, 
  Undo, 
  Redo,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Plus,
  Trash2,
  FileSpreadsheet,
  Calculator,
  Eye,
  Settings
} from 'lucide-react'

// Excel Grid Component
import { ExcelGrid } from '@/components/worksheet/excel-grid'

export default function WorksheetEditPage() {
  const params = useParams()
  const worksheetId = params.id as string
  
  const [worksheet, setWorksheet] = useState<any>(null)
  const [activeSheet, setActiveSheet] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  
  // Grid state
  const [gridData, setGridData] = useState<any[][]>([])
  const [selectedCell, setSelectedCell] = useState({ row: 0, col: 0 })
  const [formulaBarValue, setFormulaBarValue] = useState('')

  useEffect(() => {
    if (worksheetId) {
      loadWorksheet()
    }
  }, [worksheetId])

  const loadWorksheet = async () => {
    try {
      const response = await fetch(`/api/worksheets/${worksheetId}`)
      if (response.ok) {
        const data = await response.json()
        setWorksheet(data)
        
        // Initialize grid with empty data
        const initialGrid = Array(1000).fill(null).map(() => 
          Array(26).fill(null).map(() => ({ value: '', formula: '', type: 'text' }))
        )
        setGridData(initialGrid)
        setIsLoading(false)
      } else {
        alert('Worksheet yüklenemedi')
        setIsLoading(false)
      }
    } catch (error) {
      console.error('Error loading worksheet:', error)
      alert('Bir hata oluştu')
      setIsLoading(false)
    }
  }

  const saveWorksheet = async () => {
    setIsSaving(true)
    try {
      // Save grid data to backend
      const response = await fetch(`/api/worksheets/${worksheetId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: worksheet.name,
          gridData: gridData
        }),
      })

      if (response.ok) {
        alert('Worksheet kaydedildi!')
      } else {
        alert('Kaydetme başarısız')
      }
    } catch (error) {
      alert('Kaydetme hatası')
    }
    setIsSaving(false)
  }

  const addNewSheet = () => {
    // TODO: Add new sheet functionality
    alert('Yeni sayfa ekleme özelliği yakında!')
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Worksheet yükleniyor...</p>
        </div>
      </div>
    )
  }

  if (!worksheet) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Worksheet bulunamadı</p>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b px-4 py-2 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <FileSpreadsheet className="h-6 w-6 text-green-600" />
            <h1 className="text-lg font-semibold">{worksheet.name}</h1>
            <Badge variant="outline" className="bg-green-50 text-green-700">
              Excel Uyumlu
            </Badge>
          </div>
          
          {/* File Actions */}
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm" onClick={saveWorksheet} disabled={isSaving}>
              <Save className="h-4 w-4 mr-1" />
              {isSaving ? 'Kaydediliyor...' : 'Kaydet'}
            </Button>
            <Button variant="ghost" size="sm">
              <Download className="h-4 w-4 mr-1" />
              İndir
            </Button>
            <Button variant="ghost" size="sm">
              <Share2 className="h-4 w-4 mr-1" />
              Paylaş
            </Button>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm">
            <Eye className="h-4 w-4 mr-1" />
            Önizle
          </Button>
          <Button variant="ghost" size="sm">
            <Settings className="h-4 w-4 mr-1" />
            Ayarlar
          </Button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white border-b px-4 py-2">
        <div className="flex items-center space-x-4">
          {/* Undo/Redo */}
          <div className="flex items-center space-x-1">
            <Button variant="ghost" size="sm">
              <Undo className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <Redo className="h-4 w-4" />
            </Button>
          </div>

          <div className="w-px h-6 bg-gray-300"></div>

          {/* Formatting */}
          <div className="flex items-center space-x-1">
            <Button variant="ghost" size="sm">
              <Bold className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <Italic className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <Underline className="h-4 w-4" />
            </Button>
          </div>

          <div className="w-px h-6 bg-gray-300"></div>

          {/* Alignment */}
          <div className="flex items-center space-x-1">
            <Button variant="ghost" size="sm">
              <AlignLeft className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <AlignCenter className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <AlignRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="w-px h-6 bg-gray-300"></div>

          {/* Functions */}
          <Button variant="ghost" size="sm">
            <Calculator className="h-4 w-4 mr-1" />
            Fonksiyon
          </Button>
        </div>
      </div>

      {/* Formula Bar */}
      <div className="bg-white border-b px-4 py-2 flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium w-16">
            {String.fromCharCode(65 + selectedCell.col)}{selectedCell.row + 1}
          </span>
          <div className="w-px h-4 bg-gray-300"></div>
        </div>
        <div className="flex-1">
          <Input
            value={formulaBarValue}
            onChange={(e) => setFormulaBarValue(e.target.value)}
            placeholder="Değer veya formül girin (örn: =SUM(A1:B10))"
            className="border-none shadow-none focus:ring-0 text-sm font-mono"
          />
        </div>
      </div>

      {/* Sheet Tabs */}
      <div className="bg-white border-b px-4 py-1">
        <div className="flex items-center space-x-2">
          <div className="flex space-x-1">
            {worksheet.sheets?.map((sheet: any, index: number) => (
              <button
                key={index}
                onClick={() => setActiveSheet(index)}
                className={`px-3 py-1 text-sm rounded-t-lg border-t border-l border-r ${
                  activeSheet === index
                    ? 'bg-white border-gray-300 -mb-px'
                    : 'bg-gray-50 border-transparent hover:bg-gray-100'
                }`}
              >
                {sheet.name || `Sheet${index + 1}`}
              </button>
            ))}
          </div>
          <Button variant="ghost" size="sm" onClick={addNewSheet}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Excel Grid */}
      <div className="flex-1 overflow-hidden">
        <ExcelGrid
          data={gridData}
          selectedCell={selectedCell}
          onCellSelect={(row, col) => setSelectedCell({ row, col })}
          onCellChange={(row, col, value) => {
            const newData = [...gridData]
            newData[row][col] = { ...newData[row][col], value }
            setGridData(newData)
            setFormulaBarValue(value)
          }}
          onFormulaChange={(row, col, formula) => {
            const newData = [...gridData]
            newData[row][col] = { ...newData[row][col], formula }
            setGridData(newData)
          }}
        />
      </div>

      {/* Status Bar */}
      <div className="bg-white border-t px-4 py-1 text-xs text-gray-500 flex justify-between">
        <div className="flex items-center space-x-4">
          <span>Hazır</span>
          <span>Satır: {selectedCell.row + 1}, Sütun: {selectedCell.col + 1}</span>
        </div>
        <div className="flex items-center space-x-4">
          <span>Son kayıt: {new Date().toLocaleTimeString()}</span>
          <span>Zoom: 100%</span>
        </div>
      </div>
    </div>
  )
}