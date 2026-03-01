"use client"

import React from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface InvoiceFieldsProps {
  invoiceTitle: string
  taxNumber: string
  taxOffice: string
  invoiceNumber: string
  shippingCost: string
  paymentStatus: boolean
  onInvoiceTitleChange: (value: string) => void
  onTaxNumberChange: (value: string) => void
  onTaxOfficeChange: (value: string) => void
  onInvoiceNumberChange: (value: string) => void
  onShippingCostChange: (value: string) => void
  onPaymentStatusChange: (value: boolean) => void
  errors?: {
    invoiceNumber?: string
    shippingCost?: string
  }
}

export default function InvoiceFields({
  invoiceTitle,
  taxNumber,
  taxOffice,
  invoiceNumber,
  shippingCost,
  paymentStatus,
  onInvoiceTitleChange,
  onTaxNumberChange,
  onTaxOfficeChange,
  onInvoiceNumberChange,
  onShippingCostChange,
  onPaymentStatusChange,
  errors
}: InvoiceFieldsProps) {
  const handleShippingCostChange = (value: string) => {
    // Allow only numbers and decimal point
    if (value === "" || /^\d*\.?\d{0,2}$/.test(value)) {
      onShippingCostChange(value)
    }
  }

  return (
    <div className="space-y-4 pt-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Invoice Title */}
        <div className="space-y-2">
          <Label htmlFor="invoiceTitle">Fatura Ünvanı</Label>
          <Input
            id="invoiceTitle"
            value={invoiceTitle}
            onChange={(e) => onInvoiceTitleChange(e.target.value)}
            placeholder="Fatura ünvanı giriniz..."
          />
        </div>

        {/* Tax Number */}
        <div className="space-y-2">
          <Label htmlFor="taxNumber">Vergi No</Label>
          <Input
            id="taxNumber"
            value={taxNumber}
            onChange={(e) => onTaxNumberChange(e.target.value)}
            placeholder="Vergi numarası giriniz..."
          />
        </div>

        {/* Tax Office */}
        <div className="space-y-2">
          <Label htmlFor="taxOffice">Vergi Dairesi</Label>
          <Input
            id="taxOffice"
            value={taxOffice}
            onChange={(e) => onTaxOfficeChange(e.target.value)}
            placeholder="Vergi dairesi giriniz..."
          />
        </div>

        {/* Invoice Number - Required */}
        <div className="space-y-2">
          <Label htmlFor="invoiceNumber">
            Fatura No <span className="text-red-500">*</span>
          </Label>
          <Input
            id="invoiceNumber"
            value={invoiceNumber}
            onChange={(e) => onInvoiceNumberChange(e.target.value)}
            placeholder="Fatura numarası giriniz..."
            className={errors?.invoiceNumber ? "border-red-500" : ""}
          />
          {errors?.invoiceNumber && (
            <p className="text-sm text-red-600 mt-1">{errors.invoiceNumber}</p>
          )}
        </div>

        {/* Shipping Cost */}
        <div className="space-y-2">
          <Label htmlFor="shippingCost">Nakliye Ücreti (₺)</Label>
          <Input
            id="shippingCost"
            type="text"
            value={shippingCost}
            onChange={(e) => handleShippingCostChange(e.target.value)}
            placeholder="0.00"
            className={errors?.shippingCost ? "border-red-500" : ""}
          />
          {errors?.shippingCost && (
            <p className="text-sm text-red-600 mt-1">{errors.shippingCost}</p>
          )}
        </div>

        {/* Payment Status */}
        <div className="space-y-2">
          <Label htmlFor="paymentStatus">Ödeme Durumu</Label>
          <Select
            value={paymentStatus ? "paid" : "unpaid"}
            onValueChange={(value) => onPaymentStatusChange(value === "paid")}
          >
            <SelectTrigger id="paymentStatus">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="paid">Ödendi</SelectItem>
              <SelectItem value="unpaid">Ödenmedi</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  )
}
