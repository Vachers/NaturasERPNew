'use client';

import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuCheckboxItem,
} from '@/components/ui/dropdown-menu';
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
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Download,
  FileSpreadsheet,
  FileText,
  Settings,
  Loader2,
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useReactToPrint } from 'react-to-print';
import { CurrentAccount, CurrentAccountMovement } from '@/types/current-accounts';

interface ExportOptionsProps {
  data: any[];
  dataType: 'accounts' | 'movements' | 'report';
  fileName?: string;
  reportTitle?: string;
  reportComponentRef?: React.RefObject<HTMLDivElement>;
  disabled?: boolean;
}

type ExportFormat = 'excel' | 'pdf' | 'csv';

export function ExportOptions({
  data,
  dataType,
  fileName = 'export',
  reportTitle = 'Rapor',
  reportComponentRef,
  disabled = false,
}: ExportOptionsProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [format, setFormat] = useState<ExportFormat>('excel');
  const [includeHeader, setIncludeHeader] = useState(true);
  const [pdfOrientation, setPdfOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [pdfSize, setPdfSize] = useState<'a4' | 'a3' | 'letter'>('a4');

  // Handler for printing/PDF generation
  const handlePrint = useReactToPrint({
    content: () => reportComponentRef?.current || null,
    documentTitle: `${fileName}.pdf`,
    onBeforeGetContent: () => setIsExporting(true),
    onAfterPrint: () => setIsExporting(false),
  });

  const exportToExcel = () => {
    setIsExporting(true);
    try {
      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');
      XLSX.writeFile(workbook, `${fileName}.xlsx`);
      
      toast({
        title: 'Başarılı',
        description: 'Excel dosyası oluşturuldu.',
      });
    } catch (error) {
      console.error('Excel export error:', error);
      toast({
        title: 'Hata',
        description: 'Excel dosyası oluşturulurken bir hata oluştu.',
        variant: 'destructive',
      });
    } finally {
      setIsExporting(false);
    }
  };

  const exportToPdf = async () => {
    if (!reportComponentRef?.current) {
      toast({
        title: 'Hata',
        description: 'PDF oluşturmak için rapor bileşeni bulunamadı.',
        variant: 'destructive',
      });
      return;
    }

    setIsExporting(true);
    try {
      const canvas = await html2canvas(reportComponentRef.current, {
        scale: 2,
        useCORS: true,
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: pdfOrientation,
        unit: 'mm',
        format: pdfSize,
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const ratio = canvasWidth / canvasHeight;
      
      let imgWidth = pdfWidth;
      let imgHeight = pdfWidth / ratio;

      if (imgHeight > pdfHeight) {
        imgHeight = pdfHeight;
        imgWidth = pdfHeight * ratio;
      }

      const x = (pdfWidth - imgWidth) / 2;
      const y = (pdfHeight - imgHeight) / 2;

      pdf.addImage(imgData, 'PNG', x, y, imgWidth, imgHeight);
      pdf.save(`${fileName}.pdf`);

      toast({
        title: 'Başarılı',
        description: 'PDF dosyası oluşturuldu.',
      });
    } catch (error) {
      console.error('PDF export error:', error);
      toast({
        title: 'Hata',
        description: 'PDF dosyası oluşturulurken bir hata oluştu.',
        variant: 'destructive',
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleExport = () => {
    if (format === 'excel') {
      exportToExcel();
    } else if (format === 'pdf') {
      if (dataType === 'report' && reportComponentRef) {
        exportToPdf();
      } else {
        // Fallback for non-report data
        handlePrint();
      }
    }
    setIsDialogOpen(false);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" disabled={disabled || isExporting}>
          {isExporting ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Download className="h-4 w-4 mr-2" />
          )}
          Dışa Aktar
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Dışa Aktarma Seçenekleri</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={exportToExcel}>
          <FileSpreadsheet className="h-4 w-4 mr-2" />
          Excel (.xlsx)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handlePrint} disabled={!reportComponentRef}>
          <FileText className="h-4 w-4 mr-2" />
          PDF (Yazdır)
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
              <Settings className="h-4 w-4 mr-2" />
              Gelişmiş Ayarlar
            </DropdownMenuItem>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Gelişmiş Dışa Aktarma Ayarları</DialogTitle>
              <DialogDescription>
                Dışa aktarma formatını ve seçeneklerini özelleştirin.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label>Format</Label>
                <Select value={format} onValueChange={(value) => setFormat(value as ExportFormat)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="excel">Excel (.xlsx)</SelectItem>
                    <SelectItem value="pdf">PDF</SelectItem>
                    <SelectItem value="csv">CSV</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              {format === 'pdf' && (
                <div className="space-y-4">
                  <div>
                    <Label>Yönlendirme</Label>
                    <Select value={pdfOrientation} onValueChange={(value) => setPdfOrientation(value as 'portrait' | 'landscape')}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="portrait">Dikey</SelectItem>
                        <SelectItem value="landscape">Yatay</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label>Boyut</Label>
                    <Select value={pdfSize} onValueChange={(value) => setPdfSize(value as 'a4' | 'a3' | 'letter')}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="a4">A4</SelectItem>
                        <SelectItem value="a3">A3</SelectItem>
                        <SelectItem value="letter">Letter</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
              
              <div className="flex items-center space-x-2">
                <Switch
                  id="include-header"
                  checked={includeHeader}
                  onCheckedChange={setIncludeHeader}
                />
                <Label htmlFor="include-header">Başlıkları dahil et</Label>
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                İptal
              </Button>
              <Button onClick={handleExport} disabled={isExporting}>
                {isExporting ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Download className="h-4 w-4 mr-2" />
                )}
                Dışa Aktar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}