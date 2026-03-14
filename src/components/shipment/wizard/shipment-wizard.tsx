"use client"

import React, { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { ChevronLeft, ChevronRight, Save, AlertCircle } from "lucide-react"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import type { ShipmentType, ShipmentPriority, CreateShipmentInput } from "@/types/shipment"
import StepTypeAndCari from "./step-type-and-cari"
import StepProducts from "./step-products"
import StepLogistics from "./step-logistics"
import StepDocumentsCost from "./step-documents-cost"
import StepSummary from "./step-summary"

/**
 * Wizard Container Component for 5-step shipment creation
 * Manages step navigation, validation, shared state, and final save
 * 
 * Requirements: 1.1, 1.5
 */

// Wizard step configuration
const STEPS = [
  { id: 1, title: "Tür ve Cari Seçimi", description: "Sevkiyat türü ve cari hesap" },
  { id: 2, title: "Ürün Ekleme", description: "Sevk edilecek ürünler" },
  { id: 3, title: "Lojistik Bilgileri", description: "Araç, sürücü ve rota" },
  { id: 4, title: "Belge ve Maliyet", description: "Belgeler ve maliyet kalemleri" },
  { id: 5, title: "Özet ve Onay", description: "Son kontrol ve kaydetme" },
]

// Shared wizard state interface
export interface WizardState {
  // Shipment Code (generated in step 1, editable)
  code?: string
  
  // Step 1: Type and Cari
  type: ShipmentType
  cariId: string
  cariName?: string  // Store cari name for display
  
  // Step 2: Products
  items: Array<{
    id: string
    productId: string
    productName: string
    quantity: number
    unit: string
    weight: number
    unitPrice: number
    hasVat: boolean
    vatRate: number
    vatAmount: number
    totalWithVat: number
    notes?: string
  }>
  
  // Step 3: Logistics
  origin: string
  destination: string
  departureDate: string
  arrivalDate?: string
  vehicleInfo?: {
    truckPlate: string
    trailerPlate?: string
    driverFullName?: string
    driverIdNumber?: string
    driverPhone?: string
  }
  paymentType: "paid" | "cash_on_delivery"
  
  // Step 4: Documents and Cost
  notes?: string
  estimatedCost?: number
  supplierWaybillNo?: string
  invoiceNumber?: string
  invoiceTitle?: string
  taxNumber?: string
  taxOffice?: string
  shippingCost?: number
  supplierWeighbridge?: number
  naturasWeighbridge?: number
  documents?: Array<{
    url: string
    name: string
    type: 'invoice' | 'waybill' | 'weighbridge' | 'delivery_note' | 'other'
    size: number
    uploadedAt: string
  }>
  costItems: Array<{
    id: string
    costType: string
    amount: number
    description?: string
  }>
  
  // Additional fields
  weight?: number
  volume?: number
  arrivalWarehouseId?: string
}

interface ShipmentWizardProps {
  onCancel?: () => void
}

export default function ShipmentWizard({ onCancel }: ShipmentWizardProps) {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [saving, setSaving] = useState(false)
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({})

  // Shared state across all steps
  const [wizardState, setWizardState] = useState<WizardState>({
    type: "GELEN",
    cariId: "",
    items: [],
    origin: "",
    destination: "",
    departureDate: "",
    paymentType: "cash_on_delivery",
    costItems: [],
  })

  /**
   * Update wizard state (can be called from child step components)
   */
  const updateState = (updates: Partial<WizardState>) => {
    setWizardState(prev => ({ ...prev, ...updates }))
    // Clear validation errors for updated fields
    setValidationErrors({})
  }

  /**
   * Validate current step before proceeding
   * Returns true if valid, false otherwise
   */
  const validateStep = (step: number): boolean => {
    const errors: Record<string, string> = {}

    switch (step) {
      case 1: // Type and Cari
        if (!wizardState.code || wizardState.code.trim() === "") {
          errors.code = "Sevkiyat kodu girilmelidir"
        }
        if (!wizardState.type) {
          errors.type = "Sevkiyat türü seçilmelidir"
        }
        if (!wizardState.cariId) {
          errors.cariId = wizardState.type === "GELEN" 
            ? "Tedarikçi seçilmelidir" 
            : "Müşteri seçilmelidir"
        }
        break

      case 2: // Products
        if (wizardState.items.length === 0) {
          errors.items = "En az bir ürün eklenmelidir"
        }
        // Validate each item has required fields
        wizardState.items.forEach((item, idx) => {
          if (!item.productId) {
            errors[`item_${idx}_product`] = `Ürün ${idx + 1}: Ürün seçilmelidir`
          }
          if (!item.quantity || item.quantity <= 0) {
            errors[`item_${idx}_quantity`] = `Ürün ${idx + 1}: Miktar girilmelidir`
          }
        })
        break

      case 3: // Logistics
        if (!wizardState.origin) {
          errors.origin = "Çıkış noktası girilmelidir"
        }
        if (!wizardState.destination) {
          errors.destination = "Varış noktası girilmelidir"
        }
        if (!wizardState.departureDate) {
          errors.departureDate = "Sevkiyat tarihi seçilmelidir"
        }
        if (!wizardState.arrivalWarehouseId) {
          errors.arrivalWarehouseId = "Varış deposu seçilmelidir"
        }
        if (wizardState.paymentType === "cash_on_delivery" && !wizardState.vehicleInfo?.truckPlate) {
          errors.truckPlate = "Karşı ödemeli sevkiyatlarda çekici plaka zorunludur"
        }
        if (wizardState.vehicleInfo?.driverIdNumber && wizardState.vehicleInfo.driverIdNumber.length !== 11) {
          errors.driverIdNumber = "TC Kimlik No 11 haneli olmalıdır"
        }
        break

      case 4: // Documents and Cost
        // No required fields in step 4 - all optional
        break

      case 5: // Summary
        // Final validation - check all required fields
        if (!wizardState.code || !wizardState.type || !wizardState.cariId || !wizardState.origin || 
            !wizardState.destination || !wizardState.departureDate || 
            !wizardState.arrivalWarehouseId || wizardState.items.length === 0) {
          errors.summary = "Tüm zorunlu alanlar doldurulmalıdır"
        }
        if (wizardState.paymentType === "cash_on_delivery" && !wizardState.vehicleInfo?.truckPlate) {
          errors.summary = "Karşı ödemeli sevkiyatlarda çekici plaka zorunludur"
        }
        break
    }

    setValidationErrors(errors)
    
    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0]
      toast.error(firstError)
      return false
    }

    return true
  }

  /**
   * Navigate to next step with validation
   */
  const handleNext = () => {
    if (!validateStep(currentStep)) {
      return
    }

    if (currentStep < STEPS.length) {
      setCurrentStep(prev => prev + 1)
    }
  }

  /**
   * Navigate to previous step
   */
  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1)
    }
  }

  /**
   * Navigate to specific step (for step indicator clicks)
   */
  const goToStep = (step: number) => {
    // Only allow going to previous steps or current step
    if (step <= currentStep) {
      setCurrentStep(step)
    } else {
      toast.error("Lütfen adımları sırayla tamamlayın")
    }
  }

  /**
   * Final save operation - calls API to create shipment
   */
  const handleSave = async () => {
    // Final validation
    if (!validateStep(5)) {
      return
    }

    setSaving(true)
    try {
      // DEBUG: Log documents before sending
      console.log('🔍 DEBUG - Documents in wizard state:', wizardState.documents)
      console.log('🔍 DEBUG - Documents count:', wizardState.documents?.length || 0)
      
      // Prepare API payload
      const payload: CreateShipmentInput = {
        code: wizardState.code,
        type: wizardState.type,
        cariId: wizardState.cariId,
        origin: wizardState.origin,
        destination: wizardState.destination,
        departureDate: wizardState.departureDate,
        arrivalDate: wizardState.arrivalDate,
        vehicleInfo: wizardState.vehicleInfo,
        paymentType: wizardState.paymentType,
        supplierWaybillNo: wizardState.supplierWaybillNo,
        invoiceNumber: wizardState.invoiceNumber,
        invoiceTitle: wizardState.invoiceTitle,
        taxNumber: wizardState.taxNumber,
        taxOffice: wizardState.taxOffice,
        shippingCost: wizardState.shippingCost,
        supplierWeighbridge: wizardState.supplierWeighbridge,
        naturasWeighbridge: wizardState.naturasWeighbridge,
        notes: wizardState.notes,
        weight: wizardState.weight,
        volume: wizardState.volume,
        estimatedCost: wizardState.estimatedCost,
        arrivalWarehouseId: wizardState.arrivalWarehouseId,
        documents: wizardState.documents || [],
        items: wizardState.items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          unit: item.unit,
          unitPrice: item.unitPrice,
          weight: item.weight,
          hasVat: item.hasVat,
          vatRate: item.vatRate,
        })),
        costItems: wizardState.costItems.map(cost => ({
          costType: cost.costType,
          amount: cost.amount,
          description: cost.description,
        })),
      }

      // DEBUG: Log payload before sending
      console.log('🔍 DEBUG - Payload documents:', payload.documents)
      console.log('🔍 DEBUG - Full payload:', JSON.stringify(payload, null, 2))

      // Call API
      const response = await fetch("/api/shipments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (data.success) {
        toast.success("Sevkiyat başarıyla oluşturuldu")
        router.push("/dashboard/shipment")
      } else {
        console.error("API Error:", data)
        toast.error(data.error || "Sevkiyat oluşturulamadı")
        if (data.details) {
          console.error("Validation details:", data.details)
        }
      }
    } catch (error) {
      console.error("Save error:", error)
      toast.error("Sunucu hatası oluştu")
    } finally {
      setSaving(false)
    }
  }

  const progress = (currentStep / STEPS.length) * 100

  return (
    <div className="space-y-6">
      {/* Step Indicator */}
      <Card>
        <CardHeader>
          <CardTitle>Yeni Sevkiyat Oluştur</CardTitle>
          <div className="mt-4">
            <Progress value={progress} className="h-2" />
            <div className="flex justify-between mt-4">
              {STEPS.map((step) => (
                <button
                  key={step.id}
                  onClick={() => goToStep(step.id)}
                  className={`flex flex-col items-center gap-2 transition-all ${
                    step.id === currentStep
                      ? "text-green-600 font-semibold"
                      : step.id < currentStep
                      ? "text-gray-600 cursor-pointer hover:text-green-500"
                      : "text-gray-400 cursor-not-allowed"
                  }`}
                  disabled={step.id > currentStep}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                      step.id === currentStep
                        ? "border-green-600 bg-green-50"
                        : step.id < currentStep
                        ? "border-green-500 bg-green-100"
                        : "border-gray-300 bg-gray-50"
                    }`}
                  >
                    {step.id}
                  </div>
                  <div className="text-xs text-center max-w-[100px]">
                    <div className="font-medium">{step.title}</div>
                    <div className="text-gray-500 text-[10px]">{step.description}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Validation Errors Display */}
      {Object.keys(validationErrors).length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-medium text-red-900">Lütfen aşağıdaki hataları düzeltin:</p>
                <ul className="list-disc list-inside text-sm text-red-700 space-y-1">
                  {Object.values(validationErrors).map((error, idx) => (
                    <li key={idx}>{error}</li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step Content */}
      <Card>
        <CardContent className="pt-6">
          {/* Step components will be rendered here */}
          <div className="min-h-[400px]">
            {currentStep === 1 && (
              <StepTypeAndCari wizardState={wizardState} updateState={updateState} />
            )}
            {currentStep === 2 && (
              <StepProducts wizardState={wizardState} updateState={updateState} />
            )}
            {currentStep === 3 && (
              <StepLogistics wizardState={wizardState} updateState={updateState} />
            )}
            {currentStep === 4 && (
              <StepDocumentsCost wizardState={wizardState} updateState={updateState} />
            )}
            {currentStep === 5 && (
              <StepSummary wizardState={wizardState} onEditStep={goToStep} />
            )}
          </div>
        </CardContent>
      </Card>

      {/* Navigation Buttons */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={currentStep === 1 ? onCancel : handleBack}
              disabled={saving}
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              {currentStep === 1 ? "İptal" : "Geri"}
            </Button>

            <div className="text-sm text-gray-500">
              Adım {currentStep} / {STEPS.length}
            </div>

            {currentStep < STEPS.length ? (
              <Button onClick={handleNext} disabled={saving}>
                İleri
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={handleSave}
                disabled={saving}
                className="bg-green-600 hover:bg-green-700"
              >
                <Save className="h-4 w-4 mr-2" />
                {saving ? "Kaydediliyor..." : "Kaydet"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
