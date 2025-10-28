'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  Play, Pause, Square, AlertTriangle, CheckCircle, Clock, 
  Zap, TrendingUp, Activity, Gauge, Timer, Settings
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface ExecutionData {
  id: string
  executionCode: string
  recipeCode: string
  recipeName: string
  status: 'PLANNED' | 'READY' | 'EXECUTING' | 'PAUSED' | 'COMPLETED' | 'FAILED' | 'CANCELLED'
  operatorName: string
  plannedBatchSize: number
  actualBatchSize?: number
  startTime?: string
  endTime?: string
  progress: number
  efficiency: number
  accuracy: number
  qualityScore: number
  details: ExecutionDetail[]
  warnings: string[]
  currentPhase: string
  estimatedTimeRemaining: number
}

interface ExecutionDetail {
  id: string
  bunkerNumber: number
  bunkerName: string
  targetPercentage: number
  actualPercentage?: number
  plannedAmount: number
  actualAmount?: number
  status: 'WAITING' | 'READY' | 'DISCHARGING' | 'COMPLETED' | 'FAILED' | 'SKIPPED'
  progress: number
  dischargeRate?: number
  estimatedTime?: number
  remainingTime?: number
  product: {
    name: string
    code: string
  }
}

interface RealTimeControlPanelProps {
  executionId?: string
  onExecutionControl?: (action: 'start' | 'pause' | 'stop' | 'emergency') => void
  onBunkerControl?: (bunkerId: string, action: 'start' | 'pause' | 'stop') => void
  autoRefresh?: boolean
  refreshInterval?: number
  className?: string
}

