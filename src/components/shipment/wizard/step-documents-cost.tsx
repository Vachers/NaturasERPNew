"use client"

import React, { useState, useEffect } from "react"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Trash2, DollarSign, FileText, Upload, X } from "lucide-react"
import { FileUpload } from "@/components/ui/file-upload"
import type { WizardState } from "./shipment-wizard"
import type { ShipmentDocument } from "@/types/shipment"

interface StepDocumentsCostProps {
  wizardState: WizardState
  updateState: (updates: Partial<WizardState>) => void
}

const DOCUMENT_TYPES = [
  { value: "invoice", label: "Fatura" },
  { value: "waybill", label: "İrsaliye" },
  { value: "weighbridge", label: "Kantar Fişi" },
  { value: "delivery_note", label: "Teslimat Belgesi" },
  { value: "other", label: "Diğer" },
]

const COST_TYPES = [
  { value: "NAKLIYE", label: "Nakliye Ücreti" },
  { value: "KANTAR", label: "Kantar Ücreti" },
  { value: "YAKIT", label: "Yakıt Maliyeti" },
  { value: "SIGORTA", label: "Sigorta" },
  { value: "YUKLEME", label: "Yükleme/Boşaltma" },
  { value: "DIGER", label: "Diğer" },
]

/**
 * Step 4: Documents and Cost
 * Allows user to add cost items and notes
 * Automatically calculates total cost, cost per unit, and cost per kg
 * Requirements: 6.1, 6.2
 */
