'use client';

import React from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Factory, Cog, TrendingUp, AlertCircle, Plus, Package, Clock, CheckCircle } from 'lucide-react';

export default function ProductionPage() {
  const activeProductions = [
    {
      id: "UR-001",
      productName: "Premium Karışım A",
      targetQuantity: 2500,
      unit: "kg",
      progress: 75,
      status: "IN_PROGRESS",
      startDate: "2024-01-20",
      estimatedEnd: "2024-01-22",
      materials: ["Çimento Portland", "Kum Agrega", "Su"]
    },
    {
      id: "UR-002",
      productName: "Standart Karışım B",
      targetQuantity: 1800,
      unit: "kg",
      progress: 45,
      status: "IN_PROGRESS",
      startDate: "2024-01-21",
      estimatedEnd: "2024-01-23",
      materials: ["Hammadde A", "Hammadde B", "Katkı C"]
    },
    {
      id: "UR-003",
      productName: "Özel Formül C",
      targetQuantity: 900,
      unit: "kg",
      progress: 90,
      status: "QUALITY_CHECK",
      startDate: "2024-01-19",
      estimatedEnd: "2024-01-21",
      materials: ["Özel Hammadde X", "Premium Katkı Y"]
    }
  ];

  const getStatusInfo = (status: string) => {
    switch (status) {
      case "IN_PROGRESS":
        return { label: "Üretimde", color: "bg-blue-100 text-blue-800", icon: <Cog className="h-3 w-3" /> };
      case "QUALITY_CHECK":
        return { label: "Kalite Kontrolü", color: "bg-yellow-100 text-yellow-800", icon: <Clock className="h-3 w-3" /> };
      case "COMPLETED":
        return { label: "Tamamlandı", color: "bg-green-100 text-green-800", icon: <CheckCircle className="h-3 w-3" /> };
      default:
        return { label: "Bilinmiyor", color: "bg-gray-100 text-gray-800", icon: <Package className="h-3 w-3" /> };
    }
  };

  return (
    <div className="flex-1 space-y-8 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Üretim Yönetimi</h2>
          <p className="text-muted-foreground">
            Hammadde karışımları ile üretim süreçlerini yönetin
          </p>
        </div>
        <Link href="/dashboard/production/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Üretim
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Üretim</CardTitle>
            <Factory className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">156</div>
            <p className="text-xs text-muted-foreground">Bu ay</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aktif Üretim</CardTitle>
            <Cog className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">Devam eden</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Verimlilik</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94%</div>
            <p className="text-xs text-muted-foreground">Bu hafta</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bekleyen</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-muted-foreground">Planlama aşamasında</p>
          </CardContent>
        </Card>
      </div>

      {/* Aktif Üretimler */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Factory className="h-5 w-5" />
            Aktif Üretim Süreçleri
          </CardTitle>
          <CardDescription>
            Şu anda devam eden üretim planları ve durumları
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {activeProductions.map((production) => {
              const statusInfo = getStatusInfo(production.status);
              return (
                <div key={production.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-semibold text-gray-900">{production.productName}</h4>
                      <p className="text-sm text-gray-600">Kod: {production.id}</p>
                    </div>
                    <Badge className={statusInfo.color}>
                      <span className="flex items-center gap-1">
                        {statusInfo.icon}
                        {statusInfo.label}
                      </span>
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-3">
                    <div>
                      <p className="text-sm text-gray-500">Hedef Miktar</p>
                      <p className="font-medium">{production.targetQuantity.toLocaleString()} {production.unit}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Başlangıç</p>
                      <p className="font-medium">{production.startDate}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Tahmini Bitiş</p>
                      <p className="font-medium">{production.estimatedEnd}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">İlerleme</p>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full transition-all"
                            style={{ width: `${production.progress}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium">{production.progress}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="mb-3">
                    <p className="text-sm text-gray-500 mb-2">Kullanılan Hammaddeler:</p>
                    <div className="flex flex-wrap gap-1">
                      {production.materials.map((material, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {material}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Package className="h-4 w-4 mr-1" />
                      Detay
                    </Button>
                    {production.status === "IN_PROGRESS" && (
                      <Button variant="outline" size="sm">
                        <Clock className="h-4 w-4 mr-1" />
                        Duraklat
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Hızlı İşlemler */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="hover:bg-gray-50 transition-colors cursor-pointer">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Factory className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold">Üretim Planla</h3>
                <p className="text-sm text-gray-600">Yeni üretim planı oluştur</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Link href="/dashboard/production/recipes">
          <Card className="hover:bg-gray-50 transition-colors cursor-pointer">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Package className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold">Reçeteler</h3>
                  <p className="text-sm text-gray-600">Üretim reçetelerini yönet</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/production/movements">
          <Card className="hover:bg-gray-50 transition-colors cursor-pointer">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                  <h3 className="font-semibold">Hareketler</h3>
                  <p className="text-sm text-gray-600">Üretim hareketlerini gör</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}
