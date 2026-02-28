"use client"

import React, { useState, useEffect, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { 
  Warehouse, ArrowLeft, RefreshCw, Search, Package, 
  TrendingUp, TrendingDown, AlertTriangle, Loader2, Box
} from "lucide-react"
import { toast } from "sonner"

interface StockItem {
  id: string
  productId: string
  warehouseId: string
  quantity: number
  minLevel: number | null
  maxLevel: number | null
  unit: string
  location: string | null
  productCode: string
  productName: string
  productUnit: string
  category: string | null
  categoryName: string | null
}

interface WarehouseInfo {
  id: string
  name: string
  code: string
  address: string
  capacity: number
  description: string
}

export default function WarehouseDetailPage() {
  const params = useParams()
  const router = useRouter()
  const warehouseId = params.id as string

  const [warehouse, setWarehouse] = useState<WarehouseInfo | null>(null)
  const [stocks, setStocks] = useState<StockItem[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  const loadWarehouse = useCallback(async () => {
    try {
      const res = await fetch(`/api/definitions/warehouses`)
      const data = await res.json()
      if (data.success) {
        const wh = data.data.find((w: any) => w.id === warehouseId)
        if (wh) setWarehouse(wh)
      }
    } catch {
      toast.error("Depo bilgisi yüklenemedi")
    }
  }, [warehouseId])

  const loadStocks = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/warehouses/${warehouseId}/stocks`)
      const data = await res.json()
      if (data.success) {
        setStocks(data.data || [])
      } else {
        toast.error(data.error || "Stok verileri yüklenemedi")
      }
    } catch {
      toast.error("Stok verileri yüklenemedi")
    } finally {
      setLoading(false)
    }
  }, [warehouseId])

  useEffect(() => {
    loadWarehouse()
    loadStocks()
  }, [loadWarehouse, loadStocks])

  const filteredStocks = stocks.filter(s => 
    search === "" || 
    s.productName.toLowerCase().includes(search.toLowerCase()) ||
    s.productCode.toLowerCase().includes(search.toLowerCase()) ||
    (s.categoryName && s.categoryName.toLowerCase().includes(search.toLowerCase()))
  )

  const totalQuantity = stocks.reduce((sum, s) => sum + s.quantity, 0)
  const lowStockCount = stocks.filter(s => s.minLevel != null && s.quantity <= s.minLevel).length
  const outOfStockCount = stocks.filter(s => s.quantity === 0).length

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <Warehouse className="h-6 w-6 text-green-600" />
              <h1 className="text-2xl font-semibold">{warehouse?.name || "Depo Detayı"}</h1>
            </div>
            {warehouse && (
              <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                {warehouse.code && <span>Kod: {warehouse.code}</span>}
                {warehouse.address && <span>• {warehouse.address}</span>}
              </div>
            )}
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={loadStocks} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-1 ${loading ? "animate-spin" : ""}`} />
          Yenile
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Toplam Ürün</p>
                <p className="text-2xl font-semibold">{stocks.length}</p>
              </div>
              <Package className="h-8 w-8 text-blue-500 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Toplam Miktar</p>
                <p className="text-2xl font-semibold">{totalQuantity.toLocaleString("tr-TR")}</p>
              </div>
              <Box className="h-8 w-8 text-green-500 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Düşük Stok</p>
                <p className="text-2xl font-semibold text-red-600">{lowStockCount}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-gray-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Stokta Yok</p>
                <p className="text-2xl font-semibold text-gray-600">{outOfStockCount}</p>
              </div>
              <TrendingDown className="h-8 w-8 text-gray-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stock Table */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle>Stok Dağılımı</CardTitle>
            <div className="relative w-[300px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input 
                placeholder="Ürün ara..." 
                value={search} 
                onChange={e => setSearch(e.target.value)} 
                className="pl-9" 
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-green-600" />
            </div>
          ) : filteredStocks.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Package className="h-12 w-12 mx-auto mb-3" />
              <p>{search ? "Ürün bulunamadı" : "Bu depoda henüz stok bulunmuyor"}</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ürün Kodu</TableHead>
                  <TableHead>Ürün Adı</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead className="text-right">Miktar</TableHead>
                  <TableHead className="text-right">Min</TableHead>
                  <TableHead className="text-right">Maks</TableHead>
                  <TableHead>Konum</TableHead>
                  <TableHead className="text-center">Durum</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStocks.map(s => {
                  const isLow = s.minLevel != null && s.quantity <= s.minLevel
                  const isOut = s.quantity === 0
                  
                  return (
                    <TableRow key={s.id} className="hover:bg-muted/50">
                      <TableCell>
                        <span className="font-mono text-sm font-medium text-primary">
                          {s.productCode}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{s.productName}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {s.categoryName ? (
                          <Badge variant="outline">{s.categoryName}</Badge>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <span className={`font-semibold tabular-nums ${isLow ? "text-red-600" : ""}`}>
                          {s.quantity.toLocaleString("tr-TR")} {s.productUnit}
                        </span>
                      </TableCell>
                      <TableCell className="text-right text-sm text-gray-500">
                        {s.minLevel != null ? s.minLevel.toLocaleString("tr-TR") : "-"}
                      </TableCell>
                      <TableCell className="text-right text-sm text-gray-500">
                        {s.maxLevel != null ? s.maxLevel.toLocaleString("tr-TR") : "-"}
                      </TableCell>
                      <TableCell className="text-sm">
                        {s.location || "-"}
                      </TableCell>
                      <TableCell className="text-center">
                        {isOut ? (
                          <Badge variant="secondary" className="bg-gray-100 text-gray-700 text-xs">
                            Stokta Yok
                          </Badge>
                        ) : isLow ? (
                          <Badge variant="secondary" className="bg-red-100 text-red-700 text-xs">
                            <AlertTriangle className="h-3 w-3 mr-1" />
                            Düşük
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="bg-green-100 text-green-700 text-xs">
                            Normal
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
