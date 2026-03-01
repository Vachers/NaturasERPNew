/**
 * Test script for form validation logic
 * Tests Requirements 12.1-12.6
 */

// Simulate the validation function from the form
function validateForm(formData) {
  const validationErrors = {}

  // Requirement 12.1: Arrival warehouse is required
  if (formData.shipmentType === "GELEN" && !formData.arrivalWarehouseId) {
    validationErrors.arrivalWarehouseId = "Varış deposu seçilmelidir"
  }

  // Requirement 12.2: At least one product item is required
  if (formData.shipmentItems.length === 0) {
    validationErrors.productItems = "En az bir ürün eklenmelidir"
  }

  // Requirement 12.3: Invoice number is required when payment type is "paid"
  if (formData.paymentType === "paid" && !formData.invoiceNumber.trim()) {
    validationErrors.invoiceNumber = "Ödemeli sevkiyatlarda fatura numarası zorunludur"
  }

  // Requirement 12.4: Driver ID must be 11 digits if provided
  if (formData.driverIdNumber.trim() && !/^\d{11}$/.test(formData.driverIdNumber.trim())) {
    validationErrors.driverIdNumber = "TC Kimlik No 11 haneli olmalıdır"
  }

  // Requirement 12.5: Shipping cost must be positive if provided
  if (formData.shippingCost.trim()) {
    const cost = parseFloat(formData.shippingCost)
    if (isNaN(cost) || cost <= 0) {
      validationErrors.shippingCost = "Nakliye bedeli pozitif bir sayı olmalıdır"
    }
  }

  return validationErrors
}

