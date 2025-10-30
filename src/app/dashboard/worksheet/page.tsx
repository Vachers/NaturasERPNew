'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Plus, 
  Search, 
  FileSpreadsheet, 
  Clock, 
  Users, 
  Download,
  Filter,
  Grid3X3,
  FileText,
  Save
} from 'lucide-react';

interface Worksheet {
  id: string;
  name: string;
  description?: string;
  status: string;
  visibility: string;
  createdAt: string;
  updatedAt: string;
  createdByName: string;
  lastAccessedAt?: string;
  isTemplate: boolean;
  sheets: Array<{
    id: string;
    name: string;
    index: number;
  }>;
  collaborators: Array<{
    id: string;
    userName: string;
    role: string;
    status: string;
  }>;
  _count: {
    sheets: number;
    collaborators: number;
    versions: number;
    auditLogs: number;
  };
}

export default function WorksheetPage() {
  const router = useRouter();
  const [worksheets, setWorksheets] = useState<Worksheet[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [filteredWorksheets, setFilteredWorksheets] = useState<Worksheet[]>([]);

  // Load worksheets on mount
  useEffect(() => {
    loadWorksheets();
  }, []);

  // Filter worksheets based on search and tab
  useEffect(() => {
    let filtered = worksheets;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(ws => 
        ws.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ws.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ws.createdByName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by tab
    switch (activeTab) {
      case 'drafts':
        filtered = filtered.filter(ws => ws.status === 'DRAFT');
        break;
      case 'active':
        filtered = filtered.filter(ws => ws.status === 'ACTIVE');
        break;
      case 'templates':
        filtered = filtered.filter(ws => ws.isTemplate);
        break;
      case 'shared':
        filtered = filtered.filter(ws => ws._count.collaborators > 0);
        break;
    }

    setFilteredWorksheets(filtered);
  }, [worksheets, searchTerm, activeTab]);

  const loadWorksheets = async () => {
    try {
      setLoading(true);
      // Simulated user ID - in real app, get from auth context
      const userId = 'current-user-id';
      
      const response = await fetch(`/api/worksheets?userId=${userId}&limit=50`);
      const data = await response.json();
      
      if (data.success) {
        setWorksheets(data.data);
      } else {
        console.error('Failed to load worksheets:', data.error);
      }
    } catch (error) {
      console.error('Error loading worksheets:', error);
    } finally {
      setLoading(false);
    }
  };

  const createNewWorksheet = async () => {
    try {
      const newWorksheet = {
        name: 'Yeni Worksheet',
        description: 'Excel benzeri spreadsheet',
        status: 'DRAFT',
        visibility: 'PRIVATE',
        createdBy: 'current-user-id',
        createdByName: 'Kullanıcı',
        isPublic: false,
        allowComments: true,
        allowExport: true
      };

      const response = await fetch('/api/worksheets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newWorksheet)
      });

      const data = await response.json();

      if (data.success) {
        // Redirect to the new worksheet
        router.push(`/dashboard/worksheet/edit/${data.data.id}`);
      } else {
        console.error('Failed to create worksheet:', data.error);
      }
    } catch (error) {
      console.error('Error creating worksheet:', error);
    }
  };

  const openWorksheet = (worksheetId: string) => {
    router.push(`/dashboard/worksheet/edit/${worksheetId}`);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      DRAFT: { label: 'Taslak', variant: 'secondary' as const },
      ACTIVE: { label: 'Aktif', variant: 'default' as const },
      ARCHIVED: { label: 'Arşiv', variant: 'outline' as const },
      TEMPLATE: { label: 'Şablon', variant: 'destructive' as const },
      SHARED: { label: 'Paylaşılan', variant: 'default' as const },
      PUBLISHED: { label: 'Yayınlanmış', variant: 'default' as const }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.DRAFT;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Grid3X3 className="h-12 w-12 animate-spin mx-auto mb-4 text-gray-400" />
          <p className="text-gray-500">Worksheet'ler yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Worksheet Modülü</h1>
          <p className="text-gray-500 mt-1">
            Excel benzeri spreadsheet uygulaması - Formüller, hesaplamalar ve veri analizi
          </p>
        </div>
        
        <Button onClick={createNewWorksheet} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          Yeni Worksheet
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <FileSpreadsheet className="h-4 w-4 text-blue-600" />
              <div className="ml-2">
                <p className="text-sm font-medium text-gray-600">Toplam</p>
                <div className="text-2xl font-bold">{worksheets.length}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <FileText className="h-4 w-4 text-orange-600" />
              <div className="ml-2">
                <p className="text-sm font-medium text-gray-600">Taslaklar</p>
                <div className="text-2xl font-bold">
                  {worksheets.filter(ws => ws.status === 'DRAFT').length}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <Save className="h-4 w-4 text-green-600" />
              <div className="ml-2">
                <p className="text-sm font-medium text-gray-600">Aktif</p>
                <div className="text-2xl font-bold">
                  {worksheets.filter(ws => ws.status === 'ACTIVE').length}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <Users className="h-4 w-4 text-purple-600" />
              <div className="ml-2">
                <p className="text-sm font-medium text-gray-600">Paylaşılan</p>
                <div className="text-2xl font-bold">
                  {worksheets.filter(ws => ws._count.collaborators > 0).length}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <div className="flex items-center space-x-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Worksheet ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
        <Button variant="outline" size="sm">
          <Filter className="h-4 w-4 mr-2" />
          Filtrele
        </Button>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all">
            Tümü ({worksheets.length})
          </TabsTrigger>
          <TabsTrigger value="drafts">
            Taslaklar ({worksheets.filter(ws => ws.status === 'DRAFT').length})
          </TabsTrigger>
          <TabsTrigger value="active">
            Aktif ({worksheets.filter(ws => ws.status === 'ACTIVE').length})
          </TabsTrigger>
          <TabsTrigger value="templates">
            Şablonlar ({worksheets.filter(ws => ws.isTemplate).length})
          </TabsTrigger>
          <TabsTrigger value="shared">
            Paylaşılan ({worksheets.filter(ws => ws._count.collaborators > 0).length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {filteredWorksheets.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-12">
                  <FileSpreadsheet className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    {searchTerm ? 'Arama sonucu bulunamadı' : 'Henüz worksheet yok'}
                  </h3>
                  <p className="text-gray-500 mb-6">
                    {searchTerm 
                      ? `"${searchTerm}" için eşleşme bulunamadı. Farklı anahtar kelime deneyin.`
                      : 'İlk Excel benzeri worksheet\'inizi oluşturmaya başlayın.'
                    }
                  </p>
                  {!searchTerm && (
                    <Button onClick={createNewWorksheet} className="bg-blue-600 hover:bg-blue-700">
                      <Plus className="h-4 w-4 mr-2" />
                      Yeni Worksheet Oluştur
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredWorksheets.map((worksheet) => (
                <Card 
                  key={worksheet.id}
                  className="hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => openWorksheet(worksheet.id)}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg line-clamp-1">
                          {worksheet.name}
                        </CardTitle>
                        <CardDescription className="line-clamp-2">
                          {worksheet.description || 'Açıklama yok'}
                        </CardDescription>
                      </div>
                      {getStatusBadge(worksheet.status)}
                    </div>
                  </CardHeader>
                  
                  <CardContent className="pt-2">
                    <div className="space-y-3">
                      {/* Sheets and Collaborators */}
                      <div className="flex items-center justify-between text-sm text-gray-500">
                        <div className="flex items-center">
                          <Grid3X3 className="h-3 w-3 mr-1" />
                          <span>{worksheet._count.sheets} sayfa</span>
                        </div>
                        <div className="flex items-center">
                          <Users className="h-3 w-3 mr-1" />
                          <span>{worksheet._count.collaborators} kişi</span>
                        </div>
                      </div>

                      {/* Creator and Date */}
                      <div className="text-xs text-gray-400">
                        <div>Oluşturan: {worksheet.createdByName}</div>
                        <div className="flex items-center mt-1">
                          <Clock className="h-3 w-3 mr-1" />
                          Son güncelleme: {formatDate(worksheet.updatedAt)}
                        </div>
                      </div>

                      {/* Template badge */}
                      {worksheet.isTemplate && (
                        <Badge variant="outline" className="text-xs">
                          📝 Şablon
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}