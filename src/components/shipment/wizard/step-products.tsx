"use client"

import React, { useState, useEffect } from "react"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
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
      weight: 0, // Can be calculated or entered separately
      unitPrice: product.unitPrice || 0, // Default price from product, can be edited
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
      items: wizardState.items.map(item =>
        item.id === itemId ? { ...item, unitPrice: price } : item
      )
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
          
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ürün</TableHead>
                  <TableHead>Miktar</TableHead>
                  <TableHead>Birim</TableHead>
                  <TableHead>Mevcut Stok</TableHead>
                  <TableHead>Birim Fiyat</TableHead>
                  <TableHead>Toplam</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {wizardState.items.map((item) => {
                  const stockInfo = getStockInfo(item.productId)
                  const insufficient = isInsufficientStock(item)
                  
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
                          <span className={insufficient ? "text-red-900 font-medium" : ""}>
                            {item.productName}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                          className="w-24"
                          min="0"
                          step="0.01"
                        />
                      </TableCell>
                      <TableCell>{item.unit}</TableCell>
                      <TableCell>
                        <span className={insufficient ? "text-red-600 font-semibold" : ""}>
                          {stockInfo?.currentStock || 0} {item.unit}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          value={item.unitPrice}
                          onChange={(e) => handlePriceChange(item.id, e.target.value)}
                          className="w-28"
                          min="0"
                          step="0.01"
                        />
                      </TableCell>
                      <TableCell className="font-semibold">
                        {(item.quantity * item.unitPrice).toFixed(2)} ₺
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
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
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
                <span className="text-gray-500">Toplam Tutar:</span>
                <div className="font-semibold text-lg">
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
