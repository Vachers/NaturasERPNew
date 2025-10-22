"use client"

import React from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  Factory,
  Package,
  Clock,
  TrendingUp,
  AlertTriangle,
  Play,
  Pause,
  CheckCircle
} from "lucide-react"

export default function ProductionSummaryPage() {
  const productionStats = [
    {
      title: "Aktif Üretim",
      value: "12",
      description: "Devam eden üretim planı",
      icon: Factory,
      color: "text-blue-600",
      bgColor: "bg-blue-50"
    },
    {
      title: "Tamamlanan",
      value: "45",
      description: "Bu ay tamamlanan",
      icon: CheckCircle,
      color: "text-green-600", 
      bgColor: "bg-green-50"
    },
    {
      title: "Beklemede",
      value: "8",
      description: "Planlanan üretim",
      icon: Clock,
      color: "text-orange-600",
      bgColor: "bg-orange-50"
    },
    {
      title: "Problem",
      value: "2",
      description: "Müdahale gereken",
      icon: AlertTriangle,
      color: "text-red-600",
      bgColor: "bg-red-50"
    }
  ]

  const activeProductions = [
    {
      id: "UR-001",
      product: "Premium Karışım A",
      quantity: "2500 kg",
      progress: 75,
      startDate: "2024-01-15",
      estimatedEnd: "2024-01-18",
      status: "IN_PROGRESS"
    },
    {
      id: "UR-002", 
      product: "Standart Karışım B",
      quantity: "1800 kg",
      progress: 45,
      startDate: "2024-01-16",
      estimatedEnd: "2024-01-20",
      status: "IN_PROGRESS"
    },
    {
      id: "UR-003",
      product: "Özel Formül C",
      quantity: "900 kg", 
      progress: 90,
      startDate: "2024-01-14",
      estimatedEnd: "2024-01-17",
      status: "IN_PROGRESS"
    }
  ]

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "IN_PROGRESS":
        return <Badge className="bg-blue-100 text-blue-800">Üretimde</Badge>
      case "COMPLETED":
        return <Badge className="bg-green-100 text-green-800">Tamamlandı</Badge>
      case "PLANNED":
        return <Badge className="bg-gray-100 text-gray-800">Planlandı</Badge>
      default:
        return <Badge variant="outline">Bilinmiyor</Badge>
    }
  }

  return (
    <div className="flex-1 space-y-8 p-8 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Üretim Özeti</h1>
          <p className="text-gray-600 mt-1">Üretim süreçlerinin genel durumu</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <TrendingUp className="h-4 w-4 mr-2" />
            Raporlar
          </Button>
          <Link href="/dashboard/production/new">
            <Button>
              <Play className="h-4 w-4 mr-2" />
              Yeni Üretim
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {productionStats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-medium">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
                  <p className="text-sm text-gray-500 mt-1">{stat.description}</p>
                </div>
                <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Active Productions */}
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
            {activeProductions.map((production) => (
              <div key={production.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-gray-900">{production.product}</h4>
                    <p className="text-sm text-gray-600">Kod: {production.id}</p>
                  </div>
                  {getStatusBadge(production.status)}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                  <div>
                    <p className="text-sm text-gray-500">Miktar</p>
                    <p className="font-medium">{production.quantity}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Başlangıç</p>
                    <p className="font-medium">{production.startDate}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Tahmini Bitiş</p>
                    <p className="font-medium">{production.estimatedEnd}</p>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">İlerleme</span>
                    <span className="font-medium">{production.progress}%</span>
                  </div>
                  <Progress value={production.progress} className="h-2" />
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Pause className="h-4 w-4 mr-1" />
                    Duraklat
                  </Button>
                  <Button variant="outline" size="sm">
                    Detay Görüntüle
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}