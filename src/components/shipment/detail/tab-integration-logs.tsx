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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  Loader2,
  AlertCircle,
} from "lucide-react"
import { toast } from "sonner"

/**
 * Integration Logs Tab Component
 * Displays module-based integration statuses (success/failed)
 * Provides retry button for failed integrations
 * 
 * Requirements: 5.5, 15.2
 */

interface TabIntegrationLogsProps {
  shipmentId: string
}

interface IntegrationLog {
  id: string
  module: string
  action: string
  status: "SUCCESS" | "FAILED" | "PENDING" | "RETRYING"
  requestData?: Record<string, unknown>
  responseData?: Record<string, unknown>
  errorMessage?: string
  retryCount: number
  maxRetries: number
  lastRetryAt?: string
  createdAt: string
}

const MODULE_LABELS: Record<string, string> = {
  stock: "Stok Modülü",
  cari: "Cari Hesaplar",
  production: "Üretim",
  laboratory: "Laboratuvar",
  vehicle: "Araç Yönetimi",
  personnel: "Personel",
}

const ACTION_LABELS: Record<string, string> = {
  stock_movement: "Stok Hareketi",
  cari_movement: "Cari Hareket",
  production_update: "Üretim Güncelleme",
  lab_request: "Lab Test Talebi",
  vehicle_status: "Araç Durum Güncelleme",
  driver_history: "Sürücü Geçmiş Kaydı",
}

const STATUS_COLORS: Record<string, string> = {
  SUCCESS: "bg-green-500",
  FAILED: "bg-red-500",
  PENDING: "bg-yellow-500",
  RETRYING: "bg-orange-500",
}

const STATUS_LABELS: Record<string, string> = {
  SUCCESS: "Başarılı",
  FAILED: "Hatalı",
  PENDING: "Beklemede",
  RETRYING: "Yeniden Deneniyor",
}

