'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  Calculator, Settings, Activity, BarChart3, 
  Zap, CheckCircle, AlertTriangle, Database,
  FileText, Play
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface BunkerConfig {
  id: string
  bunkerNumber: number
  name: string
  capacity: number
  currentLevel: number
  unit: string
  isActive: boolean
  minLevel: number
  maxLevel: number
  product?: {
    id: string
    code: string
    name: string
    category: string
    proteinContent?: number
    fatContent?: number
    moistureContent?: number
    ashContent?: number
  }
  status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'ERROR' | 'LOW_LEVEL'
}

// Static bunker data to avoid useEffect issues
const STATIC_BUNKERS: BunkerConfig[] = [
  {
    id: 'bunker-1',
    bunkerNumber: 1,
    name: 'Corn Storage',
    capacity: 5000,
    currentLevel: 4200,
    unit: 'kg',
    isActive: true,
    minLevel: 500,
    maxLevel: 4800,
    status: 'ACTIVE',
    product: {
      id: 'prod-1',
      code: 'CORN-001',
      name: 'Yellow Corn',
      category: 'Grain',
      proteinContent: 8.5,
      fatContent: 3.2,
      moistureContent: 14.0,
      ashContent: 1.3
    }
  },
  {
    id: 'bunker-2',
    bunkerNumber: 2,
    name: 'Soybean Storage',
    capacity: 4000,
    currentLevel: 3100,
    unit: 'kg',
    isActive: true,
    minLevel: 400,
    maxLevel: 3800,
    status: 'ACTIVE',
    product: {
      id: 'prod-2',
      code: 'SOY-001',
      name: 'Soybean Meal',
      category: 'Protein',
      proteinContent: 44.0,
      fatContent: 1.5,
      moistureContent: 12.0,
      ashContent: 6.5
    }
  },
  {
    id: 'bunker-3',
    bunkerNumber: 3,
    name: 'Wheat Storage',
    capacity: 3000,
    currentLevel: 800,
    unit: 'kg',
    isActive: true,
    minLevel: 300,
    maxLevel: 2800,
    status: 'LOW_LEVEL',
    product: {
      id: 'prod-3',
      code: 'WHT-001',
      name: 'Wheat Bran',
      category: 'Fiber',
      proteinContent: 15.5,
      fatContent: 4.0,
      moistureContent: 11.5,
      ashContent: 5.8
    }
  },
  {
    id: 'bunker-4',
    bunkerNumber: 4,
    name: 'Supplement Storage',
    capacity: 1000,
    currentLevel: 750,
    unit: 'kg',
    isActive: true,
    minLevel: 100,
    maxLevel: 950,
    status: 'ACTIVE',
    product: {
      id: 'prod-4',
      code: 'VIT-001',
      name: 'Vitamin Premix',
      category: 'Supplement',
      proteinContent: 25.0,
      fatContent: 8.0,
      moistureContent: 5.0,
      ashContent: 45.0
    }
  }
]

