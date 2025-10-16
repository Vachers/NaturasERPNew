'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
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
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import {
  Upload,
  File,
  FileImage,
  FileText,
  FileSpreadsheet,
  FileVideo,
  FileAudio,
  FolderOpen,
  Download,
  Eye,
  Edit,
  Trash2,
  MoreHorizontal,
  Plus,
  Search,
  Filter,
  Calendar,
  User,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Archive,
  Share2,
  History,
  Tag,
  Copy,
  Move,
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { formatDate } from '@/lib/current-accounts-utils';

export interface DocumentFile {
  id: string;
  name: string;
  originalName: string;
  size: number;
  type: string;
  category: DocumentCategory;
  version: number;
  description?: string;
  tags?: string[];
  uploadedBy: string;
  uploadedByName: string;
  uploadedAt: Date;
  lastModified: Date;
  isPublic: boolean;
  parentDocumentId?: string; // For versions
  downloadUrl?: string;
  previewUrl?: string;
  checksum?: string;
  status: DocumentStatus;
  expiresAt?: Date;
  accessCount: number;
  lastAccessedAt?: Date;
}

export interface UploadProgress {
  fileId: string;
  fileName: string;
  progress: number;
  status: 'uploading' | 'processing' | 'completed' | 'error';
  error?: string;
}

export enum DocumentCategory {
  CONTRACT = 'SOZLESME',
  INVOICE = 'FATURA',
  PROPOSAL = 'TEKLIF',
  CORRESPONDENCE = 'YAZISMA',
  IDENTITY = 'KIMLIK',
  FINANCIAL = 'MALI_BELGE',
  LEGAL = 'HUKUKI',
  TECHNICAL = 'TEKNIK',
  PRESENTATION = 'SUNUM',
  REPORT = 'RAPOR',
  IMAGE = 'RESIM',
  OTHER = 'DIGER',
}

export enum DocumentStatus {
  ACTIVE = 'AKTIF',
  ARCHIVED = 'ARSIVLENDI',
  DRAFT = 'TASLAK',
  UNDER_REVIEW = 'INCELEME_ALTINDA',
  APPROVED = 'ONAYLANDI',
  REJECTED = 'REDDEDILDI',
}

interface AdvancedDocumentUploaderProps {
  accountId: string;
  documents: DocumentFile[];
  onUpload: (files: File[], category: DocumentCategory, description?: string, tags?: string[]) => Promise<void>;
  onUpdate: (documentId: string, updates: Partial<DocumentFile>) => void;
  onDelete: (documentId: string) => void;
  onDownload: (documentId: string) => void;
  onPreview: (documentId: string) => void;
  maxFileSize?: number; // MB
  allowedFileTypes?: string[];
  className?: string;
}

// Mock data for demonstration
const MOCK_DOCUMENTS: DocumentFile[] = [
  {
    id: 'doc-1',
    name: 'sozlesme-2024-v2.pdf',
    originalName: 'Yıllık Sözleşme 2024.pdf',
    size: 2560000, // ~2.5MB
    type: 'application/pdf',
    category: DocumentCategory.CONTRACT,
    version: 2,
    description: 'Yıllık hizmet sözleşmesi - revize edilmiş versiyon',
    tags: ['sözleşme', '2024', 'yıllık'],
    uploadedBy: 'user-1',
    uploadedByName: 'Mehmet Öztürk',
    uploadedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    lastModified: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    isPublic: false,
    parentDocumentId: 'doc-0',
    status: DocumentStatus.APPROVED,
    accessCount: 5,
    lastAccessedAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
  },
  {
    id: 'doc-2',
    name: 'fatura-mart-2024.pdf',
    originalName: 'Mart 2024 Faturası.pdf',
    size: 1024000, // 1MB
    type: 'application/pdf',
    category: DocumentCategory.INVOICE,
    version: 1,
    description: 'Mart ayı hizmet faturası',
    tags: ['fatura', 'mart', '2024'],
    uploadedBy: 'user-2',
    uploadedByName: 'Ayşe Kaya',
    uploadedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    lastModified: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    isPublic: true,
    status: DocumentStatus.ACTIVE,
    accessCount: 12,
    lastAccessedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
];

const DOCUMENT_CATEGORY_LABELS = {
  [DocumentCategory.CONTRACT]: 'Sözleşme',
  [DocumentCategory.INVOICE]: 'Fatura',
  [DocumentCategory.PROPOSAL]: 'Teklif',
  [DocumentCategory.CORRESPONDENCE]: 'Yazışma',
  [DocumentCategory.IDENTITY]: 'Kimlik',
  [DocumentCategory.FINANCIAL]: 'Mali Belge',
  [DocumentCategory.LEGAL]: 'Hukuki',
  [DocumentCategory.TECHNICAL]: 'Teknik',
  [DocumentCategory.PRESENTATION]: 'Sunum',
  [DocumentCategory.REPORT]: 'Rapor',
  [DocumentCategory.IMAGE]: 'Resim',
  [DocumentCategory.OTHER]: 'Diğer',
};

const DOCUMENT_STATUS_LABELS = {
  [DocumentStatus.ACTIVE]: 'Aktif',
  [DocumentStatus.ARCHIVED]: 'Arşivlendi',
  [DocumentStatus.DRAFT]: 'Taslak',
  [DocumentStatus.UNDER_REVIEW]: 'İnceleme Altında',
  [DocumentStatus.APPROVED]: 'Onaylandı',
  [DocumentStatus.REJECTED]: 'Reddedildi',
};

const STATUS_COLORS = {
  [DocumentStatus.ACTIVE]: 'bg-green-100 text-green-800 border-green-200',
  [DocumentStatus.ARCHIVED]: 'bg-gray-100 text-gray-800 border-gray-200',
  [DocumentStatus.DRAFT]: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  [DocumentStatus.UNDER_REVIEW]: 'bg-blue-100 text-blue-800 border-blue-200',
  [DocumentStatus.APPROVED]: 'bg-green-100 text-green-800 border-green-200',
  [DocumentStatus.REJECTED]: 'bg-red-100 text-red-800 border-red-200',
};

// File type icons
const getFileIcon = (fileType: string, size = 4) => {
  const iconClass = `h-${size} w-${size}`;
  
  if (fileType.startsWith('image/')) return <FileImage className={iconClass} />;
  if (fileType.includes('pdf')) return <FileText className={iconClass} />;
  if (fileType.includes('spreadsheet') || fileType.includes('excel')) return <FileSpreadsheet className={iconClass} />;
  if (fileType.startsWith('video/')) return <FileVideo className={iconClass} />;
  if (fileType.startsWith('audio/')) return <FileAudio className={iconClass} />;
  return <File className={iconClass} />;
};

// Format file size
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export function AdvancedDocumentUploader({
  accountId,
  documents = MOCK_DOCUMENTS,
  onUpload,
  onUpdate,
  onDelete,
  onDownload,
  onPreview,
  maxFileSize = 10, // MB
  allowedFileTypes = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.jpg', '.jpeg', '.png', '.gif'],
  className,
}: AdvancedDocumentUploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<DocumentCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<DocumentStatus | 'all'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'size' | 'category'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  
  // Upload dialog state
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [filesToUpload, setFilesToUpload] = useState<File[]>([]);
  const [uploadCategory, setUploadCategory] = useState<DocumentCategory>(DocumentCategory.OTHER);
  const [uploadDescription, setUploadDescription] = useState('');
  const [uploadTags, setUploadTags] = useState('');
  const [enableVersioning, setEnableVersioning] = useState(false);
  const [parentDocumentId, setParentDocumentId] = useState<string>('');
  
  // Edit dialog state
  const [editingDocument, setEditingDocument] = useState<DocumentFile | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter and sort documents
  const filteredAndSortedDocuments = React.useMemo(() => {
    let filtered = documents;

    // Search filter
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(doc =>
        doc.originalName.toLowerCase().includes(search) ||
        doc.description?.toLowerCase().includes(search) ||
        doc.tags?.some(tag => tag.toLowerCase().includes(search))
      );
    }

    // Category filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(doc => doc.category === categoryFilter);
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(doc => doc.status === statusFilter);
    }

    // Sort
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'name':
          comparison = a.originalName.localeCompare(b.originalName);
          break;
        case 'date':
          comparison = new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
          break;
        case 'size':
          comparison = b.size - a.size;
          break;
        case 'category':
          comparison = a.category.localeCompare(b.category);
          break;
      }
      
      return sortOrder === 'desc' ? comparison : -comparison;
    });

    return filtered;
  }, [documents, searchTerm, categoryFilter, statusFilter, sortBy, sortOrder]);

  // Drag and drop handlers
  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const files = Array.from(e.dataTransfer.files);
    handleFilesSelected(files);
  }, []);

  const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    handleFilesSelected(files);
  }, []);

  const handleFilesSelected = (files: File[]) => {
    // Validate files
    const validFiles = files.filter(file => {
      // Check file size
      if (file.size > maxFileSize * 1024 * 1024) {
        toast({
          title: 'Dosya Boyutu Hatası',
          description: `${file.name} dosyası ${maxFileSize}MB limitini aşıyor.`,
          variant: 'destructive',
        });
        return false;
      }

      // Check file type
      const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
      if (allowedFileTypes.length > 0 && !allowedFileTypes.includes(fileExtension)) {
        toast({
          title: 'Dosya Türü Hatası',
          description: `${file.name} desteklenmeyen dosya türü.`,
          variant: 'destructive',
        });
        return false;
      }

      return true;
    });

    if (validFiles.length > 0) {
      setFilesToUpload(validFiles);
      setIsUploadDialogOpen(true);
    }
  };

  const handleUpload = async () => {
    if (filesToUpload.length === 0) return;

    try {
      const tags = uploadTags.split(',').map(tag => tag.trim()).filter(Boolean);
      
      // Create upload progress entries
      const progressEntries: UploadProgress[] = filesToUpload.map(file => ({
        fileId: `temp-${Date.now()}-${file.name}`,
        fileName: file.name,
        progress: 0,
        status: 'uploading',
      }));
      
      setUploadProgress(progressEntries);

      // Simulate upload progress
      for (const progress of progressEntries) {
        for (let i = 0; i <= 100; i += 10) {
          await new Promise(resolve => setTimeout(resolve, 100));
          setUploadProgress(prev =>
            prev.map(p =>
              p.fileId === progress.fileId
                ? { ...p, progress: i, status: i === 100 ? 'processing' : 'uploading' }
                : p
            )
          );
        }
      }

      // Call actual upload handler
      await onUpload(filesToUpload, uploadCategory, uploadDescription, tags);

      // Mark as completed
      setUploadProgress(prev =>
        prev.map(p => ({ ...p, progress: 100, status: 'completed' }))
      );

      toast({
        title: 'Başarılı',
        description: `${filesToUpload.length} dosya yüklendi.`,
      });

      // Reset state
      setFilesToUpload([]);
      setUploadDescription('');
      setUploadTags('');
      setIsUploadDialogOpen(false);
      
      // Clear progress after a delay
      setTimeout(() => {
        setUploadProgress([]);
      }, 3000);

    } catch (error) {
      setUploadProgress(prev =>
        prev.map(p => ({ ...p, status: 'error', error: 'Upload failed' }))
      );
      
      toast({
        title: 'Hata',
        description: 'Dosya yüklenirken bir hata oluştu.',
        variant: 'destructive',
      });
    }
  };

  const handleEdit = (document: DocumentFile) => {
    setEditingDocument(document);
    setIsEditDialogOpen(true);
  };

  const handleUpdateDocument = () => {
    if (!editingDocument) return;

    onUpdate(editingDocument.id, {
      description: editingDocument.description,
      tags: editingDocument.tags,
      category: editingDocument.category,
      status: editingDocument.status,
      isPublic: editingDocument.isPublic,
    });

    setIsEditDialogOpen(false);
    setEditingDocument(null);
    
    toast({
      title: 'Başarılı',
      description: 'Doküman güncellendi.',
    });
  };

  const handleBulkAction = (action: 'delete' | 'archive' | 'activate') => {
    if (selectedFiles.length === 0) return;

    switch (action) {
      case 'delete':
        selectedFiles.forEach(id => onDelete(id));
        break;
      case 'archive':
        selectedFiles.forEach(id => onUpdate(id, { status: DocumentStatus.ARCHIVED }));
        break;
      case 'activate':
        selectedFiles.forEach(id => onUpdate(id, { status: DocumentStatus.ACTIVE }));
        break;
    }

    setSelectedFiles([]);
    
    toast({
      title: 'Başarılı',
      description: `${selectedFiles.length} doküman işlendi.`,
    });
  };

  const handleSelectAll = () => {
    if (selectedFiles.length === filteredAndSortedDocuments.length) {
      setSelectedFiles([]);
    } else {
      setSelectedFiles(filteredAndSortedDocuments.map(doc => doc.id));
    }
  };

  return (
    <div className={className}>
      {/* Upload Progress */}
      {uploadProgress.length > 0 && (
        <Card className="mb-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Yükleme Durumu</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {uploadProgress.map((progress) => (
                <div key={progress.fileId} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="truncate">{progress.fileName}</span>
                    <div className="flex items-center space-x-2">
                      {progress.status === 'completed' && <CheckCircle className="h-4 w-4 text-green-500" />}
                      {progress.status === 'error' && <XCircle className="h-4 w-4 text-red-500" />}
                      <span>{progress.progress}%</span>
                    </div>
                  </div>
                  <Progress value={progress.progress} className="h-1" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <FolderOpen className="h-5 w-5" />
                <span>Dokümanlar</span>
                <Badge variant="secondary">{documents.length}</Badge>
              </CardTitle>
              <CardDescription>
                Hesapla ilgili tüm dokümanları yönetin
              </CardDescription>
            </div>
            
            <div className="flex items-center space-x-2">
              {selectedFiles.length > 0 && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      Toplu İşlemler ({selectedFiles.length})
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => handleBulkAction('activate')}>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Aktif Yap
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleBulkAction('archive')}>
                      <Archive className="h-4 w-4 mr-2" />
                      Arşivle
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      onClick={() => handleBulkAction('delete')}
                      className="text-red-600"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Sil
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              
              <Button onClick={() => fileInputRef.current?.click()}>
                <Upload className="h-4 w-4 mr-2" />
                Dosya Yükle
              </Button>
              
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept={allowedFileTypes.join(',')}
                onChange={handleFileInputChange}
                className="hidden"
              />
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {/* Drag and Drop Area */}
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center mb-6 transition-colors ${
              dragActive 
                ? 'border-primary bg-primary/5' 
                : 'border-muted-foreground/25 hover:border-muted-foreground/50'
            }`}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
            <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <div className="space-y-2">
              <p className="text-lg font-medium">
                Dosyaları sürükleyip bırakın veya{' '}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="text-primary hover:underline"
                >
                  buraya tıklayın
                </button>
              </p>
              <p className="text-sm text-muted-foreground">
                Maksimum dosya boyutu: {maxFileSize}MB
              </p>
              <p className="text-xs text-muted-foreground">
                Desteklenen türler: {allowedFileTypes.join(', ')}
              </p>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-2 mb-4">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Doküman ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-48 pl-8"
              />
            </div>
            
            <Select value={categoryFilter} onValueChange={(value) => setCategoryFilter(value as DocumentCategory | 'all')}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Kategoriler</SelectItem>
                {Object.entries(DOCUMENT_CATEGORY_LABELS).map(([category, label]) => (
                  <SelectItem key={category} value={category}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as DocumentStatus | 'all')}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Durum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                {Object.entries(DOCUMENT_STATUS_LABELS).map(([status, label]) => (
                  <SelectItem key={status} value={status}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={sortBy} onValueChange={(value) => setSortBy(value as typeof sortBy)}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Sırala" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date">Tarihe Göre</SelectItem>
                <SelectItem value="name">İsme Göre</SelectItem>
                <SelectItem value="size">Boyuta Göre</SelectItem>
                <SelectItem value="category">Kategoriye Göre</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Document List */}
          {filteredAndSortedDocuments.length === 0 ? (
            <div className="text-center py-8">
              <File className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground">
                {searchTerm || categoryFilter !== 'all' || statusFilter !== 'all'
                  ? 'Kriterlere uygun doküman bulunamadı'
                  : 'Henüz doküman yüklenmemiş'
                }
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    checked={selectedFiles.length === filteredAndSortedDocuments.length}
                    onCheckedChange={handleSelectAll}
                  />
                  <span className="text-sm text-muted-foreground">
                    {filteredAndSortedDocuments.length} doküman
                  </span>
                </div>
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <Checkbox
                        checked={selectedFiles.length === filteredAndSortedDocuments.length}
                        onCheckedChange={handleSelectAll}
                      />
                    </TableHead>
                    <TableHead>Dosya</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead>Durum</TableHead>
                    <TableHead>Boyut</TableHead>
                    <TableHead>Yüklenme Tarihi</TableHead>
                    <TableHead>Yükleyen</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAndSortedDocuments.map((document) => (
                    <TableRow key={document.id}>
                      <TableCell>
                        <Checkbox
                          checked={selectedFiles.includes(document.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedFiles([...selectedFiles, document.id]);
                            } else {
                              setSelectedFiles(selectedFiles.filter(id => id !== document.id));
                            }
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          {getFileIcon(document.type)}
                          <div>
                            <div className="font-medium">{document.originalName}</div>
                            <div className="text-sm text-muted-foreground">
                              {document.description}
                            </div>
                            {document.tags && document.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1">
                                {document.tags.map((tag) => (
                                  <Badge key={tag} variant="secondary" className="text-xs">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {DOCUMENT_CATEGORY_LABELS[document.category]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={STATUS_COLORS[document.status]}>
                          {DOCUMENT_STATUS_LABELS[document.status]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatFileSize(document.size)}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDate(document.uploadedAt)}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {document.uploadedByName}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => onPreview(document.id)}>
                              <Eye className="h-4 w-4 mr-2" />
                              Önizle
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onDownload(document.id)}>
                              <Download className="h-4 w-4 mr-2" />
                              İndir
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEdit(document)}>
                              <Edit className="h-4 w-4 mr-2" />
                              Düzenle
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => onUpdate(document.id, { status: DocumentStatus.ARCHIVED })}>
                              <Archive className="h-4 w-4 mr-2" />
                              Arşivle
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={() => onDelete(document.id)}
                              className="text-red-600"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Sil
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </>
          )}
        </CardContent>
      </Card>

      {/* Upload Dialog */}
      <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Dosya Yükle</DialogTitle>
            <DialogDescription>
              {filesToUpload.length} dosya yüklenecek
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Yüklenecek Dosyalar</Label>
              <div className="max-h-32 overflow-y-auto space-y-1">
                {filesToUpload.map((file, index) => (
                  <div key={index} className="flex items-center space-x-2 text-sm p-2 border rounded">
                    {getFileIcon(file.type)}
                    <span className="flex-1 truncate">{file.name}</span>
                    <span className="text-muted-foreground">{formatFileSize(file.size)}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <Label>Kategori</Label>
              <Select value={uploadCategory} onValueChange={(value) => setUploadCategory(value as DocumentCategory)}>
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
                value={uploadDescription}
                onChange={(e) => setUploadDescription(e.target.value)}
                placeholder="Dosya açıklaması..."
                rows={3}
              />
            </div>
            
            <div>
              <Label>Etiketler</Label>
              <Input
                value={uploadTags}
                onChange={(e) => setUploadTags(e.target.value)}
                placeholder="etiket1, etiket2, etiket3"
              />
              <p className="text-xs text-muted-foreground mt-1">Virgülle ayırın</p>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsUploadDialogOpen(false)}>
              İptal
            </Button>
            <Button onClick={handleUpload}>
              Yükle
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Doküman Düzenle</DialogTitle>
            <DialogDescription>
              Doküman bilgilerini güncelleyin
            </DialogDescription>
          </DialogHeader>
          
          {editingDocument && (
            <div className="space-y-4">
              <div>
                <Label>Dosya Adı</Label>
                <Input value={editingDocument.originalName} readOnly className="bg-muted" />
              </div>
              
              <div>
                <Label>Kategori</Label>
                <Select 
                  value={editingDocument.category} 
                  onValueChange={(value) => setEditingDocument({...editingDocument, category: value as DocumentCategory})}
                >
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
                <Label>Durum</Label>
                <Select 
                  value={editingDocument.status} 
                  onValueChange={(value) => setEditingDocument({...editingDocument, status: value as DocumentStatus})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(DOCUMENT_STATUS_LABELS).map(([status, label]) => (
                      <SelectItem key={status} value={status}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>Açıklama</Label>
                <Textarea
                  value={editingDocument.description || ''}
                  onChange={(e) => setEditingDocument({...editingDocument, description: e.target.value})}
                  placeholder="Dosya açıklaması..."
                  rows={3}
                />
              </div>
              
              <div>
                <Label>Etiketler</Label>
                <Input
                  value={editingDocument.tags?.join(', ') || ''}
                  onChange={(e) => setEditingDocument({
                    ...editingDocument, 
                    tags: e.target.value.split(',').map(tag => tag.trim()).filter(Boolean)
                  })}
                  placeholder="etiket1, etiket2, etiket3"
                />
              </div>
              
              <div className="flex items-center space-x-2">
                <Switch
                  checked={editingDocument.isPublic}
                  onCheckedChange={(checked) => setEditingDocument({...editingDocument, isPublic: checked})}
                />
                <Label>Herkese açık</Label>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              İptal
            </Button>
            <Button onClick={handleUpdateDocument}>
              Güncelle
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Hook for using document management
export function useDocumentManagement(accountId: string) {
  const [documents, setDocuments] = useState<DocumentFile[]>([]);
  const [loading, setLoading] = useState(false);

  // Simulate fetching documents
  useEffect(() => {
    setLoading(true);
    // In real app, fetch from API
    setTimeout(() => {
      setDocuments(MOCK_DOCUMENTS);
      setLoading(false);
    }, 500);
  }, [accountId]);

  const uploadDocuments = async (
    files: File[], 
    category: DocumentCategory, 
    description?: string, 
    tags?: string[]
  ) => {
    // Simulate upload
    const newDocuments: DocumentFile[] = files.map(file => ({
      id: `doc-${Date.now()}-${file.name}`,
      name: file.name.toLowerCase().replace(/[^a-z0-9.]/g, '-'),
      originalName: file.name,
      size: file.size,
      type: file.type,
      category,
      version: 1,
      description,
      tags,
      uploadedBy: 'current-user',
      uploadedByName: 'Current User',
      uploadedAt: new Date(),
      lastModified: new Date(),
      isPublic: false,
      status: DocumentStatus.ACTIVE,
      accessCount: 0,
    }));

    setDocuments(prev => [...newDocuments, ...prev]);
  };

  const updateDocument = (documentId: string, updates: Partial<DocumentFile>) => {
    setDocuments(prev =>
      prev.map(doc =>
        doc.id === documentId ? { ...doc, ...updates, lastModified: new Date() } : doc
      )
    );
  };

  const deleteDocument = (documentId: string) => {
    setDocuments(prev => prev.filter(doc => doc.id !== documentId));
  };

  const downloadDocument = (documentId: string) => {
    // Simulate download
    const document = documents.find(doc => doc.id === documentId);
    if (document) {
      // Update access count
      updateDocument(documentId, {
        accessCount: document.accessCount + 1,
        lastAccessedAt: new Date(),
      });
      
      // In real app, trigger actual download
      console.log('Downloading:', document.originalName);
    }
  };

  const previewDocument = (documentId: string) => {
    // Simulate preview
    const document = documents.find(doc => doc.id === documentId);
    if (document) {
      // Update access count
      updateDocument(documentId, {
        accessCount: document.accessCount + 1,
        lastAccessedAt: new Date(),
      });
      
      // In real app, open preview modal or new tab
      console.log('Previewing:', document.originalName);
    }
  };

  return {
    documents,
    loading,
    uploadDocuments,
    updateDocument,
    deleteDocument,
    downloadDocument,
    previewDocument,
  };
}