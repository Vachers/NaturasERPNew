"use client"

import React from "react"
import { useRouter } from "next/navigation"
import ShipmentWizard from "@/components/shipment/wizard/shipment-wizard"

/**
 * New Shipment Page
 * Uses the 5-step wizard component for creating shipments
 * Requirements: 1.1
 */
export default function NewShipmentPage() {
  const router = useRouter()

  const handleCancel = () => {
    router.push("/dashboard/shipment")
  }

  return (
    <div className="container mx-auto py-6 px-4 max-w-6xl">
      <ShipmentWizard onCancel={handleCancel} />
    </div>
  )
}
