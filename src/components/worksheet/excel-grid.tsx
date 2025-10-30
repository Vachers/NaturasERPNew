"use client"

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { cn } from '@/lib/utils'

interface CellData {
  value: string
  formula: string
  type: 'text' | 'number' | 'formula'
  style?: {
    bold?: boolean
    italic?: boolean
    underline?: boolean
    align?: 'left' | 'center' | 'right'
    backgroundColor?: string
    textColor?: string
  }
}

interface ExcelGridProps {
  data: CellData[][]
  selectedCell: { row: number; col: number }
  onCellSelect: (row: number, col: number) => void
  onCellChange: (row: number, col: number, value: string) => void
  onFormulaChange: (row: number, col: number, formula: string) => void
  rows?: number
  columns?: number
}

export function ExcelGrid({
  data,
  selectedCell,
  onCellSelect,
  onCellChange,
  onFormulaChange,
  rows = 1000,
  columns = 26
}: ExcelGridProps) {
  const [editingCell, setEditingCell] = useState<{ row: number; col: number } | null>(null)
  const [editValue, setEditValue] = useState('')
  const gridRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Column headers (A, B, C, ..., Z, AA, AB, ...)
  const getColumnLabel = (index: number): string => {
    let result = ''
    let num = index
    while (num >= 0) {
      result = String.fromCharCode(65 + (num % 26)) + result
      num = Math.floor(num / 26) - 1
    }
    return result
  }

  // Handle cell click
  const handleCellClick = (row: number, col: number) => {
    if (editingCell) {
      saveEditingCell()
    }
    onCellSelect(row, col)
  }

  // Handle cell double click to start editing
  const handleCellDoubleClick = (row: number, col: number) => {
    setEditingCell({ row, col })
    const cell = data[row]?.[col]
    setEditValue(cell?.formula || cell?.value || '')
    setTimeout(() => inputRef.current?.focus(), 0)
  }

  // Save editing cell
  const saveEditingCell = () => {
    if (editingCell) {
      const { row, col } = editingCell
      if (editValue.startsWith('=')) {
        // It's a formula - store as is for now
        onFormulaChange(row, col, editValue)
        onCellChange(row, col, editValue) // Display formula temporarily
      } else {
        // Regular value
        onCellChange(row, col, editValue)
        onFormulaChange(row, col, '')
      }
      setEditingCell(null)
      setEditValue('')
    }
  }

  // Handle keyboard events
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (editingCell) {
      if (e.key === 'Enter') {
        e.preventDefault()
        saveEditingCell()
      } else if (e.key === 'Escape') {
        e.preventDefault()
        setEditingCell(null)
        setEditValue('')
      }
      return
    }

    const { row, col } = selectedCell

    switch (e.key) {
      case 'ArrowUp':
        e.preventDefault()
        if (row > 0) onCellSelect(row - 1, col)
        break
      case 'ArrowDown':
        e.preventDefault()
        if (row < rows - 1) onCellSelect(row + 1, col)
        break
      case 'ArrowLeft':
        e.preventDefault()
        if (col > 0) onCellSelect(row, col - 1)
        break
      case 'ArrowRight':
        e.preventDefault()
        if (col < columns - 1) onCellSelect(row, col + 1)
        break
      case 'Enter':
        e.preventDefault()
        handleCellDoubleClick(row, col)
        break
      case 'F2':
        e.preventDefault()
        handleCellDoubleClick(row, col)
        break
      default:
        if (e.key.length === 1 && !e.ctrlKey && !e.altKey) {
          // Start typing in cell
          handleCellDoubleClick(row, col)
          setEditValue(e.key)
        }
    }
  }, [selectedCell, editingCell, rows, columns])

  // Effect to handle keyboard events
  useEffect(() => {
    const handleKeyDownWrapper = (e: KeyboardEvent) => {
      handleKeyDown(e as any)
    }

    document.addEventListener('keydown', handleKeyDownWrapper)
    return () => document.removeEventListener('keydown', handleKeyDownWrapper)
  }, [handleKeyDown])

  // Get cell display value
  const getCellDisplayValue = (row: number, col: number): string => {
    const cell = data[row]?.[col]
    if (!cell) return ''
    
    if (cell.formula && cell.formula.startsWith('=')) {
      return cell.value || cell.formula
    }
    return cell.value || ''
  }

  // Get cell style classes
  const getCellClasses = (row: number, col: number): string => {
    const isSelected = selectedCell.row === row && selectedCell.col === col
    const isEditing = editingCell?.row === row && editingCell?.col === col
    const cell = data[row]?.[col]

    return cn(
      'h-8 min-w-[80px] border-r border-b border-gray-300 px-2 text-xs cursor-cell',
      'hover:bg-blue-50 focus:outline-none flex items-center',
      {
        'bg-blue-100 border-blue-500 border-2': isSelected && !isEditing,
        'bg-white': isEditing,
        'font-bold': cell?.style?.bold,
        'italic': cell?.style?.italic,
        'underline': cell?.style?.underline,
        'text-left': !cell?.style?.align || cell?.style?.align === 'left',
        'text-center': cell?.style?.align === 'center',
        'text-right': cell?.style?.align === 'right',
      }
    )
  }

  return (
    <div 
      ref={gridRef}
      className="h-full overflow-auto bg-white"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div className="relative">
        {/* Header row with column labels */}
        <div className="sticky top-0 z-20 bg-gray-100 border-b border-gray-400 flex">
          {/* Empty corner cell */}
          <div className="h-8 min-w-[40px] border-r border-gray-400 bg-gray-200 flex items-center justify-center text-xs font-medium">
            
          </div>
          {/* Column headers */}
          {Array.from({ length: columns }).map((_, colIndex) => (
            <div
              key={colIndex}
              className="h-8 min-w-[80px] border-r border-gray-400 bg-gray-100 flex items-center justify-center text-xs font-medium"
            >
              {getColumnLabel(colIndex)}
            </div>
          ))}
        </div>

        {/* Data rows */}
        {Array.from({ length: Math.min(rows, 50) }).map((_, rowIndex) => (
          <div key={rowIndex} className="flex">
            {/* Row header */}
            <div className="h-8 min-w-[40px] border-r border-gray-400 bg-gray-100 flex items-center justify-center text-xs font-medium sticky left-0 z-10">
              {rowIndex + 1}
            </div>
            {/* Row cells */}
            {Array.from({ length: columns }).map((_, colIndex) => (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={getCellClasses(rowIndex, colIndex)}
                onClick={() => handleCellClick(rowIndex, colIndex)}
                onDoubleClick={() => handleCellDoubleClick(rowIndex, colIndex)}
              >
                {editingCell?.row === rowIndex && editingCell?.col === colIndex ? (
                  <input
                    ref={inputRef}
                    type="text"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={saveEditingCell}
                    onKeyDown={(e) => {
                      e.stopPropagation()
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        saveEditingCell()
                      } else if (e.key === 'Escape') {
                        e.preventDefault()
                        setEditingCell(null)
                        setEditValue('')
                      }
                    }}
                    className="w-full h-full border-none outline-none bg-transparent text-xs px-1"
                  />
                ) : (
                  <span className="truncate w-full">
                    {getCellDisplayValue(rowIndex, colIndex)}
                  </span>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}