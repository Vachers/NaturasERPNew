'use client';

import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  FileText,
  Upload,
  Download,
  Eye,
  Edit,
  Trash2,
  MoreHorizontal,
  Plus,
  Search,
  Filter,
  Calendar,
  FileImage,
  FileSpreadsheet,
  FileText as FilePdf,
  FileVideo,
  File as FileIcon,
  Loader2,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { CurrentAccount } from '@/types/current-accounts';
import { formatDate } from '@/lib/current-accounts-utils';

export interface DocumentInfo {
  id: string;
  accountId: string;
  fileName: string;
  originalFileName: string;
  fileSize: number;
  fileType: string;
  filePath: string;
  category: DocumentCategory;
  description?: string;
  tags?: string[];
  uploadedBy: string;
  uploadedByName: string;
  uploadedAt: Date;
  updatedAt?: Date;
  isPublic: boolean;
  downloadCount: number;
  version: number;
  checksum?: string;
}

export enum DocumentCategory {
  CONTRACT = 'SÖZLEŞME',
  INVOICE = 'FATURA',
  RECEIPT = 'MAKBUZ',
  IDENTITY = 'KİMLİK',
  TAX_DOCUMENT = 'VERGİ_BELGESİ',
  CORRESPONDENCE = 'YAZIŞMA',
  REPORT = 'RAPOR',
  PRESENTATION = 'SUNUM',
  IMAGE = 'GÖRSEL',
  OTHER = 'DİĞER',
}

interface DocumentsManagerProps {
  account: CurrentAccount;
  documents?: DocumentInfo[];
  onUpload?: (document: Omit<DocumentInfo, 'id' | 'uploadedAt' | 'updatedAt'>) => void;
  onUpdate?: (documentId: string, updates: Partial<DocumentInfo>) => void;
  onDelete?: (documentId: string) => void;
  onDownload?: (documentId: string) => void;
  onCountChange?: (count: number) => void;
  className?: string;
}

const MOCK_DOCUMENTS: DocumentInfo[] = [
  {
    id: 'doc-1',
    accountId: 'acc-001',
    fileName: 'sozlesme_2024.pdf',
    originalFileName: 'Yıllık Sözleşme 2024.pdf',
    fileSize: 1024000, // 1MB
    fileType: 'application/pdf',
    filePath: '/documents/contracts/sozlesme_2024.pdf',
    category: DocumentCategory.CONTRACT,
    description: '2024 yılı ana sözleşme belgesi',
    tags: ['sözleşme', '2024', 'ana'],
    uploadedBy: 'user-1',
    uploadedByName: 'Mehmet Öztürk',
    uploadedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
    isPublic: false,
    downloadCount: 3,
    version: 1,
    checksum: 'abc123def456',
  },
  {
    id: 'doc-2',
    accountId: 'acc-001',
    fileName: 'fatura_202410.pdf',
    originalFileName: 'Fatura - Ekim 2024.pdf',
    fileSize: 512000, // 512KB
    fileType: 'application/pdf',
    filePath: '/documents/invoices/fatura_202410.pdf',
    category: DocumentCategory.INVOICE,
    description: 'Ekim 2024 aylık fatura',
    tags: ['fatura', 'ekim', '2024'],
    uploadedBy: 'user-2',
    uploadedByName: 'Ayşe Kaya',
    uploadedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    isPublic: true,
    downloadCount: 1,
    version: 1,
    checksum: 'def456ghi789',
  },
];

const DOCUMENT_CATEGORY_LABELS = {
  [DocumentCategory.CONTRACT]: 'Sözleşme',
  [DocumentCategory.INVOICE]: 'Fatura',
  [DocumentCategory.RECEIPT]: 'Makbuz',
  [DocumentCategory.IDENTITY]: 'Kimlik',
  [DocumentCategory.TAX_DOCUMENT]: 'Vergi Belgesi',
  [DocumentCategory.CORRESPONDENCE]: 'Yazışma',
  [DocumentCategory.REPORT]: 'Rapor',
  [DocumentCategory.PRESENTATION]: 'Sunum',
  [DocumentCategory.IMAGE]: 'Görsel',
  [DocumentCategory.OTHER]: 'Diğer',
};

