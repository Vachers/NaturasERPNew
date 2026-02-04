"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { 
  Package,
  Warehouse,
  Calendar,
  FileText,
  Plus,
  Trash2,
  Save,
  Send,
  Calculator,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  ArrowLeftRight
} from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

interface ShipmentItem {
  id: string
  productId: string
  productName: string
  quantity: number
  unit: string
  weight: number
  notes: string
}

const mockWarehouses = [
  { id: "WH-001", name: "Ana Depo", location: "İstanbul" },
  { id: "WH-002", name: "Üretim Deposu", location: "İstanbul" },
  { id: "WH-003", name: "Ankara Deposu", location: "Ankara" },
  { id: "WH-004", name: "İzmir Deposu", location: "İzmir" }
]

const mockProducts = [
  { id: "PRD-001", name: "Yem Hammaddesi A", unit: "KG", stock: 5000 },
  { id: "PRD-002", name: "Yem Hammaddesi B", unit: "KG", stock: 3000 },
  { id: "PRD-003", name: "Vitamin Karışımı", unit: "KG", stock: 500 },
  { id: "PRD-004", name: "Mineral Karışımı", unit: "KG", stock: 800 },
  { id: "PRD-005", name: "Bitmiş Ürün - Tavuk Yemi", unit: "KG", stock: 10000 }
]

const mockSuppliers = [
  { id: "SUP-001", name: "ABC Hammadde Ltd. Şti." },
  { id: "SUP-002", name: "XYZ Tarım Ürünleri A.Ş." },
  { id: "SUP-003", name: "Vitamin Tedarik Ltd." }
]

const mockCustomers = [
  { id: "CUS-001", name: "Çiftlik A - Tavukçuluk" },
  { id: "CUS-002", name: "Çiftlik B - Büyükbaş" },
  { id: "CUS-003", name: "Distribütör C Ltd." }
]

