"use client"

import React, { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, FileText, TrendingUp, Calendar, Building2 } from "lucide-react"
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
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Sevkiyat Raporları</h1>
        <p className="text-muted-foreground mt-1">
          Sevkiyat performansı ve analiz raporları
        </p>
      </div>

      {/* Cari Hesap Bazlı Rapor */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Cari Hesap Bazlı Sevkiyat Raporu
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <Label htmlFor="cariId">Cari Hesap ID</Label>
              <Input
                id="cariId"
                placeholder="Cari hesap ID'sini girin"
                value={cariId}
                onChange={(e) => setCariId(e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={fetchAccountReport} disabled={loadingAccount}>
                {loadingAccount ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Yükleniyor...
                  </>
                ) : (
                  <>
                    <FileText className="h-4 w-4 mr-2" />
                    Rapor Oluştur
                  </>
                )}
              </Button>
            </div>
          </div>

          {accountReport && (
            <div className="space-y-4 mt-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold">{accountReport.totalShipments}</div>
                    <p className="text-xs text-muted-foreground">Toplam Sevkiyat</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold">
                      {accountReport.totalAmount.toLocaleString("tr-TR")} ₺
                    </div>
                    <p className="text-xs text-muted-foreground">Toplam Tutar</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold">
                      {accountReport.averageDeliveryTime.toFixed(1)} gün
                    </div>
                    <p className="text-xs text-muted-foreground">Ortalama Teslimat Süresi</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-lg font-bold">{accountReport.cariName}</div>
                    <p className="text-xs text-muted-foreground">Cari Hesap</p>
                  </CardContent>
                </Card>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Durum Bazlı Dağılım</h3>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Durum</TableHead>
                      <TableHead className="text-right">Sevkiyat Sayısı</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Object.entries(accountReport.shipmentsByStatus)
                      .filter(([_, count]) => count > 0)
                      .map(([status, count]) => (
                        <TableRow key={status}>
                          <TableCell>
                            <Badge variant="outline">
                              {statusLabels[status as ShipmentStatus]}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-medium">{count}</TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Aylık Performans Raporu */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Aylık Performans Raporu
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <Label htmlFor="year">Yıl</Label>
              <Select value={year} onValueChange={setYear}>
                <SelectTrigger id="year">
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
              <Label htmlFor="month">Ay</Label>
              <Select value={month} onValueChange={setMonth}>
                <SelectTrigger id="month">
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
              <Button onClick={fetchMonthlyReport} disabled={loadingMonthly}>
                {loadingMonthly ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Yükleniyor...
                  </>
                ) : (
                  <>
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Rapor Oluştur
                  </>
                )}
              </Button>
            </div>
          </div>

          {monthlyReport && (
            <div className="space-y-4 mt-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold">
                      {monthlyReport.onTimeDeliveryRate.toFixed(1)}%
                    </div>
                    <p className="text-xs text-muted-foreground">Zamanında Teslimat Oranı</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold">
                      {monthlyReport.averageCost.toLocaleString("tr-TR")} ₺
                    </div>
                    <p className="text-xs text-muted-foreground">Ortalama Maliyet</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold">{monthlyReport.totalShipments}</div>
                    <p className="text-xs text-muted-foreground">Toplam Sevkiyat</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold">{monthlyReport.totalDelivered}</div>
                    <p className="text-xs text-muted-foreground">Teslim Edilen</p>
                  </CardContent>
                </Card>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">En Çok Sevkiyat Yapılan Cariler</h3>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Cari Hesap</TableHead>
                      <TableHead className="text-right">Sevkiyat Sayısı</TableHead>
                      <TableHead className="text-right">Toplam Tutar</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {monthlyReport.topAccounts.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={3} className="text-center text-muted-foreground">
                          Bu ay için veri bulunmuyor
                        </TableCell>
                      </TableRow>
                    ) : (
                      monthlyReport.topAccounts.map((account) => (
                        <TableRow key={account.cariId}>
                          <TableCell className="font-medium">{account.cariName}</TableCell>
                          <TableCell className="text-right">{account.shipmentCount}</TableCell>
                          <TableCell className="text-right">
                            {account.totalAmount.toLocaleString("tr-TR")} ₺
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Üretim Emri Bazlı Sevkiyat Takip Raporu */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Üretim Emri Bazlı Sevkiyat Takip Raporu
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              Üretim emri bazlı rapor için sevkiyat listesinde üretim emri filtresini kullanabilirsiniz
            </p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => window.location.href = "/dashboard/shipment/list"}
            >
              Sevkiyat Listesine Git
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
