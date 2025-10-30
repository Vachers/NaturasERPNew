"use client"

import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { FileSpreadsheet, Grid3X3, FileText, Users, Zap, BarChart3 } from 'lucide-react'

export default function NewWorksheetPage() {
  const [worksheetName, setWorksheetName] = useState('')
  const [description, setDescription] = useState('')
  const [templateType, setTemplateType] = useState('')
  const [isPrivate, setIsPrivate] = useState(true)

  const templateOptions = [
    {
      id: 'blank',
      name: 'Boş Worksheet',
      description: 'Sıfırdan başlayın',
      icon: Grid3X3,
      popular: false
    },
    {
      id: 'budget',
      name: 'Bütçe Planlama',
      description: 'Gelir-gider takibi şablonu',
      icon: BarChart3,
      popular: true
    },
    {
      id: 'inventory',
      name: 'Stok Yönetimi',
      description: 'Ürün stok takip şablonu',
      icon: FileSpreadsheet,
      popular: true
    },
    {
      id: 'production',
      name: 'Üretim Planı',
      description: 'Üretim süreçleri şablonu',
      icon: Zap,
      popular: false
    },
    {
      id: 'hr',
      name: 'İnsan Kaynakları',
      description: 'Personel yönetim şablonu',
      icon: Users,
      popular: false
    }
  ]

  const handleCreate = async () => {
    if (!worksheetName.trim()) return;
    
    try {
      const response = await fetch('/api/worksheets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: worksheetName.trim(),
          description: description.trim() || null,
          templateType: templateType || 'blank',
          isPrivate: isPrivate,
          sheets: [
            {
              name: 'Sheet1',
              isActive: true,
              rowCount: 1000,
              columnCount: 26
            }
          ]
        }),
      });

      if (response.ok) {
        const result = await response.json();
        
        // Success notification
        alert(`Worksheet "${worksheetName}" başarıyla oluşturuldu!`);
        
        // Redirect to worksheet editor
        window.location.href = `/dashboard/worksheet/edit/${result.data.id}`;
      } else {
        const error = await response.json();
        alert(`Hata: ${error.message || 'Worksheet oluşturulamadı'}`);
      }
    } catch (error) {
      console.error('Error creating worksheet:', error);
      alert('Bir hata oluştu. Lütfen tekrar deneyin.');
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Yeni Worksheet</h1>
          <p className="text-muted-foreground">
            Excel benzeri yeni bir çalışma sayfası oluşturun
          </p>
        </div>
        <Badge variant="secondary" className="bg-green-50 text-green-700">
          <FileSpreadsheet className="h-4 w-4 mr-1" />
          Excel Uyumlu
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Section */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Worksheet Detayları</CardTitle>
            <CardDescription>
              Yeni worksheet için temel bilgileri girin
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Worksheet Adı</Label>
              <Input
                id="name"
                placeholder="Örn: Aylık Satış Raporu"
                value={worksheetName}
                onChange={(e) => setWorksheetName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Açıklama (Opsiyonel)</Label>
              <Textarea
                id="description"
                placeholder="Bu worksheet'in amacını kısaca açıklayın"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label>Gizlilik Ayarı</Label>
              <Select value={isPrivate ? 'private' : 'shared'} onValueChange={(value) => setIsPrivate(value === 'private')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="private">🔒 Özel (Sadece ben)</SelectItem>
                  <SelectItem value="shared">👥 Paylaşımlı (Takımla)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button 
              onClick={handleCreate} 
              className="w-full" 
              size="lg"
              disabled={!worksheetName.trim()}
            >
              <FileSpreadsheet className="h-4 w-4 mr-2" />
              Worksheet Oluştur
            </Button>
          </CardContent>
        </Card>

        {/* Template Selection */}
        <Card>
          <CardHeader>
            <CardTitle>Şablon Seç</CardTitle>
            <CardDescription>
              Hızlı başlangıç için bir şablon seçin
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {templateOptions.map((template) => (
                <div
                  key={template.id}
                  className={`relative cursor-pointer rounded-lg border p-3 transition-all hover:border-blue-500 hover:bg-blue-50 ${
                    templateType === template.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                  }`}
                  onClick={() => setTemplateType(template.id)}
                >
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <template.icon className="h-5 w-5 text-gray-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <p className="text-sm font-medium text-gray-900">
                          {template.name}
                        </p>
                        {template.popular && (
                          <Badge variant="secondary" className="text-xs">
                            Popüler
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {template.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <FileText className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium">Kullanılabilir Şablonlar</p>
                <p className="text-2xl font-bold text-blue-600">5</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <FileSpreadsheet className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium">Aktif Worksheetler</p>
                <p className="text-2xl font-bold text-green-600">12</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm font-medium">Paylaşılan Dosyalar</p>
                <p className="text-2xl font-bold text-purple-600">8</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Zap className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm font-medium">Bu Ay Oluşturulan</p>
                <p className="text-2xl font-bold text-orange-600">24</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}