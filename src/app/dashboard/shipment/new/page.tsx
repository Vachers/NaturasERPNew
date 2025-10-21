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
  Truck,
  Package,
  MapPin,
  Calendar,
  User,
  Building2,
  Phone,
  Mail,
  FileText,
  Plus,
  Trash2,
  Save,
  Send,
  Calculator,
  AlertCircle
} from "lucide-react"
import Link from "next/link"

interface ShipmentItem {
  id: string
  productName: string
  quantity: number
  unit: string
  weight: number
  notes: string
}

interface LogisticsCompany {
  id: string
  name: string
  contact: string
  phone: string
  rating: number
}

const mockLogisticsCompanies: LogisticsCompany[] = [
  {
    id: "LOG-001",
    name: "Hızlı Lojistik A.Ş.",
    contact: "Ahmet Yılmaz",
    phone: "+90 212 555 0101",
    rating: 4.8
  },
  {
    id: "LOG-002", 
    name: "Güvenli Nakliyat Ltd.",
    contact: "Mehmet Kaya",
    phone: "+90 312 555 0202",
    rating: 4.6
  },
  {
    id: "LOG-003",
    name: "Express Kargo Hizmetleri",
    contact: "Fatma Demir",
    phone: "+90 216 555 0303", 
    rating: 4.5
  }
]

const mockProducts = [
  { id: "PRD-001", name: "Polimer Hammadde A", unit: "KG" },
  { id: "PRD-002", name: "Kimyasal Karışım B", unit: "L" },
  { id: "PRD-003", name: "Endüstriyel Çözücü C", unit: "L" },
  { id: "PRD-004", name: "Reaktif Madde D", unit: "KG" },
  { id: "PRD-005", name: "Katalizör E", unit: "KG" }
]

const mockCustomers = [
  { id: "CUS-001", name: "ABC Kimya Sanayi Ltd. Şti.", address: "İstanbul, Türkiye" },
  { id: "CUS-002", name: "DEF Endüstriyel Ürünler Ltd.", address: "Ankara, Türkiye" },
  { id: "CUS-003", name: "GHI Specialty Chemicals Inc.", address: "İzmir, Türkiye" }
]

