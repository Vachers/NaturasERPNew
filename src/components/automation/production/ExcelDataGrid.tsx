"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Trash2, Calculator, Plus, BarChart3 } from "lucide-react"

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

interface ExcelDataGridProps {
  batchRows: BatchRow[]
  bunkerAnalysisData: BunkerData[]
  onDataUpdate: (rows: BatchRow[]) => void
  onAddRow?: () => void
}

export function ExcelDataGrid({
  batchRows,
  bunkerAnalysisData,
  onDataUpdate,
  onAddRow
}: ExcelDataGridProps) {

  // Calculate values based on amounts and bunker analysis
  const calculateRowValues = (row: BatchRow): BatchRow => {
    const totalAmount = row.bunker1Amount + row.bunker2Amount + row.bunker3Amount + row.bunker4Amount

    if (totalAmount === 0) {
      return {
        ...row,
        bunker1Percentage: 0,
        bunker2Percentage: 0,
        bunker3Percentage: 0,
        bunker4Percentage: 0,
        bunker1Sigma: 0,
        bunker2Sigma: 0,
        bunker3Sigma: 0,
        bunker4Sigma: 0,
        totalAmount: 0,
        totalProtein: 0,
      }
    }

    // Calculate percentages
    const bunker1Percentage = (row.bunker1Amount / totalAmount) * 100
    const bunker2Percentage = (row.bunker2Amount / totalAmount) * 100
    const bunker3Percentage = (row.bunker3Amount / totalAmount) * 100
    const bunker4Percentage = (row.bunker4Amount / totalAmount) * 100

    // Calculate sigma values (standard deviation)
    const amounts = [row.bunker1Amount, row.bunker2Amount, row.bunker3Amount, row.bunker4Amount]
    const mean = totalAmount / 4
    const variance = amounts.reduce((acc, amount) => acc + Math.pow(amount - mean, 2), 0) / 4
    const standardDeviation = Math.sqrt(variance) || 1 // Avoid division by zero

    const bunker1Sigma = (row.bunker1Amount - mean) / standardDeviation
    const bunker2Sigma = (row.bunker2Amount - mean) / standardDeviation
    const bunker3Sigma = (row.bunker3Amount - mean) / standardDeviation
    const bunker4Sigma = (row.bunker4Amount - mean) / standardDeviation

    // Calculate total protein based on bunker analysis
    let totalProtein = 0
    if (bunkerAnalysisData.length > 0) {
      const bunker1Data = bunkerAnalysisData.find(b => b.bunkerNumber === 1)
      const bunker2Data = bunkerAnalysisData.find(b => b.bunkerNumber === 2)
      const bunker3Data = bunkerAnalysisData.find(b => b.bunkerNumber === 3)
      const bunker4Data = bunkerAnalysisData.find(b => b.bunkerNumber === 4)

      const weightedProtein = 
        (row.bunker1Amount * (bunker1Data?.protein || 0)) +
        (row.bunker2Amount * (bunker2Data?.protein || 0)) +
        (row.bunker3Amount * (bunker3Data?.protein || 0)) +
        (row.bunker4Amount * (bunker4Data?.protein || 0))

      totalProtein = weightedProtein / totalAmount
    }

    return {
      ...row,
      bunker1Percentage: Math.round(bunker1Percentage * 100) / 100,
      bunker2Percentage: Math.round(bunker2Percentage * 100) / 100,
      bunker3Percentage: Math.round(bunker3Percentage * 100) / 100,
      bunker4Percentage: Math.round(bunker4Percentage * 100) / 100,
      bunker1Sigma: Math.round(bunker1Sigma * 100) / 100,
      bunker2Sigma: Math.round(bunker2Sigma * 100) / 100,
      bunker3Sigma: Math.round(bunker3Sigma * 100) / 100,
      bunker4Sigma: Math.round(bunker4Sigma * 100) / 100,
      totalAmount: Math.round(totalAmount * 100) / 100,
      totalProtein: Math.round(totalProtein * 100) / 100,
    }
  }

  // Handle input changes
  const handleInputChange = (rowIndex: number, field: keyof BatchRow, value: any) => {
    const updatedRows = [...batchRows]
    
    if (field === 'date') {
      updatedRows[rowIndex] = {
        ...updatedRows[rowIndex],
        [field]: new Date(value)
      }
    } else {
      updatedRows[rowIndex] = {
        ...updatedRows[rowIndex],
        [field]: typeof value === 'string' ? parseFloat(value) || 0 : value
      }
    }

    // Recalculate values for the updated row
    updatedRows[rowIndex] = calculateRowValues(updatedRows[rowIndex])
    
    onDataUpdate(updatedRows)
  }

  // Handle keyboard events for Enter key
  const handleKeyDown = (event: React.KeyboardEvent, rowIndex: number, field: keyof BatchRow) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      
      // If this is the last row and we're in a bunker amount field, add new row
      if (rowIndex === batchRows.length - 1 &&
          (field === 'bunker1Amount' || field === 'bunker2Amount' || field === 'bunker3Amount' || field === 'bunker4Amount')) {
        handleAddRow()
      } else {
        // Move focus to next field or row
        moveToNextField(rowIndex, field)
      }
    }
  }

  // Move focus to next logical field
  const moveToNextField = (rowIndex: number, currentField: keyof BatchRow) => {
    const bunkerFields = ['bunker1Amount', 'bunker2Amount', 'bunker3Amount', 'bunker4Amount']
    const currentFieldIndex = bunkerFields.indexOf(currentField as string)
    
    if (currentFieldIndex >= 0 && currentFieldIndex < bunkerFields.length - 1) {
      // Move to next bunker field in same row
      const nextField = bunkerFields[currentFieldIndex + 1]
      const nextInput = document.querySelector(`input[data-row="${rowIndex}"][data-field="${nextField}"]`) as HTMLInputElement
      if (nextInput) {
        nextInput.focus()
        nextInput.select()
      }
    } else if (currentFieldIndex === bunkerFields.length - 1 && rowIndex < batchRows.length - 1) {
      // Move to first bunker field of next row
      const nextInput = document.querySelector(`input[data-row="${rowIndex + 1}"][data-field="bunker1Amount"]`) as HTMLInputElement
      if (nextInput) {
        nextInput.focus()
        nextInput.select()
      }
    }
  }

  // Add new row with date copied from previous row
  const handleAddRow = () => {
    if (onAddRow) {
      onAddRow()
    } else {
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
      onDataUpdate([...batchRows, newRow])
      
      // Focus on first bunker field of new row after a brief delay
      setTimeout(() => {
        const newInput = document.querySelector(`input[data-row="${batchRows.length}"][data-field="bunker1Amount"]`) as HTMLInputElement
        if (newInput) {
          newInput.focus()
          newInput.select()
        }
      }, 100)
    }
  }

  // Delete row
  const handleDeleteRow = (rowIndex: number) => {
    if (batchRows.length <= 1) return // Keep at least one row
    
    const updatedRows = batchRows.filter((_, index) => index !== rowIndex)
    // Renumber rows
    const renumberedRows = updatedRows.map((row, index) => ({
      ...row,
      rowNumber: index + 1
    }))
    onDataUpdate(renumberedRows)
  }

  // Format date for input
  const formatDateForInput = (date: Date) => {
    return date.toISOString().split('T')[0]
  }

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-gray-700 flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-gray-500" />
            Otomasyon Verileri
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 bg-blue-50 px-2 py-1 rounded-md flex items-center gap-1">
              <Calculator className="h-3 w-3" />
              Otomatik Hesaplama
            </span>
            <Button size="sm" variant="outline" onClick={handleAddRow} className="text-xs h-7">
              <Plus className="h-3 w-3 mr-1" />
              Satır Ekle
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-auto border border-gray-200 rounded-md max-h-[60vh]">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50/50">
                <th className="text-center px-2 py-2 border-r border-gray-200 text-xs font-normal text-gray-600 w-12">#</th>
                <th className="text-center px-2 py-2 border-r border-gray-200 text-xs font-normal text-gray-600 w-32">Tarih</th>
                <th className="text-center px-2 py-2 border-r border-gray-200 text-xs font-normal bg-blue-50/30 text-blue-600 w-20">B1 Miktar</th>
                <th className="text-center px-2 py-2 border-r border-gray-200 text-xs font-normal bg-blue-50/30 text-blue-600 w-16">B1 %</th>
                <th className="text-center px-2 py-2 border-r border-gray-200 text-xs font-normal bg-blue-50/30 text-blue-600 w-16">B1 Sigma</th>
                <th className="text-center px-2 py-2 border-r border-gray-200 text-xs font-normal bg-green-50/30 text-green-600 w-20">B2 Miktar</th>
                <th className="text-center px-2 py-2 border-r border-gray-200 text-xs font-normal bg-green-50/30 text-green-600 w-16">B2 %</th>
                <th className="text-center px-2 py-2 border-r border-gray-200 text-xs font-normal bg-green-50/30 text-green-600 w-16">B2 Sigma</th>
                <th className="text-center px-2 py-2 border-r border-gray-200 text-xs font-normal bg-yellow-50/30 text-yellow-600 w-20">B3 Miktar</th>
                <th className="text-center px-2 py-2 border-r border-gray-200 text-xs font-normal bg-yellow-50/30 text-yellow-600 w-16">B3 %</th>
                <th className="text-center px-2 py-2 border-r border-gray-200 text-xs font-normal bg-yellow-50/30 text-yellow-600 w-16">B3 Sigma</th>
                <th className="text-center px-2 py-2 border-r border-gray-200 text-xs font-normal bg-red-50/30 text-red-600 w-20">B4 Miktar</th>
                <th className="text-center px-2 py-2 border-r border-gray-200 text-xs font-normal bg-red-50/30 text-red-600 w-16">B4 %</th>
                <th className="text-center px-2 py-2 border-r border-gray-200 text-xs font-normal bg-red-50/30 text-red-600 w-16">B4 Sigma</th>
                <th className="text-center px-2 py-2 border-r border-gray-200 text-xs font-normal bg-slate-50 text-slate-600 w-20">Toplam</th>
                <th className="text-center px-2 py-2 border-r border-gray-200 text-xs font-normal bg-amber-50/30 text-amber-700 w-20">Protein</th>
                <th className="text-center px-2 py-2 text-xs font-normal text-gray-600 w-12"></th>
              </tr>
            </thead>
            <tbody>
              {batchRows.map((row, index) => (
                <tr key={row.rowNumber} className="border-b border-gray-100 hover:bg-gray-50/50">
                  {/* Row Number */}
                  <td className="text-center px-2 py-1 border-r border-gray-200 text-xs text-gray-500 bg-gray-50/50">
                    {row.rowNumber}
                  </td>
                  
                  {/* Date */}
                  <td className="p-1 border-r border-gray-200">
                    <Input
                      type="date"
                      value={formatDateForInput(row.date)}
                      onChange={(e) => handleInputChange(index, 'date', e.target.value)}
                      className="w-full h-7 text-xs border-0 focus:ring-1 focus:ring-blue-400"
                    />
                  </td>

                  {/* Bunker 1 */}
                  <td className="p-1 border-r border-gray-200">
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={row.bunker1Amount || ''}
                      onChange={(e) => handleInputChange(index, 'bunker1Amount', e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, index, 'bunker1Amount')}
                      className="w-full h-7 text-xs text-center border-0 focus:ring-1 focus:ring-blue-400"
                      placeholder="0.00"
                      data-row={index}
                      data-field="bunker1Amount"
                    />
                  </td>
                  <td className="text-center px-2 py-1 border-r border-gray-200 text-xs bg-blue-50/30 text-blue-600">
                    {row.bunker1Percentage.toFixed(2)}
                  </td>
                  <td className="text-center px-2 py-1 border-r border-gray-200 text-xs bg-blue-50/30 text-blue-600">
                    {row.bunker1Sigma.toFixed(2)}
                  </td>

                  {/* Bunker 2 */}
                  <td className="p-1 border-r border-gray-200">
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={row.bunker2Amount || ''}
                      onChange={(e) => handleInputChange(index, 'bunker2Amount', e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, index, 'bunker2Amount')}
                      className="w-full h-7 text-xs text-center border-0 focus:ring-1 focus:ring-green-400"
                      placeholder="0.00"
                      data-row={index}
                      data-field="bunker2Amount"
                    />
                  </td>
                  <td className="text-center px-2 py-1 border-r border-gray-200 text-xs bg-green-50/30 text-green-600">
                    {row.bunker2Percentage.toFixed(2)}
                  </td>
                  <td className="text-center px-2 py-1 border-r border-gray-200 text-xs bg-green-50/30 text-green-600">
                    {row.bunker2Sigma.toFixed(2)}
                  </td>

                  {/* Bunker 3 */}
                  <td className="p-1 border-r border-gray-200">
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={row.bunker3Amount || ''}
                      onChange={(e) => handleInputChange(index, 'bunker3Amount', e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, index, 'bunker3Amount')}
                      className="w-full h-7 text-xs text-center border-0 focus:ring-1 focus:ring-yellow-400"
                      placeholder="0.00"
                      data-row={index}
                      data-field="bunker3Amount"
                    />
                  </td>
                  <td className="text-center px-2 py-1 border-r border-gray-200 text-xs bg-yellow-50/30 text-yellow-600">
                    {row.bunker3Percentage.toFixed(2)}
                  </td>
                  <td className="text-center px-2 py-1 border-r border-gray-200 text-xs bg-yellow-50/30 text-yellow-600">
                    {row.bunker3Sigma.toFixed(2)}
                  </td>

                  {/* Bunker 4 */}
                  <td className="p-1 border-r border-gray-200">
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={row.bunker4Amount || ''}
                      onChange={(e) => handleInputChange(index, 'bunker4Amount', e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, index, 'bunker4Amount')}
                      className="w-full h-7 text-xs text-center border-0 focus:ring-1 focus:ring-red-400"
                      placeholder="0.00"
                      data-row={index}
                      data-field="bunker4Amount"
                    />
                  </td>
                  <td className="text-center px-2 py-1 border-r border-gray-200 text-xs bg-red-50/30 text-red-600">
                    {row.bunker4Percentage.toFixed(2)}
                  </td>
                  <td className="text-center px-2 py-1 border-r border-gray-200 text-xs bg-red-50/30 text-red-600">
                    {row.bunker4Sigma.toFixed(2)}
                  </td>

                  {/* Total & Protein */}
                  <td className="text-center px-2 py-1 border-r border-gray-200 text-xs bg-slate-50 text-slate-700 font-medium">
                    {row.totalAmount.toFixed(2)}
                  </td>
                  <td className="text-center px-2 py-1 border-r border-gray-200 text-xs bg-amber-50/30 text-amber-700 font-medium">
                    {row.totalProtein.toFixed(2)}%
                  </td>

                  {/* Actions */}
                  <td className="text-center px-2 py-1">
                    {batchRows.length > 1 && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteRow(index)}
                        className="h-5 w-5 p-0 text-gray-400 hover:text-red-500"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Summary Footer */}
        <div className="mt-3 p-3 bg-gray-50/50 rounded-md border border-gray-200">
          <div className="grid grid-cols-4 gap-4 text-xs">
            <div className="text-center">
              <div className="text-gray-500 text-xs">Toplam Satır</div>
              <div className="text-sm font-medium text-gray-700">{batchRows.length}</div>
            </div>
            <div className="text-center">
              <div className="text-gray-500 text-xs">Toplam Miktar</div>
              <div className="text-sm font-medium text-gray-700">
                {batchRows.reduce((sum, row) => sum + row.totalAmount, 0).toFixed(2)} kg
              </div>
            </div>
            <div className="text-center">
              <div className="text-gray-500 text-xs">Ortalama Protein</div>
              <div className="text-sm font-medium text-gray-700">
                {batchRows.length > 0 ? (batchRows.reduce((sum, row) => sum + row.totalProtein, 0) / batchRows.length).toFixed(2) : '0.00'}%
              </div>
            </div>
            <div className="text-center">
              <div className="text-gray-500 text-xs">Enter ile Satır Ekle</div>
              <span className="inline-flex items-center text-xs text-green-600 bg-green-50 px-2 py-1 rounded-md">
                <Calculator className="h-3 w-3 mr-1" />
                Aktif
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}