const getFileIcon = (fileType: string) => {
  if (fileType.includes('pdf')) return FilePdf;
  if (fileType.includes('image')) return FileImage;
  if (fileType.includes('spreadsheet') || fileType.includes('excel')) return FileSpreadsheet;
  if (fileType.includes('video')) return FileVideo;
  return FileIcon;
};

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export default function DocumentsManager({
  account,
  onUpload,
  onUpdate,
  onDelete,
  onDownload,
  onCountChange,
  className,
}: DocumentsManagerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<DocumentCategory | 'ALL'>('ALL');
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [editingDocument, setEditingDocument] = useState<DocumentInfo | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null);
  const { toast } = useToast();
  
  // Use real API hook
  const {
    documents,
    loading,
    error,
    addDocument,
    updateDocument,
    deleteDocument
  } = useDocuments(account.id);

  // Notify parent about documents count changes
  React.useEffect(() => {
    if (onCountChange) {
      onCountChange(documents.length);
    }
  }, [documents.length, onCountChange]);

  const [uploadData, setUploadData] = useState({
    category: DocumentCategory.OTHER,
    description: '',
    tags: '',
    isPublic: false,
  });

  // Filter documents
  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = !searchTerm || 
      doc.originalFileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = categoryFilter === 'ALL' || doc.category === categoryFilter;
    
    return matchesSearch && matchesCategory;
  });

  // Handle file selection
  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      setSelectedFiles(files);
    }
  }, []);

  // Handle upload
  const handleUpload = async () => {
    if (!selectedFiles || selectedFiles.length === 0) {
      toast({
        title: 'Hata',
        description: 'Lütfen yüklenecek dosyaları seçin.',
        variant: 'destructive',
      });
      return;
    }

    setIsUploading(true);
    
    try {
      // Simulate file upload - in real app, this would upload to server
      for (const file of Array.from(selectedFiles)) {
        await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate upload delay

        const newDocument: Omit<DocumentInfo, 'id' | 'uploadedAt' | 'updatedAt'> = {
          accountId: account.id,
          fileName: file.name.replace(/[^a-zA-Z0-9.-]/g, '_'),
          originalFileName: file.name,
          fileSize: file.size,
          fileType: file.type,
          filePath: `/documents/${uploadData.category.toLowerCase()}/${file.name}`,
          category: uploadData.category,
          description: uploadData.description.trim() || undefined,
          tags: uploadData.tags ? uploadData.tags.split(',').map(tag => tag.trim()).filter(Boolean) : undefined,
          uploadedBy: 'current-user', // In real app, get from auth context
          uploadedByName: 'Current User',
          isPublic: uploadData.isPublic,
          downloadCount: 0,
          version: 1,
        };

        await addDocument(newDocument);
        // Call callback if provided
        if (onUpload) {
          onUpload(newDocument);
        }
      }

      toast({
        title: 'Başarılı',
        description: `${selectedFiles.length} dosya başarıyla yüklendi.`,
      });

      // Reset form
      setUploadData({
        category: DocumentCategory.OTHER,
        description: '',
        tags: '',
        isPublic: false,
      });
      setSelectedFiles(null);
      setIsUploadDialogOpen(false);

      // Reset file input
      const fileInput = document.getElementById('file-upload') as HTMLInputElement;
      if (fileInput) {
        fileInput.value = '';
      }

    } catch (error) {
      toast({
        title: 'Hata',
        description: 'Dosya yükleme işlemi başarısız oldu.',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  };

  // Handle download
  const handleDownload = async (doc: DocumentInfo) => {
    try {
      // In real app, this would download from server
      const response = await fetch(`/api/current-accounts/${account.id}/documents/download?documentId=${doc.id}`, {
        method: 'GET',
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = doc.originalFileName;
        link.click();
        URL.revokeObjectURL(link.href);
        
        // Call callback if provided
        if (onDownload) {
          onDownload(doc.id);
        }
        
        toast({
          title: 'İndirme Başlatıldı',
          description: `${doc.originalFileName} dosyası indiriliyor.`,
        });
      } else {
        throw new Error('Download failed');
      }
    } catch (error) {
      // Fallback to original method
      const link = document.createElement('a');
      link.href = doc.filePath;
      link.download = doc.originalFileName;
      link.click();

      if (onDownload) {
        onDownload(doc.id);
      }

      toast({
        title: 'İndirme Başlatıldı',
        description: `${doc.originalFileName} dosyası indiriliyor.`,
      });
    }
  };

  // Handle delete
  const handleDelete = async (doc: DocumentInfo) => {
    if (window.confirm(`${doc.originalFileName} dosyasını silmek istediğinize emin misiniz?`)) {
      try {
        await deleteDocument(doc.id);
        // Call callback if provided
        if (onDelete) {
          onDelete(doc.id);
        }
        
        toast({
          title: 'Başarılı',
          description: 'Dosya başarıyla silindi.',
        });
      } catch (error) {
        toast({
          title: 'Hata',
          description: 'Dosya silinirken bir hata oluştu.',
          variant: 'destructive',
        });
      }
    }
  };

  const DocumentCard = ({ doc }: { doc: DocumentInfo }) => {
    const Icon = getFileIcon(doc.fileType);
    
    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-muted">
                <Icon className="h-8 w-8" />
              </div>
              <div className="flex-1">
                <h4 className="font-medium truncate max-w-48" title={doc.originalFileName}>
                  {doc.originalFileName}
                </h4>
                <div className="flex items-center space-x-2 mt-1">
                  <Badge variant="outline">
                    {DOCUMENT_CATEGORY_LABELS[doc.category]}
                  </Badge>
                  <Badge variant={doc.isPublic ? 'default' : 'secondary'}>
                    {doc.isPublic ? 'Genel' : 'Özel'}
                  </Badge>
                </div>
                <div className="text-sm text-muted-foreground mt-1">
                  {formatFileSize(doc.fileSize)} • {formatDate(doc.uploadedAt)}
                </div>
              </div>
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleDownload(doc)}>
                  <Download className="h-4 w-4 mr-2" />
                  İndir
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Eye className="h-4 w-4 mr-2" />
                  Önizle
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setEditingDocument(doc)}>
                  <Edit className="h-4 w-4 mr-2" />
                  Düzenle
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => handleDelete(doc)}
                  className="text-red-600"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Sil
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        
        {doc.description && (
          <CardContent>
            <p className="text-sm text-muted-foreground">{doc.description}</p>
            
            {doc.tags && doc.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {doc.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
            
            <div className="flex items-center justify-between text-xs text-muted-foreground mt-3">
              <span>{doc.uploadedByName}</span>
              <span>{doc.downloadCount} indirme</span>
            </div>
          </CardContent>
        )}
      </Card>
    );
  };

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <span>Belgeler</span>
              </CardTitle>
              <CardDescription>
                {account.name} hesabına ait belgeler ve dosyalar
              </CardDescription>
            </div>
            
            <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Upload className="h-4 w-4 mr-2" />
                  Belge Yükle
                </Button>
              </DialogTrigger>
            </Dialog>
          </div>
          
          {/* Summary */}
          <div className="grid grid-cols-4 gap-4 mt-4">
            <div className="text-center">
              <div className="text-2xl font-bold">{documents.length}</div>
              <div className="text-xs text-muted-foreground">Toplam Belge</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">
                {formatFileSize(documents.reduce((sum, doc) => sum + doc.fileSize, 0))}
              </div>
              <div className="text-xs text-muted-foreground">Toplam Boyut</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {documents.filter(d => d.category === DocumentCategory.CONTRACT).length}
              </div>
              <div className="text-xs text-muted-foreground">Sözleşme</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {documents.filter(d => d.category === DocumentCategory.INVOICE).length}
              </div>
              <div className="text-xs text-muted-foreground">Fatura</div>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {/* Filters */}
          <div className="flex flex-wrap gap-2 mb-4">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Belge ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-48 pl-8"
              />
            </div>
            
            <Select value={categoryFilter} onValueChange={(value) => setCategoryFilter(value as DocumentCategory | 'ALL')}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tüm Kategoriler</SelectItem>
                {Object.entries(DOCUMENT_CATEGORY_LABELS).map(([category, label]) => (
                  <SelectItem key={category} value={category}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          {/* Document Grid */}
          {filteredDocuments.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground">
                {searchTerm || categoryFilter !== 'ALL' 
                  ? 'Kriterlere uygun belge bulunamadı' 
                  : 'Henüz belge yüklenmemiş'
                }
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredDocuments.map((doc) => (
                <DocumentCard key={doc.id} doc={doc} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Upload Dialog */}
      <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Belge Yükle</DialogTitle>
            <DialogDescription>
              {account.name} hesabına belge yükleyin.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label>Dosyalar</Label>
              <Input
                id="file-upload"
                type="file"
                multiple
                onChange={handleFileSelect}
                accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif"
              />
              <p className="text-xs text-muted-foreground mt-1">
                PDF, Word, Excel, resim dosyaları desteklenmektedir.
              </p>
            </div>
            
            <div>
              <Label>Kategori</Label>
              <Select value={uploadData.category} onValueChange={(value) => setUploadData({...uploadData, category: value as DocumentCategory})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(DOCUMENT_CATEGORY_LABELS).map(([category, label]) => (
                    <SelectItem key={category} value={category}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label>Açıklama</Label>
              <Textarea
                value={uploadData.description}
                onChange={(e) => setUploadData({...uploadData, description: e.target.value})}
                placeholder="Belge açıklaması..."
                rows={3}
              />
            </div>
            
            <div>
              <Label>Etiketler</Label>
              <Input
                value={uploadData.tags}
                onChange={(e) => setUploadData({...uploadData, tags: e.target.value})}
                placeholder="etiket1, etiket2, etiket3"
              />
              <p className="text-xs text-muted-foreground mt-1">Virgülle ayırın</p>
            </div>
            
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="is-public"
                checked={uploadData.isPublic}
                onChange={(e) => setUploadData({...uploadData, isPublic: e.target.checked})}
              />
              <Label htmlFor="is-public">Genel erişime aç</Label>
            </div>
            
            {selectedFiles && (
              <div className="space-y-2">
                <Label>Seçilen Dosyalar:</Label>
                {Array.from(selectedFiles).map((file, index) => (
                  <div key={index} className="flex items-center space-x-2 text-sm">
                    <FileIcon className="h-4 w-4" />
                    <span>{file.name}</span>
                    <span className="text-muted-foreground">({formatFileSize(file.size)})</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsUploadDialogOpen(false)}>
              İptal
            </Button>
            <Button onClick={handleUpload} disabled={isUploading || !selectedFiles}>
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Yükleniyor...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Yükle
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Hook for using documents with real API
export function useDocuments(accountId: string) {
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch documents from real API
  const fetchDocuments = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/current-accounts/${accountId}/documents`);
      if (!response.ok) {
        throw new Error('Failed to fetch documents');
      }
      const result = await response.json();
      if (result.success) {
        setDocuments(result.data || []);
      } else {
        throw new Error(result.error || 'Failed to load documents');
      }
    } catch (err) {
      console.error('Error fetching documents:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      // Fallback to mock data on error
      setDocuments(MOCK_DOCUMENTS.filter(doc => doc.accountId === accountId));
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (accountId) {
      fetchDocuments();
    }
  }, [accountId]);

  const addDocument = async (doc: Omit<DocumentInfo, 'id' | 'uploadedAt' | 'updatedAt'>) => {
    try {
      const response = await fetch(`/api/current-accounts/${accountId}/documents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(doc),
      });

      if (!response.ok) {
        throw new Error('Failed to add document');
      }

      const result = await response.json();
      if (result.success) {
        // Add to local state immediately for better UX
        setDocuments(prev => [result.data, ...prev]);
        return result.data;
      } else {
        throw new Error(result.error || 'Failed to add document');
      }
    } catch (err) {
      console.error('Error adding document:', err);
      throw err;
    }
  };

  const updateDocument = async (docId: string, updates: Partial<DocumentInfo>) => {
    try {
      const response = await fetch(`/api/current-accounts/${accountId}/documents`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: docId, ...updates }),
      });

      if (!response.ok) {
        throw new Error('Failed to update document');
      }

      const result = await response.json();
      if (result.success) {
        // Update local state
        setDocuments(prev =>
          prev.map(doc =>
            doc.id === docId ? { ...doc, ...updates, updatedAt: new Date() } : doc
          )
        );
        return result.data;
      } else {
        throw new Error(result.error || 'Failed to update document');
      }
    } catch (err) {
      console.error('Error updating document:', err);
      throw err;
    }
  };

  const deleteDocument = async (docId: string) => {
    try {
      const response = await fetch(`/api/current-accounts/${accountId}/documents?documentId=${docId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete document');
      }

      const result = await response.json();
      if (result.success) {
        // Remove from local state
        setDocuments(prev => prev.filter(doc => doc.id !== docId));
      } else {
        throw new Error(result.error || 'Failed to delete document');
      }
    } catch (err) {
      console.error('Error deleting document:', err);
      throw err;
    }
  };

  return {
    documents,
    loading,
    error,
    addDocument,
    updateDocument,
    deleteDocument,
    refetch: fetchDocuments,
  };
}