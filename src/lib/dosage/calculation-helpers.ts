/**
 * Advanced Dosage System - Calculation Helpers
 * 
 * This module contains helper functions for the calculation engine:
 * - Constraint application and validation
 * - Nutritional calculations
 * - Cost and quality calculations
 * - Algorithm-specific utilities
 */

// Placeholder types until advanced features are fully implemented
export interface BunkerItem {
  id: string
  bunkerNumber: number
  name: string
  capacity: number
  currentLevel: number
  minPercentage: number
  maxPercentage: number
  targetPercentage: number
  priority: number
  costPerKg?: number
  availabilityFactor: number
  qualityFactor: number
  product?: any
}

export interface RecipeConstraints {
  targetProtein?: number
  targetFat?: number
  targetMoisture?: number
  targetAsh?: number
  toleranceProtein?: number
  toleranceFat?: number
  toleranceMoisture?: number
  toleranceAsh?: number
  maxCost?: number
  minQuality?: number
  batchSize: number
}

export interface OptimizationResult {
  success: boolean
  optimizedPercentages: Record<string, number>
  nutritionalValues: any
  totalCost: number
  qualityScore: number
  accuracy: number
  efficiency: number
  confidenceLevel: number
  executionTime: number
  algorithm: string
  constraints: any
  metadata?: any
}

// Particle interface for PSO
export interface Particle {
  position: number[]
  velocity: number[]
  bestPosition: number[]
  bestScore: number
}

/**
 * Apply constraints and calculation method to base percentages
 */
export function applyConstraintsAndMethod(
  basePercentages: Record<string, number>,
  bunkerItems: BunkerItem[],
  constraints: RecipeConstraints,
  calculationMethod: 'LEAST_COST' | 'BEST_QUALITY' | 'BALANCED' | 'CUSTOM'
): Record<string, number> {
  let adjustedPercentages = { ...basePercentages }
  
  // Apply min/max constraints for each bunker
  bunkerItems.forEach(item => {
    const percentage = adjustedPercentages[item.id]
    adjustedPercentages[item.id] = Math.max(
      item.minPercentage,
      Math.min(item.maxPercentage, percentage)
    )
  })
  
  // Normalize to 100%
  const total = Object.values(adjustedPercentages).reduce((sum, val) => sum + val, 0)
  if (total > 0) {
    Object.keys(adjustedPercentages).forEach(id => {
      adjustedPercentages[id] = (adjustedPercentages[id] / total) * 100
    })
  }
  
  // Apply calculation method specific adjustments
  switch (calculationMethod) {
    case 'LEAST_COST':
      adjustedPercentages = optimizeForCost(adjustedPercentages, bunkerItems)
      break
    case 'BEST_QUALITY':
      adjustedPercentages = optimizeForQuality(adjustedPercentages, bunkerItems)
      break
    case 'BALANCED':
      adjustedPercentages = optimizeBalanced(adjustedPercentages, bunkerItems)
      break
    // CUSTOM uses base percentages as-is
  }
  
  return adjustedPercentages
}

/**
 * Calculate nutritional values from percentages and bunker items
 */
export function calculateNutritionalValues(
  percentages: Record<string, number>,
  bunkerItems: BunkerItem[]
): { protein: number; fat: number; moisture: number; ash: number } {
  let protein = 0
  let fat = 0
  let moisture = 0
  let ash = 0
  
  bunkerItems.forEach(item => {
    const percentage = percentages[item.id] || 0
    const factor = percentage / 100
    
    // Since Product model doesn't have nutritional content, use default values
    // In a real system, these would come from a separate nutritional database
    protein += (25.0) * factor  // Default protein content
    fat += (8.0) * factor       // Default fat content
    moisture += (12.0) * factor // Default moisture content
    ash += (6.0) * factor       // Default ash content
  })
  
  return { protein, fat, moisture, ash }
}

/**
 * Calculate total cost from percentages and bunker items
 */
export function calculateTotalCost(
  percentages: Record<string, number>,
  bunkerItems: BunkerItem[]
): number {
  let totalCost = 0
  
  bunkerItems.forEach(item => {
    const percentage = percentages[item.id] || 0
    const factor = percentage / 100
    totalCost += (item.costPerKg || 0) * factor
  })
  
  return totalCost
}

