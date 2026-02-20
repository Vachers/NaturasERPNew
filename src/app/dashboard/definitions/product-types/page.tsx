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
import { Tag, Plus, Edit, Trash2, Loader2, RefreshCw } from "lucide-react"
import { toast } from "sonner"

interface ProductType { id: string; name: string; code: string; description: string; categoryId: string; isActive: boolean; category?: { id: string; name: string } }
interface Category { id: string; name: string }

export default function ProductTypesPage() {
  const [types, setTypes] = useState<ProductType[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editItem, setEditItem] = useState<ProductType | null>(null)
  const [form, setForm] = useState({ name: "", code: "", description: "", categoryId: "" })

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [tRes, cRes] = await Promise.all([
        fetch("/api/definitions/product-types"),
        fetch("/api/definitions/categories")
      ])
      const tData = await tRes.json()
      const cData = await cRes.json()
      if (tData.success) setTypes(tData.data || [])
      if (cData.success) setCategories(cData.data || [])
    } catch { toast.error("Veri alınamadı") }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const openCreate = () => { setEditItem(null); setForm({ name: "", code: "", description: "", categoryId: "" }); setDialogOpen(true) }
  const openEdit = (t: ProductType) => { setEditItem(t); setForm({ name: t.name, code: t.code || "", description: t.description || "", categoryId: t.categoryId || "" }); setDialogOpen(true) }

  const handleSave = async () => {
    if (!form.name) { toast.error("Tip adı zorunludur"); return }
    const method = editItem ? "PUT" : "POST"
    const body = editItem ? { ...form, id: editItem.id } : form
    try {
      const res = await fetch("/api/definitions/product-types", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      const data = await res.json()
      if (data.success) { toast.success(editItem ? "Güncellendi" : "Oluşturuldu"); setDialogOpen(false); fetchData() }
      else toast.error(data.error)
    } catch { toast.error("Hata") }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Silmek istediğinize emin misiniz?")) return
    try {
      const res = await fetch("/api/definitions/product-types?id=" + id, { method: "DELETE" })
      const data = await res.json()
      if (data.success) { toast.success("Silindi"); fetchData() } else toast.error(data.error)
    } catch { toast.error("Hata") }
  }

  return (
    <div className="space-y-6 p-6">
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3"><Tag className="h-6 w-6 text-green-600" /><CardTitle>Ürün Tipleri ({types.length})</CardTitle></div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={fetchData}><RefreshCw className="h-4 w-4 mr-1" />Yenile</Button>
              <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={openCreate}><Plus className="h-4 w-4 mr-1" />Yeni Tip</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-green-600" /></div>
          ) : types.length === 0 ? (
            <div className="text-center py-12 text-gray-400"><Tag className="h-12 w-12 mx-auto mb-3" /><p>Henüz tip eklenmemiş</p></div>
          ) : (
            <Table>
              <TableHeader><TableRow><TableHead>Tip Adı</TableHead><TableHead>Kod</TableHead><TableHead>Kategori</TableHead><TableHead>Açıklama</TableHead><TableHead>Durum</TableHead><TableHead className="w-[80px]">İşlem</TableHead></TableRow></TableHeader>
              <TableBody>
                {types.map(t => (
                  <TableRow key={t.id}>
                    <TableCell className="font-medium">{t.name}</TableCell>
                    <TableCell className="text-sm text-gray-500">{t.code || "-"}</TableCell>
                    <TableCell><Badge variant="outline">{t.category?.name || "-"}</Badge></TableCell>
                    <TableCell className="text-sm text-gray-500 max-w-[200px] truncate">{t.description || "-"}</TableCell>
                    <TableCell><Badge className={t.isActive ? "bg-green-100 text-green-700" : "bg-gray-100"}>{t.isActive ? "Aktif" : "Pasif"}</Badge></TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(t)}><Edit className="h-3.5 w-3.5" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-red-600" onClick={() => handleDelete(t.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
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
        <DialogContent>
          <DialogHeader><DialogTitle>{editItem ? "Tip Düzenle" : "Yeni Ürün Tipi"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Tip Adı *</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Kod</Label><Input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value }))} placeholder="TIP-001" /></div>
            <div className="space-y-2"><Label>Açıklama</Label><Input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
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