export function RealTimeControlPanel({
  executionId,
  onExecutionControl,
  onBunkerControl,
  autoRefresh = true,
  refreshInterval = 1000,
  className
}: RealTimeControlPanelProps) {
  const [executionData, setExecutionData] = useState<ExecutionData | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())

  // Mock data for demonstration
  const mockExecutionData: ExecutionData = {
    id: 'exec-001',
    executionCode: 'EXE-RCP001-240123',
    recipeCode: 'RCP-001',
    recipeName: 'Premium Feed Mix A',
    status: 'EXECUTING',
    operatorName: 'Ali Yılmaz',
    plannedBatchSize: 2000,
    actualBatchSize: 1850,
    startTime: new Date(Date.now() - 300000).toISOString(),
    progress: 65,
    efficiency: 92,
    accuracy: 88,
    qualityScore: 85,
    currentPhase: 'Bunker 2 Discharging',
    estimatedTimeRemaining: 180,
    warnings: [
      'Bunker 3 level below optimal',
      'Discharge rate slightly below target'
    ],
    details: [
      {
        id: 'det-001',
        bunkerNumber: 1,
        bunkerName: 'Corn Bunker',
        targetPercentage: 45,
        actualPercentage: 44.2,
        plannedAmount: 900,
        actualAmount: 817,
        status: 'COMPLETED',
        progress: 100,
        dischargeRate: 15.5,
        product: { name: 'Corn', code: 'CORN-001' }
      },
      {
        id: 'det-002',
        bunkerNumber: 2,
        bunkerName: 'Soybean Bunker',
        targetPercentage: 30,
        actualPercentage: 28.8,
        plannedAmount: 600,
        actualAmount: 533,
        status: 'DISCHARGING',
        progress: 75,
        dischargeRate: 12.3,
        estimatedTime: 45,
        remainingTime: 32,
        product: { name: 'Soybean Meal', code: 'SOY-001' }
      },
      {
        id: 'det-003',
        bunkerNumber: 3,
        bunkerName: 'Wheat Bunker',
        targetPercentage: 20,
        plannedAmount: 400,
        status: 'WAITING',
        progress: 0,
        product: { name: 'Wheat', code: 'WHT-001' }
      },
      {
        id: 'det-004',
        bunkerNumber: 4,
        bunkerName: 'Supplement Bunker',
        targetPercentage: 5,
        plannedAmount: 100,
        status: 'WAITING',
        progress: 0,
        product: { name: 'Vitamin Mix', code: 'VIT-001' }
      }
    ]
  }

  // Simulate real-time data updates
  useEffect(() => {
    if (!autoRefresh) return

    const interval = setInterval(() => {
      setExecutionData(prev => {
        if (!prev) return mockExecutionData

        // Simulate progress updates
        const newProgress = Math.min(100, prev.progress + Math.random() * 2)
        const newDetails = prev.details.map(detail => {
          if (detail.status === 'DISCHARGING') {
            return {
              ...detail,
              progress: Math.min(100, detail.progress + Math.random() * 5),
              actualAmount: detail.actualAmount ? 
                Math.min(detail.plannedAmount, detail.actualAmount + Math.random() * 10) : 
                Math.random() * 10,
              remainingTime: Math.max(0, (detail.remainingTime || 0) - 1)
            }
          }
          return detail
        })

        return {
          ...prev,
          progress: newProgress,
          details: newDetails,
          estimatedTimeRemaining: Math.max(0, prev.estimatedTimeRemaining - 1)
        }
      })
      setLastUpdate(new Date())
      setIsConnected(true)
    }, refreshInterval)

    return () => clearInterval(interval)
  }, [autoRefresh, refreshInterval])

  // Initialize with mock data
  useEffect(() => {
    setExecutionData(mockExecutionData)
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'EXECUTING': return 'bg-blue-500'
      case 'COMPLETED': return 'bg-green-500'
      case 'PAUSED': return 'bg-yellow-500'
      case 'FAILED': return 'bg-red-500'
      case 'CANCELLED': return 'bg-gray-500'
      default: return 'bg-gray-400'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'EXECUTING': return <Activity className="h-4 w-4 animate-pulse" />
      case 'COMPLETED': return <CheckCircle className="h-4 w-4" />
      case 'PAUSED': return <Pause className="h-4 w-4" />
      case 'FAILED': return <AlertTriangle className="h-4 w-4" />
      default: return <Clock className="h-4 w-4" />
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const formatDateTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString()
  }

  if (!executionData) {
    return (
      <div className={cn('flex items-center justify-center h-96', className)}>
        <div className="text-center">
          <Activity className="h-8 w-8 mx-auto mb-2 animate-spin text-muted-foreground" />
          <p className="text-muted-foreground">Loading execution data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header with Controls */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold">Real-time Control Panel</h2>
          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
            <span>{executionData.executionCode}</span>
            <span>•</span>
            <span>{executionData.recipeName}</span>
            <span>•</span>
            <span>Operator: {executionData.operatorName}</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Badge variant={isConnected ? "default" : "destructive"} className="flex items-center space-x-1">
            <div className={cn("w-2 h-2 rounded-full", isConnected ? "bg-green-500 animate-pulse" : "bg-red-500")} />
            <span>{isConnected ? 'Connected' : 'Disconnected'}</span>
          </Badge>
          <span className="text-xs text-muted-foreground">
            Updated: {lastUpdate.toLocaleTimeString()}
          </span>
        </div>
      </div>

      {/* Status and Control Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Execution Status */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center space-x-2">
              {getStatusIcon(executionData.status)}
              <span>Execution Status</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span>Status:</span>
              <Badge className={cn("text-white", getStatusColor(executionData.status))}>
                {executionData.status}
              </Badge>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress</span>
                <span>{executionData.progress}%</span>
              </div>
              <Progress value={executionData.progress} className="h-2" />
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Current Phase:</span>
                <span className="font-medium">{executionData.currentPhase}</span>
              </div>
              <div className="flex justify-between">
                <span>Time Remaining:</span>
                <span className="font-medium">{formatTime(executionData.estimatedTimeRemaining)}</span>
              </div>
              {executionData.startTime && (
                <div className="flex justify-between">
                  <span>Started:</span>
                  <span>{formatDateTime(executionData.startTime)}</span>
                </div>
              )}
            </div>

            {/* Control Buttons */}
            <div className="flex space-x-2 pt-2">
              {executionData.status === 'EXECUTING' ? (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => onExecutionControl?.('pause')}
                  className="flex-1"
                >
                  <Pause className="h-3 w-3 mr-1" />
                  Pause
                </Button>
              ) : (
                <Button 
                  size="sm" 
                  onClick={() => onExecutionControl?.('start')}
                  className="flex-1"
                >
                  <Play className="h-3 w-3 mr-1" />
                  Start
                </Button>
              )}
              <Button 
                variant="destructive" 
                size="sm" 
                onClick={() => onExecutionControl?.('emergency')}
              >
                <Square className="h-3 w-3 mr-1" />
                STOP
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Performance Metrics */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center space-x-2">
              <TrendingUp className="h-4 w-4" />
              <span>Performance</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{executionData.efficiency}%</div>
                <div className="text-xs text-muted-foreground">Efficiency</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{executionData.accuracy}%</div>
                <div className="text-xs text-muted-foreground">Accuracy</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Quality Score</span>
                <span>{executionData.qualityScore}%</span>
              </div>
              <Progress value={executionData.qualityScore} className="h-2" />
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Planned Batch:</span>
                <span>{executionData.plannedBatchSize} kg</span>
              </div>
              {executionData.actualBatchSize && (
                <div className="flex justify-between">
                  <span>Actual Batch:</span>
                  <span className={cn(
                    "font-medium",
                    Math.abs(executionData.actualBatchSize - executionData.plannedBatchSize) > 50 
                      ? "text-orange-600" : "text-green-600"
                  )}>
                    {executionData.actualBatchSize} kg
                  </span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Warnings and Alerts */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center space-x-2">
              <AlertTriangle className="h-4 w-4" />
              <span>Alerts & Warnings</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {executionData.warnings.length > 0 ? (
              executionData.warnings.map((warning, index) => (
                <Alert key={index} className="py-2">
                  <AlertTriangle className="h-3 w-3" />
                  <AlertDescription className="text-xs">
                    {warning}
                  </AlertDescription>
                </Alert>
              ))
            ) : (
              <div className="text-center text-muted-foreground py-4">
                <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
                <p className="text-sm">No active warnings</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bunker Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Gauge className="h-5 w-5" />
            <span>Bunker Status</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {executionData.details.map((detail) => (
              <Card key={detail.id} className={cn(
                "border-2",
                detail.status === 'DISCHARGING' ? "border-blue-500 bg-blue-50" :
                detail.status === 'COMPLETED' ? "border-green-500 bg-green-50" :
                detail.status === 'FAILED' ? "border-red-500 bg-red-50" : ""
              )}>
                <CardContent className="pt-4">
                  <div className="space-y-3">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">Bunker {detail.bunkerNumber}</div>
                        <div className="text-xs text-muted-foreground">{detail.product.name}</div>
                      </div>
                      <Badge variant={
                        detail.status === 'COMPLETED' ? 'default' :
                        detail.status === 'DISCHARGING' ? 'secondary' :
                        detail.status === 'FAILED' ? 'destructive' : 'outline'
                      }>
                        {detail.status}
                      </Badge>
                    </div>

                    {/* Progress */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span>Progress</span>
                        <span>{detail.progress}%</span>
                      </div>
                      <Progress value={detail.progress} className="h-1.5" />
                    </div>

                    {/* Details */}
                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span>Target:</span>
                        <span>{detail.targetPercentage}% ({detail.plannedAmount}kg)</span>
                      </div>
                      {detail.actualAmount && (
                        <div className="flex justify-between">
                          <span>Actual:</span>
                          <span className={cn(
                            Math.abs((detail.actualAmount / detail.plannedAmount) * 100 - 100) > 5 
                              ? "text-orange-600" : "text-green-600"
                          )}>
                            {detail.actualPercentage?.toFixed(1)}% ({detail.actualAmount}kg)
                          </span>
                        </div>
                      )}
                      {detail.dischargeRate && (
                        <div className="flex justify-between">
                          <span>Rate:</span>
                          <span>{detail.dischargeRate} kg/min</span>
                        </div>
                      )}
                      {detail.remainingTime && (
                        <div className="flex justify-between">
                          <span>Remaining:</span>
                          <span>{formatTime(detail.remainingTime)}</span>
                        </div>
                      )}
                    </div>

                    {/* Controls */}
                    {detail.status === 'DISCHARGING' && (
                      <div className="flex space-x-1 pt-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1 text-xs"
                          onClick={() => onBunkerControl?.(detail.id, 'pause')}
                        >
                          Pause
                        </Button>
                        <Button 
                          variant="destructive" 
                          size="sm" 
                          className="flex-1 text-xs"
                          onClick={() => onBunkerControl?.(detail.id, 'stop')}
                        >
                          Stop
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}