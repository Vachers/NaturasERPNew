"use client"

import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Share2, 
  Users, 
  Eye, 
  Edit, 
  Clock, 
  Search, 
  UserCheck, 
  Globe, 
  Lock, 
  FileSpreadsheet,
  MessageSquare,
  Calendar,
  Filter
} from 'lucide-react'

export default function SharedWorksheetsPage() {
  const [searchQuery, setSearchQuery] = useState('')

  const sharedWorksheets = [
    {
      id: '1',
      name: 'Q1 Satış Projeksiyonu',
      description: 'İlk çeyrek satış hedefleri ve projeksiyon analizi',
      owner: {
        name: 'Mehmet Yılmaz',
        email: 'mehmet@paretoerp.com',
        avatar: '/avatars/01.png'
      },
      sharedAt: '2025-01-15',
      lastModified: '2025-01-20',
      permission: 'edit',
      status: 'active',
      collaborators: [
        { name: 'Ayşe Kaya', avatar: '/avatars/02.png', role: 'Editor' },
        { name: 'Can Demir', avatar: '/avatars/03.png', role: 'Viewer' },
        { name: 'Elif Şahin', avatar: '/avatars/04.png', role: 'Editor' }
      ],
      comments: 12,
      views: 147,
      category: 'Satış',
      isPublic: false
    },
    {
      id: '2',
      name: 'Stok Durum Raporu',
      description: 'Haftalık stok seviyeleri ve yeniden sipariş önerileri',
      owner: {
        name: 'Zehra Aktaş',
        email: 'zehra@paretoerp.com',
        avatar: '/avatars/05.png'
      },
      sharedAt: '2025-01-12',
      lastModified: '2025-01-18',
      permission: 'view',
      status: 'active',
      collaborators: [
        { name: 'Murat Özkan', avatar: '/avatars/06.png', role: 'Editor' },
        { name: 'Selin Yurt', avatar: '/avatars/07.png', role: 'Viewer' }
      ],
      comments: 8,
      views: 89,
      category: 'Operasyon',
      isPublic: true
    },
    {
      id: '3',
      name: 'Personel Performans',
      description: 'Aylık personel değerlendirme ve performans metrikleri',
      owner: {
        name: 'Ahmet Çelik',
        email: 'ahmet@paretoerp.com',
        avatar: '/avatars/08.png'
      },
      sharedAt: '2025-01-10',
      lastModified: '2025-01-16',
      permission: 'edit',
      status: 'archived',
      collaborators: [
        { name: 'Fatma Kılıç', avatar: '/avatars/09.png', role: 'Editor' }
      ],
      comments: 15,
      views: 203,
      category: 'İK',
      isPublic: false
    },
    {
      id: '4',
      name: 'Üretim Planı Mart',
      description: 'Mart ayı üretim programı ve kaynak dağılımı',
      owner: {
        name: 'Emre Doğan',
        email: 'emre@paretoerp.com',
        avatar: '/avatars/10.png'
      },
      sharedAt: '2025-01-08',
      lastModified: '2025-01-22',
      permission: 'view',
      status: 'active',
      collaborators: [
        { name: 'Gül Arslan', avatar: '/avatars/11.png', role: 'Editor' },
        { name: 'Kemal Öz', avatar: '/avatars/12.png', role: 'Viewer' },
        { name: 'Nalan Usta', avatar: '/avatars/13.png', role: 'Editor' },
        { name: 'Okan Yıldız', avatar: '/avatars/14.png', role: 'Viewer' }
      ],
      comments: 21,
      views: 156,
      category: 'Üretim',
      isPublic: false
    }
  ]

  const filteredWorksheets = sharedWorksheets.filter(sheet =>
    sheet.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    sheet.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    sheet.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getPermissionColor = (permission: string) => {
    switch (permission) {
      case 'edit': return 'bg-green-50 text-green-700'
      case 'view': return 'bg-blue-50 text-blue-700'
      default: return 'bg-gray-50 text-gray-700'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-50 text-green-700 border-green-200'
      case 'archived': return 'bg-gray-50 text-gray-700 border-gray-200'
      default: return 'bg-gray-50 text-gray-700'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Paylaşılan Worksheetler</h1>
          <p className="text-muted-foreground">
            Takım üyelerinizle paylaşılan ve işbirliği yapılan worksheetler
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="bg-blue-50 text-blue-700">
            <Share2 className="h-4 w-4 mr-1" />
            {sharedWorksheets.length} Paylaşım
          </Badge>
          <Badge variant="outline" className="bg-green-50 text-green-700">
            <Users className="h-4 w-4 mr-1" />
            {sharedWorksheets.filter(s => s.status === 'active').length} Aktif
          </Badge>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center space-x-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Paylaşılan worksheetlerde ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filtrele
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">Tümü</TabsTrigger>
          <TabsTrigger value="editor">Editör</TabsTrigger>
          <TabsTrigger value="viewer">Görüntüleyici</TabsTrigger>
          <TabsTrigger value="public">Herkese Açık</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <div className="grid gap-4">
            {filteredWorksheets.map((sheet) => (
              <Card key={sheet.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      <Avatar>
                        <AvatarImage src={sheet.owner.avatar} />
                        <AvatarFallback>{sheet.owner.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <CardTitle className="text-lg">{sheet.name}</CardTitle>
                          <Badge variant="outline" className={getPermissionColor(sheet.permission)}>
                            {sheet.permission === 'edit' ? (
                              <Edit className="h-3 w-3 mr-1" />
                            ) : (
                              <Eye className="h-3 w-3 mr-1" />
                            )}
                            {sheet.permission === 'edit' ? 'Düzenleyebilir' : 'Görüntüleyebilir'}
                          </Badge>
                          <Badge variant="outline" className={getStatusColor(sheet.status)}>
                            {sheet.status === 'active' ? 'Aktif' : 'Arşivli'}
                          </Badge>
                          {sheet.isPublic && (
                            <Badge variant="outline" className="bg-orange-50 text-orange-700">
                              <Globe className="h-3 w-3 mr-1" />
                              Herkese Açık
                            </Badge>
                          )}
                        </div>
                        <CardDescription className="mb-2">
                          {sheet.description}
                        </CardDescription>
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <span>Sahibi: {sheet.owner.name}</span>
                          <span className="flex items-center space-x-1">
                            <Calendar className="h-3 w-3" />
                            <span>Paylaşıldı: {sheet.sharedAt}</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <Clock className="h-3 w-3" />
                            <span>Son düzenleme: {sheet.lastModified}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                    <Badge variant="secondary">{sheet.category}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex items-center justify-between">
                    {/* Collaborators */}
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <Users className="h-4 w-4 text-gray-500" />
                        <div className="flex -space-x-2">
                          {sheet.collaborators.slice(0, 4).map((collaborator, index) => (
                            <Avatar key={index} className="h-6 w-6 border-2 border-white">
                              <AvatarImage src={collaborator.avatar} />
                              <AvatarFallback className="text-xs">
                                {collaborator.name.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                          ))}
                          {sheet.collaborators.length > 4 && (
                            <div className="h-6 w-6 bg-gray-100 border-2 border-white rounded-full flex items-center justify-center text-xs text-gray-600">
                              +{sheet.collaborators.length - 4}
                            </div>
                          )}
                        </div>
                        <span className="text-sm text-gray-600">
                          {sheet.collaborators.length} kişi
                        </span>
                      </div>

                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center space-x-1">
                          <MessageSquare className="h-4 w-4" />
                          <span>{sheet.comments}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Eye className="h-4 w-4" />
                          <span>{sheet.views}</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-1" />
                        Görüntüle
                      </Button>
                      {sheet.permission === 'edit' && (
                        <Button size="sm">
                          <Edit className="h-4 w-4 mr-1" />
                          Düzenle
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="editor">
          <div className="grid gap-4">
            {filteredWorksheets.filter(s => s.permission === 'edit').map((sheet) => (
              <div key={sheet.id} className="text-center py-8 text-gray-500">
                Editör yetkisi olan worksheetler burada görünecek
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="viewer">
          <div className="grid gap-4">
            {filteredWorksheets.filter(s => s.permission === 'view').map((sheet) => (
              <div key={sheet.id} className="text-center py-8 text-gray-500">
                Görüntüleme yetkisi olan worksheetler burada görünecek
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="public">
          <div className="grid gap-4">
            {filteredWorksheets.filter(s => s.isPublic).map((sheet) => (
              <div key={sheet.id} className="text-center py-8 text-gray-500">
                Herkese açık worksheetler burada görünecek
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Share2 className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium">Toplam Paylaşım</p>
                <p className="text-2xl font-bold text-blue-600">{sharedWorksheets.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Edit className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium">Düzenleme Yetkim</p>
                <p className="text-2xl font-bold text-green-600">
                  {sharedWorksheets.filter(s => s.permission === 'edit').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm font-medium">Toplam İşbirlikçi</p>
                <p className="text-2xl font-bold text-purple-600">
                  {sharedWorksheets.reduce((sum, s) => sum + s.collaborators.length, 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Globe className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm font-medium">Herkese Açık</p>
                <p className="text-2xl font-bold text-orange-600">
                  {sharedWorksheets.filter(s => s.isPublic).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}