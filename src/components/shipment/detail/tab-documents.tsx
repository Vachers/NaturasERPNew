"use client"

import React, { useState, useEffect } from "react"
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
import { FileText, Download, Loader2, AlertCircle } from "lucide-react"
import { toast } from "sonner"
import type { ShipmentDetail, ShipmentDocumentDetail } from "@/types/shipment"

/**
 * Documents Tab Component
 * Displays document list (waybill, delivery receipt, dispatch note)
 * Provides PDF download functionality
 * 
 * Requirements: 4.4, 5.2
 */

interface TabDocumentsProps {
  shipment: ShipmentDetail
}

const DOCUMENT_TYPE_LABELS: Record<string, string> = {
  WAYBILL: "İrsaliye",
  DELIVERY_RECEIPT: "Teslimat Makbuzu",
  DISPATCH_NOTE: "Sevk Notu",
}

const DOCUMENT_STATUS_LABELS: Record<string, string> = {
  DRAFT: "Taslak",
  SENT: "Gönderildi",
  APPROVED: "Onaylandı",
  REJECTED: "Reddedildi",
}

const DOCUMENT_STATUS_COLORS: Record<string, string> = {
  DRAFT: "bg-gray-500",
  SENT: "bg-blue-500",
  APPROVED: "bg-green-500",
  REJECTED: "bg-red-500",
}

export default function TabDocuments({ shipment }: TabDocumentsProps) {
  const [documents, setDocuments] = useState<ShipmentDocumentDetail[]>([])
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState<string | null>(null)

  /**
   * Fetch documents from API
   */
  const fetchDocuments = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/shipments/${shipment.id}/documents`)
      const data = await response.json()

      if (data.success && data.data) {
        setDocuments(data.data)
      } else {
        console.error("Failed to fetch documents:", data.error)
      }
    } catch (error) {
      console.error("Fetch documents error:", error)
      toast.error("Belgeler yüklenirken hata oluştu")
    } finally {
      setLoading(false)
    }
  }

  /**
   * Download document as PDF
   */
  const handleDownload = async (documentId: string, documentNumber: string) => {
    try {
      setDownloading(documentId)
      const response = await fetch(
        `/api/shipments/${shipment.id}/documents/pdf?documentId=${documentId}`
      )

      if (!response.ok) {
        throw new Error("Download failed")
      }

      // Get the blob from response
      const blob = await response.blob()

      // Create download link
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${documentNumber}.pdf`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      toast.success("Belge indirildi")
    } catch (error) {
      console.error("Download error:", error)
      toast.error("Belge indirilemedi")
    } finally {
      setDownloading(null)
    }
  }

  useEffect(() => {
    fetchDocuments()
  }, [shipment.id])

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("tr-TR", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (documents.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center py-12 text-gray-500">
            <FileText className="h-12 w-12 mb-4 text-gray-400" />
            <p>Bu sevkiyat için henüz belge oluşturulmamış</p>
            <p className="text-sm text-gray-400 mt-2">
              Belgeler sevkiyat durumu değiştiğinde otomatik oluşturulur
            </p>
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
                <TableHead>Belge Numarası</TableHead>
                <TableHead>Başlık</TableHead>
                <TableHead>Durum</TableHead>
                <TableHead>Oluşturma Tarihi</TableHead>
                <TableHead className="text-right">İşlemler</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {documents.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-gray-500" />
                      <span className="font-medium">
                        {DOCUMENT_TYPE_LABELS[doc.documentType] || doc.documentType}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                      {doc.documentNumber}
                    </code>
                  </TableCell>
                  <TableCell>{doc.title}</TableCell>
                  <TableCell>
                    <Badge className={DOCUMENT_STATUS_COLORS[doc.status]}>
                      {DOCUMENT_STATUS_LABELS[doc.status] || doc.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{formatDate(doc.generatedAt)}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDownload(doc.id, doc.documentNumber)}
                      disabled={downloading === doc.id}
                    >
                      {downloading === doc.id ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          İndiriliyor...
                        </>
                      ) : (
                        <>
                          <Download className="h-4 w-4 mr-2" />
                          PDF İndir
                        </>
                      )}
                    </Button>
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
          <div className="grid grid-cols-4 gap-6">
            <div>
              <p className="text-sm text-gray-500">Toplam Belge</p>
              <p className="text-2xl font-bold mt-1">{documents.length}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">İrsaliye</p>
              <p className="text-2xl font-bold mt-1">
                {documents.filter((d) => d.documentType === "WAYBILL").length}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Teslimat Makbuzu</p>
              <p className="text-2xl font-bold mt-1">
                {documents.filter((d) => d.documentType === "DELIVERY_RECEIPT").length}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Sevk Notu</p>
              <p className="text-2xl font-bold mt-1">
                {documents.filter((d) => d.documentType === "DISPATCH_NOTE").length}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-900">
              <p className="font-medium mb-1">Otomatik Belge Üretimi</p>
              <p className="text-blue-700">
                Belgeler sevkiyat durumu değiştiğinde otomatik olarak oluşturulur:
              </p>
              <ul className="list-disc list-inside mt-2 space-y-1 text-blue-700">
                <li>İrsaliye: Sevkiyat onaylandığında veya teslim edildiğinde</li>
                <li>Teslimat Makbuzu: Sevkiyat teslim edildiğinde</li>
                <li>Sevk Notu: Sevkiyat yola çıktığında</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
