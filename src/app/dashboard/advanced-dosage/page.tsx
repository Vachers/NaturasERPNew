'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  Calculator, Settings, Activity, BarChart3, 
  Zap, CheckCircle, AlertTriangle, Clock,
  Database, FileText, Play, Users
} from 'lucide-react'
import { BunkerSelectionMatrix } from '@/components/dosage/bunker-selection-matrix'
import { RecipeConfiguration } from '@/components/dosage/recipe-configuration'
import { RealTimeControlPanel } from '@/components/dosage/real-time-control-panel'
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

interface Recipe {
  items: any[]
  constraints: any
  algorithm: string
  calculationMethod: string
}

export default function AdvancedDosagePage() {
  const [activeTab, setActiveTab] = useState('bunkers')
  const [selectedBunkers, setSelectedBunkers] = useState<BunkerConfig[]>([])
  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const [calculationResult, setCalculationResult] = useState<any>(null)
  const [isCalculating, setIsCalculating] = useState(false)
  const [currentExecution, setCurrentExecution] = useState<string | null>(null)
  
  // Mock bunker data
  const [bunkers] = useState<BunkerConfig[]>([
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
    },
    // Add empty bunkers for demonstration
    {
      id: 'bunker-5',
      bunkerNumber: 5,
      name: '',
      capacity: 0,
      currentLevel: 0,
      unit: 'kg',
      isActive: false,
      minLevel: 0,
      maxLevel: 0,
      status: 'INACTIVE'
    }
  ])

  const handleBunkerSelectionChange = (bunkers: BunkerConfig[]) => {
    setSelectedBunkers(bunkers)
    if (activeTab === 'bunkers' && bunkers.length >= 2) {
      setActiveTab('recipe')
    }
  }

  const handleRecipeChange = (newRecipe: Recipe) => {
    setRecipe(newRecipe)
  }

  const handleCalculate = async () => {
    if (!recipe || selectedBunkers.length === 0) return

    setIsCalculating(true)
    setActiveTab('calculation')

    try {
      // Simulate API call to calculation engine
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Mock calculation result
      const mockResult = {
        success: true,
        algorithm: recipe.algorithm,
        executionTime: 1250,
        accuracy: 92,
        efficiency: 88,
        confidenceLevel: 85,
        constraintsSatisfied: true,
        totalCost: 2.34,
        qualityScore: 87,
        optimizedPercentages: selectedBunkers.reduce((acc, bunker) => {
          acc[bunker.id] = Math.random() * 30 + 10 // Random percentage between 10-40%
          return acc
        }, {} as Record<string, number>),
        nutritionalValues: {
          protein: 18.2,
          fat: 4.1,
          moisture: 12.8,
          ash: 6.0
        },
        recommendations: [
          'Recipe optimization successful with 92% accuracy',
          'Consider increasing Bunker 3 capacity for better efficiency',
          'Nutritional targets achieved within tolerance ranges'
        ]
      }

      // Normalize percentages to 100%
      const total = Object.values(mockResult.optimizedPercentages).reduce((sum, val) => sum + (val as number), 0)
      Object.keys(mockResult.optimizedPercentages).forEach(id => {
        mockResult.optimizedPercentages[id] = (mockResult.optimizedPercentages[id] / total) * 100
      })

      setCalculationResult(mockResult)
    } catch (error) {
      console.error('Calculation failed:', error)
    } finally {
      setIsCalculating(false)
    }
  }

  const handleStartExecution = () => {
    if (!calculationResult) return
    
    // Create mock execution
    setCurrentExecution('exec-001')
    setActiveTab('control')
  }

  const getSystemStatus = () => {
    const activeBunkers = bunkers.filter(b => b.isActive).length
    const lowLevelBunkers = bunkers.filter(b => b.status === 'LOW_LEVEL').length
    const totalCapacity = bunkers.reduce((sum, b) => sum + b.capacity, 0)
    const totalLevel = bunkers.reduce((sum, b) => sum + b.currentLevel, 0)
    const overallLevel = totalCapacity > 0 ? (totalLevel / totalCapacity) * 100 : 0

    return {
      activeBunkers,
      lowLevelBunkers,
      overallLevel,
      status: lowLevelBunkers > 0 ? 'warning' : 'good'
    }
  }

  const systemStatus = getSystemStatus()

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
            <div>Active Bunkers: {systemStatus.activeBunkers}/16</div>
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
          <TabsTrigger value="bunkers" className="flex items-center space-x-1">
            <Database className="h-4 w-4" />
            <span>Bunkers</span>
          </TabsTrigger>
          <TabsTrigger value="recipe" disabled={selectedBunkers.length < 2} className="flex items-center space-x-1">
            <Settings className="h-4 w-4" />
            <span>Recipe</span>
          </TabsTrigger>
          <TabsTrigger value="calculation" disabled={!recipe} className="flex items-center space-x-1">
            <Calculator className="h-4 w-4" />
            <span>Calculate</span>
          </TabsTrigger>
          <TabsTrigger value="control" disabled={!currentExecution} className="flex items-center space-x-1">
            <Activity className="h-4 w-4" />
            <span>Control</span>
          </TabsTrigger>
          <TabsTrigger value="reports" className="flex items-center space-x-1">
            <BarChart3 className="h-4 w-4" />
            <span>Reports</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="bunkers" className="space-y-6">
          <BunkerSelectionMatrix
            bunkers={bunkers}
            maxSelection={4}
            minSelection={2}
            onSelectionChange={handleBunkerSelectionChange}
            showDetails={true}
          />
        </TabsContent>

        <TabsContent value="recipe" className="space-y-6">
          <RecipeConfiguration
            selectedBunkers={selectedBunkers}
            onRecipeChange={handleRecipeChange}
            onCalculate={handleCalculate}
          />
        </TabsContent>

        <TabsContent value="calculation" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calculator className="h-5 w-5" />
                <span>Recipe Optimization Results</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isCalculating ? (
                <div className="text-center py-12">
                  <Zap className="h-12 w-12 mx-auto mb-4 animate-pulse text-blue-500" />
                  <h3 className="text-lg font-semibold mb-2">Optimizing Recipe...</h3>
                  <p className="text-muted-foreground">
                    Running {recipe?.algorithm.replace('_', ' ')} algorithm
                  </p>
                </div>
              ) : calculationResult ? (
                <div className="space-y-6">
                  {/* Results Summary */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">{calculationResult.accuracy}%</div>
                      <div className="text-sm text-muted-foreground">Accuracy</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">{calculationResult.efficiency}%</div>
                      <div className="text-sm text-muted-foreground">Efficiency</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">{calculationResult.qualityScore}%</div>
                      <div className="text-sm text-muted-foreground">Quality</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-orange-600">${calculationResult.totalCost}</div>
                      <div className="text-sm text-muted-foreground">Cost/kg</div>
                    </div>
                  </div>

                  {/* Optimized Percentages */}
                  <div className="space-y-3">
                    <h4 className="font-medium">Optimized Percentages:</h4>
                    {selectedBunkers.map(bunker => {
                      const percentage = calculationResult.optimizedPercentages[bunker.id]
                      return (
                        <div key={bunker.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                          <span>Bunker {bunker.bunkerNumber} - {bunker.product?.name}</span>
                          <Badge variant="outline">{percentage.toFixed(1)}%</Badge>
                        </div>
                      )
                    })}
                  </div>

                  {/* Nutritional Analysis */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-3 bg-blue-50 rounded">
                      <div className="font-bold">{calculationResult.nutritionalValues.protein.toFixed(1)}%</div>
                      <div className="text-sm text-muted-foreground">Protein</div>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded">
                      <div className="font-bold">{calculationResult.nutritionalValues.fat.toFixed(1)}%</div>
                      <div className="text-sm text-muted-foreground">Fat</div>
                    </div>
                    <div className="text-center p-3 bg-yellow-50 rounded">
                      <div className="font-bold">{calculationResult.nutritionalValues.moisture.toFixed(1)}%</div>
                      <div className="text-sm text-muted-foreground">Moisture</div>
                    </div>
                    <div className="text-center p-3 bg-red-50 rounded">
                      <div className="font-bold">{calculationResult.nutritionalValues.ash.toFixed(1)}%</div>
                      <div className="text-sm text-muted-foreground">Ash</div>
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div className="space-y-2">
                    <h4 className="font-medium">Recommendations:</h4>
                    {calculationResult.recommendations.map((rec: string, index: number) => (
                      <div key={index} className="flex items-start space-x-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <span>{rec}</span>
                      </div>
                    ))}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-4 pt-4">
                    <Button onClick={handleStartExecution} className="flex items-center space-x-2">
                      <Play className="h-4 w-4" />
                      <span>Start Execution</span>
                    </Button>
                    <Button variant="outline" onClick={handleCalculate}>
                      <Calculator className="h-4 w-4 mr-2" />
                      Recalculate
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <Calculator className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">Ready to Calculate</h3>
                  <p className="text-muted-foreground mb-4">
                    Configure your recipe in the previous tab and click Calculate to optimize.
                  </p>
                  <Button onClick={handleCalculate} disabled={!recipe}>
                    <Calculator className="h-4 w-4 mr-2" />
                    Calculate Recipe
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="control" className="space-y-6">
          <RealTimeControlPanel
            executionId={currentExecution || undefined}
            onExecutionControl={(action) => {
              console.log('Execution control:', action)
              if (action === 'emergency') {
                setCurrentExecution(null)
                setActiveTab('bunkers')
              }
            }}
            onBunkerControl={(bunkerId, action) => {
              console.log('Bunker control:', bunkerId, action)
            }}
            autoRefresh={true}
            refreshInterval={2000}
          />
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