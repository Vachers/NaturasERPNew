/**
 * Dosage Calculation Engine
 * Ağırlıklı ortalama hesaplama motoru
 */

import { Bunker, CalculationResult, BunkerAnalysisValues } from '@/types/dosage';

/**
 * Yüzdeleri ağırlığa çevir
 * Toplam hedef ağırlık belirtilmişse, yüzdelere göre ağırlıkları hesapla
 */
export function convertPercentagesToWeights(
  bunkers: Bunker[],
  totalTargetWeight?: number
): Bunker[] {
  const activeBunkers = bunkers.filter(b => b.isActive);
  
  // Eğer toplam hedef ağırlık yoksa, mevcut ağırlıkları kullan
  if (!totalTargetWeight) {
    const totalWeight = activeBunkers.reduce((sum, b) => {
      return sum + (b.inputMode === 'weight' ? b.weight : 0);
    }, 0);
    
    if (totalWeight === 0) return bunkers;
    
    return bunkers.map(bunker => {
      if (!bunker.isActive) return bunker;
      
      if (bunker.inputMode === 'percentage') {
        return {
          ...bunker,
          weight: (bunker.percentage / 100) * totalWeight,
        };
      }
      return bunker;
    });
  }
  
  // Toplam hedef ağırlık varsa, yüzdelere göre hesapla
  return bunkers.map(bunker => {
    if (!bunker.isActive) return bunker;
    
    if (bunker.inputMode === 'percentage') {
      return {
        ...bunker,
        weight: (bunker.percentage / 100) * totalTargetWeight,
      };
    }
    return bunker;
  });
}

/**
 * Ağırlıkları yüzdeye çevir
 */
export function convertWeightsToPercentages(bunkers: Bunker[]): Bunker[] {
  const activeBunkers = bunkers.filter(b => b.isActive);
  const totalWeight = activeBunkers.reduce((sum, b) => sum + b.weight, 0);
  
  if (totalWeight === 0) return bunkers;
  
  return bunkers.map(bunker => {
    if (!bunker.isActive) return bunker;
    
    return {
      ...bunker,
      percentage: (bunker.weight / totalWeight) * 100,
    };
  });
}

/**
 * Ağırlıklı ortalama hesaplama
 * Weighted Average = Σ(value × weight) / Σ(weight)
 */
export function calculateWeightedAverage(
  bunkers: Bunker[],
  field: keyof BunkerAnalysisValues
): number {
  const activeBunkers = bunkers.filter(b => b.isActive && b.weight > 0);
  
  if (activeBunkers.length === 0) return 0;
  
  const totalWeight = activeBunkers.reduce((sum, b) => sum + b.weight, 0);
  
  if (totalWeight === 0) return 0;
  
  const weightedSum = activeBunkers.reduce((sum, bunker) => {
    const value = bunker.analysis[field];
    return sum + (value * bunker.weight);
  }, 0);
  
  return weightedSum / totalWeight;
}

/**
 * Tüm parametreler için ağırlıklı ortalama hesaplama
 */
export function calculateAllWeightedAverages(bunkers: Bunker[]): BunkerAnalysisValues {
  return {
    protein: calculateWeightedAverage(bunkers, 'protein'),
    fat: calculateWeightedAverage(bunkers, 'fat'),
    ash: calculateWeightedAverage(bunkers, 'ash'),
    moisture: calculateWeightedAverage(bunkers, 'moisture'),
    digestibility: calculateWeightedAverage(bunkers, 'digestibility'),
    ffa: calculateWeightedAverage(bunkers, 'ffa'),
    peroxide: calculateWeightedAverage(bunkers, 'peroxide'),
    tvbn: calculateWeightedAverage(bunkers, 'tvbn'),
  };
}

/**
 * Her bunker için katkı yüzdesini hesaplama
 */
export function calculateBunkerContributions(bunkers: Bunker[]) {
  const activeBunkers = bunkers.filter(b => b.isActive && b.weight > 0);
  const totalWeight = activeBunkers.reduce((sum, b) => sum + b.weight, 0);
  
  return activeBunkers.map(bunker => ({
    bunkerId: bunker.id,
    bunkerNumber: bunker.number,
    weight: bunker.weight,
    percentage: totalWeight > 0 ? (bunker.weight / totalWeight) * 100 : 0,
    productName: bunker.product?.name || 'Ürün Seçilmedi',
  }));
}

