"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  Upload, 
  File, 
  Image, 
  FileText, 
  X, 
  Download, 
  Eye, 
  AlertCircle,
  CheckCircle,
  Loader2,
  Trash2,
  Plus
} from "lucide-react"

// File upload types
export interface UploadedFile {
  id: string
  name: string
  size: number
  type: string
  url?: string
  preview?: string
  uploadProgress?: number
  status: "pending" | "uploading" | "success" | "error"
  error?: string
}

// File upload configuration
export interface FileUploadConfig {
  maxFiles?: number
  maxSize?: number // in bytes
  acceptedTypes?: string[]
  allowMultiple?: boolean
  showPreview?: boolean
}

// Default config
const defaultConfig: FileUploadConfig = {
  maxFiles: 5,
  maxSize: 10 * 1024 * 1024, // 10MB
  acceptedTypes: ["image/*", "application/pdf", ".doc", ".docx", ".txt"],
  allowMultiple: true,
  showPreview: true
}

// File size formatter
function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes"
  const k = 1024
  const sizes = ["Bytes", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
}

// Get file icon based on type
function getFileIcon(fileType: string) {
  if (fileType.startsWith("image/")) return <Image className="h-4 w-4" />
  if (fileType.includes("pdf")) return <FileText className="h-4 w-4 text-red-500" />
  if (fileType.includes("doc")) return <FileText className="h-4 w-4 text-blue-500" />
  if (fileType.includes("text")) return <FileText className="h-4 w-4 text-gray-500" />
  return <File className="h-4 w-4" />
}

// Validate file
function validateFile(file: File, config: FileUploadConfig): string | null {
  if (config.maxSize && file.size > config.maxSize) {
    return `Dosya boyutu ${formatFileSize(config.maxSize)} limit을 초과합니다`
  }
  
  if (config.acceptedTypes && config.acceptedTypes.length > 0) {
    const isValidType = config.acceptedTypes.some(type => {
      if (type.startsWith(".")) {
        return file.name.toLowerCase().endsWith(type.toLowerCase())
      }
      if (type.includes("*")) {
        const baseType = type.split("/")[0]
        return file.type.startsWith(baseType)
      }
      return file.type === type
    })
    
    if (!isValidType) {
      return `Desteklenen dosya türleri: ${config.acceptedTypes.join(", ")}`
    }
  }
  
  return null
}

// File Upload Hook
export function useFileUpload(config: Partial<FileUploadConfig> = {}) {
  const mergedConfig = { ...defaultConfig, ...config }
  const [files, setFiles] = React.useState<UploadedFile[]>([])
  const [isUploading, setIsUploading] = React.useState(false)

  const addFiles = React.useCallback((newFiles: FileList | File[]) => {
    const fileArray = Array.from(newFiles)
    
    // Check max files limit
    const remainingSlots = (mergedConfig.maxFiles || Infinity) - files.length
    const filesToAdd = fileArray.slice(0, remainingSlots)
    
    const uploadedFiles: UploadedFile[] = filesToAdd.map(file => {
      const error = validateFile(file, mergedConfig)
      return {
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        size: file.size,
        type: file.type,
        preview: mergedConfig.showPreview && file.type.startsWith("image/")
          ? URL.createObjectURL(file)
          : undefined,
        uploadProgress: 0,
        status: error ? "error" : "pending",
        error: error || undefined
      }
    })
    
    setFiles(prev => [...prev, ...uploadedFiles])
    return uploadedFiles.filter(f => f.status === "pending")
  }, [files.length, mergedConfig])

  const removeFile = React.useCallback((fileId: string) => {
    setFiles(prev => {
      const updatedFiles = prev.filter(f => f.id !== fileId)
      // Clean up preview URLs
      const fileToRemove = prev.find(f => f.id === fileId)
      if (fileToRemove?.preview) {
        URL.revokeObjectURL(fileToRemove.preview)
      }
      return updatedFiles
    })
  }, [])

  const updateFileStatus = React.useCallback((fileId: string, updates: Partial<UploadedFile>) => {
    setFiles(prev => prev.map(file => 
      file.id === fileId ? { ...file, ...updates } : file
    ))
  }, [])

  const clearFiles = React.useCallback(() => {
    // Clean up preview URLs
    files.forEach(file => {
      if (file.preview) {
        URL.revokeObjectURL(file.preview)
      }
    })
    setFiles([])
  }, [files])

  const startUpload = React.useCallback(async (
    uploadFunction: (file: File, onProgress: (progress: number) => void) => Promise<{ url: string }>
  ) => {
    const pendingFiles = files.filter(f => f.status === "pending")
    if (pendingFiles.length === 0) return

    setIsUploading(true)

    for (const file of pendingFiles) {
      try {
        updateFileStatus(file.id, { status: "uploading", uploadProgress: 0 })
        
        // Create File object for upload (this is simplified)
        const fileBlob = new File([file.name], file.name, { type: file.type })
        
        const result = await uploadFunction(fileBlob, (progress) => {
          updateFileStatus(file.id, { uploadProgress: progress })
        })
        
        updateFileStatus(file.id, { 
          status: "success", 
          url: result.url,
          uploadProgress: 100 
        })
      } catch (error) {
        updateFileStatus(file.id, { 
          status: "error", 
          error: error instanceof Error ? error.message : "Upload failed"
        })
      }
    }

    setIsUploading(false)
  }, [files, updateFileStatus])

  return {
    files,
    isUploading,
    addFiles,
    removeFile,
    updateFileStatus,
    clearFiles,
    startUpload,
    config: mergedConfig
  }
}

