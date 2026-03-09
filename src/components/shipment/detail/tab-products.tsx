"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Package, AlertCircle, CheckCircle } from "lucide-react"
import type { ShipmentDetail, StockAvailability } from "@/types/shipment"

/**
 * Products Tab Component
 * Displays product list with quantity, unit, price, stock status
 * Shows available stock, reserved stock, and total stock info
 * 
 * Requirements: 5.2, 14.4
 */

interface TabProductsProps {
  shipment: ShipmentDetail
  editMode?: boolean
  onReload?: () => void
}

interface ProductWithStock {
  id: string
  productId: string
  productName?: string
  quantity: number
  unit: string
  stockInfo?: StockAvailability
  loading: boolean
}

export default function TabProducts({ shipment, editMode = false, onReload }: TabProductsProps) {
  const [productsWithStock, setProductsWithStock] = useState<ProductWithStock[]>([])

  /**
   * Fetch stock information for each product
   */
  useEffect(() => {
    const fetchStockInfo = async () => {
      // Initialize products with loading state
      const initialProducts: ProductWithStock[] = shipment.items.map((item) => ({
        ...item,
        loading: true,
      }))
      setProductsWithStock(initialProducts)

      // Fetch stock info for each product
      const updatedProducts = await Promise.all(
        shipment.items.map(async (item) => {
          try {
            // Only fetch stock for outgoing shipments
            if (shipment.type === "GIDEN") {
              const response = await fetch(
                `/api/stock/availability?productId=${item.productId}`
              )
              const data = await response.json()

              if (data.success && data.data) {
                return {
                  ...item,
                  stockInfo: data.data,
                  loading: false,
                }
              }
            }

            return {
              ...item,
              loading: false,
            }
          } catch (error) {
            console.error(`Stock fetch error for product ${item.productId}:`, error)
            return {
              ...item,
              loading: false,
            }
          }
        })
      )

      setProductsWithStock(updatedProducts)
    }

    if (shipment.items.length > 0) {
      fetchStockInfo()
    }
  }, [shipment.items, shipment.type])

  /**
   * Check if product has sufficient stock
   */
  const hasSufficientStock = (product: ProductWithStock): boolean => {
    if (!product.stockInfo) return true
    return product.stockInfo.availableStock >= product.quantity
  }

  /**
   * Get stock status badge
   */
  const getStockStatusBadge = (product: ProductWithStock) => {
    if (shipment.type === "GELEN") {
      return null // No stock check for incoming shipments
    }

    if (product.loading) {
      return <Badge variant="outline">Yükleniyor...</Badge>
    }

    if (!product.stockInfo) {
      return <Badge variant="outline">Stok bilgisi yok</Badge>
    }

    const sufficient = hasSufficientStock(product)

    return sufficient ? (
      <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
        <CheckCircle className="h-3 w-3 mr-1" />
        Yeterli
      </Badge>
    ) : (
      <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
        <AlertCircle className="h-3 w-3 mr-1" />
        Yetersiz
      </Badge>
    )
  }

  if (shipment.items.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center py-12 text-gray-500">
            <Package className="h-12 w-12 mb-4 text-gray-400" />
            <p>Bu sevkiyatta ürün bulunmuyor</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Products Table */}
      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ürün</TableHead>
                <TableHead className="text-right">Miktar</TableHead>
                <TableHead>Birim</TableHead>
                {shipment.type === "GIDEN" && (
                  <>
                    <TableHead className="text-right">Mevcut Stok</TableHead>
                    <TableHead className="text-right">Rezerve</TableHead>
                    <TableHead className="text-right">Kullanılabilir</TableHead>
                    <TableHead>Durum</TableHead>
                  </>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {productsWithStock.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{product.productName || product.productId}</p>
                      <p className="text-xs text-gray-500">ID: {product.productId}</p>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {product.quantity.toLocaleString("tr-TR")}
                  </TableCell>
                  <TableCell>{product.unit}</TableCell>
                  {shipment.type === "GIDEN" && (
                    <>
                      <TableCell className="text-right">
                        {product.loading ? (
                          <span className="text-gray-400">...</span>
                        ) : product.stockInfo ? (
                          product.stockInfo.totalStock.toLocaleString("tr-TR")
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {product.loading ? (
                          <span className="text-gray-400">...</span>
                        ) : product.stockInfo ? (
                          product.stockInfo.reservedStock.toLocaleString("tr-TR")
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {product.loading ? (
                          <span className="text-gray-400">...</span>
                        ) : product.stockInfo ? (
                          <span
                            className={
                              hasSufficientStock(product)
                                ? "text-green-600 font-medium"
                                : "text-red-600 font-medium"
                            }
                          >
                            {product.stockInfo.availableStock.toLocaleString("tr-TR")}
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell>{getStockStatusBadge(product)}</TableCell>
                    </>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Stock Reservations */}
      {shipment.reservations && shipment.reservations.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <h3 className="font-semibold mb-4">Stok Rezervasyonları</h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ürün</TableHead>
                  <TableHead>Depo</TableHead>
                  <TableHead className="text-right">Miktar</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead>Rezervasyon Tarihi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shipment.reservations.map((reservation) => (
                  <TableRow key={reservation.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">
                          {reservation.productName || reservation.productId}
                        </p>
                        <p className="text-xs text-gray-500">ID: {reservation.productId}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      {reservation.warehouseName || reservation.warehouseId}
                    </TableCell>
                    <TableCell className="text-right">
                      {reservation.quantity.toLocaleString("tr-TR")} {reservation.unit}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={reservation.status === "ACTIVE" ? "default" : "outline"}
                      >
                        {reservation.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(reservation.reservedAt).toLocaleDateString("tr-TR", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Summary */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-500">Toplam Ürün Çeşidi</p>
              <p className="text-2xl font-bold mt-1">{shipment.items.length}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Toplam Miktar</p>
              <p className="text-2xl font-bold mt-1">
                {shipment.items
                  .reduce((sum, item) => sum + item.quantity, 0)
                  .toLocaleString("tr-TR")}
              </p>
            </div>
            {shipment.weight && (
              <div>
                <p className="text-sm text-gray-500">Toplam Ağırlık</p>
                <p className="text-2xl font-bold mt-1">
                  {shipment.weight.toLocaleString("tr-TR")} kg
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
