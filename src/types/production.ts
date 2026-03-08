// Production Types

export type ProductionStatus = 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface LabValues {
  protein?: number;
  fat?: number;
  moisture?: number;
  ash?: number;
  digestibility?: number;
  ffa?: number;
  peroxide?: number;
  tvbn?: number;
  [key: string]: number | undefined;
}

export interface ProductionMaterial {
  id?: string;
  productionId?: string;
  materialId: string;
  materialName?: string;
  materialCode?: string;
  quantity: number;
  unit: string;
  labValues?: LabValues;
  lotNumber?: string;
  supplierName?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Production {
  id: string;
  code: string;
  
  // Automation reference
  automationRecipeId?: string;
  
  // Legacy product field (for backward compatibility)
  productId?: string;
  
  // Output product
  outputProductId?: string;
  outputProductName?: string;
  plannedOutputQuantity?: number;
  actualOutputQuantity?: number;
  outputLabValues?: LabValues;
  
  // Input materials
  materials?: ProductionMaterial[];
  
  // Quantities
  quantity: number; // Legacy field
  
  // Dates
  plannedDate: Date;
  startDate?: Date;
  endDate?: Date;
  
  // Status
  status: ProductionStatus;
  
  // Performance
  efficiency?: number;
  waste?: number;
  wastePercentage?: number;
  
  // Cost
  cost?: number;
  
  // Operator
  operatorId?: string;
  operatorName?: string;
  
  // Notes
  notes?: string;
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  
  // Relations (populated)
  product?: {
    id: string;
    code: string;
    name: string;
    unit: string;
  };
  
  automationRecipe?: {
    id: string;
    name: string;
    code: string;
  };
}

export interface CreateProductionInput {
  code?: string;
  automationRecipeId?: string;
  outputProductName: string;
  plannedOutputQuantity: number;
  materials: {
    materialId: string;
    quantity: number;
    unit: string;
    labValues?: LabValues;
    lotNumber?: string;
    supplierName?: string;
  }[];
  plannedDate: string;
  operatorName?: string;
  notes?: string;
}

export interface UpdateProductionInput {
  status?: ProductionStatus;
  startDate?: string;
  endDate?: string;
  actualOutputQuantity?: number;
  outputLabValues?: LabValues;
  efficiency?: number;
  waste?: number;
  cost?: number;
  notes?: string;
}

export interface ProductionStats {
  totalRecords: number;
  totalQuantity: number;
  averageQuantity: number;
  totalCost: number;
  averageCost: number;
  statusCounts: {
    PLANNED: number;
    IN_PROGRESS: number;
    COMPLETED: number;
    CANCELLED: number;
  };
}

export interface ProductionFilters {
  page?: number;
  pageSize?: number;
  status?: ProductionStatus;
  startDate?: string;
  endDate?: string;
  search?: string;
  materialId?: string;
}