export default function StepDocumentsCost({ wizardState, updateState }: StepDocumentsCostProps) {
  const [costType, setCostType] = useState("")
  const [costAmount, setCostAmount] = useState("")
  const [costDescription, setCostDescription] = useState("")
  const [selectedDocType, setSelectedDocType] = useState<string>("other")

  const isPaidByUs = wizardState.paymentType === "paid"

  // Calculate totals
  const totalCost = wizardState.costItems.reduce((sum, item) => sum + item.amount, 0)
  const totalQuantity = wizardState.items.reduce((sum, item) => sum + item.quantity, 0)
  const totalWeight = wizardState.items.reduce((sum, item) => sum + (item.weight || 0), 0)
  
  const costPerUnit = totalQuantity > 0 ? totalCost / totalQuantity : 0
  const costPerKg = totalWeight > 0 ? totalCost / totalWeight : 0

  // Update estimated cost in wizard state whenever cost items change
  useEffect(() => {
    updateState({ estimatedCost: totalCost })
  }, [totalCost])

  const handleAddCostItem = () => {
    if (!costType || !costAmount || parseFloat(costAmount) <= 0) {
      return
    }

    const newCostItem = {
      id: `${Date.now()}-${Math.random()}`,
      costType,
      amount: parseFloat(costAmount),
      description: costDescription || undefined,
    }

    updateState({
      costItems: [...wizardState.costItems, newCostItem]
    })

    // Reset form
    setCostType("")
    setCostAmount("")
    setCostDescription("")
  }

  const handleRemoveCostItem = (itemId: string) => {
    updateState({
      costItems: wizardState.costItems.filter(item => item.id !== itemId)
    })
  }

  const handleNotesChange = (value: string) => {
    updateState({ notes: value })
  }

  const handleWeightChange = (value: string) => {
    const weight = parseFloat(value)
    if (!isNaN(weight) && weight >= 0) {
      updateState({ weight: weight })
    }
  }

  const handleVolumeChange = (value: string) => {
    const volume = parseFloat(value)
    if (!isNaN(volume) && volume >= 0) {
      updateState({ volume: volume })
    }
  }

  const handleDocumentUpload = (url: string, pathname: string) => {
    const fileName = pathname.split('/').pop() || 'document'
    const newDocument: ShipmentDocument = {
      url,
      name: fileName,
      type: selectedDocType as 'invoice' | 'waybill' | 'weighbridge' | 'delivery_note' | 'other',
      size: 0,
      uploadedAt: new Date().toISOString(),
    }
    
    const currentDocuments = wizardState.documents || []
    updateState({ documents: [...currentDocuments, newDocument] })
    
    // Reset document type to default
    setSelectedDocType("other")
  }

  const handleRemoveDocument = async (url: string) => {
    // Delete from Vercel Blob
    try {
      await fetch('/api/upload/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })
    } catch (error) {
      console.error('Error deleting document:', error)
    }

    // Remove from state
    const currentDocuments = wizardState.documents || []
    updateState({ documents: currentDocuments.filter(doc => doc.url !== url) })
  }

  return (
    <div className="space-y-6">
      {/* Waybill and Invoice Number Fields */}
      <div className="space-y-4 border rounded-lg p-4 bg-gray-50">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-gray-600" />
          <h3 className="font-semibold text-lg">Belge Numaraları</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="waybillNumber">İrsaliye No</Label>
            <Input
              id="waybillNumber"
              placeholder="Örn: IRS-2024-001"
              value={wizardState.supplierWaybillNo || ""}
              onChange={(e) => updateState({ supplierWaybillNo: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="invoiceNumberField">Fatura No</Label>
            <Input
              id="invoiceNumberField"
              placeholder="Örn: FT-2024-001"
              value={wizardState.invoiceNumber || ""}
              onChange={(e) => updateState({ invoiceNumber: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Document Upload Section */}
      <div className="space-y-4 border rounded-lg p-4 bg-gray-50">
        <div className="flex items-center gap-2">
          <Upload className="h-5 w-5 text-gray-600" />
          <h3 className="font-semibold text-lg">Belgeler (Opsiyonel)</h3>
        </div>

        <div className="space-y-3">
          <p className="text-sm text-gray-600">
            Fatura, irsaliye, teslimat belgesi gibi dosyaları yükleyebilirsiniz.
          </p>

          <div className="space-y-2">
            <Label>Belge Tipi</Label>
            <Select value={selectedDocType} onValueChange={setSelectedDocType}>
              <SelectTrigger>
                <SelectValue placeholder="Belge tipi seçin" />
              </SelectTrigger>
              <SelectContent>
                {DOCUMENT_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <FileUpload
            onUpload={handleDocumentUpload}
            folder="shipments"
            accept="image/*,application/pdf"
            maxSize={10}
          />

          {/* Uploaded Documents List */}
          {wizardState.documents && wizardState.documents.length > 0 && (
            <div className="space-y-2">
              <Label>Yüklenen Belgeler ({wizardState.documents.length})</Label>
              <div className="space-y-2">
                {wizardState.documents.map((doc, index) => {
                  const docTypeLabel = DOCUMENT_TYPES.find(t => t.value === doc.type)?.label || doc.type
                  return (
                    <div key={index} className="flex items-center justify-between bg-white border rounded p-3">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <FileText className="h-5 w-5 text-blue-600 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <a 
                            href={doc.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline truncate block"
                          >
                            {doc.name}
                          </a>
                          <span className="text-xs text-gray-500">{docTypeLabel}</span>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveDocument(doc.url)}
                        className="flex-shrink-0"
                      >
                        <X className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Invoice Information (if paid by us) - OPTIONAL */}
      {isPaidByUs && (
        <div className="space-y-4 border rounded-lg p-4 bg-yellow-50">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-yellow-600" />
            <h3 className="font-semibold text-lg">Fatura Bilgileri (Opsiyonel)</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="invoiceTitle">Fatura Ünvanı</Label>
              <Input
                id="invoiceTitle"
                placeholder="Örn: ABC Lojistik A.Ş."
                value={wizardState.invoiceTitle || ""}
                onChange={(e) => updateState({ invoiceTitle: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="taxNumber">Vergi No</Label>
              <Input
                id="taxNumber"
                placeholder="10 haneli vergi no"
                value={wizardState.taxNumber || ""}
                onChange={(e) => updateState({ taxNumber: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="taxOffice">Vergi Dairesi</Label>
              <Input
                id="taxOffice"
                placeholder="Örn: Kadıköy"
                value={wizardState.taxOffice || ""}
                onChange={(e) => updateState({ taxOffice: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="shippingCost">Nakliye Bedeli (₺)</Label>
              <Input
                id="shippingCost"
                type="number"
                placeholder="0.00"
                value={wizardState.shippingCost || ""}
                onChange={(e) => updateState({ shippingCost: parseFloat(e.target.value) || undefined })}
                min="0"
                step="0.01"
              />
            </div>
          </div>

          <div className="bg-yellow-100 border border-yellow-300 rounded p-3 text-sm text-yellow-900">
            <strong>Not:</strong> Fatura bilgileri sonradan da girilebilir.
          </div>
        </div>
      )}

      {/* Cost Items Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <DollarSign className="h-5 w-5 text-gray-600" />
          <h3 className="font-semibold text-lg">Maliyet Kalemleri</h3>
        </div>

        {/* Add Cost Item Form */}
        <div className="border rounded-lg p-4 space-y-4 bg-gray-50">
          <h4 className="font-medium flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Maliyet Kalemi Ekle
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Maliyet Türü</Label>
              <Select value={costType} onValueChange={setCostType}>
                <SelectTrigger>
                  <SelectValue placeholder="Tür seçin" />
                </SelectTrigger>
                <SelectContent>
                  {COST_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Tutar (₺)</Label>
              <Input
                type="number"
                placeholder="0.00"
                value={costAmount}
                onChange={(e) => setCostAmount(e.target.value)}
                min="0"
                step="0.01"
              />
            </div>

            <div className="space-y-2">
              <Label>Açıklama (Opsiyonel)</Label>
              <Input
                placeholder="Açıklama"
                value={costDescription}
                onChange={(e) => setCostDescription(e.target.value)}
              />
            </div>
          </div>

          <Button onClick={handleAddCostItem} className="w-full" disabled={!costType || !costAmount}>
            <Plus className="h-4 w-4 mr-2" />
            Maliyet Kalemi Ekle
          </Button>
        </div>

        {/* Cost Items Table */}
        {wizardState.costItems.length > 0 && (
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Maliyet Türü</TableHead>
                  <TableHead>Tutar</TableHead>
                  <TableHead>Açıklama</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {wizardState.costItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">
                      {COST_TYPES.find(t => t.value === item.costType)?.label || item.costType}
                    </TableCell>
                    <TableCell>{item.amount.toFixed(2)} ₺</TableCell>
                    <TableCell className="text-gray-600">{item.description || "-"}</TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveCostItem(item.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Cost Summary */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <h4 className="font-semibold mb-3">Maliyet Özeti</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <span className="text-sm text-gray-600">Toplam Maliyet:</span>
              <div className="text-2xl font-bold text-green-700">{totalCost.toFixed(2)} ₺</div>
            </div>
            <div>
              <span className="text-sm text-gray-600">Birim Başına Maliyet:</span>
              <div className="text-xl font-semibold text-green-600">
                {totalQuantity > 0 ? costPerUnit.toFixed(2) : "0.00"} ₺
              </div>
              <span className="text-xs text-gray-500">({totalQuantity.toFixed(2)} birim)</span>
            </div>
            <div>
              <span className="text-sm text-gray-600">Kg Başına Maliyet:</span>
              <div className="text-xl font-semibold text-green-600">
                {totalWeight > 0 ? costPerKg.toFixed(2) : "0.00"} ₺
              </div>
              <span className="text-xs text-gray-500">({totalWeight.toFixed(2)} kg)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Weighbridge Information */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-gray-600" />
          <h3 className="font-semibold text-lg">Kantar Bilgileri</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="supplierWeighbridge">Karşı Kantar (kg)</Label>
            <Input
              id="supplierWeighbridge"
              type="number"
              placeholder="0.00"
              value={(wizardState as any).supplierWeighbridge || ""}
              onChange={(e) => updateState({ supplierWeighbridge: parseFloat(e.target.value) || undefined } as any)}
              min="0"
              step="0.01"
            />
            <span className="text-xs text-gray-500">Tedarikçi kantarında ölçülen ağırlık</span>
          </div>

          <div className="space-y-2">
            <Label htmlFor="naturasWeighbridge">Naturas Kantar (kg)</Label>
            <Input
              id="naturasWeighbridge"
              type="number"
              placeholder="0.00"
              value={(wizardState as any).naturasWeighbridge || ""}
              onChange={(e) => updateState({ naturasWeighbridge: parseFloat(e.target.value) || undefined } as any)}
              min="0"
              step="0.01"
            />
            <span className="text-xs text-gray-500">Naturas kantarında ölçülen ağırlık</span>
          </div>
        </div>

        {/* Show difference if both values exist */}
        {(wizardState as any).supplierWeighbridge && (wizardState as any).naturasWeighbridge && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-blue-900">Kantar Ücreti:</span>
              <span className={`text-lg font-bold ${
                Math.abs((wizardState as any).supplierWeighbridge - (wizardState as any).naturasWeighbridge) > 50 
                  ? 'text-red-600' 
                  : 'text-green-600'
              }`}>
                {((wizardState as any).naturasWeighbridge - (wizardState as any).supplierWeighbridge).toFixed(2)} kg
              </span>
            </div>
            {Math.abs((wizardState as any).supplierWeighbridge - (wizardState as any).naturasWeighbridge) > 50 && (
              <p className="text-xs text-red-600 mt-1">⚠️ Kantar farkı 50 kg'dan fazla!</p>
            )}
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="notes">Notlar (Opsiyonel)</Label>
          <Textarea
            id="notes"
            placeholder="Sevkiyat ile ilgili ek notlar, özel talimatlar, kantar ücreti açıklaması..."
            value={wizardState.notes || ""}
            onChange={(e) => handleNotesChange(e.target.value)}
            rows={4}
          />
        </div>
      </div>

      {/* Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-900">
        <p>
          <strong>Not:</strong> Bu adım opsiyoneldir. Maliyet kalemleri ve ek bilgiler daha sonra da eklenebilir.
          Maliyet hesaplamaları otomatik olarak yapılır.
        </p>
      </div>
    </div>
  )
}
