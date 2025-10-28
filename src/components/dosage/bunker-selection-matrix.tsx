'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { AlertTriangle, CheckCircle, Circle, Zap, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'

interface BunkerConfig {
  id: string
  bunkerNumber: number
  name: string
  capacity: number
  currentLevel: number
  unit: string
  isActive: boolean
  isSelected?: boolean
  minLevel: number
  maxLevel: number
  product?: {
    id: string
    code: string
    name: string
    category: string
  }
  status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'ERROR' | 'LOW_LEVEL'
  lastUpdated?: string
}

interface BunkerSelectionMatrixProps {
  bunkers?: BunkerConfig[]
  maxSelection?: number
  minSelection?: number
  onSelectionChange?: (selectedBunkers: BunkerConfig[]) => void
  onBunkerConfig?: (bunker: BunkerConfig) => void
  allowConfiguration?: boolean
  showDetails?: boolean
  className?: string
}

export function BunkerSelectionMatrix({
  bunkers = [],
  maxSelection = 4,
  minSelection = 2,
  onSelectionChange,
  onBunkerConfig,
  allowConfiguration = true,
  showDetails = true,
  className
}: BunkerSelectionMatrixProps) {
  const [selectedBunkers, setSelectedBunkers] = useState<BunkerConfig[]>([])
  const [hoveredBunker, setHoveredBunker] = useState<BunkerConfig | null>(null)

  // Create 4x4 grid with bunkers (16 positions)
  const gridPositions = Array.from({ length: 16 }, (_, index) => {
    const bunker = bunkers.find(b => b.bunkerNumber === index + 1)
    return bunker || null
  })

  useEffect(() => {
    // Auto-select active bunkers up to maxSelection
    const activeBunkers = bunkers.filter(b => b.isActive && b.status === 'ACTIVE')
    const autoSelected = activeBunkers.slice(0, maxSelection)
    
    // Only update if selection actually changed
    const hasChanged = selectedBunkers.length !== autoSelected.length ||
      selectedBunkers.some(sb => !autoSelected.some(ab => ab.id === sb.id))
    
    if (hasChanged) {
      setSelectedBunkers(autoSelected)
      onSelectionChange?.(autoSelected)
    }
  }, [bunkers, maxSelection]) // Removed onSelectionChange from dependency array

  const handleBunkerToggle = (bunker: BunkerConfig) => {
    if (!bunker.isActive) return

    const isSelected = selectedBunkers.some(b => b.id === bunker.id)
    let newSelection: BunkerConfig[]

    if (isSelected) {
      // Deselect bunker (if above minimum)
      if (selectedBunkers.length > minSelection) {
        newSelection = selectedBunkers.filter(b => b.id !== bunker.id)
      } else {
        return // Cannot deselect below minimum
      }
    } else {
      // Select bunker (if below maximum)
      if (selectedBunkers.length < maxSelection) {
        newSelection = [...selectedBunkers, bunker]
      } else {
        return // Cannot select above maximum
      }
    }

    setSelectedBunkers(newSelection)
    onSelectionChange?.(newSelection)
  }

  const getBunkerStatusColor = (status: BunkerConfig['status']) => {
    switch (status) {
      case 'ACTIVE': return 'bg-green-500'
      case 'INACTIVE': return 'bg-gray-400'
      case 'MAINTENANCE': return 'bg-yellow-500'
      case 'ERROR': return 'bg-red-500'
      case 'LOW_LEVEL': return 'bg-orange-500'
      default: return 'bg-gray-400'
    }
  }

  const getBunkerStatusIcon = (status: BunkerConfig['status']) => {
    switch (status) {
      case 'ACTIVE': return <CheckCircle className="h-4 w-4" />
      case 'INACTIVE': return <Circle className="h-4 w-4" />
      case 'MAINTENANCE': return <Settings className="h-4 w-4" />
      case 'ERROR': return <AlertTriangle className="h-4 w-4" />
      case 'LOW_LEVEL': return <AlertTriangle className="h-4 w-4" />
      default: return <Circle className="h-4 w-4" />
    }
  }

  const getLevelPercentage = (bunker: BunkerConfig) => {
    return Math.round((bunker.currentLevel / bunker.capacity) * 100)
  }

  const getLevelColor = (percentage: number) => {
    if (percentage >= 70) return 'bg-green-500'
    if (percentage >= 30) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header with Selection Info */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Bunker Selection Matrix</h3>
          <p className="text-sm text-muted-foreground">
            Selected: {selectedBunkers.length}/{maxSelection} 
            (Min: {minSelection}, Max: {maxSelection})
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-500 rounded-full" />
            <span>Active</span>
          </Badge>
          <Badge variant="outline" className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-blue-500 rounded-full" />
            <span>Selected</span>
          </Badge>
          <Badge variant="outline" className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-gray-400 rounded-full" />
            <span>Inactive</span>
          </Badge>
        </div>
      </div>

      {/* 4x4 Bunker Grid */}
      <div className="grid grid-cols-4 gap-4">
        {gridPositions.map((bunker, index) => {
          const bunkerNumber = index + 1
          const isSelected = bunker && selectedBunkers.some(b => b.id === bunker.id)
          const isHovered = bunker && hoveredBunker?.id === bunker.id

          return (
            <Card
              key={index}
              className={cn(
                'relative cursor-pointer transition-all duration-200 hover:shadow-lg',
                bunker ? 'hover:scale-105' : 'opacity-50 cursor-not-allowed',
                isSelected && 'ring-2 ring-blue-500 bg-blue-50',
                !bunker?.isActive && bunker && 'opacity-60',
                isHovered && 'shadow-xl'
              )}
              onMouseEnter={() => bunker && setHoveredBunker(bunker)}
              onMouseLeave={() => setHoveredBunker(null)}
              onClick={() => bunker && handleBunkerToggle(bunker)}
            >
              <CardContent className="p-4">
                {bunker ? (
                  <div className="space-y-3">
                    {/* Bunker Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className={cn(
                          'w-3 h-3 rounded-full',
                          getBunkerStatusColor(bunker.status)
                        )} />
                        <span className="font-medium">
                          Bunker {bunker.bunkerNumber}
                        </span>
                      </div>
                      {isSelected && (
                        <Zap className="h-4 w-4 text-blue-500" />
                      )}
                    </div>

                    {/* Product Info */}
                    {bunker.product && (
                      <div className="text-xs text-muted-foreground">
                        <div className="font-medium">{bunker.product.name}</div>
                        <div>{bunker.product.code}</div>
                      </div>
                    )}

                    {/* Level Progress */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span>Level</span>
                        <span>{getLevelPercentage(bunker)}%</span>
                      </div>
                      <Progress 
                        value={getLevelPercentage(bunker)} 
                        className="h-2"
                      />
                      <div className="text-xs text-muted-foreground text-center">
                        {bunker.currentLevel}/{bunker.capacity} {bunker.unit}
                      </div>
                    </div>

                    {/* Status */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1 text-xs">
                        {getBunkerStatusIcon(bunker.status)}
                        <span className="capitalize">
                          {bunker.status.toLowerCase().replace('_', ' ')}
                        </span>
                      </div>
                      {allowConfiguration && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={(e) => {
                            e.stopPropagation()
                            onBunkerConfig?.(bunker)
                          }}
                        >
                          <Settings className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-24 text-muted-foreground">
                    <div className="text-center">
                      <Circle className="h-8 w-8 mx-auto mb-1 opacity-30" />
                      <div className="text-xs">Bunker {bunkerNumber}</div>
                      <div className="text-xs opacity-60">Not Configured</div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Selection Summary */}
      {showDetails && selectedBunkers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Selected Bunkers Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {selectedBunkers.map((bunker) => (
                <div key={bunker.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Bunker {bunker.bunkerNumber}</span>
                    <Badge variant="secondary">{getLevelPercentage(bunker)}%</Badge>
                  </div>
                  {bunker.product && (
                    <div className="text-sm text-muted-foreground">
                      {bunker.product.name}
                    </div>
                  )}
                  <Progress value={getLevelPercentage(bunker)} className="h-2" />
                  <div className="text-xs text-muted-foreground">
                    {bunker.currentLevel} / {bunker.capacity} {bunker.unit}
                  </div>
                </div>
              ))}
            </div>
            
            {/* Total Capacity */}
            <div className="mt-4 pt-4 border-t">
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <div className="font-medium">Total Capacity</div>
                  <div>{selectedBunkers.reduce((sum, b) => sum + b.capacity, 0)} kg</div>
                </div>
                <div>
                  <div className="font-medium">Available Material</div>
                  <div>{selectedBunkers.reduce((sum, b) => sum + b.currentLevel, 0)} kg</div>
                </div>
                <div>
                  <div className="font-medium">Average Level</div>
                  <div>
                    {selectedBunkers.length > 0 
                      ? Math.round(selectedBunkers.reduce((sum, b) => sum + getLevelPercentage(b), 0) / selectedBunkers.length)
                      : 0
                    }%
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Warnings */}
      {selectedBunkers.some(b => getLevelPercentage(b) < 30) && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="pt-4">
            <div className="flex items-center space-x-2 text-orange-800">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-sm font-medium">Warning: Low Level Bunkers</span>
            </div>
            <div className="mt-2 text-sm text-orange-700">
              The following bunkers have low levels and may need refilling:
              {selectedBunkers
                .filter(b => getLevelPercentage(b) < 30)
                .map(b => ` Bunker ${b.bunkerNumber} (${getLevelPercentage(b)}%)`)
                .join(', ')
              }
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}