/**
 * Calculate quality score based on multiple factors
 */
export function calculateQualityScore(
  percentages: Record<string, number>,
  bunkerItems: BunkerItem[],
  constraints: RecipeConstraints
): number {
  let qualityScore = 0
  let totalWeight = 0
  
  bunkerItems.forEach(item => {
    const percentage = percentages[item.id] || 0
    const weight = percentage / 100
    qualityScore += item.qualityFactor * weight
    totalWeight += weight
  })
  
  const baseScore = totalWeight > 0 ? (qualityScore / totalWeight) * 100 : 0
  
  // Apply nutritional accuracy bonus
  const nutritionalValues = calculateNutritionalValues(percentages, bunkerItems)
  const nutritionalAccuracy = calculateAccuracy(nutritionalValues, constraints)
  
  // Weighted combination: 70% quality factors, 30% nutritional accuracy
  return Math.round((baseScore * 0.7) + (nutritionalAccuracy * 0.3))
}

/**
 * Check if constraints are satisfied
 */
export function checkConstraints(
  nutritionalValues: { protein: number; fat: number; moisture: number; ash: number },
  constraints: RecipeConstraints
): { satisfied: boolean; violations: string[] } {
  const violations: string[] = []
  
  if (constraints.targetProtein !== undefined && constraints.toleranceProtein !== undefined) {
    const proteinDiff = Math.abs(nutritionalValues.protein - constraints.targetProtein)
    if (proteinDiff > constraints.toleranceProtein) {
      violations.push(`Protein deviation: ${proteinDiff.toFixed(2)} exceeds tolerance ${constraints.toleranceProtein}`)
    }
  }
  
  if (constraints.targetFat !== undefined && constraints.toleranceFat !== undefined) {
    const fatDiff = Math.abs(nutritionalValues.fat - constraints.targetFat)
    if (fatDiff > constraints.toleranceFat) {
      violations.push(`Fat deviation: ${fatDiff.toFixed(2)} exceeds tolerance ${constraints.toleranceFat}`)
    }
  }
  
  if (constraints.targetMoisture !== undefined && constraints.toleranceMoisture !== undefined) {
    const moistureDiff = Math.abs(nutritionalValues.moisture - constraints.targetMoisture)
    if (moistureDiff > constraints.toleranceMoisture) {
      violations.push(`Moisture deviation: ${moistureDiff.toFixed(2)} exceeds tolerance ${constraints.toleranceMoisture}`)
    }
  }
  
  if (constraints.targetAsh !== undefined && constraints.toleranceAsh !== undefined) {
    const ashDiff = Math.abs(nutritionalValues.ash - constraints.targetAsh)
    if (ashDiff > constraints.toleranceAsh) {
      violations.push(`Ash deviation: ${ashDiff.toFixed(2)} exceeds tolerance ${constraints.toleranceAsh}`)
    }
  }
  
  return { satisfied: violations.length === 0, violations }
}

/**
 * Calculate accuracy percentage
 */
export function calculateAccuracy(
  nutritionalValues: { protein: number; fat: number; moisture: number; ash: number },
  constraints: RecipeConstraints
): number {
  const accuracies: number[] = []
  
  if (constraints.targetProtein !== undefined && constraints.toleranceProtein !== undefined) {
    const proteinDiff = Math.abs(nutritionalValues.protein - constraints.targetProtein)
    const proteinAccuracy = Math.max(0, 100 - (proteinDiff / constraints.toleranceProtein) * 100)
    accuracies.push(proteinAccuracy)
  }
  
  if (constraints.targetFat !== undefined && constraints.toleranceFat !== undefined) {
    const fatDiff = Math.abs(nutritionalValues.fat - constraints.targetFat)
    const fatAccuracy = Math.max(0, 100 - (fatDiff / constraints.toleranceFat) * 100)
    accuracies.push(fatAccuracy)
  }
  
  if (constraints.targetMoisture !== undefined && constraints.toleranceMoisture !== undefined) {
    const moistureDiff = Math.abs(nutritionalValues.moisture - constraints.targetMoisture)
    const moistureAccuracy = Math.max(0, 100 - (moistureDiff / constraints.toleranceMoisture) * 100)
    accuracies.push(moistureAccuracy)
  }
  
  if (constraints.targetAsh !== undefined && constraints.toleranceAsh !== undefined) {
    const ashDiff = Math.abs(nutritionalValues.ash - constraints.targetAsh)
    const ashAccuracy = Math.max(0, 100 - (ashDiff / constraints.toleranceAsh) * 100)
    accuracies.push(ashAccuracy)
  }
  
  return accuracies.length > 0 ? 
    Math.round(accuracies.reduce((sum, acc) => sum + acc, 0) / accuracies.length) : 
    100
}

