/**
 * Example Integration of InvoiceFields with PaymentSection
 * 
 * This file demonstrates how to integrate the InvoiceFields component
 * into the shipment form (src/app/dashboard/shipment/new/page.tsx)
 * 
 * Task 6.9: Add invoice information fields to PaymentSection
 */

import React, { useState } from "react"
import PaymentSection from "@/components/shipment/PaymentSection"
import InvoiceFields from "@/components/shipment/InvoiceFields"
import { toast } from "sonner"

// Example integration in the shipment form
function ShipmentFormWithInvoiceFields() {
  // Existing form state...
  const [shipmentType, setShipmentType] = useState<"GELEN" | "GIDEN">("GELEN")
  
  // Payment type state
  const [paymentType, setPaymentType] = useState<"paid" | "cash_on_delivery">("cash_on_delivery")
  
  // Invoice fields state
  const [invoiceTitle, setInvoiceTitle] = useState("")
  const [taxNumber, setTaxNumber] = useState("")
  const [taxOffice, setTaxOffice] = useState("")
  const [invoiceNumber, setInvoiceNumber] = useState("")
  const [shippingCost, setShippingCost] = useState("")
  const [paymentStatus, setPaymentStatus] = useState(false)
  
  // Validation errors
  const [invoiceErrors, setInvoiceErrors] = useState<{
    invoiceNumber?: string
    shippingCost?: string
  }>({})

  // Validation function
  const validateInvoiceFields = (): boolean => {
    const newErrors: { invoiceNumber?: string; shippingCost?: string } = {}
    
    // Invoice number is required when payment type is "paid"
    if (paymentType === "paid" && !invoiceNumber.trim()) {
      newErrors.invoiceNumber = "Fatura numarası zorunludur"
    }
    
    // Shipping cost must be positive if provided
    if (shippingCost && parseFloat(shippingCost) < 0) {
      newErrors.shippingCost = "Nakliye ücreti pozitif olmalıdır"
    }
    
    setInvoiceErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Form submission handler
  const handleSubmit = async (status: string) => {
    // Validate invoice fields if payment type is "paid"
    if (paymentType === "paid" && !validateInvoiceFields()) {
      toast.error("Lütfen zorunlu alanları doldurun")
      return
    }

    // Prepare shipment data
    const shipmentData = {
      type: shipmentType,
      // ... other existing fields
      
      // Payment information
      paymentType,
      
      // Include invoice fields only when payment type is "paid"
      ...(paymentType === "paid" && {
        invoiceTitle: invoiceTitle || null,
        taxNumber: taxNumber || null,
        taxOffice: taxOffice || null,
        invoiceNumber: invoiceNumber,
        shippingCost: shippingCost ? parseFloat(shippingCost) : null,
        paymentStatus: paymentStatus
      })
    }

    try {
      const res = await fetch("/api/shipments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(shipmentData)
      })
      
      const data = await res.json()
      
      if (data.success) {
        toast.success("Sevkiyat başarıyla oluşturuldu")
      } else {
        toast.error(data.error || "Hata oluştu")
      }
    } catch (error) {
      toast.error("Sunucu hatası")
    }
  }

  return (
    <div className="space-y-6">
      {/* Other form sections... */}
      
      {/* Payment Section with Invoice Fields */}
      <PaymentSection
        paymentType={paymentType}
        onPaymentTypeChange={setPaymentType}
      >
        <InvoiceFields
          invoiceTitle={invoiceTitle}
          taxNumber={taxNumber}
          taxOffice={taxOffice}
          invoiceNumber={invoiceNumber}
          shippingCost={shippingCost}
          paymentStatus={paymentStatus}
          onInvoiceTitleChange={setInvoiceTitle}
          onTaxNumberChange={setTaxNumber}
          onTaxOfficeChange={setTaxOffice}
          onInvoiceNumberChange={setInvoiceNumber}
          onShippingCostChange={setShippingCost}
          onPaymentStatusChange={setPaymentStatus}
          errors={invoiceErrors}
        />
      </PaymentSection>
      
      {/* Submit buttons... */}
    </div>
  )
}

/**
 * INTEGRATION STEPS:
 * 
 * 1. Add imports at the top of src/app/dashboard/shipment/new/page.tsx:
 *    import PaymentSection from "@/components/shipment/PaymentSection"
 *    import InvoiceFields from "@/components/shipment/InvoiceFields"
 * 
 * 2. Add state variables after existing state declarations:
 *    const [paymentType, setPaymentType] = useState<"paid" | "cash_on_delivery">("cash_on_delivery")
 *    const [invoiceTitle, setInvoiceTitle] = useState("")
 *    const [taxNumber, setTaxNumber] = useState("")
 *    const [taxOffice, setTaxOffice] = useState("")
 *    const [invoiceNumber, setInvoiceNumber] = useState("")
 *    const [shippingCost, setShippingCost] = useState("")
 *    const [paymentStatus, setPaymentStatus] = useState(false)
 *    const [invoiceErrors, setInvoiceErrors] = useState<{
 *      invoiceNumber?: string
 *      shippingCost?: string
 *    }>({})
 * 
 * 3. Add validation function before handleSubmit:
 *    const validateInvoiceFields = (): boolean => {
 *      const newErrors: { invoiceNumber?: string; shippingCost?: string } = {}
 *      if (paymentType === "paid" && !invoiceNumber.trim()) {
 *        newErrors.invoiceNumber = "Fatura numarası zorunludur"
 *      }
 *      if (shippingCost && parseFloat(shippingCost) < 0) {
 *        newErrors.shippingCost = "Nakliye ücreti pozitif olmalıdır"
 *      }
 *      setInvoiceErrors(newErrors)
 *      return Object.keys(newErrors).length === 0
 *    }
 * 
 * 4. Update handleSubmit to validate and include invoice fields:
 *    - Add validation check at the beginning
 *    - Include invoice fields in the request body when paymentType is "paid"
 * 
 * 5. Add the PaymentSection component in the form (after Products section):
 *    <PaymentSection
 *      paymentType={paymentType}
 *      onPaymentTypeChange={setPaymentType}
 *    >
 *      <InvoiceFields
 *        invoiceTitle={invoiceTitle}
 *        taxNumber={taxNumber}
 *        taxOffice={taxOffice}
 *        invoiceNumber={invoiceNumber}
 *        shippingCost={shippingCost}
 *        paymentStatus={paymentStatus}
 *        onInvoiceTitleChange={setInvoiceTitle}
 *        onTaxNumberChange={setTaxNumber}
 *        onTaxOfficeChange={setTaxOffice}
 *        onInvoiceNumberChange={setInvoiceNumber}
 *        onShippingCostChange={setShippingCost}
 *        onPaymentStatusChange={setPaymentStatus}
 *        errors={invoiceErrors}
 *      />
 *    </PaymentSection>
 */

export default ShipmentFormWithInvoiceFields
