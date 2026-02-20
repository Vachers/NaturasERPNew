/**
 * Automation Production Types - Otomasyon Üretim Tipleri
 * Naturas Feed - Batch Bazlı Üretim Sistemi
 */

// =====================================================
// PRODUCTION TYPES
// =====================================================

export interface BunkerConfig {
  bunkerNumber: number
  productName: string
  proteinValue: number // Protein değeri (%)
  targetPercentage: number // Hedef yüzde (%)
}

export interface ProductionSetup {
  productionCode: string
  productionDate: string
  bunkerCount: number // 2, 3, veya 4
  bunkers: BunkerConfig[]
  targetTotalWeight?: number // Hedef toplam ağırlık (opsiyonel)
}

export interface BatchRow {
  id: string
  batchNumber: string
  timestamp: Date
  
  // Bunker 1
  bunker1Kg: number
  bunker1Percentage: number
  bunker1Deviation: number
  
  // Bunker 2
  bunker2Kg: number
  bunker2Percentage: number
  bunker2Deviation: number
  
  // Bunker 3
  bunker3Kg: number
  bunker3Percentage: number
  bunker3Deviation: number
  
  // Bunker 4 (opsiyonel)
  bunker4Kg?: number
  bunker4Percentage?: number
  bunker4Deviation?: number
  
  // Hesaplanan değerler
  totalKg: number
  averageProtein: number
}

export interface ProductionRecord {
  id: string
  setup: ProductionSetup
  batches: BatchRow[]
  status: "DRAFT" | "COMPLETED" | "APPROVED"
  createdAt: Date
  updatedAt: Date
  createdBy?: string
  
  // Özet bilgiler
  totalBatches: number
  grandTotalKg: number
  overallAverageProtein: number
}

// =====================================================
// CALCULATION FUNCTIONS
// =====================================================

/**
 * Batch satırı için tüm hesaplamaları yapar
 * @param bunkerWeights - Her bunker için kg değerleri [bunker1, bunker2, bunker3, bunker4?]
 * @param bunkerProteins - Her bunker için protein değerleri [protein1, protein2, protein3, protein4?]
 * @param targetPercentages - Her bunker için hedef yüzdeler [target1, target2, target3, target4?]
 * @returns Hesaplanmış batch satırı
 */
export function calculateBatchRow(
  bunkerWeights: number[],
  bunkerProteins: number[],
  targetPercentages: number[]
): Partial<BatchRow> {
  // Toplam ağırlık
  const totalKg = bunkerWeights.reduce((sum, weight) => sum + weight, 0)
  
  // Her bunker için yüzde hesapla
  const percentages = bunkerWeights.map(weight => 
    totalKg > 0 ? Math.round((weight / totalKg) * 100 * 100) / 100 : 0
  )
  
  // Sapma hesapla (hedef yüzdeye göre)
  const deviations = calculateDeviations(percentages, targetPercentages)
  
  // Ağırlıklı ortalama protein hesapla
  const averageProtein = calculateWeightedAverageProtein(bunkerWeights, bunkerProteins)
  
  return {
    bunker1Kg: bunkerWeights[0] || 0,
    bunker1Percentage: percentages[0] || 0,
    bunker1Deviation: deviations[0] || 0,
    
    bunker2Kg: bunkerWeights[1] || 0,
    bunker2Percentage: percentages[1] || 0,
    bunker2Deviation: deviations[1] || 0,
    
    bunker3Kg: bunkerWeights[2] || 0,
    bunker3Percentage: percentages[2] || 0,
    bunker3Deviation: deviations[2] || 0,
    
    bunker4Kg: bunkerWeights[3],
    bunker4Percentage: percentages[3],
    bunker4Deviation: deviations[3],
    
    totalKg: Math.round(totalKg * 100) / 100,
    averageProtein: Math.round(averageProtein * 100) / 100,
  }
}

/**
 * Sapma hesapla (hedef yüzdeye göre)
 * @param currentPercentages - Mevcut batch yüzdeleri
 * @param targetPercentages - Hedef yüzdeler
 * @returns Sapma değerleri (%)
 */
function calculateDeviations(
  currentPercentages: number[],
  targetPercentages: number[]
): number[] {
  return currentPercentages.map((current, index) => {
    const target = targetPercentages[index] || 0
    const deviation = current - target
    return Math.round(deviation * 100) / 100
  })
}

/**
 * Ağırlıklı ortalama protein hesapla
 * Formül: Σ(protein × ağırlık) / Σ(ağırlık)
 * @param weights - Ağırlıklar (kg)
 * @param proteins - Protein değerleri (%)
 * @returns Ağırlıklı ortalama protein (%)
 */
export function calculateWeightedAverageProtein(
  weights: number[],
  proteins: number[]
): number {
  const totalWeight = weights.reduce((sum, w) => sum + w, 0)
  
  if (totalWeight === 0) return 0
  
  const weightedSum = weights.reduce((sum, weight, index) => {
    const protein = proteins[index] || 0
    return sum + (weight * protein)
  }, 0)
  
  return weightedSum / totalWeight
}

/**
 * Tüm batch'ler için genel ortalama protein hesapla
 * @param batches - Batch listesi
 * @returns Genel ortalama protein (%)
 */
export function calculateOverallAverageProtein(batches: BatchRow[]): number {
  if (batches.length === 0) return 0
  
  const totalWeight = batches.reduce((sum, batch) => sum + batch.totalKg, 0)
  
  if (totalWeight === 0) return 0
  
  const weightedSum = batches.reduce((sum, batch) => {
    return sum + (batch.averageProtein * batch.totalKg)
  }, 0)
  
  return Math.round((weightedSum / totalWeight) * 100) / 100
}