// File Upload Component
export function FileUpload({
  onFilesAdded,
  config = {},
  className,
  disabled = false
}: {
  onFilesAdded?: (files: UploadedFile[]) => void
  config?: Partial<FileUploadConfig>
  className?: string
  disabled?: boolean
}) {
  const { files, addFiles, removeFile, config: mergedConfig } = useFileUpload(config)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const [isDragOver, setIsDragOver] = React.useState(false)

  const handleFileSelect = (selectedFiles: FileList | null) => {
    if (!selectedFiles || disabled) return
    const newFiles = addFiles(selectedFiles)
    if (onFilesAdded) {
      onFilesAdded(newFiles)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    if (!disabled) setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    if (!disabled) {
      handleFileSelect(e.dataTransfer.files)
    }
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Drop Zone */}
      <div
        className={cn(
          "border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer",
          isDragOver ? "border-primary bg-primary/5" : "border-muted-foreground/25",
          disabled && "opacity-50 cursor-not-allowed"
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !disabled && fileInputRef.current?.click()}
      >
        <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
        <div className="space-y-2">
          <p className="text-lg font-medium">
            Dosyaları buraya sürükleyin veya seçin
          </p>
          <p className="text-sm text-muted-foreground">
            {mergedConfig.acceptedTypes?.join(", ")} • 
            Maksimum {formatFileSize(mergedConfig.maxSize || 0)} • 
            En fazla {mergedConfig.maxFiles} dosya
          </p>
        </div>
        <Button variant="outline" className="mt-4" disabled={disabled}>
          <Plus className="mr-2 h-4 w-4" />
          Dosya Seç
        </Button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        multiple={mergedConfig.allowMultiple}
        accept={mergedConfig.acceptedTypes?.join(",")}
        onChange={(e) => handleFileSelect(e.target.files)}
        disabled={disabled}
      />

      {/* File List */}
      {files.length > 0 && (
        <FileList 
          files={files} 
          onRemove={removeFile}
          showPreview={mergedConfig.showPreview}
        />
      )}
    </div>
  )
}

// File List Component
export function FileList({
  files,
  onRemove,
  onPreview,
  onDownload,
  showPreview = true,
  className
}: {
  files: UploadedFile[]
  onRemove?: (fileId: string) => void
  onPreview?: (file: UploadedFile) => void
  onDownload?: (file: UploadedFile) => void
  showPreview?: boolean
  className?: string
}) {
  return (
    <div className={cn("space-y-2", className)}>
      {files.map((file) => (
        <div key={file.id}>
          <FileItem
            file={file}
            onRemove={onRemove}
            onPreview={onPreview}
            onDownload={onDownload}
            showPreview={showPreview}
          />
        </div>
      ))}
    </div>
  )
}

// File Item Component
export function FileItem({
  file,
  onRemove,
  onPreview,
  onDownload,
  showPreview = true,
  className
}: {
  file: UploadedFile
  onRemove?: (fileId: string) => void
  onPreview?: (file: UploadedFile) => void
  onDownload?: (file: UploadedFile) => void
  showPreview?: boolean
  className?: string
}) {
  const getStatusIcon = () => {
    switch (file.status) {
      case "uploading":
        return <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "error":
        return <AlertCircle className="h-4 w-4 text-red-500" />
      default:
        return null
    }
  }

  return (
    <Card className={cn("p-4", className)}>
      <div className="flex items-center gap-4">
        {/* File Preview/Icon */}
        <div className="flex-shrink-0">
          {showPreview && file.preview ? (
            <img 
              src={file.preview} 
              alt={file.name}
              className="w-12 h-12 object-cover rounded"
            />
          ) : (
            <div className="w-12 h-12 bg-muted rounded flex items-center justify-center">
              {getFileIcon(file.type)}
            </div>
          )}
        </div>

        {/* File Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium truncate">{file.name}</p>
            {getStatusIcon()}
          </div>
          <p className="text-xs text-muted-foreground">
            {formatFileSize(file.size)}
          </p>
          
          {/* Upload Progress */}
          {file.status === "uploading" && file.uploadProgress !== undefined && (
            <div className="mt-2">
              <Progress value={file.uploadProgress} className="h-1" />
              <p className="text-xs text-muted-foreground mt-1">
                {file.uploadProgress}% tamamlandı
              </p>
            </div>
          )}
          
          {/* Error Message */}
          {file.status === "error" && file.error && (
            <Alert variant="destructive" className="mt-2">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-xs">
                {file.error}
              </AlertDescription>
            </Alert>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          {file.status === "success" && onPreview && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onPreview(file)}
            >
              <Eye className="h-4 w-4" />
            </Button>
          )}
          
          {file.status === "success" && onDownload && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDownload(file)}
            >
              <Download className="h-4 w-4" />
            </Button>
          )}
          
          {onRemove && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onRemove(file.id)}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </Card>
  )
}

