'use client';

import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  FileText,
  Download,
  Settings,
  Eye,
  Save,
  RotateCcw,
  Plus,
  Minus,
  GripVertical,
  Calendar,
  Filter,
  BarChart3,
  PieChart,
  Table,
  FileSpreadsheet,
  Mail,
  Clock,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { ReportConfig, ReportType, DateRange, CurrentAccountFilters, MovementFilters } from '@/types/current-accounts';

export interface ReportField {
  id: string;
  name: string;
  label: string;
  type: 'string' | 'number' | 'date' | 'boolean' | 'currency' | 'calculated';
  category: 'account' | 'movement' | 'financial' | 'contact' | 'system';
  description?: string;
  format?: string;
  aggregation?: 'sum' | 'avg' | 'count' | 'min' | 'max' | 'none';
  width?: number;
  alignment?: 'left' | 'center' | 'right';
  visible?: boolean;
  sortable?: boolean;
  filterable?: boolean;
}

export interface CustomReport {
  id: string;
  name: string;
  description?: string;
  type: ReportType;
  fields: ReportField[];
  filters?: CurrentAccountFilters | MovementFilters;
  groupBy?: string[];
  sortBy?: { field: string; direction: 'asc' | 'desc' }[];
  includeSubTotals: boolean;
  includeGrandTotal: boolean;
  format: 'PDF' | 'EXCEL' | 'CSV' | 'JSON';
  template?: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

interface ReportCustomizerProps {
  onGenerateReport: (report: CustomReport) => void;
  onSaveTemplate: (template: CustomReport) => void;
  className?: string;
}

// Available report fields
const AVAILABLE_FIELDS: ReportField[] = [
  // Account fields
  { id: 'code', name: 'code', label: 'Cari Kodu', type: 'string', category: 'account', sortable: true, filterable: true },
  { id: 'name', name: 'name', label: 'Cari Adı', type: 'string', category: 'account', sortable: true, filterable: true },
  { id: 'type', name: 'type', label: 'Cari Türü', type: 'string', category: 'account', filterable: true },
  { id: 'category', name: 'category', label: 'Kategori', type: 'string', category: 'account', filterable: true },
  { id: 'status', name: 'status', label: 'Durum', type: 'string', category: 'account', filterable: true },
  { id: 'riskLevel', name: 'riskLevel', label: 'Risk Seviyesi', type: 'string', category: 'account', filterable: true },
  
  // Financial fields
  { id: 'currentBalance', name: 'currentBalance', label: 'Güncel Bakiye', type: 'currency', category: 'financial', aggregation: 'sum', alignment: 'right' },
  { id: 'creditLimit', name: 'financialLimits.creditLimit', label: 'Kredi Limiti', type: 'currency', category: 'financial', aggregation: 'sum', alignment: 'right' },
  { id: 'totalDebit', name: 'totalDebitAmount', label: 'Toplam Borç', type: 'currency', category: 'financial', aggregation: 'sum', alignment: 'right' },
  { id: 'totalCredit', name: 'totalCreditAmount', label: 'Toplam Alacak', type: 'currency', category: 'financial', aggregation: 'sum', alignment: 'right' },
  { id: 'overdueAmount', name: 'overdueAmount', label: 'Vadesi Geçen', type: 'currency', category: 'financial', aggregation: 'sum', alignment: 'right' },
  
  // Contact fields
  { id: 'phone', name: 'contactInfo.phone', label: 'Telefon', type: 'string', category: 'contact' },
  { id: 'email', name: 'contactInfo.email', label: 'E-posta', type: 'string', category: 'contact' },
  { id: 'city', name: 'billingAddress.city', label: 'Şehir', type: 'string', category: 'contact', filterable: true },
  { id: 'taxNumber', name: 'taxInfo.taxNumber', label: 'Vergi No', type: 'string', category: 'contact', filterable: true },
  
  // Movement fields
  { id: 'movementType', name: 'type', label: 'Hareket Türü', type: 'string', category: 'movement', filterable: true },
  { id: 'amount', name: 'amount', label: 'Tutar', type: 'currency', category: 'movement', aggregation: 'sum', alignment: 'right' },
  { id: 'movementDate', name: 'date', label: 'Hareket Tarihi', type: 'date', category: 'movement', sortable: true },
  { id: 'dueDate', name: 'dueDate', label: 'Vade Tarihi', type: 'date', category: 'movement', sortable: true },
  { id: 'description', name: 'description', label: 'Açıklama', type: 'string', category: 'movement' },
  { id: 'documentNumber', name: 'documentNumber', label: 'Belge No', type: 'string', category: 'movement', filterable: true },
  { id: 'isPaid', name: 'isPaid', label: 'Ödenmiş', type: 'boolean', category: 'movement', filterable: true },
  
  // System fields
  { id: 'createdAt', name: 'createdAt', label: 'Oluşturma Tarihi', type: 'date', category: 'system', sortable: true },
  { id: 'updatedAt', name: 'updatedAt', label: 'Güncelleme Tarihi', type: 'date', category: 'system', sortable: true },
  { id: 'movementCount', name: 'movementCount', label: 'Hareket Sayısı', type: 'number', category: 'system', aggregation: 'sum' },
];

// Preset report templates
const REPORT_TEMPLATES: Partial<CustomReport>[] = [
  {
    name: 'Cari Hesap Listesi',
    description: 'Temel cari hesap bilgileri',
    type: ReportType.SUMMARY,
    fields: AVAILABLE_FIELDS.filter(f => ['code', 'name', 'type', 'currentBalance', 'phone', 'city'].includes(f.id)),
    includeSubTotals: false,
    includeGrandTotal: true,
  },
  {
    name: 'Bakiye Raporu',
    description: 'Detaylı bakiye bilgileri',
    type: ReportType.BALANCE_SHEET,
    fields: AVAILABLE_FIELDS.filter(f => ['code', 'name', 'currentBalance', 'totalDebit', 'totalCredit', 'overdueAmount'].includes(f.id)),
    includeSubTotals: true,
    includeGrandTotal: true,
  },
  {
    name: 'Risk Analizi',
    description: 'Risk seviyesi analizi',
    type: ReportType.DETAILED,
    fields: AVAILABLE_FIELDS.filter(f => ['code', 'name', 'riskLevel', 'currentBalance', 'overdueAmount', 'creditLimit'].includes(f.id)),
    includeSubTotals: true,
    includeGrandTotal: false,
  },
  {
    name: 'Hareket Detayları',
    description: 'Cari hesap hareketleri',
    type: ReportType.DETAILED,
    fields: AVAILABLE_FIELDS.filter(f => ['code', 'name', 'movementType', 'amount', 'movementDate', 'description', 'isPaid'].includes(f.id)),
    includeSubTotals: false,
    includeGrandTotal: true,
  },
];

// Sortable field item component
function SortableField({ 
  field, 
  onUpdate, 
  onRemove 
}: { 
  field: ReportField; 
  onUpdate: (field: ReportField) => void; 
  onRemove: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: field.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div ref={setNodeRef} style={style} className="bg-card border rounded-lg p-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div {...attributes} {...listeners} className="cursor-grab">
            <GripVertical className="h-4 w-4 text-muted-foreground" />
          </div>
          <Badge variant="outline" className="text-xs">
            {field.category}
          </Badge>
          <span className="font-medium">{field.label}</span>
          {field.type === 'currency' && (
            <Badge variant="secondary" className="text-xs">₺</Badge>
          )}
        </div>
        <div className="flex items-center space-x-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onRemove}
          >
            <Minus className="h-4 w-4" />
          </Button>
        </div>
      </div>
      
      {isExpanded && (
        <div className="mt-3 pt-3 border-t space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Genişlik</Label>
              <Input
                type="number"
                value={field.width || 120}
                onChange={(e) => onUpdate({ ...field, width: parseInt(e.target.value) || 120 })}
                className="h-8 text-xs"
              />
            </div>
            <div>
              <Label className="text-xs">Hizalama</Label>
              <Select 
                value={field.alignment || 'left'} 
                onValueChange={(value: 'left' | 'center' | 'right') => 
                  onUpdate({ ...field, alignment: value })
                }
              >
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="left">Sol</SelectItem>
                  <SelectItem value="center">Merkez</SelectItem>
                  <SelectItem value="right">Sağ</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          {field.type === 'number' || field.type === 'currency' ? (
            <div>
              <Label className="text-xs">Toplama Türü</Label>
              <Select 
                value={field.aggregation || 'none'} 
                onValueChange={(value: 'sum' | 'avg' | 'count' | 'min' | 'max' | 'none') => 
                  onUpdate({ ...field, aggregation: value })
                }
              >
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Yok</SelectItem>
                  <SelectItem value="sum">Toplam</SelectItem>
                  <SelectItem value="avg">Ortalama</SelectItem>
                  <SelectItem value="count">Sayım</SelectItem>
                  <SelectItem value="min">Minimum</SelectItem>
                  <SelectItem value="max">Maksimum</SelectItem>
                </SelectContent>
              </Select>
            </div>
          ) : null}
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Switch
                checked={field.visible !== false}
                onCheckedChange={(checked) => onUpdate({ ...field, visible: checked })}
              />
              <Label className="text-xs">Görünür</Label>
            </div>
            
            {field.sortable && (
              <div className="flex items-center space-x-2">
                <Switch
                  checked={field.sortable}
                  onCheckedChange={(checked) => onUpdate({ ...field, sortable: checked })}
                />
                <Label className="text-xs">Sıralanabilir</Label>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function ReportCustomizer({
  onGenerateReport,
  onSaveTemplate,
  className,
}: ReportCustomizerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('fields');
  
  // Report configuration
  const [reportName, setReportName] = useState('');
  const [reportDescription, setReportDescription] = useState('');
  const [reportType, setReportType] = useState<ReportType>(ReportType.SUMMARY);
  const [reportFormat, setReportFormat] = useState<'PDF' | 'EXCEL' | 'CSV' | 'JSON'>('EXCEL');
  
  // Fields
  const [selectedFields, setSelectedFields] = useState<ReportField[]>([]);
  const [availableFields] = useState<ReportField[]>(AVAILABLE_FIELDS);
  const [draggedField, setDraggedField] = useState<ReportField | null>(null);
  
  // Options
  const [includeSubTotals, setIncludeSubTotals] = useState(false);
  const [includeGrandTotal, setIncludeGrandTotal] = useState(true);
  const [groupBy, setGroupBy] = useState<string[]>([]);
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 3,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const field = selectedFields.find(f => f.id === event.active.id);
    setDraggedField(field || null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setDraggedField(null);

    if (!over || active.id === over.id) return;

    const oldIndex = selectedFields.findIndex(f => f.id === active.id);
    const newIndex = selectedFields.findIndex(f => f.id === over.id);

    setSelectedFields(arrayMove(selectedFields, oldIndex, newIndex));
  };

  const handleAddField = (field: ReportField) => {
    if (!selectedFields.find(f => f.id === field.id)) {
      setSelectedFields([...selectedFields, { ...field, visible: true }]);
    }
  };

  const handleUpdateField = (fieldId: string, updatedField: ReportField) => {
    setSelectedFields(prev =>
      prev.map(f => f.id === fieldId ? updatedField : f)
    );
  };

  const handleRemoveField = (fieldId: string) => {
    setSelectedFields(prev => prev.filter(f => f.id !== fieldId));
  };

  const handleLoadTemplate = (template: Partial<CustomReport>) => {
    setReportName(template.name || '');
    setReportDescription(template.description || '');
    setReportType(template.type || ReportType.SUMMARY);
    setSelectedFields(template.fields || []);
    setIncludeSubTotals(template.includeSubTotals || false);
    setIncludeGrandTotal(template.includeGrandTotal || true);
    setGroupBy(template.groupBy || []);
  };

  const handleGenerateReport = () => {
    if (!reportName.trim()) {
      toast({
        title: 'Hata',
        description: 'Rapor adı gereklidir.',
        variant: 'destructive',
      });
      return;
    }

    if (selectedFields.length === 0) {
      toast({
        title: 'Hata',
        description: 'En az bir alan seçmelisiniz.',
        variant: 'destructive',
      });
      return;
    }

    const report: CustomReport = {
      id: `report-${Date.now()}`,
      name: reportName.trim(),
      description: reportDescription.trim() || undefined,
      type: reportType,
      fields: selectedFields.filter(f => f.visible !== false),
      groupBy,
      includeSubTotals,
      includeGrandTotal,
      format: reportFormat,
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: 'current-user', // In real app, get from auth context
    };

    onGenerateReport(report);
    setIsOpen(false);
    
    toast({
      title: 'Rapor Oluşturuldu',
      description: `"${reportName}" raporu hazırlanıyor...`,
    });
  };

  const handleSaveTemplate = () => {
    if (!reportName.trim()) {
      toast({
        title: 'Hata',
        description: 'Rapor adı gereklidir.',
        variant: 'destructive',
      });
      return;
    }

    const template: CustomReport = {
      id: `template-${Date.now()}`,
      name: reportName.trim(),
      description: reportDescription.trim() || undefined,
      type: reportType,
      fields: selectedFields,
      groupBy,
      includeSubTotals,
      includeGrandTotal,
      format: reportFormat,
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: 'current-user',
    };

    onSaveTemplate(template);
    
    toast({
      title: 'Şablon Kaydedildi',
      description: `"${reportName}" şablonu kaydedildi.`,
    });
  };

  const resetReport = () => {
    setReportName('');
    setReportDescription('');
    setReportType(ReportType.SUMMARY);
    setReportFormat('EXCEL');
    setSelectedFields([]);
    setIncludeSubTotals(false);
    setIncludeGrandTotal(true);
    setGroupBy([]);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className={className}>
          <FileText className="h-4 w-4 mr-2" />
          Özel Rapor Oluştur
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Rapor Özelleştirici</DialogTitle>
          <DialogDescription>
            Sürükle-bırak ile özel raporlar oluşturun ve yapılandırın.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 overflow-hidden">
          {/* Left Column: Report Info & Options */}
          <div className="lg:col-span-1 flex flex-col space-y-6 overflow-y-auto pr-4">
            <Card>
              <CardHeader>
                <CardTitle>Rapor Bilgileri</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="report-name">Rapor Adı</Label>
                  <Input id="report-name" value={reportName} onChange={(e) => setReportName(e.target.value)} placeholder="Örn: Aylık Satış Raporu" />
                </div>
                <div>
                  <Label htmlFor="report-description">Açıklama</Label>
                  <Textarea id="report-description" value={reportDescription} onChange={(e) => setReportDescription(e.target.value)} placeholder="Raporun amacını açıklayın..." rows={3} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Çıktı ve Format</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Rapor Türü</Label>
                    <Select value={reportType} onValueChange={(value: ReportType) => setReportType(value)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value={ReportType.SUMMARY}>Özet</SelectItem>
                        <SelectItem value={ReportType.DETAILED}>Detaylı</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Format</Label>
                    <Select value={reportFormat} onValueChange={(value: 'PDF' | 'EXCEL' | 'CSV' | 'JSON') => setReportFormat(value)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="EXCEL">Excel</SelectItem>
                        <SelectItem value="PDF">PDF</SelectItem>
                        <SelectItem value="CSV">CSV</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Rapor Seçenekleri</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="include-subtotals">Alt Toplamları Göster</Label>
                  <Switch id="include-subtotals" checked={includeSubTotals} onCheckedChange={setIncludeSubTotals} />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="include-grandtotal">Genel Toplamı Göster</Label>
                  <Switch id="include-grandtotal" checked={includeGrandTotal} onCheckedChange={setIncludeGrandTotal} />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Şablonlar</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">Hazır bir şablon yükleyerek başlayın.</p>
                <div className="space-y-2">
                  {REPORT_TEMPLATES.map((template, index) => (
                    <Button key={index} variant="outline" size="sm" className="w-full justify-start" onClick={() => handleLoadTemplate(template)}>
                      {template.name}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Fields & Preview */}
          <div className="lg:col-span-2 flex flex-col overflow-hidden">
            <Tabs defaultValue="fields" className="h-full flex flex-col">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="fields">Alan Seçimi</TabsTrigger>
                <TabsTrigger value="preview">Önizleme</TabsTrigger>
              </TabsList>
              <TabsContent value="fields" className="flex-1 overflow-hidden mt-4">
                <div className="grid grid-cols-2 gap-6 h-full">
                  {/* Available Fields */}
                  <Card className="h-full flex flex-col">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">Kullanılabilir Alanlar</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-y-auto">
                      <div className="space-y-2">
                        {Object.entries(
                          availableFields.reduce((acc, field) => {
                            if (!acc[field.category]) acc[field.category] = [];
                            acc[field.category].push(field);
                            return acc;
                          }, {} as Record<string, ReportField[]>)
                        ).map(([category, fields]) => (
                          <div key={category}>
                            <h4 className="font-medium text-sm mb-2 capitalize">{category}</h4>
                            <div className="space-y-1">
                              {fields.map((field) => (
                                <div key={field.id} className="flex items-center justify-between p-2 border rounded cursor-pointer hover:bg-muted" onClick={() => handleAddField(field)}>
                                  <span className="text-sm">{field.label}</span>
                                  <Plus className="h-4 w-4" />
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                  {/* Selected Fields */}
                  <Card className="h-full flex flex-col">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">Seçilen Alanlar</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-y-auto">
                      {selectedFields.length === 0 ? (
                        <div className="text-center text-muted-foreground py-8">
                          <p>Alan eklemek için soldaki listeden seçin.</p>
                        </div>
                      ) : (
                        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
                          <SortableContext items={selectedFields.map(f => f.id)} strategy={verticalListSortingStrategy}>
                            <div className="space-y-2">
                              {selectedFields.map((field) => (
                                <SortableField key={field.id} field={field} onUpdate={(updatedField) => handleUpdateField(field.id, updatedField)} onRemove={() => handleRemoveField(field.id)} />
                              ))}
                            </div>
                          </SortableContext>
                          <DragOverlay>
                            {draggedField ? <div className="bg-card border rounded-lg p-3 opacity-95 shadow-lg">{draggedField.label}</div> : null}
                          </DragOverlay>
                        </DndContext>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
              <TabsContent value="preview" className="flex-1 overflow-auto mt-4">
                <Card className="h-full">
                  <CardHeader>
                    <CardTitle>Rapor Önizlemesi</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {selectedFields.length === 0 ? (
                      <div className="text-center text-muted-foreground py-8">
                        <p>Önizleme için alan seçin.</p>
                      </div>
                    ) : (
                      <div className="border rounded-lg overflow-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-muted">
                            <tr>
                              {selectedFields.filter(f => f.visible !== false).map((field) => (
                                <th key={field.id} className={`p-2 font-medium text-${field.alignment || 'left'}`}>{field.label}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {[1, 2].map(i => (
                              <tr key={i} className="border-t">
                                {selectedFields.filter(f => f.visible !== false).map((field) => (
                                  <td key={field.id} className={`p-2 text-${field.alignment || 'left'}`}>
                                    {`Örnek ${field.label}`}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
        
        <DialogFooter className="flex items-center justify-between pt-4 border-t">
          <div className="flex items-center space-x-2">
            <Button variant="outline" onClick={resetReport}><RotateCcw className="h-4 w-4 mr-2" />Sıfırla</Button>
            <Button variant="outline" onClick={handleSaveTemplate}><Save className="h-4 w-4 mr-2" />Şablon Kaydet</Button>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" onClick={() => setIsOpen(false)}>İptal</Button>
            <Button onClick={handleGenerateReport}><Download className="h-4 w-4 mr-2" />Raporu Oluştur</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}