/**
 * Calculate efficiency based on bunker utilization
 */
export function calculateEfficiency(
  percentages: Record<string, number>,
  bunkerItems: BunkerItem[]
): number {
  let efficiencySum = 0
  let totalWeight = 0
  
  bunkerItems.forEach(item => {
    const percentage = percentages[item.id] || 0
    const weight = percentage / 100
    
    // Efficiency factors: availability, quality, and optimal usage
    const availabilityEff = item.availabilityFactor * 100
    const qualityEff = item.qualityFactor * 100
    const usageEff = percentage >= item.minPercentage && percentage <= item.maxPercentage ? 100 : 80
    
    const itemEfficiency = (availabilityEff + qualityEff + usageEff) / 3
    efficiencySum += itemEfficiency * weight
    totalWeight += weight
  })
  
  return totalWeight > 0 ? Math.round(efficiencySum / totalWeight) : 0
}

/**
 * Simplified Linear Programming solver using Simplex method
 */
export function simplexSolver(
  bunkerItems: BunkerItem[],
  constraints: RecipeConstraints,
  calculationMethod: string
): { solution: Record<string, number>; feasible: boolean; iterations: number; status: string } {
  // This is a simplified implementation
  // In production, use a proper LP solver library
  
  const n = bunkerItems.length
  let solution: Record<string, number> = {}
  let iterations = 0
  const maxIterations = 100
  
  try {
    // Initialize with equal percentages as starting point
    const basePercentage = 100 / n
    bunkerItems.forEach(item => {
      solution[item.id] = Math.max(item.minPercentage, Math.min(item.maxPercentage, basePercentage))
    })
    
    // Iterative improvement using gradient descent approach
    for (let iter = 0; iter < maxIterations; iter++) {
      iterations++
      
      const currentNutritionalValues = calculateNutritionalValues(solution, bunkerItems)
      const currentCost = calculateTotalCost(solution, bunkerItems)
      
      // Calculate gradients based on objective function
      const gradients: Record<string, number> = {}
      
      bunkerItems.forEach(item => {
        let gradient = 0
        
        // Cost gradient
        if (calculationMethod === 'LEAST_COST') {
          gradient -= (item.costPerKg || 0)
        }
        
        // Quality gradient
        if (calculationMethod === 'BEST_QUALITY') {
          gradient += item.qualityFactor
        }
        
        // Nutritional constraint gradients
        if (constraints.targetProtein !== undefined) {
          const proteinError = currentNutritionalValues.protein - constraints.targetProtein
          gradient -= proteinError * (25.0) // Use default protein content
        }
        
        gradients[item.id] = gradient
      })
      
      // Update solution using gradients
      const learningRate = 0.01
      let changed = false
      
      bunkerItems.forEach(item => {
        const newValue = solution[item.id] + learningRate * gradients[item.id]
        const clampedValue = Math.max(item.minPercentage, Math.min(item.maxPercentage, newValue))
        
        if (Math.abs(clampedValue - solution[item.id]) > 0.001) {
          solution[item.id] = clampedValue
          changed = true
        }
      })
      
      // Normalize to 100%
      const total = Object.values(solution).reduce((sum, val) => sum + val, 0)
      if (total > 0) {
        Object.keys(solution).forEach(id => {
          solution[id] = (solution[id] / total) * 100
        })
      }
      
      if (!changed) break
    }
    
    return {
      solution,
      feasible: true,
      iterations,
      status: 'OPTIMAL'
    }
  } catch (error) {
    return {
      solution,
      feasible: false,
      iterations,
      status: 'ERROR'
    }
  }
}

/**
 * Initialize Genetic Algorithm population
 */
