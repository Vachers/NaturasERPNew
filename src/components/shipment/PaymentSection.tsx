"use client"

import React from "react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"

interface PaymentSectionProps {
  paymentType: "paid" | "cash_on_delivery"
  onPaymentTypeChange: (type: "paid" | "cash_on_delivery") => void
  children?: React.ReactNode
}

export default function PaymentSection({
  paymentType,
  onPaymentTypeChange,
  children
}: PaymentSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Ödeme Bilgileri</CardTitle>
        <CardDescription>Ödeme türünü seçin</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Payment Type Toggle */}
        <div className="space-y-2">
          <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
            Ödeme Türü
          </label>
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => onPaymentTypeChange("cash_on_delivery")}
              className={`flex-1 p-4 border-2 rounded-lg transition-all duration-300 ${
                paymentType === "cash_on_delivery"
                  ? "border-green-500 bg-green-50 dark:bg-green-950"
                  : "border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600"
              }`}
            >
              <div className="font-medium">Kapıda Ödeme</div>
            </button>
            <button
              type="button"
              onClick={() => onPaymentTypeChange("paid")}
              className={`flex-1 p-4 border-2 rounded-lg transition-all duration-300 ${
                paymentType === "paid"
                  ? "border-green-500 bg-green-50 dark:bg-green-950"
                  : "border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600"
              }`}
            >
              <div className="font-medium">Peşin</div>
            </button>
          </div>
        </div>

        {/* Conditional Invoice Fields */}
        <div
          className={`overflow-hidden transition-all duration-300 ${
            paymentType === "paid"
              ? "max-h-[2000px] opacity-100"
              : "max-h-0 opacity-0"
          }`}
        >
          {paymentType === "paid" && children}
        </div>
      </CardContent>
    </Card>
  )
}
