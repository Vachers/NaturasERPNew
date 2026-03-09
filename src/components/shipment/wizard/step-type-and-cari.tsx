"use client"

import React, { useState, useEffect } from "react"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, Search } from "lucide-react"
import type { WizardState } from "./shipment-wizard"
import type { ShipmentType, ShipmentPriority } from "@/types/shipment"

interface StepTypeAndCariProps {
  wizardState: WizardState
  updateState: (updates: Partial<WizardState>) => void
}

interface CariOption {
  id: string
  name: string
  type: string
}

interface ProductionOrder {
  id: string
  code: string
  status: string
  productName: string
}

/**
 * Step 1: Type and Cari Selection
 * Allows user to select shipment type, cari account, priority, and optionally link to production order
 * Requirements: 1.1, 13.1, 13.3
 */
export default function StepTypeAndCari({ wizardState, updateState }: StepTypeAndCariProps) {
  const [cariOptions, setCariOptions] = useState<CariOption[]>([])
  const [cariSearch, setCariSearch] = useState("")
  const [loadingCari, setLoadingCari] = useState(false)
  const [productionOrders, setProductionOrders] = useState<ProductionOrder[]>([])
  const [selectedProduction, setSelectedProduction] = useState<string>("")
  const [productionWarning, setProductionWarning] = useState<string>("")

  // Generate shipment code based on departure date
  useEffect(() => {
    const generateCode = () => {
      const prefix = wizardState.type === "GELEN" ? "GM" : "GD"
      
      // Use departure date if available, otherwise use current date
      const date = wizardState.departureDate ? new Date(wizardState.departureDate) : new Date()
      
      // Format: YYMMDD
      const year = date.getFullYear().toString().slice(-2)
      const month = (date.getMonth() + 1).toString().padStart(2, '0')
      const day = date.getDate().toString().padStart(2, '0')
      const dateStr = `${year}${month}${day}`
      
      const random = Math.random().toString(36).substring(2, 5).toUpperCase()
      return `${prefix}-${dateStr}-${random}`
    }
    
    // Generate code on mount or when type/date changes
    if (!wizardState.code || wizardState.departureDate) {
      updateState({ code: generateCode() })
    }
  }, [wizardState.type, wizardState.departureDate])

  // Fetch cari accounts based on shipment type
  useEffect(() => {
    const fetchCariAccounts = async () => {
      setLoadingCari(true)
      try {
        // Map shipment type to cari type
        const type = wizardState.type === "GELEN" ? "TEDARIKCI" : "MUSTERI"
        console.log(`Fetching cari accounts with type: ${type}`)
        
        const response = await fetch(`/api/current-accounts?type=${type}`)
        const data = await response.json()
        
        console.log('Cari API Response:', data)
        
        if (data.success && data.data) {
          console.log(`Found ${data.data.length} cari accounts`)
          setCariOptions(data.data)
        } else {
          console.error("Failed to fetch cari accounts:", data.error)
          setCariOptions([])
        }
      } catch (error) {
        console.error("Failed to fetch cari accounts:", error)
        setCariOptions([])
      } finally {
        setLoadingCari(false)
      }
    }

    fetchCariAccounts()
  }, [wizardState.type])

  // Fetch production orders when type is GIDEN
  useEffect(() => {
    const fetchProductionOrders = async () => {
      if (wizardState.type !== "GIDEN") {
        setProductionOrders([])
        return
      }

      try {
        const response = await fetch("/api/automation/production?limit=50")
        const data = await response.json()
        
        if (data.success && data.data) {
          setProductionOrders(data.data)
        }
      } catch (error) {
        console.error("Failed to fetch production orders:", error)
      }
    }

    fetchProductionOrders()
  }, [wizardState.type])

  // Check production order status when selected
  useEffect(() => {
    if (selectedProduction) {
      const order = productionOrders.find(p => p.id === selectedProduction)
      if (order && order.status !== "COMPLETED") {
        setProductionWarning(`Uyarı: Seçilen üretim emri (${order.code}) henüz tamamlanmadı. Durum: ${order.status}`)
      } else {
        setProductionWarning("")
      }
    } else {
      setProductionWarning("")
    }
  }, [selectedProduction, productionOrders])

  const handleTypeChange = (value: ShipmentType) => {
    // Regenerate code when type changes
    const prefix = value === "GELEN" ? "GM" : "GD"
    
    // Use departure date if available, otherwise use current date
    const date = wizardState.departureDate ? new Date(wizardState.departureDate) : new Date()
    
    // Format: YYMMDD
    const year = date.getFullYear().toString().slice(-2)
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const day = date.getDate().toString().padStart(2, '0')
    const dateStr = `${year}${month}${day}`
    
    const random = Math.random().toString(36).substring(2, 5).toUpperCase()
    const newCode = `${prefix}-${dateStr}-${random}`
    
    updateState({ 
      type: value,
      cariId: "", // Reset cari when type changes
      code: newCode // Update code with new prefix
    })
  }

  const handleCariChange = (value: string) => {
    const selectedCari = cariOptions.find(c => c.id === value)
    updateState({ 
      cariId: value,
      cariName: selectedCari?.name
    })
  }

  const handleProductionChange = (value: string) => {
    const productionId = value === "none" ? "" : value
    setSelectedProduction(productionId)
    // Store production ID in wizard state (will be added to payload)
    updateState({ productionId: productionId || undefined } as any)
  }

  const filteredCariOptions = cariOptions.filter(cari =>
    cari.name.toLowerCase().includes(cariSearch.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Shipment Code */}
      <div className="space-y-3">
        <Label htmlFor="shipmentCode" className="text-base font-semibold">Sevkiyat Kodu *</Label>
        <Input
          id="shipmentCode"
          value={wizardState.code || ""}
          onChange={(e) => updateState({ code: e.target.value })}
          placeholder="Sevkiyat kodu otomatik oluşturuldu"
          className="font-mono"
        />
        <p className="text-xs text-gray-500">
          Sevkiyat kodu otomatik oluşturuldu. İsterseniz düzenleyebilirsiniz.
        </p>
      </div>

      {/* Shipment Type Selection */}
      <div className="space-y-3">
        <Label className="text-base font-semibold">Sevkiyat Türü *</Label>
        <RadioGroup
          value={wizardState.type}
          onValueChange={handleTypeChange}
          className="flex gap-4"
        >
          <div className="flex items-center space-x-2 border rounded-lg p-4 flex-1 cursor-pointer hover:bg-gray-50">
            <RadioGroupItem value="GELEN" id="gelen" />
            <Label htmlFor="gelen" className="cursor-pointer flex-1">
              <div className="font-medium">Gelen Mal</div>
              <div className="text-sm text-gray-500">Tedarikçiden gelen sevkiyat</div>
            </Label>
          </div>
          <div className="flex items-center space-x-2 border rounded-lg p-4 flex-1 cursor-pointer hover:bg-gray-50">
            <RadioGroupItem value="GIDEN" id="giden" />
            <Label htmlFor="giden" className="cursor-pointer flex-1">
              <div className="font-medium">Giden Mal</div>
              <div className="text-sm text-gray-500">Müşteriye giden sevkiyat</div>
            </Label>
          </div>
        </RadioGroup>
      </div>

      {/* Cari Account Selection */}
      <div className="space-y-3">
        <Label htmlFor="cari" className="text-base font-semibold">
          {wizardState.type === "GELEN" ? "Tedarikçi" : "Müşteri"} *
        </Label>
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Cari hesap ara..."
            value={cariSearch}
            onChange={(e) => setCariSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select
          value={wizardState.cariId}
          onValueChange={handleCariChange}
          disabled={loadingCari}
        >
          <SelectTrigger>
            <SelectValue placeholder={loadingCari ? "Yükleniyor..." : "Cari hesap seçin"} />
          </SelectTrigger>
          <SelectContent>
            {filteredCariOptions.length === 0 ? (
              <div className="p-4 text-sm text-center space-y-2">
                {loadingCari ? (
                  <p className="text-gray-500">Yükleniyor...</p>
                ) : (
                  <>
                    <p className="text-gray-500">
                      {wizardState.type === "GELEN" ? "Tedarikçi" : "Müşteri"} hesabı bulunamadı
                    </p>
                    <a 
                      href="/dashboard/current-accounts/cards/new" 
                      target="_blank"
                      className="text-blue-600 hover:underline text-xs block"
                    >
                      Yeni cari hesap ekle →
                    </a>
                  </>
                )}
              </div>
            ) : (
              filteredCariOptions.map((cari) => (
                <SelectItem key={cari.id} value={cari.id}>
                  {cari.name}
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
        {!loadingCari && filteredCariOptions.length === 0 && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Sistemde {wizardState.type === "GELEN" ? "tedarikçi" : "müşteri"} tipinde cari hesap bulunmuyor. 
              Lütfen önce <a href="/dashboard/current-accounts/cards/new" target="_blank" className="text-blue-600 hover:underline font-medium">cari hesap ekleyin</a>.
            </AlertDescription>
          </Alert>
        )}
      </div>

      {/* Production Order Link (only for GIDEN) */}
      {wizardState.type === "GIDEN" && (
        <div className="space-y-3">
          <Label htmlFor="production" className="text-base font-semibold">
            Üretim Emri Bağlantısı (Opsiyonel)
          </Label>
          <Select
            value={selectedProduction || "none"}
            onValueChange={handleProductionChange}
          >
            <SelectTrigger>
              <SelectValue placeholder="Üretim emri seçin (opsiyonel)" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Bağlantı yok</SelectItem>
              {productionOrders.map((order) => (
                <SelectItem key={order.id} value={order.id}>
                  {order.code} - {order.productName} ({order.status})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {productionWarning && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{productionWarning}</AlertDescription>
            </Alert>
          )}
        </div>
      )}

      {/* Info Box */}
      <Alert>
        <AlertDescription className="text-sm">
          <strong>Not:</strong> Sevkiyat türü ve cari hesap seçimi zorunludur. 
          {wizardState.type === "GIDEN" && " Giden mal sevkiyatlarında üretim emri bağlantısı opsiyoneldir."}
        </AlertDescription>
      </Alert>
    </div>
  )
}
