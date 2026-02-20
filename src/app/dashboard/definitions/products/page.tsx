"use client"

import React, { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Package, Plus, Edit, Trash2, Loader2, RefreshCw, Search } from "lucide-react"
import { toast } from "sonner"

interface Product {
  id: string; name: string; code: string; category: string; categoryId: string; typeId: string
  unit: string; price: number; cost: number; description: string; barcode: string; brand: string
  weight: number; minStock: number; maxStock: number; isActive: boolean; totalStock: number
  category_info?: { id: string; name: string }; type_info?: { id: string; name: string }
}
interface Cat { id: string; name: string }
interface PType { id: string; name: string }

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Cat[]>([])
  const [types, setTypes] = useState<PType[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editItem, setEditItem] = useState<Product | null>(null)
  const [form, setForm] = useState({
    name: "", code: "", category: "", categoryId: "", typeId: "",
    unit: "KG", price: "", cost: "", description: "", barcode: "", brand: "", weight: "", minStock: "", maxStock: ""
  })

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set("search", search)
      params.set("activeOnly", "false")
      const [pRes, cRes, tRes] = await Promise.all([
        fetch("/api/products?" + params.toString()),
        fetch("/api/definitions/categories"),
        fetch("/api/definitions/product-types")
      ])
      const pData = await pRes.json()
      const cData = await cRes.json()
      const tData = await tRes.json()
      if (pData.success) setProducts(pData.data || [])
      if (cData.success) setCategories(cData.data || [])
      if (tData.success) setTypes(tData.data || [])
    } catch { toast.error("Veri alınamadı") }
    finally { setLoading(false) }
  }, [search])

  useEffect(() => { fetchData() }, [fetchData])

  const openCreate = () => {
    setEditItem(null)
    setForm({ name: "", code: "", category: "", categoryId: "", typeId: "", unit: "KG", price: "", cost: "", description: "", barcode: "", brand: "", weight: "", minStock: "", maxStock: "" })
    setDialogOpen(true)
  }
  const openEdit = (p: Product) => {
    setEditItem(p)
    setForm({
      name: p.name, code: p.code || "", category: p.category || "", categoryId: p.categoryId || "", typeId: p.typeId || "",
      unit: p.unit || "KG", price: p.price ? String(p.price) : "", cost: p.cost ? String(p.cost) : "",
      description: p.description || "", barcode: p.barcode || "", brand: p.brand || "",
      weight: p.weight ? String(p.weight) : "", minStock: p.minStock ? String(p.minStock) : "", maxStock: p.maxStock ? String(p.maxStock) : ""
    })
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!form.name) { toast.error("Ürün adı zorunludur"); return }
    const method = editItem ? "PUT" : "POST"
    const body = {
      ...form,
      price: form.price ? parseFloat(form.price) : 0,
      cost: form.cost ? parseFloat(form.cost) : 0,
      weight: form.weight ? parseFloat(form.weight) : null,
      minStock: form.minStock ? parseFloat(form.minStock) : 0,
      maxStock: form.maxStock ? parseFloat(form.maxStock) : 0,
      ...(editItem ? { id: editItem.id } : {})
    }
    try {
      const res = await fetch("/api/products", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      const data = await res.json()
      if (data.success) { toast.success(editItem ? "Güncellendi" : "Oluşturuldu"); setDialogOpen(false); fetchData() }
      else toast.error(data.error)
    } catch { toast.error("Hata") }
  }

  return (
    <div className="space-y-6 p-6">
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3"><Package className="h-6 w-6 text-green-600" /><CardTitle>Ürün Tanımları ({products.length})</CardTitle></div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={fetchData}><RefreshCw className="h-4 w-4 mr-1" />Yenile</Button>
              <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={openCreate}><Plus className="h-4 w-4 mr-1" />Yeni Ürün</Button>
            </div>
          </div>
          <div className="flex items-center gap-3 mt-4">
            <div className="relative flex-1 max-w-[400px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input placeholder="Ürün adı, kod veya barkod ara..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-green-600" /></div>
          ) : products.length === 0 ? (
            <div className="text-center py-12 text-gray-400"><Package className="h-12 w-12 mx-auto mb-3" /><p>Henüz ürün eklenmemiş</p></div>
          ) : (
            <Table>
              <TableHeader><TableRow>
                <TableHead>Ürün</TableHead><TableHead>Kod</TableHead><TableHead>Kategori</TableHead><TableHead>Tip</TableHead>
                <TableHead>Birim</TableHead><TableHead>Fiyat</TableHead><TableHead>Stok</TableHead><TableHead>Durum</TableHead><TableHead className="w-[80px]">İşlem</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {products.map(p => (
                  <TableRow key={p.id}>
                    <TableCell>
                      <div className="font-medium">{p.name}</div>
                      {p.brand && <div className="text-xs text-gray-400">{p.brand}</div>}
                    </TableCell>
                    <TableCell className="text-sm text-gray-500">{p.code || "-"}</TableCell>
                    <TableCell><Badge variant="outline">{p.category_info?.name || p.category || "-"}</Badge></TableCell>
                    <TableCell className="text-sm">{p.type_info?.name || "-"}</TableCell>
                    <TableCell className="text-sm">{p.unit}</TableCell>
                    <TableCell className="text-sm font-medium">{p.price ? Number(p.price).toLocaleString("tr-TR", { minimumFractionDigits: 2 }) + " ₺" : "-"}</TableCell>
                    <TableCell>
                      <span className={Number(p.totalStock) <= Number(p.minStock || 0) ? "text-red-600 font-bold" : "font-medium"}>
                        {Number(p.totalStock || 0).toLocaleString("tr-TR")}
                      </span>
                    </TableCell>
                    <TableCell><Badge className={p.isActive ? "bg-green-100 text-green-700" : "bg-gray-100"}>{p.isActive ? "Aktif" : "Pasif"}</Badge></TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(p)}><Edit className="h-3.5 w-3.5" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>{editItem ? "Ürün Düzenle" : "Yeni Ürün"}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Ürün Adı *</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Kod</Label><Input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value }))} placeholder="PRD-001" /></div>
            <div className="space-y-2">
              <Label>Kategori</Label>
              <Select value={form.categoryId || "none"} onValueChange={v => setForm(f => ({ ...f, categoryId: v === "none" ? "" : v }))}>
                <SelectTrigger><SelectValue placeholder="Seçin..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Kategori Yok</SelectItem>
                  {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Tip</Label>
              <Select value={form.typeId || "none"} onValueChange={v => setForm(f => ({ ...f, typeId: v === "none" ? "" : v }))}>
                <SelectTrigger><SelectValue placeholder="Seçin..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Tip Yok</SelectItem>
                  {types.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Birim</Label>
              <Select value={form.unit} onValueChange={v => setForm(f => ({ ...f, unit: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="KG">KG</SelectItem><SelectItem value="TON">TON</SelectItem>
                  <SelectItem value="ADET">ADET</SelectItem><SelectItem value="LT">LT</SelectItem>
                  <SelectItem value="MT">MT</SelectItem><SelectItem value="M2">M²</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Marka</Label><Input value={form.brand} onChange={e => setForm(f => ({ ...f, brand: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Barkod</Label><Input value={form.barcode} onChange={e => setForm(f => ({ ...f, barcode: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Ağırlık (KG)</Label><Input type="number" value={form.weight} onChange={e => setForm(f => ({ ...f, weight: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Satış Fiyatı (₺)</Label><Input type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Maliyet (₺)</Label><Input type="number" value={form.cost} onChange={e => setForm(f => ({ ...f, cost: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Min Stok</Label><Input type="number" value={form.minStock} onChange={e => setForm(f => ({ ...f, minStock: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Max Stok</Label><Input type="number" value={form.maxStock} onChange={e => setForm(f => ({ ...f, maxStock: e.target.value }))} /></div>
            <div className="space-y-2 col-span-2"><Label>Açıklama</Label><Input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>İptal</Button>
            <Button className="bg-green-600 hover:bg-green-700" onClick={handleSave}>{editItem ? "Güncelle" : "Oluştur"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
