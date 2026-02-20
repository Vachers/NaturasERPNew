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
import { LayoutGrid, Plus, Edit, Trash2, Loader2, RefreshCw } from "lucide-react"
import { toast } from "sonner"

interface Section { id: string; name: string; code: string; warehouseId: string; description: string; capacity: number; currentOccupancy: number; isActive: boolean; warehouse?: { id: string; name: string; code: string } }
interface WH { id: string; name: string; code: string }

export default function WarehouseSectionsPage() {
  const [sections, setSections] = useState<Section[]>([])
  const [warehouses, setWarehouses] = useState<WH[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editItem, setEditItem] = useState<Section | null>(null)
  const [form, setForm] = useState({ name: "", code: "", warehouseId: "", description: "", capacity: "" })
  const [filterWH, setFilterWH] = useState("ALL")

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [sRes, wRes] = await Promise.all([fetch("/api/definitions/warehouse-sections"), fetch("/api/definitions/warehouses")])
      const sData = await sRes.json()
      const wData = await wRes.json()
      if (sData.success) setSections(sData.data || [])
      if (wData.success) setWarehouses(wData.data || [])
    } catch { toast.error("Veri alınamadı") }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const filtered = filterWH === "ALL" ? sections : sections.filter(s => s.warehouseId === filterWH)

  const openCreate = () => { setEditItem(null); setForm({ name: "", code: "", warehouseId: "", description: "", capacity: "" }); setDialogOpen(true) }
  const openEdit = (s: Section) => { setEditItem(s); setForm({ name: s.name, code: s.code || "", warehouseId: s.warehouseId, description: s.description || "", capacity: s.capacity ? String(s.capacity) : "" }); setDialogOpen(true) }

  const handleSave = async () => {
    if (!form.name || !form.warehouseId) { toast.error("Bölüm adı ve depo zorunludur"); return }
    const method = editItem ? "PUT" : "POST"
    const body = editItem ? { ...form, capacity: form.capacity ? parseFloat(form.capacity) : null, id: editItem.id } : { ...form, capacity: form.capacity ? parseFloat(form.capacity) : null }
    try {
      const res = await fetch("/api/definitions/warehouse-sections", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      const data = await res.json()
      if (data.success) { toast.success(editItem ? "Güncellendi" : "Oluşturuldu"); setDialogOpen(false); fetchData() }
      else toast.error(data.error)
    } catch { toast.error("Hata") }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Silmek istediğinize emin misiniz?")) return
    try {
      const res = await fetch("/api/definitions/warehouse-sections?id=" + id, { method: "DELETE" })
      const data = await res.json()
      if (data.success) { toast.success("Silindi"); fetchData() } else toast.error(data.error)
    } catch { toast.error("Hata") }
  }

  return (
    <div className="space-y-6 p-6">
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3"><LayoutGrid className="h-6 w-6 text-green-600" /><CardTitle>Depo Bölümleri ({sections.length})</CardTitle></div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={fetchData}><RefreshCw className="h-4 w-4 mr-1" />Yenile</Button>
              <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={openCreate}><Plus className="h-4 w-4 mr-1" />Yeni Bölüm</Button>
            </div>
          </div>
          <div className="flex items-center gap-3 mt-4">
            <Select value={filterWH} onValueChange={setFilterWH}>
              <SelectTrigger className="w-[200px]"><SelectValue placeholder="Depo Filtrele" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tüm Depolar</SelectItem>
                {warehouses.map(w => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-green-600" /></div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-gray-400"><LayoutGrid className="h-12 w-12 mx-auto mb-3" /><p>Henüz bölüm eklenmemiş</p></div>
          ) : (
            <Table>
              <TableHeader><TableRow><TableHead>Bölüm</TableHead><TableHead>Kod</TableHead><TableHead>Depo</TableHead><TableHead>Kapasite</TableHead><TableHead>Doluluk</TableHead><TableHead>Durum</TableHead><TableHead className="w-[80px]">İşlem</TableHead></TableRow></TableHeader>
              <TableBody>
                {filtered.map(s => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.name}</TableCell>
                    <TableCell className="text-sm text-gray-500">{s.code || "-"}</TableCell>
                    <TableCell><Badge variant="outline">{s.warehouse?.name || "-"}</Badge></TableCell>
                    <TableCell className="text-sm">{s.capacity ? Number(s.capacity).toLocaleString("tr-TR") : "-"}</TableCell>
                    <TableCell className="text-sm">{s.currentOccupancy ? Number(s.currentOccupancy).toLocaleString("tr-TR") : "0"}</TableCell>
                    <TableCell><Badge className={s.isActive ? "bg-green-100 text-green-700" : "bg-gray-100"}>{s.isActive ? "Aktif" : "Pasif"}</Badge></TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(s)}><Edit className="h-3.5 w-3.5" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-red-600" onClick={() => handleDelete(s.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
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
          <DialogHeader><DialogTitle>{editItem ? "Bölüm Düzenle" : "Yeni Depo Bölümü"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Bölüm Adı *</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Kod</Label><Input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value }))} /></div>
            <div className="space-y-2">
              <Label>Depo *</Label>
              <Select value={form.warehouseId || "none"} onValueChange={v => setForm(f => ({ ...f, warehouseId: v === "none" ? "" : v }))}>
                <SelectTrigger><SelectValue placeholder="Depo seçin..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Seçin...</SelectItem>
                  {warehouses.map(w => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Kapasite</Label><Input type="number" value={form.capacity} onChange={e => setForm(f => ({ ...f, capacity: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Açıklama</Label><Input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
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