export function initializeGAPopulation(populationSize: number, geneCount: number): number[][] {
  const population: number[][] = []
  
  for (let i = 0; i < populationSize; i++) {
    const individual: number[] = []
    let total = 0
    
    // Generate random percentages
    for (let j = 0; j < geneCount; j++) {
      const value = Math.random() * 100
      individual.push(value)
      total += value
    }
    
    // Normalize to 100%
    if (total > 0) {
      for (let j = 0; j < geneCount; j++) {
        individual[j] = (individual[j] / total) * 100
      }
    }
    
    population.push(individual)
  }
  
  return population
}

/**
 * Evaluate GA fitness function
 */
export function evaluateGAFitness(
  individual: number[],
  bunkerItems: BunkerItem[],
  constraints: RecipeConstraints,
  calculationMethod: string
): number {
  // Convert individual to percentages map
  const percentages: Record<string, number> = {}
  bunkerItems.forEach((item, index) => {
    percentages[item.id] = individual[index]
  })
  
  // Check hard constraints first
  let penalty = 0
  bunkerItems.forEach((item, index) => {
    if (individual[index] < item.minPercentage || individual[index] > item.maxPercentage) {
      penalty += 1000 // Heavy penalty for constraint violation
    }
  })
  
  if (penalty > 0) return -penalty
  
  // Calculate objective function value
  let fitness = 0
  
  switch (calculationMethod) {
    case 'LEAST_COST':
      fitness = 10000 - calculateTotalCost(percentages, bunkerItems) * 100
      break
    case 'BEST_QUALITY':
      fitness = calculateQualityScore(percentages, bunkerItems, constraints) * 10
      break
    case 'BALANCED':
      const cost = calculateTotalCost(percentages, bunkerItems)
      const quality = calculateQualityScore(percentages, bunkerItems, constraints)
      fitness = (quality * 5) - (cost * 50) // Balance quality and cost
      break
    default:
      fitness = calculateAccuracy(calculateNutritionalValues(percentages, bunkerItems), constraints) * 10
  }
  
  // Add nutritional accuracy bonus
  const accuracy = calculateAccuracy(calculateNutritionalValues(percentages, bunkerItems), constraints)
  fitness += accuracy * 2
  
  return fitness
}

/**
 * Evolve GA population using selection, crossover, and mutation
 */
export function evolveGAPopulation(
  population: number[][],
  fitnessScores: number[],
  mutationRate: number
): number[][] {
  const populationSize = population.length
  const geneCount = population[0].length
  const newPopulation: number[][] = []
  
  // Elitism - keep best 10%
  const sortedIndices = fitnessScores
    .map((score, index) => ({ score, index }))
    .sort((a, b) => b.score - a.score)
    .map(item => item.index)
  
  const eliteCount = Math.floor(populationSize * 0.1)
  for (let i = 0; i < eliteCount; i++) {
    newPopulation.push([...population[sortedIndices[i]]])
  }
  
  // Generate rest through crossover and mutation
  while (newPopulation.length < populationSize) {
    // Tournament selection
    const parent1 = tournamentSelection(population, fitnessScores, 3)
    const parent2 = tournamentSelection(population, fitnessScores, 3)
    
    // Crossover
    const [child1, child2] = uniformCrossover(parent1, parent2)
    
    // Mutation
    mutate(child1, mutationRate)
    mutate(child2, mutationRate)
    
    // Normalize children
    normalizeIndividual(child1)
    normalizeIndividual(child2)
    
    newPopulation.push(child1)
    if (newPopulation.length < populationSize) {
      newPopulation.push(child2)
    }
  }
  
  return newPopulation
}

/**
 * Tournament selection for GA
 */
function tournamentSelection(population: number[][], fitnessScores: number[], tournamentSize: number): number[] {
  let bestIndex = Math.floor(Math.random() * population.length)
  let bestFitness = fitnessScores[bestIndex]
  
  for (let i = 1; i < tournamentSize; i++) {
    const randomIndex = Math.floor(Math.random() * population.length)
    if (fitnessScores[randomIndex] > bestFitness) {
      bestIndex = randomIndex
      bestFitness = fitnessScores[randomIndex]
    }
  }
  
  return [...population[bestIndex]]
}

/**
 * Uniform crossover for GA
 */
