/**
 * Shipment Module Types - Sevkiyat Modülü Tip Tanımlamaları
 * ParetoERP - Sevkiyat Modülü Geliştirme
 */

// =====================================================
// ENUM TYPES (Prisma enum'larının TypeScript karşılıkları)
// =====================================================

export type ShipmentStatus =
  | 'DRAFT'
  | 'PLANNED'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'REJECTED'
  | 'IN_TRANSIT'
  | 'DELAYED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'INTEGRATION_ERROR'

export type ShipmentType = 'GIDEN' | 'GELEN'

export type ShipmentPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT' | 'CRITICAL'

export type UrgencyLevel = 'STANDARD' | 'EXPRESS' | 'SAME_DAY' | 'IMMEDIATE'

export type ShipmentIntegrationStatus = 'SUCCESS' | 'FAILED' | 'PENDING' | 'RETRYING'

export type NotificationType =
  | 'STATUS_CHANGE'
  | 'DELAY_WARNING'
  | 'APPROVAL_REQUEST'
  | 'APPROVAL_RESULT'
  | 'ESCALATION'
  | 'INTEGRATION_ERROR'

export type ShipmentDocumentType = 'WAYBILL' | 'DELIVERY_RECEIPT' | 'DISPATCH_NOTE'

export type DocumentStatus = 'DRAFT' | 'SENT' | 'APPROVED' | 'REJECTED'

// =====================================================
// DURUM GEÇİŞ KURALLARI (State Machine)
// =====================================================

