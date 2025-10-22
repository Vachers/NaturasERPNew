'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus, Eye, Edit, Trash2, FileText, Calendar } from 'lucide-react'
import Link from 'next/link'

interface AutomationProduction {
  id: string
  code: string
  batchNumber: string
  date: string
  status: string
  notes?: string
  bunker1Product?: {
    name: string
  }
  bunker2Product?: {
    name: string
  }
  bunker3Product?: {
    name: string
  }
  bunker4Product?: {
    name: string
  }
  batches: Array<{
    id: string
    rowNumber: number
    date: string
    bunker1Amount: number
    bunker2Amount: number
    bunker3Amount: number
    bunker4Amount: number
    totalAmount: number
  }>
  createdAt: string
  updatedAt: string
}

export default function AutomationProductionListPage() {
  const [productions, setProductions] = useState<AutomationProduction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchProductions()
  }, [])

  const fetchProductions = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/automation/production')
      if (!response.ok) {
        throw new Error('Üretim kayıtları yüklenirken hata oluştu')
      }
      const data = await response.json()
      setProductions(data.productions || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bilinmeyen hata oluştu')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Bu üretim kaydını silmek istediğinizden emin misiniz?')) {
      return
    }

    try {
      const response = await fetch(`/api/automation/production/${id}`, {
        method: 'DELETE'
      })
      
      if (!response.ok) {
        throw new Error('Kayıt silinirken hata oluştu')
      }
      
      // Refresh the list
      fetchProductions()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Silme işlemi başarısız')
    }
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      PLANNING: { label: 'Planlama', className: 'bg-blue-100 text-blue-800' },
      IN_PROGRESS: { label: 'Devam Ediyor', className: 'bg-yellow-100 text-yellow-800' },
      COMPLETED: { label: 'Tamamlandı', className: 'bg-green-100 text-green-800' },
      CANCELLED: { label: 'İptal Edildi', className: 'bg-red-100 text-red-800' }
    }
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.PLANNING
    return <Badge className={config.className}>{config.label}</Badge>
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Yükleniyor...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={fetchProductions} variant="outline">
              Tekrar Dene
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Otomasyon Üretimleri</h1>
          <p className="text-gray-600 mt-1">Tüm otomasyon üretim kayıtlarını görüntüleyin ve yönetin</p>
        </div>
        <Link href="/dashboard/automation/production/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Yeni Üretim
          </Button>
        </Link>
      </div>

      {productions.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Henüz üretim kaydı yok</h3>
            <p className="text-gray-600 mb-4">İlk otomasyon üretim kaydınızı oluşturun</p>
            <Link href="/dashboard/automation/production/new">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Yeni Üretim Ekle
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {productions.map((production) => (
            <Card key={production.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {production.code}
                      {getStatusBadge(production.status)}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-4 mt-1">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {formatDate(production.date)}
                      </span>
                      <span>Batch: {production.batchNumber}</span>
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/dashboard/automation/production/${production.id}`}>
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-1" />
                        Görüntüle
                      </Button>
                    </Link>
                    <Link href={`/dashboard/automation/production/${production.id}/edit`}>
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4 mr-1" />
                        Düzenle
                      </Button>
                    </Link>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleDelete(production.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Sil
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-4">
                  {/* Bunker Bilgileri */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Bunker Ürünleri</h4>
                    <div className="grid grid-cols-4 gap-4">
                      <div className="text-center p-2 bg-blue-50 rounded">
                        <p className="text-xs text-blue-600 font-medium">BUNKER-1</p>
                        <p className="text-sm">{production.bunker1Product?.name || 'Seçilmedi'}</p>
                      </div>
                      <div className="text-center p-2 bg-green-50 rounded">
                        <p className="text-xs text-green-600 font-medium">BUNKER-2</p>
                        <p className="text-sm">{production.bunker2Product?.name || 'Seçilmedi'}</p>
                      </div>
                      <div className="text-center p-2 bg-yellow-50 rounded">
                        <p className="text-xs text-yellow-600 font-medium">BUNKER-3</p>
                        <p className="text-sm">{production.bunker3Product?.name || 'Seçilmedi'}</p>
                      </div>
                      <div className="text-center p-2 bg-red-50 rounded">
                        <p className="text-xs text-red-600 font-medium">BUNKER-4</p>
                        <p className="text-sm">{production.bunker4Product?.name || 'Seçilmedi'}</p>
                      </div>
                    </div>
                  </div>

                  {/* Batch İstatistikleri */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Batch İstatistikleri</h4>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Toplam Batch:</p>
                        <p className="font-medium">{production.batches.length}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Toplam Miktar:</p>
                        <p className="font-medium">
                          {production.batches.reduce((sum, batch) => sum + (batch.totalAmount || 0), 0).toFixed(2)} kg
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Son Güncelleme:</p>
                        <p className="font-medium">{formatDate(production.updatedAt)}</p>
                      </div>
                    </div>
                  </div>

                  {/* Notlar */}
                  {production.notes && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 mb-1">Notlar</h4>
                      <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">{production.notes}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}