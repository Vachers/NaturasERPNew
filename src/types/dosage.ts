/**
 * Dosage System Types - Dozajlama Sistemi Tipleri
 * Naturas Feed - Yem Üretim Sistemi
 */

// =====================================================
// BUNKER TYPES
// =====================================================

export interface BunkerAnalysisValues {
  protein: number;           // Protein (%)
  fat: number;              // Yağ (%)
  ash: number;              // Kül (%)
  moisture: number;         // Nem (%)
  digestibility: number;    // Sindirilebilirlik (%)
  ffa: number;              // FFA - Free Fatty Acid (%)
  peroxide: number;         // Peroksit (meq/kg)
  tvbn: number;             // TVBN - Total Volatile Basic Nitrogen (mg/100g)
}

export interface BunkerProduct {
  id: string;
  name: string;             // Ürün adı
  code: string;             // Ürün kodu
  type: string;             // Ürün tipi (Hammadde, Katkı, vb.)
  category: string;         // Kategori
  supplier?: string;        // Tedarikçi
  batchNumber?: string;     // Parti numarası
  analysisDate?: Date;      // Analiz tarihi
}

export interface Bunker {
  id: string;
  number: number;           // Bunker numarası (1-4)
  isActive: boolean;        // Aktif/Pasif
  product: BunkerProduct | null;
  productName?: string;     // Opsiyonel ürün ismi
  analysis: BunkerAnalysisValues;
  weight: number;           // Kullanılacak miktar (kg)
  percentage: number;       // Yüzde olarak miktar (%)
  inputMode: 'weight' | 'percentage'; // Giriş modu
  capacity: number;         // Bunker kapasitesi (kg)
  currentStock: number;     // Mevcut stok (kg)
  notes?: string;           // Notlar
}

// =====================================================
// CALCULATION TYPES
// =====================================================

export interface CalculationResult {
  totalWeight: number;      // Toplam ağırlık (kg)
  activeBunkers: number;    // Aktif bunker sayısı
  
  // Ağırlıklı ortalama değerler
  weightedAverages: {
    protein: number;
    fat: number;
    ash: number;
    moisture: number;
    digestibility: number;
    ffa: number;
    peroxide: number;
    tvbn: number;
  };
  
  // Her bunker için katkı yüzdeleri
  bunkerContributions: {
    bunkerId: string;
    bunkerNumber: number;
    weight: number;
    percentage: number;
    productName: string;
  }[];
  
  // Hesaplama detayları
  calculationDetails: {
    timestamp: Date;
    isValid: boolean;
    warnings: string[];
    errors: string[];
  };
}

export interface SimulationReport {
  id: string;
  reportNumber: string;
  date: Date;
  operator: string;
  
  // Bunker bilgileri
  bunkers: Bunker[];
  
  // Hesaplama sonuçları
  results: CalculationResult;
  
  // Rapor bilgileri
  title: string;
  description?: string;
  notes?: string;
  
  // Kalite kontrol
  qualityCheck: {
    approved: boolean;
    approvedBy?: string;
    approvalDate?: Date;
    comments?: string;
  };
}

// =====================================================
// VALIDATION TYPES
// =====================================================

export interface ValidationRule {
  field: keyof BunkerAnalysisValues;
  min: number;
  max: number;
  unit: string;
  description: string;
}

export const VALIDATION_RULES: ValidationRule[] = [
  { field: 'protein', min: 0, max: 100, unit: '%', description: 'Protein oranı' },
  { field: 'fat', min: 0, max: 100, unit: '%', description: 'Yağ oranı' },
  { field: 'ash', min: 0, max: 100, unit: '%', description: 'Kül oranı' },
  { field: 'moisture', min: 0, max: 100, unit: '%', description: 'Nem oranı' },
  { field: 'digestibility', min: 0, max: 100, unit: '%', description: 'Sindirilebilirlik' },
  { field: 'ffa', min: 0, max: 100, unit: '%', description: 'Serbest yağ asidi' },
  { field: 'peroxide', min: 0, max: 50, unit: 'meq/kg', description: 'Peroksit değeri' },
  { field: 'tvbn', min: 0, max: 100, unit: 'mg/100g', description: 'TVBN değeri' },
];

// =====================================================
// PRESET TYPES
// =====================================================

export interface ProductPreset {
  id: string;
  name: string;
  type: string;
  category: string;
  defaultValues: BunkerAnalysisValues;
  description?: string;
}

export const PRODUCT_PRESETS: ProductPreset[] = [
  {
    id: 'corn',
    name: 'Mısır',
    type: 'Hammadde',
    category: 'Tahıl',
    defaultValues: {
      protein: 8.5,
      fat: 3.8,
      ash: 1.3,
      moisture: 14.0,
      digestibility: 85.0,
      ffa: 0.5,
      peroxide: 2.0,
      tvbn: 10.0,
    },
  },
  {
    id: 'soybean',
    name: 'Soya Küspesi',
    type: 'Hammadde',
    category: 'Protein Kaynağı',
    defaultValues: {
      protein: 44.0,
      fat: 1.5,
      ash: 6.5,
      moisture: 12.0,
      digestibility: 88.0,
      ffa: 0.3,
      peroxide: 1.5,
      tvbn: 8.0,
    },
  },
  {
    id: 'wheat-bran',
    name: 'Buğday Kepeği',
    type: 'Hammadde',
    category: 'Lif Kaynağı',
    defaultValues: {
      protein: 15.5,
      fat: 4.0,
      ash: 5.8,
      moisture: 11.5,
      digestibility: 70.0,
      ffa: 0.8,
      peroxide: 3.0,
      tvbn: 12.0,
    },
  },
  {
    id: 'fish-meal',
    name: 'Balık Unu',
    type: 'Hammadde',
    category: 'Protein Kaynağı',
    defaultValues: {
      protein: 65.0,
      fat: 9.0,
      ash: 18.0,
      moisture: 8.0,
      digestibility: 92.0,
      ffa: 2.5,
      peroxide: 8.0,
      tvbn: 25.0,
    },
  },
  {
    id: 'vitamin-premix',
    name: 'Vitamin Premiks',
    type: 'Katkı',
    category: 'Vitamin',
    defaultValues: {
      protein: 5.0,
      fat: 2.0,
      ash: 45.0,
      moisture: 5.0,
      digestibility: 95.0,
      ffa: 0.1,
      peroxide: 0.5,
      tvbn: 5.0,
    },
  },
  {
    id: 'mineral-premix',
    name: 'Mineral Premiks',
    type: 'Katkı',
    category: 'Mineral',
    defaultValues: {
      protein: 3.0,
      fat: 1.0,
      ash: 65.0,
      moisture: 3.0,
      digestibility: 90.0,
      ffa: 0.1,
      peroxide: 0.3,
      tvbn: 3.0,
    },
  },
];

// =====================================================
// EXPORT TYPES
// =====================================================

export interface ExportOptions {
  format: 'PDF' | 'EXCEL' | 'CSV';
  includeCharts: boolean;
  includeDetails: boolean;
  language: 'TR' | 'EN';
}