export const VALID_TRANSITIONS: Record<ShipmentStatus, ShipmentStatus[]> = {
  DRAFT: ['PLANNED', 'CANCELLED'],
  PLANNED: ['PENDING_APPROVAL', 'APPROVED', 'IN_TRANSIT', 'CANCELLED'],
  PENDING_APPROVAL: ['APPROVED', 'REJECTED'],
  APPROVED: ['IN_TRANSIT', 'CANCELLED'],
  REJECTED: ['DRAFT'],
  IN_TRANSIT: ['DELIVERED', 'DELAYED'],
  DELAYED: ['IN_TRANSIT', 'DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
  INTEGRATION_ERROR: ['PLANNED', 'CANCELLED'],
}

// =====================================================
// INPUT TYPES
// =====================================================

export interface CreateShipmentInput {
  code?: string
  type: ShipmentType
  cariId: string
  origin: string
  destination: string
  departureDate: string | Date
  arrivalDate?: string | Date
  vehicleId?: string
  vehicleInfo?: {
    truckPlate: string
    trailerPlate?: string
    driverFullName?: string
    driverIdNumber?: string
    driverPhone?: string
  }
  paymentType?: "paid" | "cash_on_delivery"
  supplierWaybillNo?: string
  invoiceNumber?: string
  invoiceTitle?: string
  taxNumber?: string
  taxOffice?: string
  shippingCost?: number
  supplierWeighbridge?: number
  naturasWeighbridge?: number
  logisticCompanyId?: string
  logisticDriverId?: string
  logisticVehicleId?: string
  priority?: ShipmentPriority
  urgencyLevel?: UrgencyLevel
  specialInstructions?: string
  notes?: string
  weight?: number
  volume?: number
  estimatedCost?: number
  arrivalWarehouseId?: string
  templateId?: string
  productionId?: string
  expectedDeliveryDate?: string | Date
  createdBy?: string
  documents?: ShipmentDocument[]
  items: CreateShipmentItemInput[]
  costItems?: CostItemInput[]
}


export interface CreateShipmentItemInput {
  productId: string
  quantity: number
  unit: string
  unitPrice?: number
  weight?: number
  hasVat?: boolean
  vatRate?: number
}

export interface CostItemInput {
  costType: string
  amount: number
  currency?: string
  description?: string
}

// =====================================================
// ENHANCED SHIPMENT TYPES (Incoming Shipment Enhancement)
// =====================================================

export type PaymentType = 'paid' | 'cash_on_delivery'

export interface VehicleInfo {
  truckPlate: string
  trailerPlate?: string
  driverFullName?: string
  driverIdNumber?: string
  driverPhone?: string
}

export interface ShipmentDocument {
  url: string
  name: string
  type: 'invoice' | 'waybill' | 'weighbridge' | 'delivery_note' | 'other'
  size: number
  uploadedAt: string
}

export interface VehicleRecord {
  id: string
  truckPlate: string
  trailerPlate?: string
  driverFullName?: string
  driverIdNumber?: string
  driverPhone?: string
  createdAt: string
  updatedAt: string
}

export interface EnhancedShipmentInput extends CreateShipmentInput {
  departureWarehouseId?: string
  arrivalWarehouseId?: string
  manufacturerName?: string
  manufacturerCompany?: string
  vehicleInfo?: VehicleInfo
  paymentType: PaymentType
  invoiceTitle?: string
  taxNumber?: string
  taxOffice?: string
  invoiceNumber?: string
  shippingCost?: number
  paymentStatus?: boolean
  supplierWaybillNo?: string
  documents?: ShipmentDocument[]
  items: EnhancedShipmentItemInput[]
}

export interface EnhancedShipmentItemInput extends CreateShipmentItemInput {
  manufacturerName?: string
  manufacturerCompany?: string
}

export interface UpdateShipmentInput {
  type?: ShipmentType
  cariId?: string
  origin?: string
  destination?: string
  departureDate?: string | Date
  arrivalDate?: string | Date
  vehicleId?: string | null
  logisticCompanyId?: string | null
  logisticDriverId?: string | null
  logisticVehicleId?: string | null
  priority?: ShipmentPriority
  urgencyLevel?: UrgencyLevel
  specialInstructions?: string | null
  notes?: string | null
  weight?: number | null
  volume?: number | null
  estimatedCost?: number | null
  expectedDeliveryDate?: string | Date | null
  rejectionReason?: string | null
}

// =====================================================
// FILTER TYPES
// =====================================================

export interface ShipmentFilters {
  search?: string
  status?: ShipmentStatus | ShipmentStatus[]
  type?: ShipmentType
  cariId?: string
  vehicleId?: string
  driverId?: string
  priority?: ShipmentPriority
  urgencyLevel?: UrgencyLevel
  dateFrom?: string | Date
  dateTo?: string | Date
  month?: number // 1-12
  year?: number // 2024, 2025, etc.
  costMin?: number
  costMax?: number
  warehouseId?: string
  page?: number
  pageSize?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

// =====================================================
// OUTPUT / DETAIL TYPES
// =====================================================

export interface ShipmentDetail {
  id: string
  code: string
  type: ShipmentType
  cariId: string
  cariName?: string
  vehicleId?: string | null
  vehiclePlate?: string | null
  departureDate: string
  arrivalDate?: string | null
  origin: string
  destination: string
  status: ShipmentStatus
  weight?: number | null
  volume?: number | null
  cost?: number | null
  notes?: string | null
  logisticCompanyId?: string | null
  logisticCompanyName?: string | null
  logisticDriverId?: string | null
  logisticDriverName?: string | null
  logisticVehicleId?: string | null
  priority: ShipmentPriority
  urgencyLevel: UrgencyLevel
  specialInstructions?: string | null
  requiresApproval: boolean
  isApproved: boolean
  approvedAt?: string | null
  approvedBy?: string | null
  estimatedCost?: number | null
  actualCost?: number | null
  templateId?: string | null
  productionId?: string | null
  rejectionReason?: string | null
  expectedDeliveryDate?: string | null
  actualDeliveryDate?: string | null
  createdBy?: string | null
  createdAt: string
  updatedAt: string
  items: ShipmentItemDetail[]
  costs: ShipmentCostDetail[]
  trackings: ShipmentTrackingDetail[]
  approvals: ShipmentApprovalDetail[]
  documents: ShipmentDocumentDetail[]
  reservations: StockReservationDetail[]
}

export interface ShipmentItemDetail {
  id: string
  productId: string
  productName?: string
  quantity: number
  unit: string
}

// =====================================================
// ENHANCED SHIPMENT DETAIL TYPES
// =====================================================

export interface EnhancedShipmentDetail extends ShipmentDetail {
  departureWarehouse?: {
    id: string
    name: string
    code: string
  }
  arrivalWarehouse?: {
    id: string
    name: string
    code: string
  }
  manufacturerName?: string
  manufacturerCompany?: string
  vehicle?: VehicleRecord
  paymentType: PaymentType
  invoiceTitle?: string
  taxNumber?: string
  taxOffice?: string
  invoiceNumber?: string
  shippingCost?: number
  paymentStatus?: boolean
  supplierWaybillNo?: string
  items: EnhancedShipmentItemDetail[]
}

export interface EnhancedShipmentItemDetail extends ShipmentItemDetail {
  manufacturerName?: string
  manufacturerCompany?: string
}

export interface ShipmentCostDetail {
  id: string
  costType: string
  amount: number
  currency: string
  description?: string | null
  invoiceNumber?: string | null
  isPaid: boolean
}

export interface ShipmentTrackingDetail {
  id: string
  status: string
  description?: string | null
  timestamp: string
  address?: string | null
  latitude?: number | null
  longitude?: number | null
}

export interface ShipmentApprovalDetail {
  id: string
  approverUserId: string
  approverName: string
  approvalType: string
  status: string
  notes?: string | null
  requestedAt: string
  approvedAt?: string | null
}

export interface ShipmentDocumentDetail {
  id: string
  documentType: ShipmentDocumentType
  documentNumber: string
  title: string
  filePath?: string | null
  status: DocumentStatus
  generatedAt: string
}

export interface StockReservationDetail {
  id: string
  productId: string
  productName?: string
  warehouseId: string
  warehouseName?: string
  quantity: number
  unit: string
  status: string
  reservedAt: string
}

// =====================================================
// COST TYPES
// =====================================================

export interface CostSummary {
  totalCost: number
  costPerUnit: number
  costPerKg: number
  items: ShipmentCostDetail[]
}

export interface CostDeviation {
  estimatedCost: number
  actualCost: number
  difference: number
  deviationPercentage: number
}

// =====================================================
// DASHBOARD TYPES
// =====================================================

export interface DashboardStats {
  todayShipments: number
  inTransitShipments: number
  delayedShipments: number
  weeklyTotalCost: number
  monthlyDeliveryRate: number
  weeklyTrend: DailyTrend[]
  recentActivities: RecentActivity[]
}

export interface DailyTrend {
  date: string
  incoming: number
  outgoing: number
  total: number
}

export interface RecentActivity {
  id: string
  shipmentId: string
  shipmentCode: string
  action: string
  description: string
  timestamp: string
  userId?: string
  userName?: string
}

// =====================================================
// CALENDAR TYPES
// =====================================================

export interface CalendarEvent {
  id: string
  shipmentId: string
  code: string
  title: string
  date: string
  type: ShipmentType
  status: ShipmentStatus
  origin: string
  destination: string
  cariName?: string
  vehiclePlate?: string
  driverName?: string
}

// =====================================================
// BULK OPERATION TYPES
// =====================================================

export interface BulkOperationResult {
  totalCount: number
  successCount: number
  failedCount: number
  results: BulkOperationItemResult[]
}

export interface BulkOperationItemResult {
  shipmentId: string
  shipmentCode: string
  success: boolean
  error?: string
}

// =====================================================
// STOCK TYPES
// =====================================================

export interface StockAvailability {
  totalStock: number
  reservedStock: number
  availableStock: number
}

export interface StockCheckInput {
  productId: string
  warehouseId?: string
  requiredQuantity: number
}

export interface StockCheckResult {
  productId: string
  productName?: string
  available: StockAvailability
  requiredQuantity: number
  isSufficient: boolean
}

// =====================================================
// INTEGRATION TYPES
// =====================================================

export interface IntegrationResult {
  module: string
  action: string
  status: ShipmentIntegrationStatus
  message?: string
  data?: Record<string, unknown>
  error?: string
}

// =====================================================
// REPORT TYPES
// =====================================================

export interface ReportData {
  filters: ShipmentFilters
  summary: ReportSummary
  items: ShipmentDetail[]
}

export interface ReportSummary {
  totalShipments: number
  totalWeight: number
  totalCost: number
  averageDeliveryTime: number
}

export interface AccountShipmentReport {
  cariId: string
  cariName: string
  totalShipments: number
  totalAmount: number
  averageDeliveryTime: number
  shipmentsByStatus: Record<ShipmentStatus, number>
}

export interface MonthlyPerformance {
  year: number
  month: number
  onTimeDeliveryRate: number
  averageCost: number
  totalShipments: number
  totalDelivered: number
  topAccounts: TopAccountEntry[]
}

export interface TopAccountEntry {
  cariId: string
  cariName: string
  shipmentCount: number
  totalAmount: number
}

// =====================================================
// TEMPLATE TYPES
// =====================================================

export interface ShipmentTemplateDetail {
  id: string
  name: string
  description?: string | null
  type: ShipmentType
  cariId?: string | null
  cariName?: string | null
  origin?: string | null
  destination?: string | null
  vehicleId?: string | null
  logisticCompanyId?: string | null
  priority: ShipmentPriority
  items?: Record<string, unknown>[] | null
  costItems?: Record<string, unknown>[] | null
  isActive: boolean
  usageCount: number
  createdBy: string
  createdAt: string
  updatedAt: string
}

// =====================================================
// PAGINATED RESULT
// =====================================================

export interface PaginatedResult<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
