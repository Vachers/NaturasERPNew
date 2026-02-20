"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Plus, Search, Download, Eye, Edit, Trash2, CheckCircle, Clock, TrendingUp,
  Factory, MoreHorizontal, PlayCircle, XCircle, RotateCcw,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

interface ProductionRecord {
  id: string
  code: string
  batchNumber: string
  date: string
  status: string
  notes: string | null
  bunker1Product: any
  bunker2Product: any
  bunker3Product: any
  bunker4Product: any
  batches: any[]
  _count: { batches: number }
  createdBy: string | null
  createdAt: string
}

export default function AutomationPage() {
  const router = useRouter()
  const [productions, setProductions] = useState<ProductionRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("ALL")

  // Delete dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Edit dialog state
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [editingRecord, setEditingRecord] = useState<ProductionRecord | null>(null)
  const [editNotes, setEditNotes] = useState("")
  const [editBatchNumber, setEditBatchNumber] = useState("")
  const [isSaving, setIsSaving] = useState(false)

  // Detail dialog state
  const [detailDialogOpen, setDetailDialogOpen] = useState(false)
  const [detailRecord, setDetailRecord] = useState<any>(null)
  const [isLoadingDetail, setIsLoadingDetail] = useState(false)

  useEffect(() => {
    loadProductions()
  }, [])

  const loadProductions = async () => {
    setIsLoading(true)
    try {
      const res = await fetch("/api/automation/production?limit=50")
      const data = await res.json()
      if (data.success) {
        setProductions(data.data || [])
      } else {
        toast.error(data.error || "Üretimler yüklenemedi")
      }
    } catch (error) {
      console.error("Error loading productions:", error)
      toast.error("Üretimler yüklenirken hata oluştu")
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!deletingId) return
    setIsDeleting(true)
    try {
      const res = await fetch(`/api/automation/production/${deletingId}`, { method: "DELETE" })
      const data = await res.json()
      if (data.success) {
        toast.success("Üretim kaydı silindi")
        setProductions(prev => prev.filter(p => p.id !== deletingId))
      } else {
        toast.error(data.error || "Silme işlemi başarısız")
      }
    } catch (error) {
      toast.error("Silme sırasında hata oluştu")
    } finally {
      setIsDeleting(false)
      setDeleteDialogOpen(false)
      setDeletingId(null)
    }
  }

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/automation/production/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })
      const data = await res.json()
      if (data.success) {
        toast.success(`Durum güncellendi: ${getStatusLabel(newStatus)}`)
        setProductions(prev => prev.map(p => p.id === id ? { ...p, status: newStatus } : p))
      } else {
        toast.error(data.error || "Durum güncellenemedi")
      }
    } catch (error) {
      toast.error("Durum güncellenirken hata oluştu")
    }
  }

  const handleEditSave = async () => {
    if (!editingRecord) return
    setIsSaving(true)
    try {
      const res = await fetch(`/api/automation/production/${editingRecord.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ batchNumber: editBatchNumber, notes: editNotes }),
      })
      const data = await res.json()
      if (data.success) {
        toast.success("Kayıt güncellendi")
        setProductions(prev => prev.map(p =>
          p.id === editingRecord.id ? { ...p, batchNumber: editBatchNumber, notes: editNotes } : p
        ))
        setEditDialogOpen(false)
      } else {
        toast.error(data.error || "Güncelleme başarısız")
      }
    } catch (error) {
      toast.error("Güncelleme sırasında hata oluştu")
    } finally {
      setIsSaving(false)
    }
  }

  const handleViewDetail = async (id: string) => {
    setIsLoadingDetail(true)
    setDetailDialogOpen(true)
    try {
      const res = await fetch(`/api/automation/production/${id}`)
      const data = await res.json()
      if (data.success) {
        setDetailRecord(data.data)
      } else {
        toast.error("Detay yüklenemedi")
        setDetailDialogOpen(false)
      }
    } catch (error) {
      toast.error("Detay yüklenirken hata oluştu")
      setDetailDialogOpen(false)
    } finally {
      setIsLoadingDetail(false)
    }
  }

  const openEditDialog = (record: ProductionRecord) => {
    setEditingRecord(record)
    setEditBatchNumber(record.batchNumber || "")
    setEditNotes(record.notes || "")
    setEditDialogOpen(true)
  }

  const openDeleteDialog = (id: string) => {
    setDeletingId(id)
    setDeleteDialogOpen(true)
  }

  const getStatusLabel = (status: string) => {
    const map: Record<string, string> = {
      PLANNING: "Planlama", IN_PROGRESS: "Devam Ediyor", COMPLETED: "Tamamlandı", CANCELLED: "İptal",
    }
    return map[status] || status
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return <Badge className="bg-green-100 text-green-700 border-green-200">Tamamlandı</Badge>
      case "PLANNING":
        return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">Planlama</Badge>
      case "IN_PROGRESS":
        return <Badge className="bg-blue-100 text-blue-700 border-blue-200">Devam Ediyor</Badge>
      case "CANCELLED":
        return <Badge className="bg-red-100 text-red-700 border-red-200">İptal</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const filteredProductions = productions.filter((prod) => {
    const matchesSearch =
      (prod.code || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (prod.batchNumber || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (prod.notes || "").toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "ALL" || prod.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const stats = {
    total: productions.length,
    completed: productions.filter((p) => p.status === "COMPLETED").length,
    planning: productions.filter((p) => p.status === "PLANNING").length,
    totalBatches: productions.reduce((sum, p) => sum + (p._count?.batches || 0), 0),
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Üretim Yönetimi</h1>
          <p className="text-gray-600 mt-1">Batch bazlı üretim kayıtları ve takip sistemi</p>
        </div>
        <Link href="/dashboard/automation/production/new">
          <Button className="gap-2"><Plus className="h-4 w-4" />Yeni Üretim Kaydı</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-6"><div className="flex items-center justify-between"><div><p className="text-sm text-gray-600">Toplam Üretim</p><p className="text-2xl font-bold text-gray-900">{stats.total}</p></div><div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center"><Factory className="h-6 w-6 text-blue-600" /></div></div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex items-center justify-between"><div><p className="text-sm text-gray-600">Tamamlanan</p><p className="text-2xl font-bold text-green-600">{stats.completed}</p></div><div className="h-12 w-12 rounded-lg bg-green-100 flex items-center justify-center"><CheckCircle className="h-6 w-6 text-green-600" /></div></div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex items-center justify-between"><div><p className="text-sm text-gray-600">Planlama</p><p className="text-2xl font-bold text-yellow-600">{stats.planning}</p></div><div className="h-12 w-12 rounded-lg bg-yellow-100 flex items-center justify-center"><Clock className="h-6 w-6 text-yellow-600" /></div></div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex items-center justify-between"><div><p className="text-sm text-gray-600">Toplam Batch</p><p className="text-2xl font-bold text-gray-900">{stats.totalBatches}</p></div><div className="h-12 w-12 rounded-lg bg-purple-100 flex items-center justify-center"><TrendingUp className="h-6 w-6 text-purple-600" /></div></div></CardContent></Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input placeholder="Üretim kodu veya batch numarası ara..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9" />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48"><SelectValue placeholder="Durum Filtrele" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tüm Durumlar</SelectItem>
                <SelectItem value="PLANNING">Planlama</SelectItem>
                <SelectItem value="IN_PROGRESS">Devam Ediyor</SelectItem>
                <SelectItem value="COMPLETED">Tamamlandı</SelectItem>
                <SelectItem value="CANCELLED">İptal</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" className="gap-2" onClick={loadProductions}><RotateCcw className="h-4 w-4" />Yenile</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Üretim Kayıtları</CardTitle>
          <CardDescription>Tüm batch bazlı üretim kayıtlarınız</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-gray-500">Yükleniyor...</div>
          ) : filteredProductions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">Henüz üretim kaydı yok</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Üretim Kodu</TableHead>
                    <TableHead>Batch No</TableHead>
                    <TableHead>Batch Sayısı</TableHead>
                    <TableHead>Tarih</TableHead>
                    <TableHead>Durum</TableHead>
                    <TableHead>Notlar</TableHead>
                    <TableHead className="text-right">İşlemler</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProductions.map((production) => (
                    <TableRow key={production.id}>
                      <TableCell className="font-mono text-sm">{production.code}</TableCell>
                      <TableCell>{production.batchNumber}</TableCell>
                      <TableCell>{production._count?.batches || 0} batch</TableCell>
                      <TableCell>{production.date ? new Date(production.date).toLocaleDateString("tr-TR") : "-"}</TableCell>
                      <TableCell>{getStatusBadge(production.status)}</TableCell>
                      <TableCell className="text-sm text-gray-600 max-w-[200px] truncate">{production.notes || "-"}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm"><MoreHorizontal className="h-4 w-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleViewDetail(production.id)}>
                              <Eye className="h-4 w-4 mr-2" />Görüntüle
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => openEditDialog(production)}>
                              <Edit className="h-4 w-4 mr-2" />Düzenle
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {production.status !== "IN_PROGRESS" && (
                              <DropdownMenuItem onClick={() => handleStatusChange(production.id, "IN_PROGRESS")}>
                                <PlayCircle className="h-4 w-4 mr-2 text-blue-600" />Üretime Başla
                              </DropdownMenuItem>
                            )}
                            {production.status !== "COMPLETED" && (
                              <DropdownMenuItem onClick={() => handleStatusChange(production.id, "COMPLETED")}>
                                <CheckCircle className="h-4 w-4 mr-2 text-green-600" />Tamamla
                              </DropdownMenuItem>
                            )}
                            {production.status !== "CANCELLED" && (
                              <DropdownMenuItem onClick={() => handleStatusChange(production.id, "CANCELLED")}>
                                <XCircle className="h-4 w-4 mr-2 text-orange-600" />İptal Et
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => openDeleteDialog(production.id)} className="text-red-600 focus:text-red-600">
                              <Trash2 className="h-4 w-4 mr-2" />Sil
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Silme Onay Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Üretim Kaydını Sil</DialogTitle>
            <DialogDescription>Bu üretim kaydını ve ilişkili tüm batch verilerini silmek istediğinize emin misiniz? Bu işlem geri alınamaz.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} disabled={isDeleting}>İptal</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? "Siliniyor..." : "Sil"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Düzenleme Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Üretim Kaydını Düzenle</DialogTitle>
            <DialogDescription>{editingRecord?.code}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Batch Numarası</Label>
              <Input value={editBatchNumber} onChange={(e) => setEditBatchNumber(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Notlar</Label>
              <Textarea value={editNotes} onChange={(e) => setEditNotes(e.target.value)} rows={3} placeholder="Üretim notları..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)} disabled={isSaving}>İptal</Button>
            <Button onClick={handleEditSave} disabled={isSaving}>
              {isSaving ? "Kaydediliyor..." : "Kaydet"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detay Görüntüleme Dialog */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Üretim Detayı</DialogTitle>
            <DialogDescription>{detailRecord?.code}</DialogDescription>
          </DialogHeader>
          {isLoadingDetail ? (
            <div className="text-center py-8 text-gray-500">Yükleniyor...</div>
          ) : detailRecord ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><p className="text-sm text-gray-500">Üretim Kodu</p><p className="font-mono font-medium">{detailRecord.code}</p></div>
                <div><p className="text-sm text-gray-500">Batch No</p><p className="font-medium">{detailRecord.batchNumber}</p></div>
                <div><p className="text-sm text-gray-500">Tarih</p><p>{detailRecord.date ? new Date(detailRecord.date).toLocaleDateString("tr-TR") : "-"}</p></div>
                <div><p className="text-sm text-gray-500">Durum</p>{getStatusBadge(detailRecord.status)}</div>
                <div><p className="text-sm text-gray-500">Oluşturan</p><p>{detailRecord.createdBy || "-"}</p></div>
                <div><p className="text-sm text-gray-500">Oluşturma Tarihi</p><p>{detailRecord.createdAt ? new Date(detailRecord.createdAt).toLocaleString("tr-TR") : "-"}</p></div>
              </div>
              {detailRecord.notes && (
                <div><p className="text-sm text-gray-500">Notlar</p><p className="text-sm mt-1 p-2 bg-gray-50 rounded">{detailRecord.notes}</p></div>
              )}
              {detailRecord.batches && detailRecord.batches.length > 0 && (
                <div>
                  <p className="text-sm text-gray-500 mb-2">Batch Verileri ({detailRecord.batches.length} kayıt)</p>
                  <div className="border rounded-lg overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-xs">Sıra</TableHead>
                          <TableHead className="text-xs">B1 kg</TableHead>
                          <TableHead className="text-xs">B2 kg</TableHead>
                          <TableHead className="text-xs">B3 kg</TableHead>
                          <TableHead className="text-xs">B4 kg</TableHead>
                          <TableHead className="text-xs">Toplam</TableHead>
                          <TableHead className="text-xs">Protein</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {detailRecord.batches.map((batch: any) => (
                          <TableRow key={batch.id}>
                            <TableCell className="text-xs">{batch.rowNumber}</TableCell>
                            <TableCell className="text-xs">{batch.bunker1Amount?.toFixed(1) || "0"}</TableCell>
                            <TableCell className="text-xs">{batch.bunker2Amount?.toFixed(1) || "0"}</TableCell>
                            <TableCell className="text-xs">{batch.bunker3Amount?.toFixed(1) || "0"}</TableCell>
                            <TableCell className="text-xs">{batch.bunker4Amount?.toFixed(1) || "0"}</TableCell>
                            <TableCell className="text-xs font-medium">{batch.totalAmount?.toFixed(1) || "0"}</TableCell>
                            <TableCell className="text-xs">{batch.totalProtein?.toFixed(2) || "0"}%</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
