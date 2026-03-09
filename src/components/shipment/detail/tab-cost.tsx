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
import { DollarSign, TrendingUp, TrendingDown, Loader2, AlertCircle } from "lucide-react"
import { toast } from "sonner"
import type { ShipmentDetail, CostSummary, CostDeviation } from "@/types/shipment"

/**
 * Cost Tab Component
 * Displays cost items list, total cost, per-unit cost, per-kg cost
 * Shows estimated vs actual cost deviation
 * 
 * Requirements: 5.2, 6.2, 6.3
 */

interface TabCostProps {
  shipment: ShipmentDetail
  editMode?: boolean
  onReload?: () => void
}

export default function TabCost({ shipment, editMode = false, onReload }: TabCostProps) {
  const [costSummary, setCostSummary] = useState<CostSummary | null>(null)
  const [costDeviation, setCostDeviation] = useState<CostDeviation | null>(null)
  const [loading, setLoading] = useState(true)

  /**
   * Fetch cost data from API
   */
  const fetchCostData = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/shipments/${shipment.id}/costs`)
      const data = await response.json()

      if (data.success) {
        if (data.summary) {
          setCostSummary(data.summary)
        }
        if (data.deviation) {
          setCostDeviation(data.deviation)
        }
      } else {
        console.error("Failed to fetch cost data:", data.error)
      }
    } catch (error) {
      console.error("Fetch cost error:", error)
      toast.error("Maliyet bilgileri yüklenirken hata oluştu")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCostData()
  }, [shipment.id])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
    }).format(amount)
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
          </div>
        </CardContent>
      </Card>
    )
  }

  const costs = shipment.costs || []

  if (costs.length === 0 && !costSummary) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center py-12 text-gray-500">
            <DollarSign className="h-12 w-12 mb-4 text-gray-400" />
            <p>Bu sevkiyat için maliyet bilgisi girilmemiş</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Cost Summary Cards */}
      <div className="grid grid-cols-3 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Toplam Maliyet</p>
                <p className="text-2xl font-bold">
                  {costSummary
                    ? formatCurrency(costSummary.totalCost)
                    : formatCurrency(shipment.cost || 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {costSummary && (
          <>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-green-100 rounded-lg">
                    <DollarSign className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Birim Başına Maliyet</p>
                    <p className="text-2xl font-bold">
                      {formatCurrency(costSummary.costPerUnit)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-purple-100 rounded-lg">
                    <DollarSign className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Kg Başına Maliyet</p>
                    <p className="text-2xl font-bold">
                      {formatCurrency(costSummary.costPerKg)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Cost Deviation */}
      {costDeviation && (
        <Card className={costDeviation.deviationPercentage > 0 ? "border-red-200" : "border-green-200"}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg">Maliyet Sapması</h3>
              <Badge
                className={
                  costDeviation.deviationPercentage > 0
                    ? "bg-red-100 text-red-800"
                    : "bg-green-100 text-green-800"
                }
              >
                {costDeviation.deviationPercentage > 0 ? (
                  <TrendingUp className="h-3 w-3 mr-1" />
                ) : (
                  <TrendingDown className="h-3 w-3 mr-1" />
                )}
                {Math.abs(costDeviation.deviationPercentage).toFixed(2)}%
              </Badge>
            </div>

            <div className="grid grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-gray-500">Tahmini Maliyet</p>
                <p className="text-xl font-bold mt-1">
                  {formatCurrency(costDeviation.estimatedCost)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Gerçekleşen Maliyet</p>
                <p className="text-xl font-bold mt-1">
                  {formatCurrency(costDeviation.actualCost)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Fark</p>
                <p
                  className={`text-xl font-bold mt-1 ${
                    costDeviation.difference > 0 ? "text-red-600" : "text-green-600"
                  }`}
                >
                  {costDeviation.difference > 0 ? "+" : ""}
                  {formatCurrency(costDeviation.difference)}
                </p>
              </div>
            </div>

            {Math.abs(costDeviation.deviationPercentage) > 10 && (
              <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-yellow-800">
                  Maliyet sapması %10'un üzerinde. Lütfen maliyet kalemlerini gözden geçirin.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Cost Items Table */}
      {costs.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <h3 className="font-semibold text-lg mb-4">Maliyet Kalemleri</h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Maliyet Türü</TableHead>
                  <TableHead>Açıklama</TableHead>
                  <TableHead className="text-right">Tutar</TableHead>
                  <TableHead>Para Birimi</TableHead>
                  <TableHead>Fatura No</TableHead>
                  <TableHead>Ödeme Durumu</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {costs.map((cost) => (
                  <TableRow key={cost.id}>
                    <TableCell className="font-medium">{cost.costType}</TableCell>
                    <TableCell>{cost.description || "-"}</TableCell>
                    <TableCell className="text-right font-medium">
                      {cost.amount.toLocaleString("tr-TR", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </TableCell>
                    <TableCell>{cost.currency}</TableCell>
                    <TableCell>
                      {cost.invoiceNumber ? (
                        <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                          {cost.invoiceNumber}
                        </code>
                      ) : (
                        "-"
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={cost.isPaid ? "default" : "outline"}
                        className={cost.isPaid ? "bg-green-500" : ""}
                      >
                        {cost.isPaid ? "Ödendi" : "Ödenmedi"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Cost Items Summary */}
            <div className="mt-6 pt-6 border-t">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-lg">Toplam</span>
                <span className="text-2xl font-bold">
                  {formatCurrency(costs.reduce((sum, cost) => sum + cost.amount, 0))}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Cost Breakdown by Type */}
      {costs.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <h3 className="font-semibold text-lg mb-4">Maliyet Dağılımı</h3>
            <div className="space-y-3">
              {Object.entries(
                costs.reduce((acc, cost) => {
                  acc[cost.costType] = (acc[cost.costType] || 0) + cost.amount
                  return acc
                }, {} as Record<string, number>)
              ).map(([type, amount]) => {
                const total = costs.reduce((sum, cost) => sum + cost.amount, 0)
                const percentage = (amount / total) * 100

                return (
                  <div key={type}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium">{type}</span>
                      <span className="text-sm font-medium">
                        {formatCurrency(amount)} ({percentage.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
