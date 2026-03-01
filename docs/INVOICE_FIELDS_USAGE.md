# Invoice Fields Component Usage

## Overview

The `InvoiceFields` component provides invoice information fields for the incoming shipment form. It should be used as children of the `PaymentSection` component and is displayed only when payment type is "paid".

## Component Location

- **Component**: `src/components/shipment/InvoiceFields.tsx`
- **Parent Component**: `src/components/shipment/PaymentSection.tsx`

## Fields Included

| Field | Turkish Label | Type | Required | Description |
|-------|--------------|------|----------|-------------|
| `invoiceTitle` | Fatura Ünvanı | Text | No | Invoice title/company name |
| `taxNumber` | Vergi No | Text | No | Tax identification number |
| `taxOffice` | Vergi Dairesi | Text | No | Tax office name |
| `invoiceNumber` | Fatura No | Text | **Yes** | Invoice number (required when payment type is "paid") |
| `shippingCost` | Nakliye Ücreti | Number | No | Shipping cost with 2 decimal places |
| `paymentStatus` | Ödeme Durumu | Select | No | Payment status (Ödendi/Ödenmedi) |

## Usage Example

```tsx
import PaymentSection from "@/components/shipment/PaymentSection"
import InvoiceFields from "@/components/shipment/InvoiceFields"

function ShipmentForm() {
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
  const [errors, setErrors] = useState<{
    invoiceNumber?: string
    shippingCost?: string
  }>({})

  return (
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
        errors={errors}
      />
    </PaymentSection>
  )
}
```

## Validation

When submitting the form, validate the invoice fields if payment type is "paid":

```tsx
const validateInvoiceFields = () => {
  const newErrors: { invoiceNumber?: string; shippingCost?: string } = {}
  
  // Invoice number is required when payment type is "paid"
  if (paymentType === "paid" && !invoiceNumber.trim()) {
    newErrors.invoiceNumber = "Fatura numarası zorunludur"
  }
  
  // Shipping cost must be positive if provided
  if (shippingCost && parseFloat(shippingCost) < 0) {
    newErrors.shippingCost = "Nakliye ücreti pozitif olmalıdır"
  }
  
  setErrors(newErrors)
  return Object.keys(newErrors).length === 0
}

const handleSubmit = async () => {
  if (paymentType === "paid" && !validateInvoiceFields()) {
    toast.error("Lütfen zorunlu alanları doldurun")
    return
  }
  
  // Submit form...
}
```

## API Integration

When submitting to the API, include invoice fields only when payment type is "paid":

```tsx
const shipmentData = {
  // ... other shipment fields
  paymentType,
  ...(paymentType === "paid" && {
    invoiceTitle: invoiceTitle || null,
    taxNumber: taxNumber || null,
    taxOffice: taxOffice || null,
    invoiceNumber: invoiceNumber,
    shippingCost: shippingCost ? parseFloat(shippingCost) : null,
    paymentStatus: paymentStatus
  })
}
```

## Features

### Currency Formatting
The shipping cost field automatically formats input to allow only:
- Numbers (0-9)
- One decimal point
- Maximum 2 decimal places

### Payment Status Toggle
The payment status is a dropdown with two options:
- **Ödendi** (Paid) - `true`
- **Ödenmedi** (Unpaid) - `false`

### Conditional Display
The invoice fields are automatically hidden/shown by the `PaymentSection` component based on the payment type:
- **Paid (Peşin)**: Invoice fields are visible
- **Cash on Delivery (Kapıda Ödeme)**: Invoice fields are hidden

### Error Display
Validation errors are displayed inline below the relevant field in red text.

## Requirements Satisfied

This component satisfies the following requirements from Task 6.9:

✅ Add invoice_title, tax_number, tax_office, invoice_number fields  
✅ Add shipping_cost (numeric input with currency formatting)  
✅ Add payment_status toggle (Paid vs Unpaid)  
✅ Mark invoice_number as required when payment type is Paid  
✅ Turkish labels for all fields  
✅ Use existing UI components (Input, Label, Select)  
✅ Shipping cost accepts decimal numbers with 2 decimal places  
✅ Payment status is a Select dropdown  
✅ Invoice number is marked as required  
✅ All other invoice fields are optional  

## Next Steps

To integrate this component into the shipment form:

1. Import both `PaymentSection` and `InvoiceFields` components
2. Add state variables for all invoice fields
3. Add the `PaymentSection` component to the form
4. Pass `InvoiceFields` as children to `PaymentSection`
5. Add validation logic for invoice fields when payment type is "paid"
6. Include invoice fields in the API request when submitting
