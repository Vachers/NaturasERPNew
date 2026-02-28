"use client"

import React, { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Warehouse, Plus, Edit, Trash2, Loader2, RefreshCw, MapPin, Package } from "lucide-react"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

interface WarehouseItem { id: string; name: string; code: string; address: string; capacity: number; description: string; sectionCount: number; totalStock: number }

export default function WarehousesPage() {
  const router = useRouter()
  const [warehouses, setWarehouses] = useState<WarehouseItem[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editItem, setEditItem] = useState<WarehouseItem | null>(null)
  const [form, setForm] = useState({ name: "", code: "", address: "", capacity: "", description: "" })

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/definitions/warehouses")
      const data = await res.json()
      if (data.success) setWarehouses(data.data || [])
    } catch { toast.error("Veri alınamadı") }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const openCreate = () => { setEditItem(null); setForm({ name: "", code: "", address: "", capacity: "", description: "" }); setDialogOpen(true) }
  const openEdit = (w: WarehouseItem) => { setEditItem(w); setForm({ name: w.name, code: w.code || "", address: w.address || "", capacity: w.capacity ? String(w.capacity) : "", description: w.description || "" }); setDialogOpen(true) }

  const handleSave = async () => {
    if (!form.name) { toast.error("Depo adı zorunludur"); return }
    const method = editItem ? "PUT" : "POST"
    const body = editItem ? { ...form, capacity: form.capacity ? parseFloat(form.capacity) : null, id: editItem.id } : { ...form, capacity: form.capacity ? parseFloat(form.capacity) : null }
    try {
      const res = await fetch("/api/definitions/warehouses", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      const data = await res.json()
      if (data.success) { toast.success(editItem ? "Güncellendi" : "Oluşturuldu"); setDialogOpen(false); fetchData() }
      else toast.error(data.error)
    } catch { toast.error("Hata") }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Bu depoyu silmek istediğinize emin misiniz?")) return
    try {
      const res = await fetch("/api/definitions/warehouses?id=" + id, { method: "DELETE" })
      const data = await res.json()
      if (data.success) { toast.success("Silindi"); fetchData() } else toast.error(data.error)
    } catch { toast.error("Hata") }
  }

  return (
    <div className="space-y-6 p-6">
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3"><Warehouse className="h-6 w-6 text-green-600" /><CardTitle>Depo Tanımları ({warehouses.length})</CardTitle></div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={fetchData}><RefreshCw className="h-4 w-4 mr-1" />Yenile</Button>
              <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={openCreate}><Plus className="h-4 w-4 mr-1" />Yeni Depo</Button>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 mt-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
              <div className="text-lg font-bold text-blue-700">{warehouses.length}</div>
              <div className="text-xs text-blue-600">Toplam Depo</div>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
              <div className="text-lg font-bold text-green-700">{warehouses.reduce((t, w) => t + (parseInt(String(w.sectionCount)) || 0), 0)}</div>
              <div className="text-xs text-green-600">Toplam Bölüm</div>
            </div>
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-center">
              <div className="text-lg font-bold text-purple-700">{warehouses.reduce((t, w) => t + (parseFloat(String(w.totalStock)) || 0), 0).toLocaleString("tr-TR")}</div>
              <div className="text-xs text-purple-600">Toplam Stok</div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-green-600" /></div>
          ) : warehouses.length === 0 ? (
            <div className="text-center py-12 text-gray-400"><Warehouse className="h-12 w-12 mx-auto mb-3" /><p>Henüz depo eklenmemiş</p></div>
          ) : (
            <Table>
              <TableHeader><TableRow><TableHead>Depo Adı</TableHead><TableHead>Kod</TableHead><TableHead>Adres</TableHead><TableHead>Kapasite</TableHead><TableHead>Bölüm</TableHead><TableHead>Stok</TableHead><TableHead className="w-[80px]">İşlem</TableHead></TableRow></TableHeader>
              <TableBody>
                {warehouses.map(w => (
                  <TableRow key={w.id} className="cursor-pointer hover:bg-muted/50" onClick={() => router.push(`/dashboard/warehouses/${w.id}`)}>
                    <TableCell className="font-medium"><div className="flex items-center gap-2"><Warehouse className="h-4 w-4 text-green-600" />{w.name}</div></TableCell>
                    <TableCell className="text-sm text-gray-500">{w.code || "-"}</TableCell>
                    <TableCell className="text-sm text-gray-500"><div className="flex items-center gap-1"><MapPin className="h-3 w-3" />{w.address || "-"}</div></TableCell>
                    <TableCell className="text-sm">{w.capacity ? Number(w.capacity).toLocaleString("tr-TR") : "-"}</TableCell>
                    <TableCell><Badge variant="outline">{w.sectionCount || 0}</Badge></TableCell>
                    <TableCell className="text-sm font-medium">{Number(w.totalStock || 0).toLocaleString("tr-TR")}</TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(w)}><Edit className="h-3.5 w-3.5" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-red-600" onClick={() => handleDelete(w.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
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
          <DialogHeader><DialogTitle>{editItem ? "Depo Düzenle" : "Yeni Depo"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Depo Adı *</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Kod</Label><Input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value }))} placeholder="WH-001" /></div>
            <div className="space-y-2"><Label>Adres</Label><Input value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} /></div>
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
