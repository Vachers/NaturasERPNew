"use client"

import React, { useState, useEffect } from "react"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Trash2, AlertCircle, Package } from "lucide-react"
import type { WizardState } from "./shipment-wizard"

interface StepProductsProps {
  wizardState: WizardState
  updateState: (updates: Partial<WizardState>) => void
}

interface Product {
  id: string
  name: string
  code: string
  unit: string
  currentStock: number
  warehouseLocation?: string
  unitPrice: number
}

/**
 * Step 2: Product Addition
 * Allows user to add products with real-time stock information
 * Shows insufficient stock warnings for outgoing shipments
 * Requirements: 1.2, 1.3
 */
export default function StepProducts({ wizardState, updateState }: StepProductsProps) {
  const [products, setProducts] = useState<Product[]>([])
  const [selectedProductId, setSelectedProductId] = useState("")
  const [quantity, setQuantity] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [loadingProducts, setLoadingProducts] = useState(false)
  const [productsError, setProductsError] = useState<string | null>(null)

  // Component mount log
  useEffect(() => {
    console.log('StepProducts component mounted')
    return () => console.log('StepProducts component unmounted')
  }, [])

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      setLoadingProducts(true)
      setProductsError(null)
      try {
        console.log('Fetching products from API...')
        const response = await fetch("/api/definitions/products?limit=200")
        console.log('Response status:', response.status)
        
        const data = await response.json()
        console.log('API Response:', data)
        
        if (data.success && data.data) {
          console.log(`Found ${data.data.length} products`)
          // Filter out products with empty or invalid IDs
          const validProducts = data.data.filter((p: any) => p.id && p.id.trim() !== '')
          console.log(`Valid products after filtering: ${validProducts.length}`)
          
          setProducts(validProducts.map((p: any) => ({
            id: p.id,
            name: p.name,
            code: p.code || "",
            unit: p.unit || "ADET",
            currentStock: p.currentStock || 0,
            warehouseLocation: p.warehouseLocation,
            unitPrice: p.unitPrice || 0,
          })))
        } else {
          console.error('API returned error:', data.error)
          setProductsError(data.error || 'Ürünler yüklenemedi')
        }
      } catch (error) {
        console.error("Failed to fetch products:", error)
        setProductsError('Ürünler yüklenirken bir hata oluştu')
      } finally {
        setLoadingProducts(false)
      }
    }

    fetchProducts()
  }, [])

  const handleAddProduct = () => {
    if (!selectedProductId || !quantity || parseFloat(quantity) <= 0) {
      return
    }

    const product = products.find(p => p.id === selectedProductId)
    if (!product) return

    const newItem = {
      id: `${Date.now()}-${Math.random()}`,
      productId: product.id,
      productName: product.name,
      quantity: parseFloat(quantity),
      unit: product.unit,
      weight: 0,
      unitPrice: product.unitPrice || 0,
      hasVat: false,
      vatRate: 0,
      vatAmount: 0,
      totalWithVat: (product.unitPrice || 0) * parseFloat(quantity),
      notes: "",
    }

    updateState({
      items: [...wizardState.items, newItem]
    })

    // Reset form
    setSelectedProductId("")
    setQuantity("")
  }

  const handleRemoveProduct = (itemId: string) => {
    updateState({
      items: wizardState.items.filter(item => item.id !== itemId)
    })
  }

  const handleQuantityChange = (itemId: string, newQuantity: string) => {
    const qty = parseFloat(newQuantity)
    if (isNaN(qty) || qty < 0) return

    updateState({
      items: wizardState.items.map(item =>
        item.id === itemId ? { ...item, quantity: qty } : item
      )
    })
  }

  const handlePriceChange = (itemId: string, newPrice: string) => {
    const price = parseFloat(newPrice)
    if (isNaN(price) || price < 0) return

    updateState({
      items: wizardState.items.map(item => {
        if (item.id === itemId) {
          const subtotal = price * item.quantity
          const vatAmount = item.hasVat ? (subtotal * item.vatRate) / 100 : 0
          return { 
            ...item, 
            unitPrice: price,
            vatAmount,
            totalWithVat: subtotal + vatAmount
          }
        }
        return item
      })
    })
  }

  const handleVatToggle = (itemId: string, hasVat: boolean) => {
    updateState({
      items: wizardState.items.map(item => {
        if (item.id === itemId) {
          const subtotal = item.unitPrice * item.quantity
          const vatAmount = hasVat ? (subtotal * (item.vatRate || 20)) / 100 : 0
          return {
            ...item,
            hasVat,
            vatRate: hasVat ? (item.vatRate || 20) : 0,
            vatAmount,
            totalWithVat: subtotal + vatAmount
          }
        }
        return item
      })
    })
  }

  const handleVatRateChange = (itemId: string, vatRate: number) => {
    updateState({
      items: wizardState.items.map(item => {
        if (item.id === itemId) {
          const subtotal = item.unitPrice * item.quantity
          const vatAmount = (subtotal * vatRate) / 100
          return {
            ...item,
            vatRate,
            vatAmount,
            totalWithVat: subtotal + vatAmount
          }
        }
        return item
      })
    })
  }

  const getStockInfo = (productId: string) => {
    const product = products.find(p => p.id === productId)
    return product || null
  }

  const isInsufficientStock = (item: typeof wizardState.items[0]) => {
    if (wizardState.type !== "GIDEN") return false
    
    const product = getStockInfo(item.productId)
    if (!product) return false
    
    return item.quantity > product.currentStock
  }

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.code.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Error Alert */}
      {productsError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {productsError}. Lütfen <a href="/dashboard/definitions/products" target="_blank" className="underline">ürün tanımları sayfasını</a> kontrol edin.
          </AlertDescription>
        </Alert>
      )}

      {/* Product Addition Form */}
      <div className="border rounded-lg p-4 space-y-4 bg-gray-50">
        <h3 className="font-semibold flex items-center gap-2">
          <Plus className="h-5 w-5" />
          Ürün Ekle
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Product Search/Select */}
          <div className="md:col-span-2 space-y-2">
            <Label>Ürün *</Label>
            <Input
              placeholder="Ürün ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="mb-2"
            />
            <Select
              value={selectedProductId}
              onValueChange={setSelectedProductId}
              disabled={loadingProducts}
            >
              <SelectTrigger>
                <SelectValue placeholder={loadingProducts ? "Yükleniyor..." : "Ürün seçin"} />
              </SelectTrigger>
              <SelectContent>
                {loadingProducts ? (
                  <div className="p-2 text-sm text-gray-500 text-center">
                    Ürünler yükleniyor...
                  </div>
                ) : filteredProducts.length === 0 ? (
                  <div className="p-4 text-sm text-center space-y-2">
                    <p className="text-gray-500">
                      {searchTerm ? "Arama sonucu bulunamadı" : "Sistemde ürün bulunamadı"}
                    </p>
                    {!searchTerm && (
                      <a 
                        href="/dashboard/definitions/products" 
                        target="_blank"
                        className="text-blue-600 hover:underline text-xs block"
                      >
                        Ürün tanımları sayfasına git →
                      </a>
                    )}
                  </div>
                ) : (
                  filteredProducts.map((product) => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name} ({product.code}) - Stok: {product.currentStock} {product.unit}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Quantity */}
          <div className="space-y-2">
            <Label>Miktar *</Label>
            <Input
              type="number"
              placeholder="Miktar"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              min="0"
              step="0.01"
            />
          </div>
        </div>

        {/* Stock Info Display */}
        {selectedProductId && (
          <div className="bg-white border rounded p-3 text-sm">
            {(() => {
              const product = getStockInfo(selectedProductId)
              if (!product) return null
              
              return (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <span className="text-gray-500">Mevcut Stok:</span>
                    <div className="font-semibold">{product.currentStock} {product.unit}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Birim Fiyat:</span>
                    <div className="font-semibold">{product.unitPrice.toFixed(2)} ₺</div>
                    <span className="text-xs text-gray-400">(Varsayılan, düzenlenebilir)</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Depo Konumu:</span>
                    <div className="font-semibold">{product.warehouseLocation || "Belirtilmemiş"}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Birim:</span>
                    <div className="font-semibold">{product.unit}</div>
                  </div>
                </div>
              )
            })()}
          </div>
        )}

        <Button onClick={handleAddProduct} className="w-full" disabled={!selectedProductId || !quantity}>
          <Plus className="h-4 w-4 mr-2" />
          Ürünü Ekle
        </Button>
      </div>

      {/* Added Products Table */}
      {wizardState.items.length > 0 ? (
        <div className="space-y-3">
          <h3 className="font-semibold flex items-center gap-2">
            <Package className="h-5 w-5" />
            Eklenen Ürünler ({wizardState.items.length})
          </h3>
          
          <div className="border rounded-lg overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ürün</TableHead>
                  <TableHead className="w-24">Miktar</TableHead>
                  <TableHead className="w-20">Birim</TableHead>
                  <TableHead className="w-28">Birim Fiyat</TableHead>
                  <TableHead className="w-28">Ara Toplam</TableHead>
                  <TableHead className="w-20 text-center">KDV</TableHead>
                  <TableHead className="w-24">KDV Oranı</TableHead>
                  <TableHead className="w-28">KDV Tutarı</TableHead>
                  <TableHead className="w-32">Genel Toplam</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {wizardState.items.map((item) => {
                  const stockInfo = getStockInfo(item.productId)
                  const insufficient = isInsufficientStock(item)
                  const subtotal = item.quantity * item.unitPrice
                  
                  return (
                    <TableRow 
                      key={item.id}
                      className={insufficient ? "bg-red-50 border-red-200" : ""}
                    >
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {insufficient && (
                            <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0" />
                          )}
                          <div>
                            <span className={insufficient ? "text-red-900 font-medium" : ""}>
                              {item.productName}
                            </span>
                            {stockInfo && (
                              <div className="text-xs text-gray-500">
                                Stok: {stockInfo.currentStock} {item.unit}
                              </div>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                          className="w-full"
                          min="0"
                          step="0.01"
                        />
                      </TableCell>
                      <TableCell>{item.unit}</TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          value={item.unitPrice}
                          onChange={(e) => handlePriceChange(item.id, e.target.value)}
                          className="w-full"
                          min="0"
                          step="0.01"
                        />
                      </TableCell>
                      <TableCell className="font-medium">
                        {subtotal.toFixed(2)} ₺
                      </TableCell>
                      <TableCell className="text-center">
                        <Checkbox
                          checked={item.hasVat}
                          onCheckedChange={(checked) => handleVatToggle(item.id, checked as boolean)}
                        />
                      </TableCell>
                      <TableCell>
                        {item.hasVat && (
                          <Select
                            value={item.vatRate.toString()}
                            onValueChange={(value) => handleVatRateChange(item.id, parseInt(value))}
                          >
                            <SelectTrigger className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1">%1</SelectItem>
                              <SelectItem value="10">%10</SelectItem>
                              <SelectItem value="20">%20</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      </TableCell>
                      <TableCell className="text-blue-600 font-medium">
                        {item.hasVat ? `${item.vatAmount.toFixed(2)} ₺` : '-'}
                      </TableCell>
                      <TableCell className="font-bold text-green-700">
                        {item.totalWithVat.toFixed(2)} ₺
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveProduct(item.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          {/* Insufficient Stock Warning */}
          {wizardState.type === "GIDEN" && wizardState.items.some(isInsufficientStock) && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Yetersiz Stok Uyarısı:</strong> Kırmızı işaretli ürünlerde mevcut stoktan fazla miktar girilmiştir.
                Lütfen miktarları kontrol edin.
              </AlertDescription>
            </Alert>
          )}

          {/* Summary */}
          <div className="bg-gray-50 border rounded-lg p-4">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Toplam Ürün:</span>
                <div className="font-semibold text-lg">{wizardState.items.length}</div>
              </div>
              <div>
                <span className="text-gray-500">Toplam Miktar:</span>
                <div className="font-semibold text-lg">
                  {wizardState.items.reduce((sum, item) => sum + item.quantity, 0).toFixed(2)}
                </div>
              </div>
              <div>
                <span className="text-gray-500">Ara Toplam:</span>
                <div className="font-semibold text-lg">
                  {wizardState.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0).toFixed(2)} ₺
                </div>
              </div>
              <div>
                <span className="text-gray-500">Toplam KDV:</span>
                <div className="font-semibold text-lg text-blue-600">
                  {wizardState.items.reduce((sum, item) => sum + item.vatAmount, 0).toFixed(2)} ₺
                </div>
              </div>
              <div>
                <span className="text-gray-500">Genel Toplam:</span>
                <div className="font-semibold text-xl text-green-700">
                  {wizardState.items.reduce((sum, item) => sum + item.totalWithVat, 0).toFixed(2)} ₺
                </div>
              </div>
            </div>
          </div>
                  {wizardState.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0).toFixed(2)} ₺
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <Alert>
          <AlertDescription>
            Henüz ürün eklenmedi. Yukarıdaki formu kullanarak ürün ekleyin.
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}