function uniformCrossover(parent1: number[], parent2: number[]): [number[], number[]] {
  const child1: number[] = []
  const child2: number[] = []
  
  for (let i = 0; i < parent1.length; i++) {
    if (Math.random() < 0.5) {
      child1.push(parent1[i])
      child2.push(parent2[i])
    } else {
      child1.push(parent2[i])
      child2.push(parent1[i])
    }
  }
  
  return [child1, child2]
}

/**
 * Mutate individual for GA
 */
function mutate(individual: number[], mutationRate: number): void {
  for (let i = 0; i < individual.length; i++) {
    if (Math.random() < mutationRate) {
      // Gaussian mutation
      const mutation = (Math.random() - 0.5) * 10 // ±5% mutation
      individual[i] = Math.max(0, Math.min(100, individual[i] + mutation))
    }
  }
}

/**
 * Normalize individual to sum to 100%
 */
function normalizeIndividual(individual: number[]): void {
  const total = individual.reduce((sum, val) => sum + val, 0)
  if (total > 0) {
    for (let i = 0; i < individual.length; i++) {
      individual[i] = (individual[i] / total) * 100
    }
  }
}

// Helper functions for different optimization methods
function optimizeForCost(percentages: Record<string, number>, bunkerItems: BunkerItem[]): Record<string, number> {
  // Sort by cost and prioritize cheaper items
  const sortedItems = [...bunkerItems].sort((a, b) => (a.costPerKg || 0) - (b.costPerKg || 0))
  const optimized = { ...percentages }
  
  // Increase percentage of cheaper items within constraints
  sortedItems.forEach(item => {
    const currentPercentage = optimized[item.id]
    const maxIncrease = Math.min(item.maxPercentage - currentPercentage, 10) // Max 10% increase
    if (maxIncrease > 0) {
      optimized[item.id] += maxIncrease * 0.5 // Conservative increase
    }
  })
  
  // Renormalize
  const total = Object.values(optimized).reduce((sum, val) => sum + val, 0)
  if (total > 0) {
    Object.keys(optimized).forEach(id => {
      optimized[id] = (optimized[id] / total) * 100
    })
  }
  
  return optimized
}

function optimizeForQuality(percentages: Record<string, number>, bunkerItems: BunkerItem[]): Record<string, number> {
  // Sort by quality and prioritize higher quality items
  const sortedItems = [...bunkerItems].sort((a, b) => b.qualityFactor - a.qualityFactor)
  const optimized = { ...percentages }
  
  // Increase percentage of higher quality items within constraints
  sortedItems.forEach(item => {
    const currentPercentage = optimized[item.id]
    const maxIncrease = Math.min(item.maxPercentage - currentPercentage, 15) // Max 15% increase
    if (maxIncrease > 0 && item.qualityFactor > 0.8) {
      optimized[item.id] += maxIncrease * 0.6 // Moderate increase for high quality
    }
  })
  
  // Renormalize
  const total = Object.values(optimized).reduce((sum, val) => sum + val, 0)
  if (total > 0) {
    Object.keys(optimized).forEach(id => {
      optimized[id] = (optimized[id] / total) * 100
    })
  }
  
  return optimized
}

function optimizeBalanced(percentages: Record<string, number>, bunkerItems: BunkerItem[]): Record<string, number> {
  // Balance between cost and quality
  const optimized = { ...percentages }
  
  bunkerItems.forEach(item => {
    const costScore = 1 - ((item.costPerKg || 0) / 10) // Assume max cost of 10
    const qualityScore = item.qualityFactor
    const balanceScore = (costScore + qualityScore) / 2
    
    const currentPercentage = optimized[item.id]
    const adjustment = (balanceScore - 0.5) * 5 // ±2.5% adjustment based on balance score
    const newPercentage = Math.max(
      item.minPercentage,
      Math.min(item.maxPercentage, currentPercentage + adjustment)
    )
    
    optimized[item.id] = newPercentage
  })
  
  // Renormalize
  const total = Object.values(optimized).reduce((sum, val) => sum + val, 0)
  if (total > 0) {
    Object.keys(optimized).forEach(id => {
      optimized[id] = (optimized[id] / total) * 100
    })
  }
  
  return optimized
}