'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AlertCircle, Calculator, Settings2, Target, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

interface BunkerConfig {
  id: string
  bunkerNumber: number
  name: string
  product?: {
    id: string
    name: string
    proteinContent?: number
    fatContent?: number
    moistureContent?: number
    ashContent?: number
  }
}

interface RecipeItem {
  bunkerConfigId: string
  minPercentage: number
  maxPercentage: number
  targetPercentage: number
  priority: number
  costPerKg?: number
  availabilityFactor: number
  qualityFactor: number
}

interface RecipeConstraints {
  targetProtein?: number
  targetFat?: number
  targetMoisture?: number
  targetAsh?: number
  toleranceProtein?: number
  toleranceFat?: number
  toleranceMoisture?: number
  toleranceAsh?: number
  batchSize: number
  maxCost?: number
  minQuality?: number
}

interface RecipeConfigurationProps {
  selectedBunkers: BunkerConfig[]
  onRecipeChange?: (recipe: {
    items: RecipeItem[]
    constraints: RecipeConstraints
    algorithm: string
    calculationMethod: string
  }) => void
  onCalculate?: () => void
  className?: string
}

export function RecipeConfiguration({
  selectedBunkers,
  onRecipeChange,
  onCalculate,
  className
}: RecipeConfigurationProps) {
  const [recipeItems, setRecipeItems] = useState<RecipeItem[]>([])
  const [constraints, setConstraints] = useState<RecipeConstraints>({
    batchSize: 1000,
    targetProtein: 18,
    targetFat: 4,
    targetMoisture: 12,
    targetAsh: 6,
    toleranceProtein: 0.5,
    toleranceFat: 0.3,
    toleranceMoisture: 0.5,
    toleranceAsh: 0.2,
  })
  const [algorithm, setAlgorithm] = useState('WEIGHTED_AVERAGE')
  const [calculationMethod, setCalculationMethod] = useState('BALANCED')
  const [autoBalance, setAutoBalance] = useState(true)

  // Initialize recipe items when bunkers change
  useEffect(() => {
    const newItems: RecipeItem[] = selectedBunkers.map(bunker => ({
      bunkerConfigId: bunker.id,
      minPercentage: 5,
      maxPercentage: 40,
      targetPercentage: Math.round(100 / selectedBunkers.length),
      priority: 1,
      costPerKg: 2.5,
      availabilityFactor: 1.0,
      qualityFactor: 0.8,
    }))
    setRecipeItems(newItems)
  }, [selectedBunkers])

  // Auto-balance percentages
  useEffect(() => {
    if (autoBalance && recipeItems.length > 0) {
      const totalTarget = recipeItems.reduce((sum, item) => sum + item.targetPercentage, 0)
      if (Math.abs(totalTarget - 100) > 0.1) {
        const adjustment = 100 / totalTarget
        const balanced = recipeItems.map(item => ({
          ...item,
          targetPercentage: Math.round(item.targetPercentage * adjustment * 10) / 10
        }))
        setRecipeItems(balanced)
      }
    }
  }, [recipeItems, autoBalance])

  // Notify parent of changes
  useEffect(() => {
    onRecipeChange?.({
      items: recipeItems,
      constraints,
      algorithm,
      calculationMethod
    })
  }, [recipeItems, constraints, algorithm, calculationMethod, onRecipeChange])

  const updateRecipeItem = (index: number, field: keyof RecipeItem, value: number) => {
    const newItems = [...recipeItems]
    newItems[index] = { ...newItems[index], [field]: value }
    
    // Validate constraints
    if (field === 'targetPercentage') {
      newItems[index].targetPercentage = Math.max(
        newItems[index].minPercentage,
        Math.min(newItems[index].maxPercentage, value)
      )
    }
    
    if (field === 'minPercentage' && value > newItems[index].targetPercentage) {
      newItems[index].targetPercentage = value
    }
    
    if (field === 'maxPercentage' && value < newItems[index].targetPercentage) {
      newItems[index].targetPercentage = value
    }
    
    setRecipeItems(newItems)
  }

  const getTotalPercentage = () => {
    return recipeItems.reduce((sum, item) => sum + item.targetPercentage, 0)
  }

  const getEstimatedNutrition = () => {
    let protein = 0, fat = 0, moisture = 0, ash = 0
    
    recipeItems.forEach(item => {
      const bunker = selectedBunkers.find(b => b.id === item.bunkerConfigId)
      if (bunker?.product) {
        const factor = item.targetPercentage / 100
        protein += (bunker.product.proteinContent || 0) * factor
        fat += (bunker.product.fatContent || 0) * factor
        moisture += (bunker.product.moistureContent || 0) * factor
        ash += (bunker.product.ashContent || 0) * factor
      }
    })
    
    return { protein, fat, moisture, ash }
  }

  const getEstimatedCost = () => {
    return recipeItems.reduce((sum, item) => {
      const factor = item.targetPercentage / 100
      return sum + (item.costPerKg || 0) * factor
    }, 0) * constraints.batchSize / 1000
  }

  const estimated = getEstimatedNutrition()
  const totalPercentage = getTotalPercentage()
  const estimatedCost = getEstimatedCost()

  return (
    <div className={cn('space-y-6', className)}>
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Recipe Configuration</h3>
          <p className="text-sm text-muted-foreground">
            Configure dosage percentages and nutritional targets
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant={totalPercentage === 100 ? "default" : "destructive"}>
            Total: {totalPercentage.toFixed(1)}%
          </Badge>
          <Button onClick={onCalculate} className="flex items-center space-x-1">
            <Calculator className="h-4 w-4" />
            <span>Calculate</span>
          </Button>
        </div>
      </div>

      <Tabs defaultValue="percentages" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="percentages">Percentages</TabsTrigger>
          <TabsTrigger value="constraints">Nutrition</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="percentages" className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <Label className="flex items-center space-x-2">
              <Switch 
                checked={autoBalance} 
                onCheckedChange={setAutoBalance}
              />
              <span>Auto-balance percentages</span>
            </Label>
          </div>

          <div className="space-y-4">
            {recipeItems.map((item, index) => {
              const bunker = selectedBunkers.find(b => b.id === item.bunkerConfigId)
              return (
                <Card key={item.bunkerConfigId}>
                  <CardContent className="pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">
                          Bunker {bunker?.bunkerNumber}
                        </Label>
                        <div className="text-xs text-muted-foreground">
                          {bunker?.product?.name || 'No Product'}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>Target % ({item.targetPercentage}%)</Label>
                        <Slider
                          value={[item.targetPercentage]}
                          onValueChange={([value]) => updateRecipeItem(index, 'targetPercentage', value)}
                          min={item.minPercentage}
                          max={item.maxPercentage}
                          step={0.1}
                          className="w-full"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <Label className="text-xs">Min %</Label>
                          <Input
                            type="number"
                            value={item.minPercentage}
                            onChange={(e) => updateRecipeItem(index, 'minPercentage', parseFloat(e.target.value) || 0)}
                            min={0}
                            max={50}
                            step={0.1}
                            className="h-8 text-xs"
                          />
                        </div>
                        <div>
                          <Label className="text-xs">Max %</Label>
                          <Input
                            type="number"
                            value={item.maxPercentage}
                            onChange={(e) => updateRecipeItem(index, 'maxPercentage', parseFloat(e.target.value) || 0)}
                            min={item.minPercentage}
                            max={100}
                            step={0.1}
                            className="h-8 text-xs"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <Label className="text-xs">Priority</Label>
                          <Select 
                            value={item.priority.toString()} 
                            onValueChange={(value) => updateRecipeItem(index, 'priority', parseInt(value))}
                          >
                            <SelectTrigger className="h-8 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1">Low</SelectItem>
                              <SelectItem value="2">Medium</SelectItem>
                              <SelectItem value="3">High</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-xs">Cost/kg</Label>
                          <Input
                            type="number"
                            value={item.costPerKg || 0}
                            onChange={(e) => updateRecipeItem(index, 'costPerKg', parseFloat(e.target.value) || 0)}
                            min={0}
                            step={0.1}
                            className="h-8 text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>

        <TabsContent value="constraints" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center space-x-2">
                  <Target className="h-4 w-4" />
                  <span>Nutritional Targets</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Protein (%)</Label>
                    <Input
                      type="number"
                      value={constraints.targetProtein || ''}
                      onChange={(e) => setConstraints({
                        ...constraints,
                        targetProtein: parseFloat(e.target.value) || undefined
                      })}
                      placeholder="18.0"
                      step={0.1}
                    />
                  </div>
                  <div>
                    <Label>Fat (%)</Label>
                    <Input
                      type="number"
                      value={constraints.targetFat || ''}
                      onChange={(e) => setConstraints({
                        ...constraints,
                        targetFat: parseFloat(e.target.value) || undefined
                      })}
                      placeholder="4.0"
                      step={0.1}
                    />
                  </div>
                  <div>
                    <Label>Moisture (%)</Label>
                    <Input
                      type="number"
                      value={constraints.targetMoisture || ''}
                      onChange={(e) => setConstraints({
                        ...constraints,
                        targetMoisture: parseFloat(e.target.value) || undefined
                      })}
                      placeholder="12.0"
                      step={0.1}
                    />
                  </div>
                  <div>
                    <Label>Ash (%)</Label>
                    <Input
                      type="number"
                      value={constraints.targetAsh || ''}
                      onChange={(e) => setConstraints({
                        ...constraints,
                        targetAsh: parseFloat(e.target.value) || undefined
                      })}
                      placeholder="6.0"
                      step={0.1}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center space-x-2">
                  <AlertCircle className="h-4 w-4" />
                  <span>Tolerances</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Protein (±%)</Label>
                    <Input
                      type="number"
                      value={constraints.toleranceProtein || ''}
                      onChange={(e) => setConstraints({
                        ...constraints,
                        toleranceProtein: parseFloat(e.target.value) || undefined
                      })}
                      placeholder="0.5"
                      step={0.1}
                    />
                  </div>
                  <div>
                    <Label>Fat (±%)</Label>
                    <Input
                      type="number"
                      value={constraints.toleranceFat || ''}
                      onChange={(e) => setConstraints({
                        ...constraints,
                        toleranceFat: parseFloat(e.target.value) || undefined
                      })}
                      placeholder="0.3"
                      step={0.1}
                    />
                  </div>
                  <div>
                    <Label>Moisture (±%)</Label>
                    <Input
                      type="number"
                      value={constraints.toleranceMoisture || ''}
                      onChange={(e) => setConstraints({
                        ...constraints,
                        toleranceMoisture: parseFloat(e.target.value) || undefined
                      })}
                      placeholder="0.5"
                      step={0.1}
                    />
                  </div>
                  <div>
                    <Label>Ash (±%)</Label>
                    <Input
                      type="number"
                      value={constraints.toleranceAsh || ''}
                      onChange={(e) => setConstraints({
                        ...constraints,
                        toleranceAsh: parseFloat(e.target.value) || undefined
                      })}
                      placeholder="0.2"
                      step={0.1}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardContent className="pt-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Batch Size (kg)</Label>
                  <Input
                    type="number"
                    value={constraints.batchSize}
                    onChange={(e) => setConstraints({
                      ...constraints,
                      batchSize: parseInt(e.target.value) || 1000
                    })}
                    min={100}
                    step={50}
                  />
                </div>
                <div>
                  <Label>Max Cost ($/kg)</Label>
                  <Input
                    type="number"
                    value={constraints.maxCost || ''}
                    onChange={(e) => setConstraints({
                      ...constraints,
                      maxCost: parseFloat(e.target.value) || undefined
                    })}
                    placeholder="5.0"
                    step={0.1}
                  />
                </div>
                <div>
                  <Label>Min Quality Score</Label>
                  <Input
                    type="number"
                    value={constraints.minQuality || ''}
                    onChange={(e) => setConstraints({
                      ...constraints,
                      minQuality: parseFloat(e.target.value) || undefined
                    })}
                    placeholder="80"
                    min={0}
                    max={100}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center space-x-2">
                  <Zap className="h-4 w-4" />
                  <span>Optimization Algorithm</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={algorithm} onValueChange={setAlgorithm}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="WEIGHTED_AVERAGE">Weighted Average</SelectItem>
                    <SelectItem value="LINEAR_PROGRAMMING">Linear Programming</SelectItem>
                    <SelectItem value="GENETIC_ALGORITHM">Genetic Algorithm</SelectItem>
                    <SelectItem value="FUZZY_LOGIC">Fuzzy Logic</SelectItem>
                    <SelectItem value="NEURAL_NETWORK">Neural Network</SelectItem>
                    <SelectItem value="MONTE_CARLO">Monte Carlo</SelectItem>
                    <SelectItem value="PARTICLE_SWARM">Particle Swarm</SelectItem>
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center space-x-2">
                  <Settings2 className="h-4 w-4" />
                  <span>Calculation Method</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={calculationMethod} onValueChange={setCalculationMethod}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LEAST_COST">Least Cost</SelectItem>
                    <SelectItem value="BEST_QUALITY">Best Quality</SelectItem>
                    <SelectItem value="BALANCED">Balanced</SelectItem>
                    <SelectItem value="CUSTOM">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="preview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Estimated Nutrition</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Protein:</span>
                    <span className={cn(
                      "font-medium",
                      constraints.targetProtein && Math.abs(estimated.protein - constraints.targetProtein) > (constraints.toleranceProtein || 0.5) 
                        ? "text-red-600" : "text-green-600"
                    )}>
                      {estimated.protein.toFixed(1)}% 
                      {constraints.targetProtein && ` (${constraints.targetProtein}±${constraints.toleranceProtein})`}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Fat:</span>
                    <span className={cn(
                      "font-medium",
                      constraints.targetFat && Math.abs(estimated.fat - constraints.targetFat) > (constraints.toleranceFat || 0.3) 
                        ? "text-red-600" : "text-green-600"
                    )}>
                      {estimated.fat.toFixed(1)}%
                      {constraints.targetFat && ` (${constraints.targetFat}±${constraints.toleranceFat})`}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Moisture:</span>
                    <span className={cn(
                      "font-medium",
                      constraints.targetMoisture && Math.abs(estimated.moisture - constraints.targetMoisture) > (constraints.toleranceMoisture || 0.5) 
                        ? "text-red-600" : "text-green-600"
                    )}>
                      {estimated.moisture.toFixed(1)}%
                      {constraints.targetMoisture && ` (${constraints.targetMoisture}±${constraints.toleranceMoisture})`}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Ash:</span>
                    <span className={cn(
                      "font-medium",
                      constraints.targetAsh && Math.abs(estimated.ash - constraints.targetAsh) > (constraints.toleranceAsh || 0.2) 
                        ? "text-red-600" : "text-green-600"
                    )}>
                      {estimated.ash.toFixed(1)}%
                      {constraints.targetAsh && ` (${constraints.targetAsh}±${constraints.toleranceAsh})`}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Cost & Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Estimated Cost:</span>
                    <span className="font-medium">${estimatedCost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Cost per kg:</span>
                    <span className="font-medium">${(estimatedCost / constraints.batchSize * 1000).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Algorithm:</span>
                    <span className="font-medium text-xs">{algorithm.replace('_', ' ')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Method:</span>
                    <span className="font-medium text-xs">{calculationMethod.replace('_', ' ')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Percentage:</span>
                    <Badge variant={totalPercentage === 100 ? "default" : "destructive"}>
                      {totalPercentage.toFixed(1)}%
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}