/**
 * Validasyon kontrolleri
 */
export function validateBunkers(bunkers: Bunker[]): { isValid: boolean; warnings: string[]; errors: string[] } {
  const warnings: string[] = [];
  const errors: string[] = [];
  
  const activeBunkers = bunkers.filter(b => b.isActive);
  
  // En az bir aktif bunker kontrolü
  if (activeBunkers.length === 0) {
    errors.push('En az bir bunker aktif olmalıdır');
  }
  
  // Ağırlık kontrolü
  activeBunkers.forEach(bunker => {
    if (bunker.weight <= 0) {
      errors.push(`Bunker ${bunker.number}: Ağırlık 0'dan büyük olmalıdır`);
    }
    
    if (bunker.weight > bunker.currentStock) {
      warnings.push(`Bunker ${bunker.number}: Girilen miktar mevcut stoktan fazla (${bunker.currentStock} kg)`);
    }
    
    if (!bunker.product) {
      errors.push(`Bunker ${bunker.number}: Ürün seçilmedi`);
    }
  });
  
  // Analiz değerleri kontrolü
  activeBunkers.forEach(bunker => {
    const analysis = bunker.analysis;
    
    // Yüzde değerleri toplamı kontrolü (protein + fat + ash + moisture <= 100)
    const total = analysis.protein + analysis.fat + analysis.ash + analysis.moisture;
    if (total > 100) {
      warnings.push(`Bunker ${bunker.number}: Toplam bileşen oranı %100'ü aşıyor (${total.toFixed(2)}%)`);
    }
    
    // Negatif değer kontrolü
    Object.entries(analysis).forEach(([key, value]) => {
      if (value < 0) {
        errors.push(`Bunker ${bunker.number}: ${key} değeri negatif olamaz`);
      }
    });
    
    // Mantıklı aralık kontrolleri
    if (analysis.protein > 100) errors.push(`Bunker ${bunker.number}: Protein %100'ü aşamaz`);
    if (analysis.fat > 100) errors.push(`Bunker ${bunker.number}: Yağ %100'ü aşamaz`);
    if (analysis.ash > 100) errors.push(`Bunker ${bunker.number}: Kül %100'ü aşamaz`);
    if (analysis.moisture > 100) errors.push(`Bunker ${bunker.number}: Nem %100'ü aşamaz`);
    if (analysis.digestibility > 100) errors.push(`Bunker ${bunker.number}: Sindirilebilirlik %100'ü aşamaz`);
    if (analysis.ffa > 100) errors.push(`Bunker ${bunker.number}: FFA %100'ü aşamaz`);
    if (analysis.peroxide > 50) warnings.push(`Bunker ${bunker.number}: Peroksit değeri yüksek (>50 meq/kg)`);
    if (analysis.tvbn > 100) warnings.push(`Bunker ${bunker.number}: TVBN değeri yüksek (>100 mg/100g)`);
  });
  
  return {
    isValid: errors.length === 0,
    warnings,
    errors,
  };
}

/**
 * Ana hesaplama fonksiyonu
 */
export function calculateDosageResults(bunkers: Bunker[]): CalculationResult {
  const validation = validateBunkers(bunkers);
  const activeBunkers = bunkers.filter(b => b.isActive && b.weight > 0);
  const totalWeight = activeBunkers.reduce((sum, b) => sum + b.weight, 0);
  
  return {
    totalWeight,
    activeBunkers: activeBunkers.length,
    weightedAverages: calculateAllWeightedAverages(bunkers),
    bunkerContributions: calculateBunkerContributions(bunkers),
    calculationDetails: {
      timestamp: new Date(),
      isValid: validation.isValid,
      warnings: validation.warnings,
      errors: validation.errors,
    },
  };
}

/**
 * Sonuçları formatlama
 */
export function formatValue(value: number, decimals: number = 2): string {
  return value.toFixed(decimals);
}

/**
 * Yüzde formatı
 */
export function formatPercentage(value: number, decimals: number = 2): string {
  return `${value.toFixed(decimals)}%`;
}

/**
 * Ağırlık formatı
 */
export function formatWeight(value: number, decimals: number = 2): string {
  return `${value.toFixed(decimals)} kg`;
}
