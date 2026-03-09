"use client"

import React, { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  Loader2, FileText, TrendingUp, Calendar, Building2, 
  BarChart3, Clock, Package, DollarSign, ArrowRight 
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { AccountShipmentReport, MonthlyPerformance, ShipmentStatus } from "@/types/shipment"

const statusLabels: Record<ShipmentStatus, string> = {
  DRAFT: "Taslak",
  PLANNED: "Planlandı",
  PENDING_APPROVAL: "Onay Bekliyor",
  APPROVED: "Onaylandı",
  REJECTED: "Reddedildi",
  IN_TRANSIT: "Yolda",
  DELAYED: "Gecikmiş",
  DELIVERED: "Teslim Edildi",
  CANCELLED: "İptal",
  INTEGRATION_ERROR: "Entegrasyon Hatası",
}

const statusColors: Record<ShipmentStatus, string> = {
  DRAFT: "bg-gray-100 text-gray-700",
  PLANNED: "bg-blue-100 text-blue-700",
  PENDING_APPROVAL: "bg-yellow-100 text-yellow-700",
  APPROVED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  IN_TRANSIT: "bg-purple-100 text-purple-700",
  DELAYED: "bg-orange-100 text-orange-700",
  DELIVERED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-gray-100 text-gray-700",
  INTEGRATION_ERROR: "bg-red-100 text-red-700",
}

export default function ShipmentReportsPage() {
  const [accountReport, setAccountReport] = useState<AccountShipmentReport | null>(null)
  const [monthlyReport, setMonthlyReport] = useState<MonthlyPerformance | null>(null)
  const [loadingAccount, setLoadingAccount] = useState(false)
  const [loadingMonthly, setLoadingMonthly] = useState(false)
  
  const [cariId, setCariId] = useState("")
  const [year, setYear] = useState(new Date().getFullYear().toString())
  const [month, setMonth] = useState((new Date().getMonth() + 1).toString())
  
  const { toast } = useToast()

  const fetchAccountReport = async () => {
    if (!cariId.trim()) {
      toast({
        title: "Uyarı",
        description: "Lütfen cari hesap ID'si girin",
        variant: "destructive",
      })
      return
    }

    setLoadingAccount(true)
    try {
      const res = await fetch(`/api/shipments/reports/account?cariId=${encodeURIComponent(cariId)}`)
      const data = await res.json()

      if (data.success) {
        setAccountReport(data.data)
      } else {
        toast({
          title: "Hata",
          description: data.error || "Rapor yüklenemedi",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error fetching account report:", error)
      toast({
        title: "Hata",
        description: "Rapor yüklenirken bir hata oluştu",
        variant: "destructive",
      })
    } finally {
      setLoadingAccount(false)
    }
  }

  const fetchMonthlyReport = async () => {
    setLoadingMonthly(true)
    try {
      const res = await fetch(`/api/shipments/reports/monthly?year=${year}&month=${month}`)
      const data = await res.json()

      if (data.success) {
        setMonthlyReport(data.data)
      } else {
        toast({
          title: "Hata",
          description: data.error || "Rapor yüklenemedi",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error fetching monthly report:", error)
      toast({
        title: "Hata",
        description: "Rapor yüklenirken bir hata oluştu",
        variant: "destructive",
      })
    } finally {
      setLoadingMonthly(false)
    }
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Sevkiyat Raporları</h1>
        <p className="text-sm text-muted-foreground">Sevkiyat performansı ve analiz raporları</p>
      </div>

      {/* Cari Hesap Bazlı Rapor */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Building2 className="h-4 w-4 text-blue-600" />
            Cari Hesap Bazlı Sevkiyat Raporu
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">Belirli bir cari hesabın sevkiyat detaylarını görüntüleyin</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <Label htmlFor="cariId" className="text-xs font-medium">Cari Hesap ID</Label>
              <Input
                id="cariId"
                placeholder="Cari hesap ID'sini girin"
                value={cariId}
                onChange={(e) => setCariId(e.target.value)}
                className="mt-1"
              />
            </div>
            <div className="flex items-end">
              <Button onClick={fetchAccountReport} disabled={loadingAccount} size="sm">
                {loadingAccount ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                    Yükleniyor...
                  </>
                ) : (
                  <>
                    <FileText className="h-4 w-4 mr-1" />
                    Rapor Oluştur
                  </>
                )}
              </Button>
            </div>
          </div>

          {accountReport && (
            <div className="space-y-4 mt-6 pt-6 border-t">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <Card className="border-l-4 border-l-blue-500">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">Toplam Sevkiyat</p>
                        <p className="text-2xl font-semibold">{accountReport.totalShipments}</p>
                      </div>
                      <Package className="h-8 w-8 text-blue-500 opacity-80" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-l-4 border-l-green-500">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">Toplam Tutar</p>
                        <p className="text-lg font-semibold text-green-600">
                          {accountReport.totalAmount.toLocaleString("tr-TR", {
                            style: "currency",
                            currency: "TRY",
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 0
                          })}
                        </p>
                      </div>
                      <DollarSign className="h-8 w-8 text-green-500 opacity-80" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-l-4 border-l-purple-500">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">Ort. Teslimat</p>
                        <p className="text-2xl font-semibold">{accountReport.averageDeliveryTime.toFixed(1)}</p>
                        <p className="text-xs text-muted-foreground">gün</p>
                      </div>
                      <Clock className="h-8 w-8 text-purple-500 opacity-80" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-l-4 border-l-indigo-500">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">Cari Hesap</p>
                        <p className="text-sm font-semibold truncate">{accountReport.cariName}</p>
                      </div>
                      <Building2 className="h-8 w-8 text-indigo-500 opacity-80" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold">Durum Bazlı Dağılım</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead className="font-semibold text-xs uppercase tracking-wider">Durum</TableHead>
                        <TableHead className="text-right font-semibold text-xs uppercase tracking-wider">Sevkiyat Sayısı</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.entries(accountReport.shipmentsByStatus)
                        .filter(([_, count]) => count > 0)
                        .map(([status, count]) => (
                          <TableRow key={status} className="hover:bg-muted/50">
                            <TableCell>
                              <Badge variant="secondary" className={statusColors[status as ShipmentStatus]}>
                                {statusLabels[status as ShipmentStatus]}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right font-semibold">{count}</TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Aylık Performans Raporu */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Calendar className="h-4 w-4 text-purple-600" />
            Aylık Performans Raporu
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">Belirli bir aydaki sevkiyat performansını analiz edin</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <Label htmlFor="year" className="text-xs font-medium">Yıl</Label>
              <Select value={year} onValueChange={setYear}>
                <SelectTrigger id="year" className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map((y) => (
                    <SelectItem key={y} value={y.toString()}>
                      {y}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <Label htmlFor="month" className="text-xs font-medium">Ay</Label>
              <Select value={month} onValueChange={setMonth}>
                <SelectTrigger id="month" className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <SelectItem key={m} value={m.toString()}>
                      {new Date(2000, m - 1).toLocaleDateString("tr-TR", { month: "long" })}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button onClick={fetchMonthlyReport} disabled={loadingMonthly} size="sm">
                {loadingMonthly ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                    Yükleniyor...
                  </>
                ) : (
                  <>
                    <TrendingUp className="h-4 w-4 mr-1" />
                    Rapor Oluştur
                  </>
                )}
              </Button>
            </div>
          </div>

          {monthlyReport && (
            <div className="space-y-4 mt-6 pt-6 border-t">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <Card className="border-l-4 border-l-green-500">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">Zamanında Teslimat</p>
                        <p className="text-2xl font-semibold text-green-600">
                          {monthlyReport.onTimeDeliveryRate.toFixed(1)}%
                        </p>
                      </div>
                      <TrendingUp className="h-8 w-8 text-green-500 opacity-80" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-l-4 border-l-blue-500">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">Ortalama Maliyet</p>
                        <p className="text-lg font-semibold text-blue-600">
                          {monthlyReport.averageCost.toLocaleString("tr-TR", {
                            style: "currency",
                            currency: "TRY",
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 0
                          })}
                        </p>
                      </div>
                      <DollarSign className="h-8 w-8 text-blue-500 opacity-80" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-l-4 border-l-purple-500">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">Toplam Sevkiyat</p>
                        <p className="text-2xl font-semibold">{monthlyReport.totalShipments}</p>
                      </div>
                      <Package className="h-8 w-8 text-purple-500 opacity-80" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-l-4 border-l-emerald-500">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">Teslim Edilen</p>
                        <p className="text-2xl font-semibold text-emerald-600">{monthlyReport.totalDelivered}</p>
                      </div>
                      <BarChart3 className="h-8 w-8 text-emerald-500 opacity-80" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold">En Çok Sevkiyat Yapılan Cariler</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead className="font-semibold text-xs uppercase tracking-wider">Cari Hesap</TableHead>
                        <TableHead className="text-right font-semibold text-xs uppercase tracking-wider">Sevkiyat</TableHead>
                        <TableHead className="text-right font-semibold text-xs uppercase tracking-wider">Toplam Tutar</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {monthlyReport.topAccounts.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={3} className="text-center py-12">
                            <FileText className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                            <p className="text-sm text-muted-foreground">Bu ay için veri bulunmuyor</p>
                          </TableCell>
                        </TableRow>
                      ) : (
                        monthlyReport.topAccounts.map((account) => (
                          <TableRow key={account.cariId} className="hover:bg-muted/50">
                            <TableCell className="font-medium">{account.cariName}</TableCell>
                            <TableCell className="text-right font-semibold">{account.shipmentCount}</TableCell>
                            <TableCell className="text-right font-semibold text-green-600">
                              {account.totalAmount.toLocaleString("tr-TR", {
                                style: "currency",
                                currency: "TRY",
                                minimumFractionDigits: 0,
                                maximumFractionDigits: 0
                              })}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Üretim Emri Bazlı Sevkiyat Takip Raporu */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <FileText className="h-4 w-4 text-orange-600" />
            Üretim Emri Bazlı Sevkiyat Takip Raporu
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">Üretim emirlerine göre sevkiyat takibi yapın</p>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-sm text-muted-foreground mb-4">
              Üretim emri bazlı rapor için sevkiyat listesinde üretim emri filtresini kullanabilirsiniz
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.location.href = "/dashboard/shipment/list"}
            >
              Sevkiyat Listesine Git
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
