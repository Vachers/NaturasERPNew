"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import {
  Package, Plus, Trash2, Save, Send, Calculator,
  ArrowRight, ArrowLeft, ArrowLeftRight, Loader2
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

interface ShipmentItem {
  id: string; productId: string; productName: string
  quantity: number; unit: string; weight: number; unitPrice: number; notes: string
}
interface CariOption { id: string; name: string; code: string; type: string }
interface WarehouseOption { id: string; name: string; code: string }
interface ProductOption { id: string; name: string; code: string; unit: string; price: number; totalStock: number }

export default function NewShipmentPage() {
  const router = useRouter()
  const [shipmentType, setShipmentType] = useState<"GELEN" | "GIDEN">("GELEN")
  const [shipmentItems, setShipmentItems] = useState<ShipmentItem[]>([])
  const [destinationWarehouse, setDestinationWarehouse] = useState("")
  const [sourceWarehouse, setSourceWarehouse] = useState("")
  const [cariId, setCariId] = useState("")
  const [shipmentDate, setShipmentDate] = useState("")
  const [expectedDate, setExpectedDate] = useState("")
  const [priority, setPriority] = useState("NORMAL")
  const [notes, setNotes] = useState("")
  const [supplierWaybillNo, setSupplierWaybillNo] = useState("")
  const [origin, setOrigin] = useState("")
  const [destination, setDestination] = useState("")
  const [cost, setCost] = useState("")
  const [saving, setSaving] = useState(false)

  // Real data from API
  const [suppliers, setSuppliers] = useState<CariOption[]>([])
  const [customers, setCustomers] = useState<CariOption[]>([])
  const [warehouses, setWarehouses] = useState<WarehouseOption[]>([])
  const [products, setProducts] = useState<ProductOption[]>([])
  const [loadingData, setLoadingData] = useState(true)

  useEffect(() => {
    async function loadData() {
      setLoadingData(true)
      try {
        const [cariRes, whRes, prodRes] = await Promise.all([
          fetch("/api/current-accounts?limit=500"),
          fetch("/api/definitions/warehouses"),
          fetch("/api/products")
        ])
        const cariData = await cariRes.json()
        const whData = await whRes.json()
        const prodData = await prodRes.json()

        const allCari = Array.isArray(cariData.data) ? cariData.data : (cariData.accounts || [])
        setSuppliers(allCari.filter((c: any) => c.type === "TEDARIKCI" || c.type === "MUSTERI_TEDARIKCI"))
        setCustomers(allCari.filter((c: any) => c.type === "MUSTERI" || c.type === "MUSTERI_TEDARIKCI"))
        setWarehouses(whData.data || [])
        setProducts(prodData.data || [])
      } catch (err) {
        console.error("Veri yükleme hatası:", err)
      } finally {
        setLoadingData(false)
      }
    }
    loadData()
  }, [])

  const addItem = () => {
    setShipmentItems(prev => [...prev, {
      id: "ITEM-" + Date.now(), productId: "", productName: "",
      quantity: 0, unit: "KG", weight: 0, unitPrice: 0, notes: ""
    }])
  }

  const updateItem = (id: string, field: keyof ShipmentItem, value: any) => {
    setShipmentItems(items => items.map(item => {
      if (item.id !== id) return item
      if (field === "productId") {
        const product = products.find(p => p.id === value)
        return { ...item, productId: value, productName: product?.name || "", unit: product?.unit || "KG", unitPrice: product?.price || 0 }
      }
      return { ...item, [field]: value }
    }))
  }

  const removeItem = (id: string) => setShipmentItems(items => items.filter(i => i.id !== id))
  const totalWeight = shipmentItems.reduce((t, i) => t + (i.weight || 0), 0)
  const totalQty = shipmentItems.reduce((t, i) => t + (i.quantity || 0), 0)
  const totalCost = shipmentItems.reduce((t, i) => t + (i.quantity * i.unitPrice), 0)

  const handleSubmit = async (status: string) => {
    if (!shipmentDate) { toast.error("Sevkiyat tarihi zorunludur"); return }
    if (!cariId) { toast.error(shipmentType === "GELEN" ? "Tedarikçi seçin" : "Müşteri seçin"); return }
    if (!origin || !destination) { toast.error("Çıkış ve varış noktası zorunludur"); return }
    if (shipmentItems.length === 0) { toast.error("En az bir ürün ekleyin"); return }

    setSaving(true)
    try {
      const res = await fetch("/api/shipments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: shipmentType,
          cariId,
          departureDate: new Date(shipmentDate).toISOString(),
          arrivalDate: expectedDate ? new Date(expectedDate).toISOString() : null,
          origin, destination, status,
          weight: totalWeight || null,
          cost: parseFloat(cost) || totalCost || null,
          notes: notes || null,
          priority,
          supplierWaybillNo: supplierWaybillNo || null,
          urgencyLevel: "STANDARD",
          items: shipmentItems.filter(i => i.productId).map(i => ({
            productId: i.productId, quantity: i.quantity, unit: i.unit,
            unitPrice: i.unitPrice, weight: i.weight
          }))
        })
      })
      const data = await res.json()
      if (data.success) {
        toast.success(status === "PLANNED" ? "Sevkiyat planlandı" : "Sevkiyat oluşturuldu ve teslim edildi")
        router.push("/dashboard/shipment")
      } else {
        toast.error(data.error || "Hata oluştu")
      }
    } catch {
      toast.error("Sunucu hatası")
    } finally {
      setSaving(false)
    }
  }

  if (loadingData) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
        <span className="ml-3 text-gray-500">Veriler yükleniyor...</span>
      </div>
    )
  }

  const cariList = shipmentType === "GELEN" ? suppliers : customers

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Yeni Sevkiyat</h1>
          <p className="text-gray-600 mt-1">Depo operasyonları için yeni sevkiyat kaydı oluşturun</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/dashboard/shipment"><Button variant="outline">İptal</Button></Link>
          <Button variant="outline" onClick={() => handleSubmit("PLANNED")} disabled={saving}>
            <Save className="h-4 w-4 mr-2" />{saving ? "Kaydediliyor..." : "Planla"}
          </Button>
          <Button onClick={() => handleSubmit("DELIVERED")} disabled={saving} className="bg-green-600 hover:bg-green-700">
            <Send className="h-4 w-4 mr-2" />{saving ? "Kaydediliyor..." : "Teslim Et"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Type Selection */}
          <Card>
            <CardHeader><CardTitle>Sevkiyat Türü</CardTitle><CardDescription>Yapılacak işlem türünü seçin</CardDescription></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <button onClick={() => setShipmentType("GELEN")}
                  className={"p-6 border-2 rounded-lg transition-all " + (shipmentType === "GELEN" ? "border-green-500 bg-green-50" : "border-gray-200 hover:border-gray-300")}>
                  <ArrowRight className={"h-8 w-8 mx-auto mb-3 " + (shipmentType === "GELEN" ? "text-green-600" : "text-gray-400")} />
                  <div className="text-center"><div className="font-semibold">Gelen Mal</div><div className="text-sm text-gray-500 mt-1">Tedarikçiden depoya</div></div>
                </button>
                <button onClick={() => setShipmentType("GIDEN")}
                  className={"p-6 border-2 rounded-lg transition-all " + (shipmentType === "GIDEN" ? "border-green-500 bg-green-50" : "border-gray-200 hover:border-gray-300")}>
                  <ArrowLeft className={"h-8 w-8 mx-auto mb-3 " + (shipmentType === "GIDEN" ? "text-green-600" : "text-gray-400")} />
                  <div className="text-center"><div className="font-semibold">Giden Mal</div><div className="text-sm text-gray-500 mt-1">Depodan müşteriye</div></div>
                </button>
              </div>
            </CardContent>
          </Card>

          {/* Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {shipmentType === "GELEN" ? <ArrowRight className="h-5 w-5" /> : <ArrowLeft className="h-5 w-5" />}
                {shipmentType === "GELEN" ? "Gelen Mal" : "Giden Mal"} Bilgileri
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{shipmentType === "GELEN" ? "Tedarikçi" : "Müşteri"} <span className="text-red-500">*</span></Label>
                  <Select value={cariId} onValueChange={setCariId}>
                    <SelectTrigger><SelectValue placeholder={(shipmentType === "GELEN" ? "Tedarikçi" : "Müşteri") + " seçin..."} /></SelectTrigger>
                    <SelectContent>
                      {cariList.map(c => (
                        <SelectItem key={c.id} value={c.id}>{c.name} ({c.code})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Depo</Label>
                  <Select value={shipmentType === "GELEN" ? destinationWarehouse : sourceWarehouse}
                    onValueChange={shipmentType === "GELEN" ? setDestinationWarehouse : setSourceWarehouse}>
                    <SelectTrigger><SelectValue placeholder="Depo seçin..." /></SelectTrigger>
                    <SelectContent>
                      {warehouses.map(w => (
                        <SelectItem key={w.id} value={w.id}>{w.name} ({w.code})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Çıkış Noktası <span className="text-red-500">*</span></Label>
                  <Input placeholder="Çıkış adresi/şehir" value={origin} onChange={e => setOrigin(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Varış Noktası <span className="text-red-500">*</span></Label>
                  <Input placeholder="Varış adresi/şehir" value={destination} onChange={e => setDestination(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Sevkiyat Tarihi <span className="text-red-500">*</span></Label>
                  <Input type="datetime-local" value={shipmentDate} onChange={e => setShipmentDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Beklenen Varış</Label>
                  <Input type="datetime-local" value={expectedDate} onChange={e => setExpectedDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>{shipmentType === "GELEN" ? "Tedarikçi İrsaliye No" : "Çıkış İrsaliye No"}</Label>
                  <Input placeholder="İrsaliye numarası" value={supplierWaybillNo} onChange={e => setSupplierWaybillNo(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Öncelik</Label>
                  <Select value={priority} onValueChange={setPriority}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LOW">Düşük</SelectItem>
                      <SelectItem value="NORMAL">Normal</SelectItem>
                      <SelectItem value="HIGH">Yüksek</SelectItem>
                      <SelectItem value="URGENT">Acil</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Toplam Tutar (₺)</Label>
                  <Input type="number" placeholder="0.00" value={cost} onChange={e => setCost(e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Notlar</Label>
                <Textarea placeholder="Sevkiyat ile ilgili özel notlar..." value={notes} onChange={e => setNotes(e.target.value)} rows={3} />
              </div>
            </CardContent>
          </Card>

          {/* Products */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2"><Package className="h-5 w-5" />Ürünler</CardTitle>
                  <CardDescription>Sevk edilecek ürünleri ekleyin</CardDescription>
                </div>
                <Button onClick={addItem} size="sm"><Plus className="h-4 w-4 mr-2" />Ürün Ekle</Button>
              </div>
            </CardHeader>
            <CardContent>
              {shipmentItems.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed rounded-lg">
                  <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Henüz ürün eklenmedi</h3>
                  <Button onClick={addItem}><Plus className="h-4 w-4 mr-2" />İlk Ürünü Ekle</Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {shipmentItems.map((item, idx) => (
                    <div key={item.id} className="p-4 border rounded-lg space-y-4 bg-gray-50">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">Ürün #{idx + 1}</h4>
                        <Button variant="ghost" size="sm" onClick={() => removeItem(item.id)}>
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2 md:col-span-2">
                          <Label>Ürün</Label>
                          <Select value={item.productId} onValueChange={v => updateItem(item.id, "productId", v)}>
                            <SelectTrigger><SelectValue placeholder="Ürün seçin..." /></SelectTrigger>
                            <SelectContent>
                              {products.map(p => (
                                <SelectItem key={p.id} value={p.id}>
                                  {p.name} ({p.code}) - Stok: {Number(p.totalStock || 0).toLocaleString("tr-TR")} {p.unit}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Miktar</Label>
                          <div className="flex gap-2">
                            <Input type="number" value={item.quantity || ""} onChange={e => updateItem(item.id, "quantity", parseFloat(e.target.value) || 0)} placeholder="0" />
                            <Input value={item.unit} disabled className="w-20 bg-gray-100" />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Birim Fiyat (₺)</Label>
                          <Input type="number" value={item.unitPrice || ""} onChange={e => updateItem(item.id, "unitPrice", parseFloat(e.target.value) || 0)} placeholder="0.00" />
                        </div>
                        <div className="space-y-2">
                          <Label>Ağırlık (KG)</Label>
                          <Input type="number" value={item.weight || ""} onChange={e => updateItem(item.id, "weight", parseFloat(e.target.value) || 0)} placeholder="0" />
                        </div>
                        <div className="space-y-2">
                          <Label>Notlar</Label>
                          <Input value={item.notes} onChange={e => updateItem(item.id, "notes", e.target.value)} placeholder="Ürün notu..." />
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
            <CardHeader><CardTitle className="flex items-center gap-2"><Calculator className="h-5 w-5" />Sevkiyat Özeti</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Tür:</span>
                  <Badge className={shipmentType === "GELEN" ? "bg-emerald-100 text-emerald-700" : "bg-orange-100 text-orange-700"}>
                    {shipmentType === "GELEN" ? "Gelen Mal" : "Giden Mal"}
                  </Badge>
                </div>
                <Separator />
                <div className="flex justify-between"><span className="text-gray-600">Ürün Sayısı:</span><span className="font-medium">{shipmentItems.length}</span></div>
                <div className="flex justify-between"><span className="text-gray-600">Toplam Miktar:</span><span className="font-medium">{totalQty.toLocaleString("tr-TR")}</span></div>
                <div className="flex justify-between"><span className="text-gray-600">Toplam Ağırlık:</span><span className="font-medium">{totalWeight.toLocaleString("tr-TR")} KG</span></div>
                <div className="flex justify-between"><span className="text-gray-600">Toplam Tutar:</span><span className="font-bold text-green-700">{totalCost.toLocaleString("tr-TR", { minimumFractionDigits: 2 })} ₺</span></div>
                <Separator />
                {cariId && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">{shipmentType === "GELEN" ? "Tedarikçi:" : "Müşteri:"}</span>
                    <span className="font-medium text-sm text-right max-w-[150px] truncate">
                      {cariList.find(c => c.id === cariId)?.name || "-"}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Öncelik:</span>
                  <Badge variant={priority === "URGENT" ? "destructive" : "outline"}>
                    {priority === "URGENT" ? "Acil" : priority === "HIGH" ? "Yüksek" : priority === "LOW" ? "Düşük" : "Normal"}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Otomatik İşlemler</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm text-gray-600">
              {shipmentType === "GELEN" ? (
                <>
                  <div className="flex items-start gap-2"><div className="h-2 w-2 rounded-full bg-green-500 mt-2 flex-shrink-0" /><span>Stok girişi otomatik oluşturulacak</span></div>
                  <div className="flex items-start gap-2"><div className="h-2 w-2 rounded-full bg-blue-500 mt-2 flex-shrink-0" /><span>Tedarikçi cari hesabına borç kaydedilecek</span></div>
                  <div className="flex items-start gap-2"><div className="h-2 w-2 rounded-full bg-purple-500 mt-2 flex-shrink-0" /><span>Giriş irsaliyesi otomatik oluşturulacak</span></div>
                </>
              ) : (
                <>
                  <div className="flex items-start gap-2"><div className="h-2 w-2 rounded-full bg-orange-500 mt-2 flex-shrink-0" /><span>Stok çıkışı otomatik oluşturulacak</span></div>
                  <div className="flex items-start gap-2"><div className="h-2 w-2 rounded-full bg-blue-500 mt-2 flex-shrink-0" /><span>Müşteri cari hesabına alacak kaydedilecek</span></div>
                  <div className="flex items-start gap-2"><div className="h-2 w-2 rounded-full bg-purple-500 mt-2 flex-shrink-0" /><span>Çıkış irsaliyesi otomatik oluşturulacak</span></div>
                </>
              )}
              <div className="flex items-start gap-2"><div className="h-2 w-2 rounded-full bg-gray-500 mt-2 flex-shrink-0" /><span>Tüm hareketler loglanacak</span></div>
              <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-xs text-yellow-700">
                <strong>Not:</strong> "Teslim Et" butonuna basıldığında otomatik işlemler tetiklenir. "Planla" ile sadece kayıt oluşturulur.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