/**
 * Üretim özet istatistikleri hesapla
 * @param batches - Batch listesi
 * @returns Özet istatistikler
 */
export function calculateProductionSummary(batches: BatchRow[]) {
  const totalBatches = batches.length
  const grandTotalKg = batches.reduce((sum, batch) => sum + batch.totalKg, 0)
  const overallAverageProtein = calculateOverallAverageProtein(batches)
  
  // Ortalama batch ağırlığı
  const averageBatchWeight = totalBatches > 0 
    ? Math.round((grandTotalKg / totalBatches) * 100) / 100 
    : 0
  
  // Her bunker için toplam ve ortalama
  const bunker1Total = batches.reduce((sum, b) => sum + b.bunker1Kg, 0)
  const bunker2Total = batches.reduce((sum, b) => sum + b.bunker2Kg, 0)
  const bunker3Total = batches.reduce((sum, b) => sum + b.bunker3Kg, 0)
  const bunker4Total = batches.reduce((sum, b) => sum + (b.bunker4Kg || 0), 0)
  
  const bunker1Avg = totalBatches > 0 ? bunker1Total / totalBatches : 0
  const bunker2Avg = totalBatches > 0 ? bunker2Total / totalBatches : 0
  const bunker3Avg = totalBatches > 0 ? bunker3Total / totalBatches : 0
  const bunker4Avg = totalBatches > 0 ? bunker4Total / totalBatches : 0
  
  // Genel yüzde dağılımı
  const bunker1OverallPercentage = grandTotalKg > 0 
    ? Math.round((bunker1Total / grandTotalKg) * 100 * 100) / 100 
    : 0
  const bunker2OverallPercentage = grandTotalKg > 0 
    ? Math.round((bunker2Total / grandTotalKg) * 100 * 100) / 100 
    : 0
  const bunker3OverallPercentage = grandTotalKg > 0 
    ? Math.round((bunker3Total / grandTotalKg) * 100 * 100) / 100 
    : 0
  const bunker4OverallPercentage = grandTotalKg > 0 
    ? Math.round((bunker4Total / grandTotalKg) * 100 * 100) / 100 
    : 0
  
  return {
    totalBatches,
    grandTotalKg: Math.round(grandTotalKg * 100) / 100,
    overallAverageProtein: Math.round(overallAverageProtein * 100) / 100,
    averageBatchWeight: Math.round(averageBatchWeight * 100) / 100,
    
    bunkerTotals: {
      bunker1: Math.round(bunker1Total * 100) / 100,
      bunker2: Math.round(bunker2Total * 100) / 100,
      bunker3: Math.round(bunker3Total * 100) / 100,
      bunker4: Math.round(bunker4Total * 100) / 100,
    },
    
    bunkerAverages: {
      bunker1: Math.round(bunker1Avg * 100) / 100,
      bunker2: Math.round(bunker2Avg * 100) / 100,
      bunker3: Math.round(bunker3Avg * 100) / 100,
      bunker4: Math.round(bunker4Avg * 100) / 100,
    },
    
    bunkerOverallPercentages: {
      bunker1: bunker1OverallPercentage,
      bunker2: bunker2OverallPercentage,
      bunker3: bunker3OverallPercentage,
      bunker4: bunker4OverallPercentage,
    },
  }
}

/**
 * Yeni batch satırı oluştur
 * @param batchNumber - Batch numarası
 * @returns Boş batch satırı
 */
export function createEmptyBatchRow(batchNumber: string): BatchRow {
  return {
    id: `batch-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    batchNumber,
    timestamp: new Date(),
    bunker1Kg: 0,
    bunker1Percentage: 0,
    bunker1Deviation: 0,
    bunker2Kg: 0,
    bunker2Percentage: 0,
    bunker2Deviation: 0,
    bunker3Kg: 0,
    bunker3Percentage: 0,
    bunker3Deviation: 0,
    bunker4Kg: 0,
    bunker4Percentage: 0,
    bunker4Deviation: 0,
    totalKg: 0,
    averageProtein: 0,
  }
}

/**
 * Üretim kodu oluştur
 * Format: URE-YYYYMMDD-XXX
 * @param date - Üretim tarihi
 * @param sequence - Sıra numarası (1'den başlar)
 * @returns Üretim kodu
 */
export function generateProductionCode(date: Date, sequence: number = 1): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  const seq = String(sequence).padStart(3, "0")
  
  return `URE-${year}${month}${day}-${seq}`
}

/**
 * Değerleri formatla
 */
export function formatWeight(weight: number): string {
  return `${weight.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kg`
}

export function formatPercentage(percentage: number): string {
  return `${percentage.toFixed(2)}%`
}

export function formatDeviation(deviation: number): string {
  const sign = deviation > 0 ? "+" : ""
  return `${sign}${deviation.toFixed(2)}%`
}

export function formatProtein(protein: number): string {
  return `${protein.toFixed(2)}%`
}

/**
 * Sapma renk kodu
 * @param deviation - Sapma değeri
 * @returns Tailwind renk sınıfı
 */
export function getDeviationColor(deviation: number): string {
  const abs = Math.abs(deviation)
  
  if (abs === 0) return "text-gray-600"
  if (abs < 1) return "text-green-600"
  if (abs < 3) return "text-yellow-600"
  return "text-red-600"
}
