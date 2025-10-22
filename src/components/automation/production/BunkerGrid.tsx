"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Package, Settings } from "lucide-react"

interface Product {
  id: string
  code: string
  name: string
  unit: string
  stock?: number
}

interface BunkerStatus {
  product?: Product
  isActive: boolean
}

interface BunkerGridProps {
  selectedProducts: {
    bunker1?: Product
    bunker2?: Product
    bunker3?: Product
    bunker4?: Product
  }
  bunkerStatuses: {
    bunker1: BunkerStatus
    bunker2: BunkerStatus
    bunker3: BunkerStatus
    bunker4: BunkerStatus
  }
  availableProducts: Product[]
  onProductSelect: (bunkerNumber: number, product: Product | null) => void
  onBunkerStatusChange: (bunkerNumber: number, isActive: boolean) => void
}

export function BunkerGrid({
  selectedProducts,
  bunkerStatuses,
  availableProducts,
  onProductSelect,
  onBunkerStatusChange
}: BunkerGridProps) {

  const bunkers = [
    {
      number: 1,
      name: "BUNKER-1",
      color: "blue",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
      textColor: "text-blue-700",
      product: selectedProducts.bunker1,
      status: bunkerStatuses.bunker1
    },
    {
      number: 2,
      name: "BUNKER-2", 
      color: "green",
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
      textColor: "text-green-700",
      product: selectedProducts.bunker2,
      status: bunkerStatuses.bunker2
    },
    {
      number: 3,
      name: "BUNKER-3",
      color: "yellow",
      bgColor: "bg-yellow-50",
      borderColor: "border-yellow-200", 
      textColor: "text-yellow-700",
      product: selectedProducts.bunker3,
      status: bunkerStatuses.bunker3
    },
    {
      number: 4,
      name: "BUNKER-4",
      color: "red",
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
      textColor: "text-red-700",
      product: selectedProducts.bunker4,
      status: bunkerStatuses.bunker4
    }
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {bunkers.map((bunker) => (
        <div key={bunker.number} className={`p-4 rounded-lg border-2 ${bunker.bgColor} ${bunker.borderColor}`}>
          <div className="space-y-3">
            {/* Bunker Header */}
            <div className="flex items-center justify-between">
              <div className={`font-semibold text-sm ${bunker.textColor}`}>
                {bunker.name}
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onBunkerStatusChange(bunker.number, !bunker.status.isActive)}
                className={`h-6 text-xs ${
                  bunker.status.isActive
                    ? 'bg-green-100 text-green-700 border-green-300'
                    : 'bg-gray-100 text-gray-500 border-gray-300'
                }`}
              >
                {bunker.status.isActive ? 'Aktif' : 'Deaktif'}
              </Button>
            </div>

            {/* Product Selection */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-gray-700">
                Ürün İsmi
              </label>
              <Select
                value={bunker.product?.id || ""}
                onValueChange={(value) => {
                  if (value === "") {
                    onProductSelect(bunker.number, null)
                  } else {
                    const product = availableProducts.find(p => p.id === value)
                    onProductSelect(bunker.number, product || null)
                  }
                }}
                disabled={!bunker.status.isActive}
              >
                <SelectTrigger className="h-8 text-xs bg-white">
                  <SelectValue placeholder="Ürün seçiniz" />
                </SelectTrigger>
                <SelectContent>
                  {availableProducts.map((product) => (
                    <SelectItem key={product.id} value={product.id}>
                      <div className="flex flex-col">
                        <span className="font-medium">{product.name}</span>
                        <span className="text-xs text-gray-500">
                          {product.code} • Stok: {product.stock || 0} {product.unit}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Product Info */}
            {bunker.product && (
              <div className="pt-2 border-t border-gray-200">
                <div className="text-xs text-gray-600 space-y-1">
                  <div className="flex justify-between">
                    <span>Kod:</span>
                    <span className="font-medium">{bunker.product.code}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Stok:</span>
                    <span className="font-medium">{bunker.product.stock || 0} {bunker.product.unit}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Empty State */}
            {!bunker.product && bunker.status.isActive && (
              <div className="pt-2 border-t border-gray-200">
                <div className="text-center py-2">
                  <Package className="h-6 w-6 mx-auto text-gray-400 mb-1" />
                  <p className="text-xs text-gray-500">Ürün seçilmedi</p>
                </div>
              </div>
            )}

            {/* Deactive State */}
            {!bunker.status.isActive && (
              <div className="pt-2 border-t border-gray-200">
                <div className="text-center py-2">
                  <div className="text-xs text-gray-400 bg-gray-100 rounded px-2 py-1">
                    Bunker deaktif
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}