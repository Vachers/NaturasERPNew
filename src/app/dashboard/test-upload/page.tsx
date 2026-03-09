"use client"

import { useState } from 'react';
import { FileUpload } from '@/components/ui/file-upload';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function TestUploadPage() {
  const [uploadedFiles, setUploadedFiles] = useState<Array<{ url: string; pathname: string }>>([]);

  const handleUpload = (url: string, pathname: string) => {
    console.log('Dosya yüklendi:', { url, pathname });
    setUploadedFiles(prev => [...prev, { url, pathname }]);
  };

  const handleDelete = async (url: string) => {
    try {
      const response = await fetch('/api/upload/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });

      const result = await response.json();
      
      if (result.success) {
        setUploadedFiles(prev => prev.filter(f => f.url !== url));
        alert('Dosya silindi!');
      } else {
        alert('Silme başarısız: ' + result.error);
      }
    } catch (error) {
      console.error('Delete error:', error);
      alert('Dosya silinirken hata oluştu');
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>Dosya Upload Test</CardTitle>
          <CardDescription>
            Vercel Blob Storage test sayfası. Resim veya PDF yükleyebilirsiniz.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Upload Section */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Dosya Yükle</h3>
            <FileUpload
              onUpload={handleUpload}
              folder="test"
              accept="image/*,application/pdf"
              maxSize={10}
            />
          </div>

          {/* Uploaded Files List */}
          {uploadedFiles.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Yüklenen Dosyalar ({uploadedFiles.length})</h3>
              <div className="space-y-4">
                {uploadedFiles.map((file, index) => (
                  <Card key={index}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium mb-1">Dosya {index + 1}</p>
                          <p className="text-xs text-gray-500 mb-2 break-all">{file.pathname}</p>
                          
                          {/* Preview */}
                          {file.url.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                            <img 
                              src={file.url} 
                              alt={`Upload ${index + 1}`}
                              className="w-full max-w-md h-48 object-cover rounded border"
                            />
                          ) : (
                            <div className="w-full max-w-md h-48 flex items-center justify-center bg-gray-100 rounded border">
                              <p className="text-gray-500">PDF Dosyası</p>
                            </div>
                          )}
                          
                          <a 
                            href={file.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 hover:underline mt-2 inline-block"
                          >
                            Dosyayı Aç →
                          </a>
                        </div>
                        
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete(file.url)}
                        >
                          Sil
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-2">Test Adımları:</h4>
            <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
              <li>Yukarıdaki alana bir resim veya PDF sürükleyin</li>
              <li>Dosya otomatik olarak Vercel Blob'a yüklenecek</li>
              <li>Yüklenen dosyalar aşağıda görünecek</li>
              <li>"Sil" butonuna tıklayarak dosyayı silebilirsiniz</li>
            </ol>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
