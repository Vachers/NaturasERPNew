'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { X, Plus, Upload, FileText } from 'lucide-react';
import { useState } from 'react';

interface AdditionalInfoFormData {
  notes?: string;
  tags?: string[];
  isActive: boolean;
  
  // File attachments (mock data structure)
  attachments?: Array<{
    id: string;
    fileName: string;
    fileSize: number;
    fileType: string;
    uploadedAt: Date;
  }>;
}

interface AdditionalInfoFormProps {
  data: AdditionalInfoFormData;
  onDataChange: (data: Partial<AdditionalInfoFormData>) => void;
  onSave: () => void;
  onSaveDraft: () => void;
  onPrevious: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}

const commonTags = [
  'VIP Müşteri',
  'Tedarikçi',
  'Yurtdışı',
  'Toptan',
  'Perakende',
  'E-Ticaret',
  'Bayi',
  'Distribütör',
  'Yeni Müşteri',
  'Eski Müşteri',
  'Büyük Hacimli',
  'Özel Anlaşma',
  'Kredili',
  'Peşin',
  'İhracat',
  'İthalat',
];

export function AdditionalInfoForm({ 
  data, 
  onDataChange, 
  onSave, 
  onSaveDraft, 
  onPrevious, 
  onCancel, 
  isLoading = false 
}: AdditionalInfoFormProps) {
  const [newTag, setNewTag] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const addTag = (tagName: string) => {
    if (tagName.trim() && !data.tags?.includes(tagName.trim())) {
      const updatedTags = [...(data.tags || []), tagName.trim()];
      onDataChange({ tags: updatedTags });
    }
    setNewTag('');
  };

  const removeTag = (tagToRemove: string) => {
    const updatedTags = data.tags?.filter(tag => tag !== tagToRemove) || [];
    onDataChange({ tags: updatedTags });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newTag.trim()) {
      e.preventDefault();
      addTag(newTag);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    handleFileUpload(files);
  };

  const handleFileUpload = (files: File[]) => {
    const newAttachments = files.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      uploadedAt: new Date(),
    }));

    const updatedAttachments = [...(data.attachments || []), ...newAttachments];
    onDataChange({ attachments: updatedAttachments });
  };

  const removeAttachment = (attachmentId: string) => {
    const updatedAttachments = data.attachments?.filter(att => att.id !== attachmentId) || [];
    onDataChange({ attachments: updatedAttachments });
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.includes('image/')) return '🖼️';
    if (fileType.includes('pdf')) return '📄';
    if (fileType.includes('word') || fileType.includes('document')) return '📝';
    if (fileType.includes('excel') || fileType.includes('spreadsheet')) return '📊';
    return '📎';
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Ek Bilgiler</CardTitle>
          <CardDescription>
            Cari hesap için notlar, etiketler ve ek dosyalar ekleyebilirsiniz.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          
          {/* Account Status */}
          <div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="isActive" className="text-base">Hesap Durumu</Label>
                <p className="text-sm text-muted-foreground">
                  Hesabın aktif olup olmadığını belirler
                </p>
              </div>
              <Switch
                id="isActive"
                checked={data.isActive}
                onCheckedChange={(checked) => onDataChange({ isActive: checked })}
              />
            </div>
          </div>

          <Separator />

          {/* Notes Section */}
          <div>
            <h3 className="text-lg font-medium mb-4">Notlar</h3>
            <div className="space-y-2">
              <Label htmlFor="notes">Genel Notlar</Label>
              <Textarea
                id="notes"
                value={data.notes || ''}
                onChange={(e) => onDataChange({ notes: e.target.value })}
                placeholder="Bu cari hesap hakkında önemli notları buraya yazabilirsiniz..."
                rows={4}
                className="resize-none"
              />
              <p className="text-sm text-muted-foreground">
                {(data.notes?.length || 0)}/1000 karakter
              </p>
            </div>
          </div>

          <Separator />

          {/* Tags Section */}
          <div>
            <h3 className="text-lg font-medium mb-4">Etiketler</h3>
            
            {/* Current Tags */}
            {data.tags && data.tags.length > 0 && (
              <div className="mb-4">
                <Label className="text-sm">Mevcut Etiketler</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {data.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary" className="px-2 py-1">
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="ml-1 text-muted-foreground hover:text-foreground"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Add New Tag */}
            <div className="space-y-2">
              <Label htmlFor="newTag">Yeni Etiket Ekle</Label>
              <div className="flex space-x-2">
                <Input
                  id="newTag"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Etiket adı girin..."
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => addTag(newTag)}
                  disabled={!newTag.trim()}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Common Tags */}
            <div className="mt-4">
              <Label className="text-sm">Hızlı Etiketler</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {commonTags.filter(tag => !data.tags?.includes(tag)).map((tag, index) => (
                  <Button
                    key={index}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => addTag(tag)}
                    className="h-7 text-xs"
                  >
                    {tag}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          <Separator />

          {/* File Attachments Section */}
          <div>
            <h3 className="text-lg font-medium mb-4">Ekli Dosyalar</h3>
            
            {/* File Upload Area */}
            <div
              className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                isDragging ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-sm font-medium">
                Dosyaları buraya sürükleyin veya yüklemek için tıklayın
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                PDF, Word, Excel, resim dosyaları desteklenir (Max: 10MB)
              </p>
              <input
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif"
                onChange={(e) => {
                  if (e.target.files) {
                    handleFileUpload(Array.from(e.target.files));
                  }
                }}
                className="hidden"
                id="file-upload"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => document.getElementById('file-upload')?.click()}
              >
                Dosya Seç
              </Button>
            </div>

            {/* Uploaded Files List */}
            {data.attachments && data.attachments.length > 0 && (
              <div className="mt-4 space-y-2">
                <Label className="text-sm">Yüklenen Dosyalar ({data.attachments.length})</Label>
                <div className="space-y-2">
                  {data.attachments.map((attachment) => (
                    <div key={attachment.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">{getFileIcon(attachment.fileType)}</span>
                        <div>
                          <p className="text-sm font-medium">{attachment.fileName}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatFileSize(attachment.fileSize)} • {attachment.uploadedAt.toLocaleDateString('tr-TR')}
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeAttachment(attachment.id)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-between items-center pt-6 border-t">
            <div className="space-x-2">
              <Button variant="outline" onClick={onCancel} disabled={isLoading}>
                İptal
              </Button>
              <Button variant="outline" onClick={onPrevious} disabled={isLoading}>
                ← Mali Bilgiler
              </Button>
            </div>
            <div className="space-x-2">
              <Button 
                variant="outline" 
                onClick={onSaveDraft}
                disabled={isLoading}
              >
                Taslak Kaydet
              </Button>
              <Button 
                onClick={onSave}
                disabled={isLoading}
                className="min-w-[100px]"
              >
                {isLoading ? 'Kaydediliyor...' : 'Kaydet'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}