export default function TabIntegrationLogs({ shipmentId }: TabIntegrationLogsProps) {
  const [logs, setLogs] = useState<IntegrationLog[]>([])
  const [loading, setLoading] = useState(true)
  const [retrying, setRetrying] = useState<string | null>(null)
  const [expandedLogs, setExpandedLogs] = useState<Set<string>>(new Set())

  /**
   * Fetch integration logs from API
   */
  const fetchLogs = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/shipments/${shipmentId}/integration-logs`)
      const data = await response.json()

      if (data.success && data.data) {
        // Sort by created date descending
        const sortedLogs = data.data.sort(
          (a: IntegrationLog, b: IntegrationLog) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
        setLogs(sortedLogs)
      } else {
        console.error("Failed to fetch logs:", data.error)
      }
    } catch (error) {
      console.error("Fetch logs error:", error)
      toast.error("Entegrasyon logları yüklenirken hata oluştu")
    } finally {
      setLoading(false)
    }
  }

  /**
   * Retry failed integration
   */
  const handleRetry = async (logId: string) => {
    try {
      setRetrying(logId)
      const response = await fetch(
        `/api/shipments/${shipmentId}/integration-logs/${logId}/retry`,
        {
          method: "POST",
        }
      )

      const data = await response.json()

      if (data.success) {
        toast.success("Entegrasyon yeniden deneniyor")
        fetchLogs() // Refresh logs
      } else {
        toast.error(data.error || "Yeniden deneme başarısız")
      }
    } catch (error) {
      console.error("Retry error:", error)
      toast.error("Sunucu hatası oluştu")
    } finally {
      setRetrying(null)
    }
  }

  /**
   * Toggle log details expansion
   */
  const toggleExpanded = (logId: string) => {
    setExpandedLogs((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(logId)) {
        newSet.delete(logId)
      } else {
        newSet.add(logId)
      }
      return newSet
    })
  }

  useEffect(() => {
    fetchLogs()
  }, [shipmentId])

  const formatDateTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleString("tr-TR", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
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

  if (logs.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center py-12 text-gray-500">
            <AlertCircle className="h-12 w-12 mb-4 text-gray-400" />
            <p>Henüz entegrasyon logu bulunmuyor</p>
            <p className="text-sm text-gray-400 mt-2">
              Entegrasyon logları sevkiyat durumu değiştiğinde oluşturulur
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const successCount = logs.filter((log) => log.status === "SUCCESS").length
  const failedCount = logs.filter((log) => log.status === "FAILED").length
  const pendingCount = logs.filter((log) => log.status === "PENDING").length

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <RefreshCw className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Toplam</p>
                <p className="text-2xl font-bold">{logs.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Başarılı</p>
                <p className="text-2xl font-bold">{successCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-red-100 rounded-lg">
                <XCircle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Hatalı</p>
                <p className="text-2xl font-bold">{failedCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Beklemede</p>
                <p className="text-2xl font-bold">{pendingCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Integration Logs Table */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-2">
            {logs.map((log) => (
              <Collapsible key={log.id}>
                <Card className="border">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 flex-1">
                        <CollapsibleTrigger
                          onClick={() => toggleExpanded(log.id)}
                          className="hover:bg-gray-100 rounded p-1"
                        >
                          {expandedLogs.has(log.id) ? (
                            <ChevronDown className="h-5 w-5 text-gray-500" />
                          ) : (
                            <ChevronRight className="h-5 w-5 text-gray-500" />
                          )}
                        </CollapsibleTrigger>

                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-1">
                            <Badge className={STATUS_COLORS[log.status]}>
                              {STATUS_LABELS[log.status]}
                            </Badge>
                            <span className="font-medium">
                              {MODULE_LABELS[log.module] || log.module}
                            </span>
                            <span className="text-sm text-gray-500">
                              {ACTION_LABELS[log.action] || log.action}
                            </span>
                          </div>
                          <div className="text-xs text-gray-500">
                            {formatDateTime(log.createdAt)}
                            {log.retryCount > 0 && (
                              <span className="ml-3">
                                Deneme: {log.retryCount}/{log.maxRetries}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {log.status === "FAILED" && log.retryCount < log.maxRetries && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRetry(log.id)}
                          disabled={retrying === log.id}
                        >
                          {retrying === log.id ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Deneniyor...
                            </>
                          ) : (
                            <>
                              <RefreshCw className="h-4 w-4 mr-2" />
                              Yeniden Dene
                            </>
                          )}
                        </Button>
                      )}
                    </div>

                    <CollapsibleContent className="mt-4">
                      <div className="space-y-4 pt-4 border-t">
                        {/* Error Message */}
                        {log.errorMessage && (
                          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                            <p className="text-sm font-medium text-red-900 mb-1">
                              Hata Mesajı
                            </p>
                            <p className="text-sm text-red-700">{log.errorMessage}</p>
                          </div>
                        )}

                        {/* Request Data */}
                        {log.requestData && (
                          <div>
                            <p className="text-sm font-medium text-gray-700 mb-2">
                              İstek Verisi
                            </p>
                            <pre className="bg-gray-50 border rounded p-3 text-xs overflow-x-auto">
                              {JSON.stringify(log.requestData, null, 2)}
                            </pre>
                          </div>
                        )}

                        {/* Response Data */}
                        {log.responseData && (
                          <div>
                            <p className="text-sm font-medium text-gray-700 mb-2">
                              Yanıt Verisi
                            </p>
                            <pre className="bg-gray-50 border rounded p-3 text-xs overflow-x-auto">
                              {JSON.stringify(log.responseData, null, 2)}
                            </pre>
                          </div>
                        )}

                        {/* Last Retry */}
                        {log.lastRetryAt && (
                          <div className="text-xs text-gray-500">
                            Son deneme: {formatDateTime(log.lastRetryAt)}
                          </div>
                        )}
                      </div>
                    </CollapsibleContent>
                  </CardContent>
                </Card>
              </Collapsible>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Module Summary */}
      <Card>
        <CardContent className="pt-6">
          <h3 className="font-semibold text-lg mb-4">Modül Bazlı Özet</h3>
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(
              logs.reduce((acc, log) => {
                if (!acc[log.module]) {
                  acc[log.module] = { success: 0, failed: 0, total: 0 }
                }
                acc[log.module].total++
                if (log.status === "SUCCESS") acc[log.module].success++
                if (log.status === "FAILED") acc[log.module].failed++
                return acc
              }, {} as Record<string, { success: number; failed: number; total: number }>)
            ).map(([module, stats]) => (
              <div key={module} className="border rounded-lg p-4">
                <p className="font-medium mb-2">
                  {MODULE_LABELS[module] || module}
                </p>
                <div className="flex gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Toplam:</span>{" "}
                    <span className="font-medium">{stats.total}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Başarılı:</span>{" "}
                    <span className="font-medium text-green-600">{stats.success}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Hatalı:</span>{" "}
                    <span className="font-medium text-red-600">{stats.failed}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