export default function NewShipmentPage() {
  const [shipmentItems, setShipmentItems] = useState<ShipmentItem[]>([])
  const [selectedCustomer, setSelectedCustomer] = useState("")
  const [selectedLogistics, setSelectedLogistics] = useState("")
  const [shipmentType, setShipmentType] = useState("delivery")
  const [priority, setPriority] = useState("normal")
  const [estimatedDate, setEstimatedDate] = useState("")
  const [specialInstructions, setSpecialInstructions] = useState("")

  const addShipmentItem = () => {
    const newItem: ShipmentItem = {
      id: `ITEM-${Date.now()}`,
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
      items.map(item =>
        item.id === id ? { ...item, [field]: value } : item
      )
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

  const handleSubmit = (isDraft: boolean = false) => {
    // Handle form submission logic
    console.log("Submitting shipment:", {
      items: shipmentItems,
      customer: selectedCustomer,
      logistics: selectedLogistics,
      type: shipmentType,
      priority,
      estimatedDate,
      specialInstructions,
      isDraft
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Yeni Sevkiyat</h1>
          <p className="text-gray-600 mt-1">
            Yeni sevkiyat siparişi oluşturun ve lojistik sürecini başlatın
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
          <Button onClick={() => handleSubmit(false)}>
            <Send className="h-4 w-4 mr-2" />
            Sevkiyat Oluştur
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="general" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="general">Genel Bilgiler</TabsTrigger>
              <TabsTrigger value="items">Ürünler</TabsTrigger>
              <TabsTrigger value="logistics">Lojistik</TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Sevkiyat Bilgileri
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="customer">Müşteri</Label>
                      <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                        <SelectTrigger>
                          <SelectValue placeholder="Müşteri seçin..." />
                        </SelectTrigger>
                        <SelectContent>
                          {mockCustomers.map(customer => (
                            <SelectItem key={customer.id} value={customer.id}>
                              {customer.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="shipment-type">Sevkiyat Türü</Label>
                      <Select value={shipmentType} onValueChange={setShipmentType}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="delivery">Teslimat</SelectItem>
                          <SelectItem value="pickup">Toplama</SelectItem>
                          <SelectItem value="transfer">Transfer</SelectItem>
                          <SelectItem value="return">İade</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="priority">Öncelik</Label>
                      <Select value={priority} onValueChange={setPriority}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Düşük</SelectItem>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="high">Yüksek</SelectItem>
                          <SelectItem value="urgent">Acil</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="estimated-date">Tahmini Teslimat</Label>
                      <Input
                        id="estimated-date"
                        type="date"
                        value={estimatedDate}
                        onChange={(e) => setEstimatedDate(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="instructions">Özel Talimatlar</Label>
                    <Textarea
                      id="instructions"
                      placeholder="Sevkiyat için özel talimatlar, dikkat edilmesi gereken hususlar..."
                      value={specialInstructions}
                      onChange={(e) => setSpecialInstructions(e.target.value)}
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="items" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Package className="h-5 w-5" />
                      Sevkiyat Ürünleri
                    </CardTitle>
                    <Button onClick={addShipmentItem} size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Ürün Ekle
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {shipmentItems.length === 0 ? (
                    <div className="text-center py-12">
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
                        <div key={item.id} className="p-4 border rounded-lg space-y-4">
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
                            <div className="space-y-2">
                              <Label>Ürün</Label>
                              <Select 
                                value={item.productName}
                                onValueChange={(value) => updateShipmentItem(item.id, "productName", value)}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Ürün seçin..." />
                                </SelectTrigger>
                                <SelectContent>
                                  {mockProducts.map(product => (
                                    <SelectItem key={product.id} value={product.name}>
                                      {product.name}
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
                                <Select 
                                  value={item.unit}
                                  onValueChange={(value) => updateShipmentItem(item.id, "unit", value)}
                                >
                                  <SelectTrigger className="w-20">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="KG">KG</SelectItem>
                                    <SelectItem value="L">L</SelectItem>
                                    <SelectItem value="M3">M³</SelectItem>
                                    <SelectItem value="ADET">Adet</SelectItem>
                                  </SelectContent>
                                </Select>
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

                            <div className="space-y-2">
                              <Label>Notlar</Label>
                              <Input
                                value={item.notes}
                                onChange={(e) => updateShipmentItem(item.id, "notes", e.target.value)}
                                placeholder="Özel notlar..."
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="logistics" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Truck className="h-5 w-5" />
                    Lojistik Şirketi Seçimi
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockLogisticsCompanies.map(company => (
                      <div
                        key={company.id}
                        className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                          selectedLogistics === company.id
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-200 hover:bg-gray-50"
                        }`}
                        onClick={() => setSelectedLogistics(company.id)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <input
                              type="radio"
                              name="logistics"
                              checked={selectedLogistics === company.id}
                              onChange={() => setSelectedLogistics(company.id)}
                              className="text-blue-600"
                            />
                            <div>
                              <h3 className="font-medium">{company.name}</h3>
                              <div className="text-sm text-gray-600 space-y-1">
                                <div className="flex items-center gap-4">
                                  <div className="flex items-center gap-1">
                                    <User className="h-3 w-3" />
                                    {company.contact}
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Phone className="h-3 w-3" />
                                    {company.phone}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center gap-1">
                              <span className="text-yellow-500">★</span>
                              <span className="font-medium">{company.rating}</span>
                            </div>
                            <Badge variant="outline">Aktif</Badge>
                          </div>
                        </div>
                      </div>
                    ))}

                    {selectedLogistics && (
                      <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                        <div className="flex items-center gap-2">
                          <AlertCircle className="h-4 w-4 text-green-600" />
                          <span className="text-sm font-medium text-green-800">
                            Lojistik şirketi seçildi. Sevkiyat oluşturulduktan sonra otomatik bildirim gönderilecektir.
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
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
                <div className="flex justify-between">
                  <span className="text-gray-600">Müşteri:</span>
                  <span className="font-medium">
                    {selectedCustomer ? 
                      mockCustomers.find(c => c.id === selectedCustomer)?.name?.split(" ")[0] + "..." 
                      : "Seçilmedi"
                    }
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Lojistik:</span>
                  <span className="font-medium">
                    {selectedLogistics ? 
                      mockLogisticsCompanies.find(l => l.id === selectedLogistics)?.name?.split(" ")[0] + "..."
                      : "Seçilmedi"
                    }
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Öncelik:</span>
                  <Badge variant={priority === "urgent" ? "destructive" : priority === "high" ? "secondary" : "outline"}>
                    {priority === "urgent" ? "Acil" : priority === "high" ? "Yüksek" : priority === "low" ? "Düşük" : "Normal"}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Hızlı İpuçları</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-gray-600">
              <div className="flex items-start gap-2">
                <div className="h-2 w-2 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                <span>Sevkiyat oluşturulduktan sonra GPS takibi otomatik başlar</span>
              </div>
              <div className="flex items-start gap-2">
                <div className="h-2 w-2 rounded-full bg-green-500 mt-2 flex-shrink-0" />
                <span>Müşteriye otomatik bildirim gönderilir</span>
              </div>
              <div className="flex items-start gap-2">
                <div className="h-2 w-2 rounded-full bg-orange-500 mt-2 flex-shrink-0" />
                <span>Acil sevkiyatlar öncelikli işlenir</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}