'use client';

import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  FileText, Upload, Download, Eye, Edit, Trash2, MoreHorizontal, Search,
  File as FileIcon, Loader2, AlertCircle, HardDrive, FolderOpen,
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

const DOCUMENT_CATEGORY_LABELS: Record<string, string> = {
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

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export default function DocumentsManager({
  account, onUpload, onUpdate, onDelete, onDownload, onCountChange, className,
}: DocumentsManagerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null);
  const { toast } = useToast();

  const { documents, loading, error, addDocument, deleteDocument } = useDocuments(account.id);

  React.useEffect(() => {
    if (onCountChange) onCountChange(documents.length);
  }, [documents.length, onCountChange]);

  const [uploadData, setUploadData] = useState({
    category: DocumentCategory.OTHER, description: '', tags: '', isPublic: false,
  });

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = !searchTerm ||
      doc.originalFileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'ALL' || doc.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const totalSize = documents.reduce((sum, doc) => sum + doc.fileSize, 0);
  const contractCount = documents.filter(d => d.category === DocumentCategory.CONTRACT).length;
  const invoiceCount = documents.filter(d => d.category === DocumentCategory.INVOICE).length;

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) setSelectedFiles(event.target.files);
  }, []);

  const handleUpload = async () => {
    if (!selectedFiles || selectedFiles.length === 0) {
      toast({ title: 'Hata', description: 'Dosya seçin.', variant: 'destructive' });
      return;
    }
    setIsUploading(true);
    try {
      for (const file of Array.from(selectedFiles)) {
        await new Promise(resolve => setTimeout(resolve, 500));
        const newDoc: any = {
          accountId: account.id, fileName: file.name.replace(/[^a-zA-Z0-9.-]/g, '_'),
          originalFileName: file.name, fileSize: file.size, fileType: file.type,
          filePath: '/documents/' + file.name, category: uploadData.category,
          description: uploadData.description.trim() || undefined,
          tags: uploadData.tags ? uploadData.tags.split(',').map((t: string) => t.trim()).filter(Boolean) : undefined,
          uploadedBy: 'current-user', uploadedByName: 'Current User',
          isPublic: uploadData.isPublic, downloadCount: 0, version: 1,
        };
        await addDocument(newDoc);
        if (onUpload) onUpload(newDoc);
      }
      toast({ title: 'Başarılı', description: selectedFiles.length + ' dosya yüklendi.' });
      setUploadData({ category: DocumentCategory.OTHER, description: '', tags: '', isPublic: false });
      setSelectedFiles(null);
      setIsUploadDialogOpen(false);
    } catch {
      toast({ title: 'Hata', description: 'Dosya yüklenemedi.', variant: 'destructive' });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownload = (doc: DocumentInfo) => {
    const link = document.createElement('a');
    link.href = doc.filePath;
    link.download = doc.originalFileName;
    link.click();
    if (onDownload) onDownload(doc.id);
    toast({ title: 'İndirme Başlatıldı', description: doc.originalFileName + ' indiriliyor.' });
  };

  const handleDelete = async (doc: DocumentInfo) => {
    if (window.confirm(doc.originalFileName + ' silinsin mi?')) {
      try {
        await deleteDocument(doc.id);
        if (onDelete) onDelete(doc.id);
        toast({ title: 'Başarılı', description: 'Dosya silindi.' });
      } catch {
        toast({ title: 'Hata', description: 'Dosya silinemedi.', variant: 'destructive' });
      }
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Belgeler ({filteredDocuments.length})
          </CardTitle>
          <Button size="sm" onClick={() => setIsUploadDialogOpen(true)}>
            <Upload className="h-4 w-4 mr-2" />
            Belge Yükle
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600">Toplam Belge</p>
                <p className="text-lg font-bold text-blue-700">{documents.length}</p>
              </div>
              <FolderOpen className="h-8 w-8 text-blue-600" />
            </div>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600">Toplam Boyut</p>
                <p className="text-lg font-bold text-green-700">{formatFileSize(totalSize)}</p>
              </div>
              <HardDrive className="h-8 w-8 text-green-600" />
            </div>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-yellow-600">Sözleşme</p>
                <p className="text-lg font-bold text-yellow-700">{contractCount}</p>
              </div>
              <FileText className="h-8 w-8 text-yellow-600" />
            </div>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600">Fatura</p>
                <p className="text-lg font-bold text-purple-700">{invoiceCount}</p>
              </div>
              <FileIcon className="h-8 w-8 text-purple-600" />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 mt-4">
          <div className="flex items-center space-x-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input placeholder="Belge ara..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-64" />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Kategori" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tüm Kategoriler</SelectItem>
              {Object.entries(DOCUMENT_CATEGORY_LABELS).map(([cat, label]) => (
                <SelectItem key={cat} value={cat}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin mr-2" />
            <span>Belgeler yükleniyor...</span>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            <AlertCircle className="h-8 w-8 text-red-600" />
            <div className="text-center">
              <p className="text-red-600 font-medium">Hata Oluştu</p>
              <p className="text-muted-foreground text-sm">{error}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => window.location.reload()}>Tekrar Dene</Button>
          </div>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Dosya Adı</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Boyut</TableHead>
                  <TableHead>Yükleyen</TableHead>
                  <TableHead>Tarih</TableHead>
                  <TableHead>Erişim</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDocuments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <FileText className="h-8 w-8 text-muted-foreground" />
                        <p className="text-muted-foreground">Belge bulunamadı</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredDocuments.map((doc) => (
                    <TableRow key={doc.id}>
                      <TableCell className="font-medium">
                        <div className="max-w-48 truncate" title={doc.originalFileName}>{doc.originalFileName}</div>
                        {doc.description && <div className="text-xs text-muted-foreground truncate max-w-48">{doc.description}</div>}
                      </TableCell>
                      <TableCell><Badge variant="outline">{DOCUMENT_CATEGORY_LABELS[doc.category] || doc.category}</Badge></TableCell>
                      <TableCell>{formatFileSize(doc.fileSize)}</TableCell>
                      <TableCell>{doc.uploadedByName}</TableCell>
                      <TableCell>{formatDate(doc.uploadedAt)}</TableCell>
                      <TableCell><Badge variant={doc.isPublic ? 'default' : 'secondary'}>{doc.isPublic ? 'Genel' : 'Özel'}</Badge></TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleDownload(doc)}><Download className="h-4 w-4 mr-2" />İndir</DropdownMenuItem>
                            <DropdownMenuItem><Eye className="h-4 w-4 mr-2" />Önizle</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleDelete(doc)} className="text-destructive"><Trash2 className="h-4 w-4 mr-2" />Sil</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>

      {/* Upload Dialog */}
      <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Belge Yükle</DialogTitle>
            <DialogDescription>{account.name} hesabına belge yükleyin.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div><Label>Dosyalar</Label><Input id="file-upload" type="file" multiple onChange={handleFileSelect} accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif" /></div>
            <div>
              <Label>Kategori</Label>
              <Select value={uploadData.category} onValueChange={(v) => setUploadData({...uploadData, category: v as DocumentCategory})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(DOCUMENT_CATEGORY_LABELS).map(([cat, label]) => (
                    <SelectItem key={cat} value={cat}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div><Label>Açıklama</Label><Textarea value={uploadData.description} onChange={(e) => setUploadData({...uploadData, description: e.target.value})} placeholder="Belge açıklaması..." rows={3} /></div>
            <div><Label>Etiketler</Label><Input value={uploadData.tags} onChange={(e) => setUploadData({...uploadData, tags: e.target.value})} placeholder="etiket1, etiket2" /></div>
            <div className="flex items-center space-x-2">
              <input type="checkbox" id="is-public" checked={uploadData.isPublic} onChange={(e) => setUploadData({...uploadData, isPublic: e.target.checked})} />
              <Label htmlFor="is-public">Genel erişime aç</Label>
            </div>
            {selectedFiles && (
              <div className="space-y-1">
                <Label>Seçilen Dosyalar:</Label>
                {Array.from(selectedFiles).map((file, i) => (
                  <div key={i} className="flex items-center space-x-2 text-sm"><FileIcon className="h-4 w-4" /><span>{file.name}</span><span className="text-muted-foreground">({formatFileSize(file.size)})</span></div>
                ))}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsUploadDialogOpen(false)}>İptal</Button>
            <Button onClick={handleUpload} disabled={isUploading || !selectedFiles}>
              {isUploading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Yükleniyor...</> : <><Upload className="h-4 w-4 mr-2" />Yükle</>}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

// Hook for using documents with real API
export function useDocuments(accountId: string) {
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDocuments = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/current-accounts/' + accountId + '/documents');
      if (!response.ok) throw new Error('Failed to fetch documents');
      const result = await response.json();
      if (result.success) { setDocuments(result.data || []); }
      else throw new Error(result.error || 'Failed to load documents');
    } catch (err) {
      console.error('Error fetching documents:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      setDocuments([]);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (accountId) fetchDocuments();
  }, [accountId]);

  const addDocument = async (doc: Omit<DocumentInfo, 'id' | 'uploadedAt' | 'updatedAt'>) => {
    const response = await fetch('/api/current-accounts/' + accountId + '/documents', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(doc),
    });
    if (!response.ok) throw new Error('Failed to add document');
    const result = await response.json();
    if (result.success) { setDocuments(prev => [result.data, ...prev]); return result.data; }
    throw new Error(result.error || 'Failed to add document');
  };

  const updateDocument = async (docId: string, updates: Partial<DocumentInfo>) => {
    const response = await fetch('/api/current-accounts/' + accountId + '/documents', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: docId, ...updates }),
    });
    if (!response.ok) throw new Error('Failed to update document');
    const result = await response.json();
    if (result.success) {
      setDocuments(prev => prev.map(d => d.id === docId ? { ...d, ...updates, updatedAt: new Date() } : d));
      return result.data;
    }
    throw new Error(result.error || 'Failed to update document');
  };

  const deleteDocument = async (docId: string) => {
    const response = await fetch('/api/current-accounts/' + accountId + '/documents?documentId=' + docId, { method: 'DELETE' });
    if (!response.ok) throw new Error('Failed to delete document');
    const result = await response.json();
    if (result.success) { setDocuments(prev => prev.filter(d => d.id !== docId)); }
    else throw new Error(result.error || 'Failed to delete document');
  };

  return { documents, loading, error, addDocument, updateDocument, deleteDocument, refetch: fetchDocuments };
}
