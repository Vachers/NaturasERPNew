"use client"

import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FileSpreadsheet, Grid3X3, Users, Zap, BarChart3, Search, Star, Clock, Eye, Download, Copy } from 'lucide-react'

export default function TemplatesPage() {
  const [searchQuery, setSearchQuery] = useState('')

  const templates = [
    {
      id: 'budget-planning',
      name: 'Bütçe Planlama',
      description: 'Aylık gelir-gider takibi için profesyonel şablon',
      category: 'Finans',
      icon: BarChart3,
      featured: true,
      rating: 4.9,
      downloads: 1250,
      lastUpdated: '2025-01-15',
      preview: '/templates/budget-preview.jpg',
      author: 'Pareto ERP',
      tags: ['Bütçe', 'Finans', 'Planlama']
    },
    {
      id: 'inventory-tracking',
      name: 'Stok Takip',
      description: 'Depo ve stok yönetimi için kapsamlı çözüm',
      category: 'Operasyon',
      icon: FileSpreadsheet,
      featured: true,
      rating: 4.8,
      downloads: 980,
      lastUpdated: '2025-01-12',
      preview: '/templates/inventory-preview.jpg',
      author: 'Stok Uzmanı',
      tags: ['Stok', 'Depo', 'Envanter']
    },
    {
      id: 'production-schedule',
      name: 'Üretim Programı',
      description: 'Haftalık üretim planlaması ve kaynak yönetimi',
      category: 'Üretim',
      icon: Zap,
      featured: false,
      rating: 4.7,
      downloads: 750,
      lastUpdated: '2025-01-10',
      preview: '/templates/production-preview.jpg',
      author: 'Üretim Müdürü',
      tags: ['Üretim', 'Planlama', 'Kaynak']
    },
    {
      id: 'hr-dashboard',
      name: 'İK Dashboard',
      description: 'Personel yönetimi ve performans takibi',
      category: 'İnsan Kaynakları',
      icon: Users,
      featured: false,
      rating: 4.6,
      downloads: 620,
      lastUpdated: '2025-01-08',
      preview: '/templates/hr-preview.jpg',
      author: 'İK Uzmanı',
      tags: ['İK', 'Personel', 'Performans']
    },
    {
      id: 'sales-analytics',
      name: 'Satış Analizi',
      description: 'Satış performansı ve trend analizi şablonu',
      category: 'Satış',
      icon: BarChart3,
      featured: true,
      rating: 4.9,
      downloads: 1100,
      lastUpdated: '2025-01-14',
      preview: '/templates/sales-preview.jpg',
      author: 'Satış Analisti',
      tags: ['Satış', 'Analiz', 'Rapor']
    },
    {
      id: 'project-tracker',
      name: 'Proje Takip',
      description: 'Proje ilerleme ve görev yönetimi tablosu',
      category: 'Proje Yönetimi',
      icon: Grid3X3,
      featured: false,
      rating: 4.5,
      downloads: 890,
      lastUpdated: '2025-01-11',
      preview: '/templates/project-preview.jpg',
      author: 'Proje Yöneticisi',
      tags: ['Proje', 'Görev', 'İzleme']
    }
  ]

  const categories = ['Tümü', 'Finans', 'Operasyon', 'Üretim', 'İnsan Kaynakları', 'Satış', 'Proje Yönetimi']

  const filteredTemplates = templates.filter(template =>
    template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  const featuredTemplates = templates.filter(t => t.featured)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Worksheet Şablonları</h1>
          <p className="text-muted-foreground">
            Hazır şablonlarla hızlı başlayın ve iş süreçlerinizi optimize edin
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="bg-blue-50 text-blue-700">
            <FileSpreadsheet className="h-4 w-4 mr-1" />
            {templates.length} Şablon
          </Badge>
          <Badge variant="outline" className="bg-green-50 text-green-700">
            <Star className="h-4 w-4 mr-1" />
            {featuredTemplates.length} Öne Çıkan
          </Badge>
        </div>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Şablon ara... (örn: bütçe, stok, analiz)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardContent>
      </Card>

      {/* Featured Templates */}
      <div>
        <h2 className="text-xl font-semibold mb-4">🌟 Öne Çıkan Şablonlar</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredTemplates.map((template) => (
            <Card key={template.id} className="hover:shadow-lg transition-shadow border-2 border-yellow-100">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100">
                      <template.icon className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{template.name}</CardTitle>
                      <Badge variant="secondary" className="text-xs mt-1">{template.category}</Badge>
                    </div>
                  </div>
                  <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <CardDescription className="text-sm">
                  {template.description}
                </CardDescription>
                
                <div className="flex items-center space-x-4 text-xs text-gray-500">
                  <div className="flex items-center space-x-1">
                    <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                    <span>{template.rating}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Download className="h-3 w-3" />
                    <span>{template.downloads.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="h-3 w-3" />
                    <span>{template.lastUpdated}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1">
                  {template.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>

                <div className="flex space-x-2 pt-2">
                  <Button size="sm" className="flex-1">
                    <Copy className="h-3 w-3 mr-1" />
                    Kullan
                  </Button>
                  <Button size="sm" variant="outline">
                    <Eye className="h-3 w-3 mr-1" />
                    Önizle
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* All Templates */}
      <Tabs defaultValue="Tümü" className="space-y-4">
        <TabsList className="grid w-full grid-cols-7">
          {categories.map((category) => (
            <TabsTrigger key={category} value={category} className="text-xs">
              {category}
            </TabsTrigger>
          ))}
        </TabsList>

        {categories.map((category) => (
          <TabsContent key={category} value={category} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTemplates
                .filter(template => category === 'Tümü' || template.category === category)
                .map((template) => (
                  <Card key={template.id} className="hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 rounded-lg bg-gray-50">
                            <template.icon className="h-5 w-5 text-gray-600" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">{template.name}</CardTitle>
                            <Badge variant="outline" className="text-xs mt-1">{template.category}</Badge>
                          </div>
                        </div>
                        {template.featured && (
                          <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <CardDescription className="text-sm">
                        {template.description}
                      </CardDescription>
                      
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <div className="flex items-center space-x-1">
                          <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                          <span>{template.rating}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Download className="h-3 w-3" />
                          <span>{template.downloads.toLocaleString()}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {template.tags.slice(0, 2).map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {template.tags.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{template.tags.length - 2}
                          </Badge>
                        )}
                      </div>

                      <div className="flex space-x-2 pt-2">
                        <Button size="sm" className="flex-1">
                          <Copy className="h-3 w-3 mr-1" />
                          Kullan
                        </Button>
                        <Button size="sm" variant="outline">
                          <Eye className="h-3 w-3 mr-1" />
                          Önizle
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <FileSpreadsheet className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium">Toplam Şablon</p>
                <p className="text-2xl font-bold text-blue-600">{templates.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Star className="h-5 w-5 text-yellow-600" />
              <div>
                <p className="text-sm font-medium">Öne Çıkan</p>
                <p className="text-2xl font-bold text-yellow-600">{featuredTemplates.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Download className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium">Toplam İndirme</p>
                <p className="text-2xl font-bold text-green-600">
                  {templates.reduce((sum, t) => sum + t.downloads, 0).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm font-medium">Kategori Sayısı</p>
                <p className="text-2xl font-bold text-purple-600">{categories.length - 1}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}