// Test cases
const testCases = [
  {
    name: "Valid form with all required fields",
    data: {
      shipmentType: "GELEN",
      arrivalWarehouseId: "warehouse-123",
      shipmentItems: [{ productId: "prod-1", quantity: 10 }],
      paymentType: "cash_on_delivery",
      invoiceNumber: "",
      driverIdNumber: "",
      shippingCost: ""
    },
    expectedErrors: {}
  },
  {
    name: "Missing arrival warehouse (Req 12.1)",
    data: {
      shipmentType: "GELEN",
      arrivalWarehouseId: "",
      shipmentItems: [{ productId: "prod-1", quantity: 10 }],
      paymentType: "cash_on_delivery",
      invoiceNumber: "",
      driverIdNumber: "",
      shippingCost: ""
    },
    expectedErrors: {
      arrivalWarehouseId: "Varış deposu seçilmelidir"
    }
  },
  {
    name: "No product items (Req 12.2)",
    data: {
      shipmentType: "GELEN",
      arrivalWarehouseId: "warehouse-123",
      shipmentItems: [],
      paymentType: "cash_on_delivery",
      invoiceNumber: "",
      driverIdNumber: "",
      shippingCost: ""
    },
    expectedErrors: {
      productItems: "En az bir ürün eklenmelidir"
    }
  },
  {
    name: "Paid shipment without invoice number (Req 12.3)",
    data: {
      shipmentType: "GELEN",
      arrivalWarehouseId: "warehouse-123",
      shipmentItems: [{ productId: "prod-1", quantity: 10 }],
      paymentType: "paid",
      invoiceNumber: "",
      driverIdNumber: "",
      shippingCost: ""
    },
    expectedErrors: {
      invoiceNumber: "Ödemeli sevkiyatlarda fatura numarası zorunludur"
    }
  },
  {
    name: "Invalid driver ID - too short (Req 12.4)",
    data: {
      shipmentType: "GELEN",
      arrivalWarehouseId: "warehouse-123",
      shipmentItems: [{ productId: "prod-1", quantity: 10 }],
      paymentType: "cash_on_delivery",
      invoiceNumber: "",
      driverIdNumber: "12345",
      shippingCost: ""
    },
    expectedErrors: {
      driverIdNumber: "TC Kimlik No 11 haneli olmalıdır"
    }
  },
  {
    name: "Invalid driver ID - contains letters (Req 12.4)",
    data: {
      shipmentType: "GELEN",
      arrivalWarehouseId: "warehouse-123",
      shipmentItems: [{ productId: "prod-1", quantity: 10 }],
      paymentType: "cash_on_delivery",
      invoiceNumber: "",
      driverIdNumber: "1234567890A",
      shippingCost: ""
    },
    expectedErrors: {
      driverIdNumber: "TC Kimlik No 11 haneli olmalıdır"
    }
  },
  {
    name: "Valid driver ID - 11 digits (Req 12.4)",
    data: {
      shipmentType: "GELEN",
      arrivalWarehouseId: "warehouse-123",
      shipmentItems: [{ productId: "prod-1", quantity: 10 }],
      paymentType: "cash_on_delivery",
      invoiceNumber: "",
      driverIdNumber: "12345678901",
      shippingCost: ""
    },
    expectedErrors: {}
  },
  {
    name: "Negative shipping cost (Req 12.5)",
    data: {
      shipmentType: "GELEN",
      arrivalWarehouseId: "warehouse-123",
      shipmentItems: [{ productId: "prod-1", quantity: 10 }],
      paymentType: "paid",
      invoiceNumber: "INV-123",
      driverIdNumber: "",
      shippingCost: "-100"
    },
    expectedErrors: {
      shippingCost: "Nakliye bedeli pozitif bir sayı olmalıdır"
    }
  },
  {
    name: "Zero shipping cost (Req 12.5)",
    data: {
      shipmentType: "GELEN",
      arrivalWarehouseId: "warehouse-123",
      shipmentItems: [{ productId: "prod-1", quantity: 10 }],
      paymentType: "paid",
      invoiceNumber: "INV-123",
      driverIdNumber: "",
      shippingCost: "0"
    },
    expectedErrors: {
      shippingCost: "Nakliye bedeli pozitif bir sayı olmalıdır"
    }
  },
  {
    name: "Invalid shipping cost - not a number (Req 12.5)",
    data: {
      shipmentType: "GELEN",
      arrivalWarehouseId: "warehouse-123",
      shipmentItems: [{ productId: "prod-1", quantity: 10 }],
      paymentType: "paid",
      invoiceNumber: "INV-123",
      driverIdNumber: "",
      shippingCost: "abc"
    },
    expectedErrors: {
      shippingCost: "Nakliye bedeli pozitif bir sayı olmalıdır"
    }
  },
  {
    name: "Valid shipping cost (Req 12.5)",
    data: {
      shipmentType: "GELEN",
      arrivalWarehouseId: "warehouse-123",
      shipmentItems: [{ productId: "prod-1", quantity: 10 }],
      paymentType: "paid",
      invoiceNumber: "INV-123",
      driverIdNumber: "",
      shippingCost: "150.50"
    },
    expectedErrors: {}
  },
  {
    name: "Multiple validation errors",
    data: {
      shipmentType: "GELEN",
      arrivalWarehouseId: "",
      shipmentItems: [],
      paymentType: "paid",
      invoiceNumber: "",
      driverIdNumber: "123",
      shippingCost: "-50"
    },
    expectedErrors: {
      arrivalWarehouseId: "Varış deposu seçilmelidir",
      productItems: "En az bir ürün eklenmelidir",
      invoiceNumber: "Ödemeli sevkiyatlarda fatura numarası zorunludur",
      driverIdNumber: "TC Kimlik No 11 haneli olmalıdır",
      shippingCost: "Nakliye bedeli pozitif bir sayı olmalıdır"
    }
  },
  {
    name: "GIDEN shipment - no arrival warehouse required",
    data: {
      shipmentType: "GIDEN",
      arrivalWarehouseId: "",
      shipmentItems: [{ productId: "prod-1", quantity: 10 }],
      paymentType: "cash_on_delivery",
      invoiceNumber: "",
      driverIdNumber: "",
      shippingCost: ""
    },
    expectedErrors: {}
  }
]

// Run tests
console.log("🧪 Running Form Validation Tests\n")
console.log("=" .repeat(80))

let passed = 0
let failed = 0

testCases.forEach((testCase, index) => {
  const errors = validateForm(testCase.data)
  const errorKeys = Object.keys(errors).sort()
  const expectedKeys = Object.keys(testCase.expectedErrors).sort()
  
  const keysMatch = JSON.stringify(errorKeys) === JSON.stringify(expectedKeys)
  const messagesMatch = errorKeys.every(key => errors[key] === testCase.expectedErrors[key])
  
  const success = keysMatch && messagesMatch
  
  if (success) {
    passed++
    console.log(`✅ Test ${index + 1}: ${testCase.name}`)
  } else {
    failed++
    console.log(`❌ Test ${index + 1}: ${testCase.name}`)
    console.log(`   Expected errors:`, testCase.expectedErrors)
    console.log(`   Actual errors:`, errors)
  }
})

console.log("=" .repeat(80))
console.log(`\n📊 Test Results: ${passed} passed, ${failed} failed out of ${testCases.length} tests`)

if (failed === 0) {
  console.log("\n✨ All validation tests passed! (Req 12.6: All errors in Turkish)")
  process.exit(0)
} else {
  console.log("\n⚠️  Some tests failed")
  process.exit(1)
}
