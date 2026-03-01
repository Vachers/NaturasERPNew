"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Loader2, FileText, Trash2, Plus } from "lucide-react"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import type { ShipmentTemplateDetail, ShipmentType, ShipmentPriority } from "@/types/shipment"

const typeLabels: Record<ShipmentType, string> = {
  GELEN: "Gelen Mal",
  GIDEN: "Giden Mal",
}

const priorityLabels: Record<ShipmentPriority, string> = {
  LOW: "Düşük",
  NORMAL: "Normal",
  HIGH: "Yüksek",
  URGENT: "Acil",
  CRITICAL: "Kritik",
}

const priorityColors: Record<ShipmentPriority, string> = {
  LOW: "bg-slate-100 text-slate-700",
  NORMAL: "bg-gray-100 text-gray-700",
  HIGH: "bg-blue-100 text-blue-700",
  URGENT: "bg-yellow-100 text-yellow-700",
  CRITICAL: "bg-red-100 text-red-700",
}

export default function ShipmentTemplatesPage() {
  const [templates, setTemplates] = useState<ShipmentTemplateDetail[]>([])
  const [loading, setLoading] = useState(true)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [templateToDelete, setTemplateToDelete] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    fetchTemplates()
  }, [])

  const fetchTemplates = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/shipments/templates")
      const data = await res.json()

      if (data.success) {
        setTemplates(data.data || [])
      } else {
        toast({
          title: "Hata",
          description: data.error || "Şablonlar yüklenemedi",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error fetching templates:", error)
      toast({
        title: "Hata",
        description: "Şablonlar yüklenirken bir hata oluştu",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCreateFromTemplate = async (templateId: string) => {
    try {
      const res = await fetch("/api/shipments/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId,
          overrides: {
            departureDate: new Date().toISOString(),
          },
        }),
      })

      const data = await res.json()

      if (data.success) {
        toast({
          title: "Başarılı",
          description: "Şablondan sevkiyat oluşturuldu",
        })
        router.push(`/dashboard/shipment/${data.data.id}`)
      } else {
        toast({
          title: "Hata",
          description: data.error || "Sevkiyat oluşturulamadı",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error creating from template:", error)
      toast({
        title: "Hata",
        description: "Sevkiyat oluşturulurken bir hata oluştu",
        variant: "destructive",
      })
    }
  }

  const handleDeleteClick = (templateId: string) => {
    setTemplateToDelete(templateId)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!templateToDelete) return

    setDeleting(true)
    try {
      const res = await fetch(`/api/shipments/templates/${templateToDelete}`, {
        method: "DELETE",
      })

      const data = await res.json()

      if (data.success) {
        toast({
          title: "Başarılı",
          description: "Şablon silindi",
        })
        setTemplates(templates.filter((t) => t.id !== templateToDelete))
      } else {
        toast({
          title: "Hata",
          description: data.error || "Şablon silinemedi",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error deleting template:", error)
      toast({
        title: "Hata",
        description: "Şablon silinirken bir hata oluştu",
        variant: "destructive",
      })
    } finally {
      setDeleting(false)
      setDeleteDialogOpen(false)
      setTemplateToDelete(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Sevkiyat Şablonları</h1>
          <p className="text-muted-foreground mt-1">
            Sık kullanılan sevkiyat yapılandırmalarını şablon olarak kaydedin
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Şablon Listesi
          </CardTitle>
        </CardHeader>
        <CardContent>
          {templates.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Henüz şablon bulunmuyor</p>
              <p className="text-sm text-muted-foreground mt-2">
                Bir sevkiyatı şablon olarak kaydetmek için sevkiyat detay sayfasını ziyaret edin
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Şablon Adı</TableHead>
                  <TableHead>Açıklama</TableHead>
                  <TableHead>Tür</TableHead>
                  <TableHead>Öncelik</TableHead>
                  <TableHead>Cari</TableHead>
                  <TableHead>Kullanım</TableHead>
                  <TableHead>Oluşturma</TableHead>
                  <TableHead className="text-right">İşlemler</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {templates.map((template) => (
                  <TableRow key={template.id}>
                    <TableCell className="font-medium">{template.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {template.description || "-"}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{typeLabels[template.type]}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={priorityColors[template.priority]}>
                        {priorityLabels[template.priority]}
                      </Badge>
                    </TableCell>
                    <TableCell>{template.cariName || "-"}</TableCell>
                    <TableCell>{template.usageCount} kez</TableCell>
                    <TableCell>
                      {new Date(template.createdAt).toLocaleDateString("tr-TR")}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => handleCreateFromTemplate(template.id)}
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          Sevkiyat Oluştur
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteClick(template.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Şablonu Sil</DialogTitle>
            <DialogDescription>
              Bu şablonu silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={deleting}
            >
              İptal
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteConfirm}
              disabled={deleting}
            >
              {deleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Siliniyor...
                </>
              ) : (
                "Sil"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
