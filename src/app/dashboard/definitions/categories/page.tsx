"use client"

import React, { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog"
import {
  FolderTree, Plus, Edit, Trash2, Loader2, AlertCircle, ChevronRight, ChevronDown, RefreshCw
} from "lucide-react"
import { toast } from "sonner"

interface Category {
  id: string; name: string; code: string; description: string
  parentId: string | null; sortOrder: number; isActive: boolean
  children?: Category[]
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editItem, setEditItem] = useState<Category | null>(null)
  const [form, setForm] = useState({ name: "", code: "", description: "", parentId: "", sortOrder: 0 })
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/definitions/categories")
      const data = await res.json()
      if (data.success) setCategories(data.data || [])
    } catch { toast.error("Veri alınamadı") }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const buildTree = (items: Category[], parentId: string | null = null): Category[] => {
    return items
      .filter(i => i.parentId === parentId)
      .map(i => ({ ...i, children: buildTree(items, i.id) }))
      .sort((a, b) => a.sortOrder - b.sortOrder)
  }

  const tree = buildTree(categories)
  const rootCategories = categories.filter(c => !c.parentId)

  const toggleExpand = (id: string) => {
    setExpanded(prev => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const openCreate = (parentId?: string) => {
    setEditItem(null)
    setForm({ name: "", code: "", description: "", parentId: parentId || "", sortOrder: 0 })
    setDialogOpen(true)
  }

  const openEdit = (cat: Category) => {
    setEditItem(cat)
    setForm({ name: cat.name, code: cat.code || "", description: cat.description || "", parentId: cat.parentId || "", sortOrder: cat.sortOrder })
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!form.name) { toast.error("Kategori adı zorunludur"); return }
    try {
      const method = editItem ? "PUT" : "POST"
      const body = editItem ? { ...form, id: editItem.id } : form
      const res = await fetch("/api/definitions/categories", {
        method, headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      })
      const data = await res.json()
      if (data.success) {
        toast.success(editItem ? "Kategori güncellendi" : "Kategori oluşturuldu")
        setDialogOpen(false)
        fetchData()
      } else toast.error(data.error)
    } catch { toast.error("Hata oluştu") }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Bu kategoriyi silmek istediğinize emin misiniz?")) return
    try {
      const res = await fetch("/api/definitions/categories?id=" + id, { method: "DELETE" })
      const data = await res.json()
      if (data.success) { toast.success("Silindi"); fetchData() }
      else toast.error(data.error)
    } catch { toast.error("Hata oluştu") }
  }

  const renderTreeRow = (cat: Category, level: number = 0): React.ReactNode => {
    const hasChildren = cat.children && cat.children.length > 0
    const isExpanded = expanded.has(cat.id)
    return (
      <React.Fragment key={cat.id}>
        <TableRow className="hover:bg-gray-50">
          <TableCell>
            <div className="flex items-center" style={{ paddingLeft: level * 24 }}>
              {hasChildren ? (
                <button onClick={() => toggleExpand(cat.id)} className="mr-2 p-0.5 hover:bg-gray-200 rounded">
                  {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </button>
              ) : <span className="w-6" />}
              <FolderTree className="h-4 w-4 text-green-600 mr-2" />
              <span className="font-medium">{cat.name}</span>
            </div>
          </TableCell>
          <TableCell className="text-sm text-gray-500">{cat.code || "-"}</TableCell>
          <TableCell className="text-sm text-gray-500 max-w-[200px] truncate">{cat.description || "-"}</TableCell>
          <TableCell><Badge className={cat.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}>{cat.isActive ? "Aktif" : "Pasif"}</Badge></TableCell>
          <TableCell>
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openCreate(cat.id)} title="Alt kategori ekle"><Plus className="h-3.5 w-3.5" /></Button>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(cat)}><Edit className="h-3.5 w-3.5" /></Button>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-red-600" onClick={() => handleDelete(cat.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
            </div>
          </TableCell>
        </TableRow>
        {hasChildren && isExpanded && cat.children!.map(child => renderTreeRow(child, level + 1))}
      </React.Fragment>
    )
  }

  return (
    <div className="space-y-6 p-6">
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FolderTree className="h-6 w-6 text-green-600" />
              <CardTitle>Ürün Kategorileri ({categories.length})</CardTitle>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={fetchData}><RefreshCw className="h-4 w-4 mr-1" />Yenile</Button>
              <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => openCreate()}>
                <Plus className="h-4 w-4 mr-1" />Yeni Kategori
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-green-600" /></div>
          ) : categories.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <FolderTree className="h-12 w-12 mx-auto mb-3" />
              <p>Henüz kategori eklenmemiş</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Kategori</TableHead><TableHead>Kod</TableHead><TableHead>Açıklama</TableHead><TableHead>Durum</TableHead><TableHead className="w-[120px]">İşlem</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>{tree.map(cat => renderTreeRow(cat))}</TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editItem ? "Kategori Düzenle" : "Yeni Kategori"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Kategori Adı *</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Kod</Label><Input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value }))} placeholder="KAT-001" /></div>
            <div className="space-y-2"><Label>Açıklama</Label><Input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
            <div className="space-y-2">
              <Label>Üst Kategori</Label>
              <Select value={form.parentId || "none"} onValueChange={v => setForm(f => ({ ...f, parentId: v === "none" ? "" : v }))}>
                <SelectTrigger><SelectValue placeholder="Seçin..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Ana Kategori (Üst yok)</SelectItem>
                  {rootCategories.filter(c => c.id !== editItem?.id).map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Sıralama</Label><Input type="number" value={form.sortOrder} onChange={e => setForm(f => ({ ...f, sortOrder: parseInt(e.target.value) || 0 }))} /></div>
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