export default function NewShipmentPage() {
  const [shipmentType, setShipmentType] = useState<"INCOMING" | "OUTGOING" | "TRANSFER">("INCOMING")
  const [shipmentItems, setShipmentItems] = useState<ShipmentItem[]>([])
  const [sourceWarehouse, setSourceWarehouse] = useState("")
  const [destinationWarehouse, setDestinationWarehouse] = useState("")
  const [supplier, setSupplier] = useState("")
  const [customer, setCustomer] = useState("")
  const [shipmentDate, setShipmentDate] = useState("")
  const [expectedDate, setExpectedDate] = useState("")
  const [priority, setPriority] = useState("NORMAL")
  const [notes, setNotes] = useState("")
  const [documentNumber, setDocumentNumber] = useState("")

  const addShipmentItem = () => {
    const newItem: ShipmentItem = {
      id: `ITEM-${Date.now()}`,
      productId: "",
      productName: "",
      quantity: 0,
      unit: "KG",
      weight: 0,
      notes: ""
    }
    setShipmentItems([...shipmentItems, newItem])
  }

  const updateShipmentItem = (id: string, field: keyof ShipmentItem, value: any) => {
    setShipmentItems(items =>
      items.map(item => {
        if (item.id === id) {
          if (field === "productId") {
            const product = mockProducts.find(p => p.id === value)
            return { 
              ...item, 
              productId: value,
              productName: product?.name || "",
              unit: product?.unit || "KG"
            }
          }
          return { ...item, [field]: value }
        }
        return item
      })
    )
  }

  const removeShipmentItem = (id: string) => {
    setShipmentItems(items => items.filter(item => item.id !== id))
  }

  const calculateTotalWeight = () => {
    return shipmentItems.reduce((total, item) => total + item.weight, 0)
  }

  const calculateTotalQuantity = () => {
    return shipmentItems.reduce((total, item) => total + item.quantity, 0)
  }

  const handleSubmit = async (isDraft: boolean = false) => {
    // Validation
    if (!shipmentDate) {
      toast.error("Lütfen sevkiyat tarihini girin")
      return
    }

    if (shipmentType === "INCOMING" && !supplier) {
      toast.error("Lütfen tedarikçi seçin")
      return
    }

    if (shipmentType === "OUTGOING" && !customer) {
      toast.error("Lütfen müşteri seçin")
      return
    }

    if (shipmentType === "TRANSFER" && (!sourceWarehouse || !destinationWarehouse)) {
      toast.error("Lütfen kaynak ve hedef depo seçin")
      return
    }

    if (shipmentItems.length === 0) {
      toast.error("Lütfen en az bir ürün ekleyin")
      return
    }

    const shipmentData = {
      type: shipmentType,
      items: shipmentItems,
      sourceWarehouse,
      destinationWarehouse,
      supplier,
      customer,
      shipmentDate,
      expectedDate,
      priority,
      notes,
      documentNumber,
      isDraft,
      status: isDraft ? "DRAFT" : "PLANNED"
    }

    console.log("Submitting shipment:", shipmentData)
    toast.success(isDraft ? "Taslak kaydedildi" : "Sevkiyat oluşturuldu")
  }

  const getShipmentTypeIcon = () => {
    switch (shipmentType) {
      case "INCOMING": return <ArrowRight className="h-5 w-5" />
      case "OUTGOING": return <ArrowLeft className="h-5 w-5" />
      case "TRANSFER": return <ArrowLeftRight className="h-5 w-5" />
    }
  }

  const getShipmentTypeLabel = () => {
    switch (shipmentType) {
      case "INCOMING": return "Gelen Mal"
      case "OUTGOING": return "Giden Mal"
      case "TRANSFER": return "Depo Transferi"
    }
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Yeni Sevkiyat</h1>
          <p className="text-gray-600 mt-1">
            Depo operasyonları için yeni sevkiyat kaydı oluşturun
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/dashboard/shipment">
            <Button variant="outline">
              İptal
            </Button>
          </Link>
          <Button variant="outline" onClick={() => handleSubmit(true)}>
            <Save className="h-4 w-4 mr-2" />
            Taslak Kaydet
          </Button>
          <Button onClick={() => handleSubmit(false)} className="bg-green-600 hover:bg-green-700">
            <Send className="h-4 w-4 mr-2" />
            Sevkiyat Oluştur
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Shipment Type Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Sevkiyat Türü</CardTitle>
              <CardDescription>Yapılacak işlem türünü seçin</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <button
                  onClick={() => setShipmentType("INCOMING")}
                  className={`p-6 border-2 rounded-lg transition-all ${
                    shipmentType === "INCOMING"
                      ? "border-green-500 bg-green-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <ArrowRight className={`h-8 w-8 mx-auto mb-3 ${
                    shipmentType === "INCOMING" ? "text-green-600" : "text-gray-400"
                  }`} />
                  <div className="text-center">
                    <div className="font-semibold">Gelen Mal</div>
                    <div className="text-sm text-gray-500 mt-1">Tedarikçiden depoya</div>
                  </div>
                </button>

                <button
                  onClick={() => setShipmentType("OUTGOING")}
                  className={`p-6 border-2 rounded-lg transition-all ${
                    shipmentType === "OUTGOING"
                      ? "border-green-500 bg-green-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <ArrowLeft className={`h-8 w-8 mx-auto mb-3 ${
                    shipmentType === "OUTGOING" ? "text-green-600" : "text-gray-400"
                  }`} />
                  <div className="text-center">
                    <div className="font-semibold">Giden Mal</div>
                    <div className="text-sm text-gray-500 mt-1">Depodan müşteriye</div>
                  </div>
                </button>

                <button
                  onClick={() => setShipmentType("TRANSFER")}
                  className={`p-6 border-2 rounded-lg transition-all ${
                    shipmentType === "TRANSFER"
                      ? "border-green-500 bg-green-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <ArrowLeftRight className={`h-8 w-8 mx-auto mb-3 ${
                    shipmentType === "TRANSFER" ? "text-green-600" : "text-gray-400"
                  }`} />
                  <div className="text-center">
                    <div className="font-semibold">Depo Transferi</div>
                    <div className="text-sm text-gray-500 mt-1">Depolar arası</div>
                  </div>
                </button>
              </div>
            </CardContent>
          </Card>

          {/* Shipment Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {getShipmentTypeIcon()}
                {getShipmentTypeLabel()} Bilgileri
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Incoming Shipment Fields */}
                {shipmentType === "INCOMING" && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="supplier">
                        Tedarikçi <span className="text-red-500">*</span>
                      </Label>
                      <Select value={supplier} onValueChange={setSupplier}>
                        <SelectTrigger>
                          <SelectValue placeholder="Tedarikçi seçin..." />
                        </SelectTrigger>
                        <SelectContent>
                          {mockSuppliers.map(sup => (
                            <SelectItem key={sup.id} value={sup.id}>
                              {sup.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="destinationWarehouse">
                        Hedef Depo <span className="text-red-500">*</span>
                      </Label>
                      <Select value={destinationWarehouse} onValueChange={setDestinationWarehouse}>
                        <SelectTrigger>
                          <SelectValue placeholder="Depo seçin..." />
                        </SelectTrigger>
                        <SelectContent>
                          {mockWarehouses.map(wh => (
                            <SelectItem key={wh.id} value={wh.id}>
                              {wh.name} - {wh.location}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}

                {/* Outgoing Shipment Fields */}
                {shipmentType === "OUTGOING" && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="sourceWarehouse">
                        Kaynak Depo <span className="text-red-500">*</span>
                      </Label>
                      <Select value={sourceWarehouse} onValueChange={setSourceWarehouse}>
                        <SelectTrigger>
                          <SelectValue placeholder="Depo seçin..." />
                        </SelectTrigger>
                        <SelectContent>
                          {mockWarehouses.map(wh => (
                            <SelectItem key={wh.id} value={wh.id}>
                              {wh.name} - {wh.location}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="customer">
                        Müşteri <span className="text-red-500">*</span>
                      </Label>
                      <Select value={customer} onValueChange={setCustomer}>
                        <SelectTrigger>
                          <SelectValue placeholder="Müşteri seçin..." />
                        </SelectTrigger>
                        <SelectContent>
                          {mockCustomers.map(cus => (
                            <SelectItem key={cus.id} value={cus.id}>
                              {cus.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}

                {/* Transfer Fields */}
                {shipmentType === "TRANSFER" && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="sourceWarehouse">
                        Kaynak Depo <span className="text-red-500">*</span>
                      </Label>
                      <Select value={sourceWarehouse} onValueChange={setSourceWarehouse}>
                        <SelectTrigger>
                          <SelectValue placeholder="Depo seçin..." />
                        </SelectTrigger>
                        <SelectContent>
                          {mockWarehouses.map(wh => (
                            <SelectItem key={wh.id} value={wh.id}>
                              {wh.name} - {wh.location}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="destinationWarehouse">
                        Hedef Depo <span className="text-red-500">*</span>
                      </Label>
                      <Select value={destinationWarehouse} onValueChange={setDestinationWarehouse}>
                        <SelectTrigger>
                          <SelectValue placeholder="Depo seçin..." />
                        </SelectTrigger>
                        <SelectContent>
                          {mockWarehouses.filter(wh => wh.id !== sourceWarehouse).map(wh => (
                            <SelectItem key={wh.id} value={wh.id}>
                              {wh.name} - {wh.location}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}

                <div className="space-y-2">
                  <Label htmlFor="shipmentDate">
                    Sevkiyat Tarihi <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="shipmentDate"
                    type="datetime-local"
                    value={shipmentDate}
                    onChange={(e) => setShipmentDate(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="expectedDate">Beklenen Varış Tarihi</Label>
                  <Input
                    id="expectedDate"
                    type="datetime-local"
                    value={expectedDate}
                    onChange={(e) => setExpectedDate(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="documentNumber">Belge Numarası</Label>
                  <Input
                    id="documentNumber"
                    placeholder="İrsaliye/Fatura No"
                    value={documentNumber}
                    onChange={(e) => setDocumentNumber(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="priority">Öncelik</Label>
                  <Select value={priority} onValueChange={setPriority}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LOW">Düşük</SelectItem>
                      <SelectItem value="NORMAL">Normal</SelectItem>
                      <SelectItem value="HIGH">Yüksek</SelectItem>
                      <SelectItem value="URGENT">Acil</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notlar</Label>
                <Textarea
                  id="notes"
                  placeholder="Sevkiyat ile ilgili özel notlar, talimatlar..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Products */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Ürünler
                  </CardTitle>
                  <CardDescription>Sevk edilecek ürünleri ekleyin</CardDescription>
                </div>
                <Button onClick={addShipmentItem} size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Ürün Ekle
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {shipmentItems.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed rounded-lg">
                  <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Henüz ürün eklenmedi</h3>
                  <p className="text-gray-600 mb-4">
                    Sevkiyat için ürün ekleyerek başlayın
                  </p>
                  <Button onClick={addShipmentItem}>
                    <Plus className="h-4 w-4 mr-2" />
                    İlk Ürünü Ekle
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {shipmentItems.map((item, index) => (
                    <div key={item.id} className="p-4 border rounded-lg space-y-4 bg-gray-50">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">Ürün #{index + 1}</h4>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => removeShipmentItem(item.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2 md:col-span-2">
                          <Label>Ürün</Label>
                          <Select 
                            value={item.productId}
                            onValueChange={(value) => updateShipmentItem(item.id, "productId", value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Ürün seçin..." />
                            </SelectTrigger>
                            <SelectContent>
                              {mockProducts.map(product => (
                                <SelectItem key={product.id} value={product.id}>
                                  {product.name} (Stok: {product.stock} {product.unit})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label>Miktar</Label>
                          <div className="flex gap-2">
                            <Input
                              type="number"
                              value={item.quantity || ""}
                              onChange={(e) => updateShipmentItem(item.id, "quantity", parseFloat(e.target.value) || 0)}
                              placeholder="0"
                            />
                            <Input
                              value={item.unit}
                              disabled
                              className="w-20 bg-gray-100"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label>Ağırlık (KG)</Label>
                          <Input
                            type="number"
                            value={item.weight || ""}
                            onChange={(e) => updateShipmentItem(item.id, "weight", parseFloat(e.target.value) || 0)}
                            placeholder="0"
                          />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                          <Label>Notlar</Label>
                          <Input
                            value={item.notes}
                            onChange={(e) => updateShipmentItem(item.id, "notes", e.target.value)}
                            placeholder="Ürün ile ilgili özel notlar..."
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Summary Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                Sevkiyat Özeti
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Sevkiyat Türü:</span>
                  <Badge className="bg-green-100 text-green-700">
                    {getShipmentTypeLabel()}
                  </Badge>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-gray-600">Toplam Ürün:</span>
                  <span className="font-medium">{shipmentItems.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Toplam Miktar:</span>
                  <span className="font-medium">{calculateTotalQuantity()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Toplam Ağırlık:</span>
                  <span className="font-medium">{calculateTotalWeight()} KG</span>
                </div>
                <Separator />
                {shipmentType === "INCOMING" && supplier && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tedarikçi:</span>
                    <span className="font-medium text-sm">
                      {mockSuppliers.find(s => s.id === supplier)?.name.split(" ")[0]}...
                    </span>
                  </div>
                )}
                {shipmentType === "OUTGOING" && customer && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Müşteri:</span>
                    <span className="font-medium text-sm">
                      {mockCustomers.find(c => c.id === customer)?.name.split(" ")[0]}...
                    </span>
                  </div>
                )}
                {shipmentType === "TRANSFER" && sourceWarehouse && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Kaynak:</span>
                    <span className="font-medium text-sm">
                      {mockWarehouses.find(w => w.id === sourceWarehouse)?.name}
                    </span>
                  </div>
                )}
                {destinationWarehouse && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Hedef:</span>
                    <span className="font-medium text-sm">
                      {mockWarehouses.find(w => w.id === destinationWarehouse)?.name}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Öncelik:</span>
                  <Badge variant={priority === "URGENT" ? "destructive" : priority === "HIGH" ? "secondary" : "outline"}>
                    {priority === "URGENT" ? "Acil" : priority === "HIGH" ? "Yüksek" : priority === "LOW" ? "Düşük" : "Normal"}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Bilgilendirme</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-gray-600">
              {shipmentType === "INCOMING" && (
                <>
                  <div className="flex items-start gap-2">
                    <div className="h-2 w-2 rounded-full bg-green-500 mt-2 flex-shrink-0" />
                    <span>Gelen mal kaydı oluşturulacak ve stok artırılacak</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="h-2 w-2 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                    <span>Tedarikçi cari hesabına borç kaydedilecek</span>
                  </div>
                </>
              )}
              {shipmentType === "OUTGOING" && (
                <>
                  <div className="flex items-start gap-2">
                    <div className="h-2 w-2 rounded-full bg-orange-500 mt-2 flex-shrink-0" />
                    <span>Giden mal kaydı oluşturulacak ve stok azaltılacak</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="h-2 w-2 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                    <span>Müşteri cari hesabına alacak kaydedilecek</span>
                  </div>
                </>
              )}
              {shipmentType === "TRANSFER" && (
                <>
                  <div className="flex items-start gap-2">
                    <div className="h-2 w-2 rounded-full bg-purple-500 mt-2 flex-shrink-0" />
                    <span>Kaynak depodan stok azaltılacak</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="h-2 w-2 rounded-full bg-purple-500 mt-2 flex-shrink-0" />
                    <span>Hedef depoya stok eklenecek</span>
                  </div>
                </>
              )}
              <div className="flex items-start gap-2">
                <div className="h-2 w-2 rounded-full bg-gray-500 mt-2 flex-shrink-0" />
                <span>Tüm hareketler sistem loglarına kaydedilecek</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
