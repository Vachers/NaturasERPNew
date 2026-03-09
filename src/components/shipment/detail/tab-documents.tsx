"use client"

import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { FileText, Download, Eye, AlertCircle } from "lucide-react"
import type { ShipmentDetail } from "@/types/shipment"

/**
 * Documents Tab Component
 * Displays uploaded documents (invoices, waybills, weighbridge tickets, etc.)
 * Provides view and download functionality
 * 
 * Requirements: 4.4, 5.2
 */

interface TabDocumentsProps {
  shipment: ShipmentDetail
  editMode?: boolean
  onReload?: () => void
}

const DOCUMENT_TYPE_LABELS: Record<string, string> = {
  invoice: "Fatura",
  waybill: "İrsaliye",
  weighbridge: "Kantar Fişi",
  delivery_note: "Teslimat Belgesi",
  other: "Diğer",
}

export default function TabDocuments({ shipment, editMode = false, onReload }: TabDocumentsProps) {
  const [viewingDoc, setViewingDoc] = useState<any>(null)
  
  // Parse documents from JSON field
  const documents = shipment.documents ? 
    (typeof shipment.documents === 'string' ? JSON.parse(shipment.documents) : shipment.documents) 
    : []

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("tr-TR", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  if (documents.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center py-12 text-gray-500">
            <FileText className="h-12 w-12 mb-4 text-gray-400" />
            <p>Bu sevkiyat için belge yüklenmemiş</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Documents Table */}
      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Belge Türü</TableHead>
                <TableHead>Dosya Adı</TableHead>
                <TableHead>Boyut</TableHead>
                <TableHead>Yüklenme Tarihi</TableHead>
                <TableHead className="text-right">İşlemler</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {documents.map((doc: any, index: number) => (
                <TableRow key={index}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-gray-500" />
                      <span className="font-medium">
                        {DOCUMENT_TYPE_LABELS[doc.type] || doc.type}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{doc.name}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-gray-500">
                      {formatFileSize(doc.size || 0)}
                    </span>
                  </TableCell>
                  <TableCell>{formatDate(doc.uploadedAt)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setViewingDoc(doc)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Göster
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => window.open(doc.url, '_blank')}
                      >
                        <Download className="h-4 w-4 mr-1" />
                        İndir
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Document Summary */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-5 gap-6">
            <div>
              <p className="text-sm text-gray-500">Toplam Belge</p>
              <p className="text-2xl font-bold mt-1">{documents.length}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Fatura</p>
              <p className="text-2xl font-bold mt-1">
                {documents.filter((d: any) => d.type === "invoice").length}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">İrsaliye</p>
              <p className="text-2xl font-bold mt-1">
                {documents.filter((d: any) => d.type === "waybill").length}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Kantar Fişi</p>
              <p className="text-2xl font-bold mt-1">
                {documents.filter((d: any) => d.type === "weighbridge").length}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Diğer</p>
              <p className="text-2xl font-bold mt-1">
                {documents.filter((d: any) => d.type === "other" || d.type === "delivery_note").length}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Document Viewer Dialog */}
      <Dialog open={!!viewingDoc} onOpenChange={() => setViewingDoc(null)}>
        <DialogContent className="max-w-4xl h-[80vh]">
          <DialogHeader>
            <DialogTitle>{viewingDoc?.name}</DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-hidden">
            {viewingDoc && (
              <iframe
                src={viewingDoc.url}
                className="w-full h-full border-0"
                title={viewingDoc.name}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