// Document Gallery Component
export function DocumentGallery({
  documents,
  onUpload,
  onDelete,
  onPreview,
  onDownload,
  uploadConfig,
  className
}: {
  documents: UploadedFile[]
  onUpload?: (files: UploadedFile[]) => void
  onDelete?: (fileId: string) => void
  onPreview?: (file: UploadedFile) => void
  onDownload?: (file: UploadedFile) => void
  uploadConfig?: Partial<FileUploadConfig>
  className?: string
}) {
  const [showUpload, setShowUpload] = React.useState(false)

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Dökümanlar</h3>
          <p className="text-sm text-muted-foreground">
            {documents.length} döküman
          </p>
        </div>
        <Button onClick={() => setShowUpload(!showUpload)}>
          <Plus className="mr-2 h-4 w-4" />
          Döküman Ekle
        </Button>
      </div>

      {/* Upload Area */}
      {showUpload && (
        <Card className="p-6">
          <FileUpload
            onFilesAdded={(files) => {
              if (onUpload) onUpload(files)
              setShowUpload(false)
            }}
            config={uploadConfig}
          />
        </Card>
      )}

      {/* Document Grid */}
      {documents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {documents.map((doc) => (
            <div key={doc.id}>
              <FileItem
                file={doc}
                onRemove={onDelete}
                onPreview={onPreview}
                onDownload={onDownload}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <File className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-lg font-medium">Henüz döküman yok</p>
          <p className="text-sm text-muted-foreground">
            İlk dökümanınızı eklemek için yukarıdaki butona tıklayın
          </p>
        </div>
      )}
    </div>
  )
}

// File type badges
export function FileTypeBadge({ fileType }: { fileType: string }) {
  const getTypeInfo = (type: string) => {
    if (type.startsWith("image/")) return { label: "Resim", variant: "secondary" as const }
    if (type.includes("pdf")) return { label: "PDF", variant: "destructive" as const }
    if (type.includes("doc")) return { label: "Döküman", variant: "default" as const }
    if (type.includes("text")) return { label: "Metin", variant: "outline" as const }
    return { label: "Dosya", variant: "secondary" as const }
  }

  const { label, variant } = getTypeInfo(fileType)
  
  return (
    <Badge variant={variant} className="text-xs">
      {label}
    </Badge>
  )
}