export default function DosagePage() {
  const [activeTab, setActiveTab] = useState('overview')
  const [selectedBunkers, setSelectedBunkers] = useState<BunkerConfig[]>([STATIC_BUNKERS[0], STATIC_BUNKERS[1]])

  // System status calculation
  const activeBunkers = STATIC_BUNKERS.filter(b => b.isActive).length
  const lowLevelBunkers = STATIC_BUNKERS.filter(b => b.status === 'LOW_LEVEL').length
  const totalCapacity = STATIC_BUNKERS.reduce((sum, b) => sum + b.capacity, 0)
  const totalLevel = STATIC_BUNKERS.reduce((sum, b) => sum + b.currentLevel, 0)
  const overallLevel = totalCapacity > 0 ? (totalLevel / totalCapacity) * 100 : 0

  const systemStatus = {
    activeBunkers,
    lowLevelBunkers,
    overallLevel,
    status: lowLevelBunkers > 0 ? 'warning' : 'good'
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

  const getLevelPercentage = (bunker: BunkerConfig) => {
    return Math.round((bunker.currentLevel / bunker.capacity) * 100)
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Advanced Dosage System</h1>
          <p className="text-muted-foreground mt-1">
            Intelligent 4-bunker dosage management with AI-powered optimization
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <Badge variant={systemStatus.status === 'good' ? 'default' : 'destructive'} className="flex items-center space-x-1">
            {systemStatus.status === 'good' ? <CheckCircle className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
            <span>System {systemStatus.status === 'good' ? 'Ready' : 'Warning'}</span>
          </Badge>
          <div className="text-right text-sm">
            <div>Active Bunkers: {systemStatus.activeBunkers}/4</div>
            <div>Overall Level: {systemStatus.overallLevel.toFixed(1)}%</div>
          </div>
        </div>
      </div>

      {/* System Warnings */}
      {systemStatus.lowLevelBunkers > 0 && (
        <Alert className="border-orange-200 bg-orange-50">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {systemStatus.lowLevelBunkers} bunker{systemStatus.lowLevelBunkers > 1 ? 's' : ''} have low levels and may need refilling.
          </AlertDescription>
        </Alert>
      )}

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview" className="flex items-center space-x-1">
            <Database className="h-4 w-4" />
            <span>Overview</span>
          </TabsTrigger>
          <TabsTrigger value="bunkers" className="flex items-center space-x-1">
            <Settings className="h-4 w-4" />
            <span>Bunkers</span>
          </TabsTrigger>
          <TabsTrigger value="recipe" className="flex items-center space-x-1">
            <Calculator className="h-4 w-4" />
            <span>Recipe</span>
          </TabsTrigger>
          <TabsTrigger value="control" className="flex items-center space-x-1">
            <Activity className="h-4 w-4" />
            <span>Control</span>
          </TabsTrigger>
          <TabsTrigger value="reports" className="flex items-center space-x-1">
            <BarChart3 className="h-4 w-4" />
            <span>Reports</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {STATIC_BUNKERS.map((bunker) => (
              <Card key={bunker.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-4">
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
                      {bunker.status === 'ACTIVE' && (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      )}
                    </div>

                    {/* Product Info */}
                    {bunker.product && (
                      <div className="text-xs text-muted-foreground">
                        <div className="font-medium">{bunker.product.name}</div>
                        <div>{bunker.product.code}</div>
                      </div>
                    )}

                    {/* Level Info */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span>Level</span>
                        <span>{getLevelPercentage(bunker)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={cn(
                            "h-2 rounded-full",
                            getLevelPercentage(bunker) >= 70 ? 'bg-green-500' :
                            getLevelPercentage(bunker) >= 30 ? 'bg-yellow-500' :
                            'bg-red-500'
                          )}
                          style={{ width: `${getLevelPercentage(bunker)}%` }}
                        />
                      </div>
                      <div className="text-xs text-muted-foreground text-center">
                        {bunker.currentLevel}/{bunker.capacity} {bunker.unit}
                      </div>
                    </div>

                    {/* Status */}
                    <div className="text-center">
                      <Badge 
                        variant={bunker.status === 'ACTIVE' ? 'default' : 'secondary'}
                        className="text-xs"
                      >
                        {bunker.status.toLowerCase().replace('_', ' ')}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* System Summary */}
          <Card>
            <CardHeader>
              <CardTitle>System Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{activeBunkers}</div>
                  <div className="text-sm text-muted-foreground">Active Bunkers</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{totalCapacity.toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground">Total Capacity (kg)</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-600">{totalLevel.toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground">Available Material (kg)</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">{overallLevel.toFixed(1)}%</div>
                  <div className="text-sm text-muted-foreground">Overall Level</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bunkers" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Bunker Management</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Settings className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">Bunker Configuration</h3>
                <p className="text-muted-foreground mb-4">
                  Advanced bunker selection and configuration will be available here.
                </p>
                <Button disabled>
                  <Settings className="h-4 w-4 mr-2" />
                  Configure Bunkers
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recipe" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Recipe Configuration</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Calculator className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">Recipe Management</h3>
                <p className="text-muted-foreground mb-4">
                  AI-powered recipe optimization with 7 advanced algorithms.
                </p>
                <Button disabled>
                  <Calculator className="h-4 w-4 mr-2" />
                  Create Recipe
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="control" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Real-time Control Panel</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Activity className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">Production Control</h3>
                <p className="text-muted-foreground mb-4">
                  Real-time monitoring and control of dosage operations.
                </p>
                <Button disabled>
                  <Play className="h-4 w-4 mr-2" />
                  Start Production
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardContent className="pt-6 text-center">
                <BarChart3 className="h-12 w-12 mx-auto mb-4 text-blue-500" />
                <h3 className="font-semibold mb-2">Production Reports</h3>
                <p className="text-sm text-muted-foreground">
                  Daily, weekly, and monthly production analytics
                </p>
              </CardContent>
            </Card>
            
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardContent className="pt-6 text-center">
                <Activity className="h-12 w-12 mx-auto mb-4 text-green-500" />
                <h3 className="font-semibold mb-2">Quality Analysis</h3>
                <p className="text-sm text-muted-foreground">
                  Nutritional analysis and quality control reports
                </p>
              </CardContent>
            </Card>
            
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardContent className="pt-6 text-center">
                <FileText className="h-12 w-12 mx-auto mb-4 text-purple-500" />
                <h3 className="font-semibold mb-2">Cost Analysis</h3>
                <p className="text-sm text-muted-foreground">
                  Cost optimization and efficiency reports
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
