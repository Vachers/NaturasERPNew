'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { 
  Download,
  FileText,
  BarChart3,
  PieChart,
  TrendingUp,
  TrendingDown,
  Calendar,
  Filter,
  Settings,
  Eye,
  Printer,
  Mail,
  Clock,
  Users,
  CreditCard,
  AlertTriangle,
  Check,
  ChevronsUpDown
} from 'lucide-react';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  ReportType,
  CurrentAccount,
  CurrentAccountType,
  RiskLevel, 
  AccountStatus,
  CurrentAccountCategory 
} from '@/types/current-accounts';
import { ReportCustomizer, CustomReport } from '@/components/current-accounts/report-customizer';
import { toast } from '@/hooks/use-toast';
import { ScheduledReports } from '@/components/current-accounts/scheduled-reports';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  type: ReportType;
  icon: React.ReactNode;
  category: 'financial' | 'operational' | 'analysis';
  isPopular?: boolean;
}

const reportTemplates: ReportTemplate[] = [
  {
    id: 'balance-sheet',
    name: 'Cari Hesap Mizanı',
    description: 'Tüm cari hesapların borç-alacak durumunu gösteren detaylı rapor',
    type: ReportType.BALANCE_SHEET,
    icon: <BarChart3 className="h-5 w-5" />,
    category: 'financial',
    isPopular: true
  },
  {
    id: 'aging-analysis',
    name: 'Yaşlandırma Analizi',
    description: 'Vadesi geçen alacakların yaşlandırma analizi raporu',
    type: ReportType.AGING_REPORT,
    icon: <Clock className="h-5 w-5" />,
    category: 'analysis',
    isPopular: true
  },
  {
    id: 'customer-statement',
    name: 'Müşteri Ekstresi',
    description: 'Seçilen müşteri için detaylı hareket ekstresi',
    type: ReportType.STATEMENT,
    icon: <FileText className="h-5 w-5" />,
    category: 'operational',
    isPopular: true
  },
  {
    id: 'summary-report',
    name: 'Özet Rapor',
    description: 'Cari hesaplar genel özet ve istatistikleri',
    type: ReportType.SUMMARY,
    icon: <PieChart className="h-5 w-5" />,
    category: 'financial'
  }
];

interface AgingData {
  current: number;
  days30: number;
  days60: number;
  days90: number;
  days120: number;
  over120: number;
  total: number;
}

interface ReportStats {
  totalAccounts: number;
  activeAccounts: number;
  totalBalance: number;
  totalDebit: number;
  totalCredit: number;
  riskAccounts: number;
  agingData: AgingData;
  topDebtors: Array<{ name: string; amount: number; overdueDays: number }>;
  topCreditors: Array<{ name: string; amount: number }>;
}

export default function ReportsPage() {
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({
    from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
    to: new Date()
  });
  const [filters, setFilters] = useState({
    accountType: 'ALL',
    riskLevel: 'ALL',
    status: 'ALL',
    category: 'ALL',
    accountId: ''
  });
  const [reportStats, setReportStats] = useState<ReportStats | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState('templates');
  const [accounts, setAccounts] = useState<CurrentAccount[]>([]);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activeAnalysisType, setActiveAnalysisType] = useState<string>('aging');

  useEffect(() => {
    const loadData = async () => {
      try {
        // Fetch accounts from API
        const response = await fetch('/api/current-accounts');
        if (response.ok) {
          const data = await response.json();
          const accounts = data.accounts || [];
          setAccounts(accounts);

          // Calculate report statistics
          const totalBalance = accounts.reduce((sum: number, acc: any) => sum + (acc.currentBalance || 0), 0);
          const totalDebit = accounts.filter((acc: any) => (acc.currentBalance || 0) < 0).reduce((sum: number, acc: any) => sum + Math.abs(acc.currentBalance || 0), 0);
          const totalCredit = accounts.filter((acc: any) => (acc.currentBalance || 0) > 0).reduce((sum: number, acc: any) => sum + (acc.currentBalance || 0), 0);

          // Calculate aging data (mock calculation for now)
          const agingData: AgingData = {
            current: totalCredit * 0.4,
            days30: totalCredit * 0.3,
            days60: totalCredit * 0.15,
            days90: totalCredit * 0.08,
            days120: totalCredit * 0.05,
            over120: totalCredit * 0.02,
            total: totalCredit
          };

          // Top debtors and creditors
          const sortedByBalance = [...accounts].sort((a: any, b: any) => (a.currentBalance || 0) - (b.currentBalance || 0));
          const topDebtors = sortedByBalance
            .filter((acc: any) => (acc.currentBalance || 0) < 0)
            .slice(0, 5)
            .map((acc: any) => ({
              name: acc.name,
              amount: Math.abs(acc.currentBalance || 0),
              overdueDays: Math.floor(Math.random() * 90)
            }));

          const topCreditors = sortedByBalance
            .filter((acc: any) => (acc.currentBalance || 0) > 0)
            .slice(-5)
            .reverse()
            .map((acc: any) => ({
              name: acc.name,
              amount: acc.currentBalance || 0
            }));

          setReportStats({
            totalAccounts: accounts.length,
            activeAccounts: accounts.filter((acc: any) => acc.isActive).length,
            totalBalance,
            totalDebit,
            totalCredit,
            riskAccounts: accounts.filter((acc: any) => acc.riskLevel === RiskLevel.HIGH || acc.riskLevel === RiskLevel.CRITICAL).length,
            agingData,
            topDebtors,
            topCreditors
          });
        } else {
          console.error('Failed to fetch accounts for reports:', response.statusText);
          setAccounts([]);
          setReportStats({
            totalAccounts: 0,
            activeAccounts: 0,
            totalBalance: 0,
            totalDebit: 0,
            totalCredit: 0,
            riskAccounts: 0,
            agingData: {
              current: 0,
              days30: 0,
              days60: 0,
              days90: 0,
              days120: 0,
              over120: 0,
              total: 0
            },
            topDebtors: [],
            topCreditors: []
          });
        }
      } catch (error) {
        console.error('Error loading data for reports:', error);
        setAccounts([]);
      }
    };

    loadData();
  }, []);

  const handlePreviewReport = () => {
    if (!selectedTemplate) {
      toast({
        title: 'Hata',
        description: 'Lütfen bir rapor şablonu seçin.',
        variant: 'destructive',
      });
      return;
    }

    if ((selectedTemplate === 'customer-statement' || selectedTemplate === 'summary-report') && !filters.accountId) {
      toast({
        title: 'Hata',
        description: 'Lütfen bir cari hesap seçin.',
        variant: 'destructive',
      });
      return;
    }

    // Create preview data based on selected template
    let previewContent = '';
    const selectedAccount = accounts.find(acc => acc.id === filters.accountId);
    
    if (selectedTemplate === 'balance-sheet') {
      const sampleAccounts = accounts.slice(0, 5);
      previewContent = `CARI HESAP MİZANI RAPORU\n`;
      previewContent += `Tarih Aralığı: ${dateRange.from?.toLocaleDateString('tr-TR')} - ${dateRange.to?.toLocaleDateString('tr-TR')}\n\n`;
      previewContent += `ÖZET:\n`;
      previewContent += `- Toplam Hesap Sayısı: ${sampleAccounts.length}\n`;
      previewContent += `- Toplam Borç: ${formatCurrency(reportStats?.totalDebit || 0)}\n`;
      previewContent += `- Toplam Alacak: ${formatCurrency(reportStats?.totalCredit || 0)}\n\n`;
      previewContent += `İLK 5 HESAP:\n`;
      sampleAccounts.forEach(acc => {
        previewContent += `${acc.code} - ${acc.name}: ${formatCurrency(acc.currentBalance || 0)}\n`;
      });
    } else if (selectedTemplate === 'aging-analysis') {
      previewContent = `YAŞLANDIRMA ANALİZİ RAPORU\n`;
      previewContent += `Tarih: ${new Date().toLocaleDateString('tr-TR')}\n\n`;
      previewContent += `YAŞLANDIRMA DAĞILIMI:\n`;
      previewContent += `- Vadesi Gelmemiş: ${formatCurrency(reportStats?.agingData.current || 0)} (40%)\n`;
      previewContent += `- 0-30 Gün: ${formatCurrency(reportStats?.agingData.days30 || 0)} (30%)\n`;
      previewContent += `- 31-60 Gün: ${formatCurrency(reportStats?.agingData.days60 || 0)} (15%)\n`;
      previewContent += `- 61-90 Gün: ${formatCurrency(reportStats?.agingData.days90 || 0)} (8%)\n`;
      previewContent += `- 91-120 Gün: ${formatCurrency(reportStats?.agingData.days120 || 0)} (5%)\n`;
      previewContent += `- 120+ Gün: ${formatCurrency(reportStats?.agingData.over120 || 0)} (2%)\n`;
    } else if (selectedTemplate === 'customer-statement' && selectedAccount) {
      previewContent = `MÜŞTERİ EKSTRESİ\n`;
      previewContent += `Müşteri: ${selectedAccount.name}\n`;
      previewContent += `Kodu: ${selectedAccount.code}\n`;
      previewContent += `Telefon: ${selectedAccount.phone || 'Belirtilmemiş'}\n`;
      previewContent += `E-posta: ${selectedAccount.email || 'Belirtilmemiş'}\n\n`;
      previewContent += `MALİ BİLGİLER:\n`;
      previewContent += `- Güncel Bakiye: ${formatCurrency(selectedAccount.currentBalance || 0)}\n`;
      previewContent += `- Risk Seviyesi: ${selectedAccount.riskLevel || 'Belirtilmemiş'}\n`;
      previewContent += `- Kredi Limiti: ${formatCurrency(selectedAccount.creditLimit || 0)}\n`;
    } else if (selectedTemplate === 'summary-report') {
      previewContent = `ÖZET RAPOR\n`;
      previewContent += `Rapor Tarihi: ${new Date().toLocaleDateString('tr-TR')}\n\n`;
      previewContent += `GENEL İSTATİSTİKLER:\n`;
      previewContent += `- Toplam Hesap: ${reportStats?.totalAccounts || 0}\n`;
      previewContent += `- Aktif Hesap: ${reportStats?.activeAccounts || 0}\n`;
      previewContent += `- Riskli Hesap: ${reportStats?.riskAccounts || 0}\n`;
      previewContent += `- Net Bakiye: ${formatCurrency(reportStats?.totalBalance || 0)}\n`;
    }

    // Show preview in a more user-friendly way
    const previewWindow = window.open('', '_blank', 'width=600,height=400');
    if (previewWindow) {
      previewWindow.document.write(`
        <html>
          <head><title>Rapor Önizlemesi</title></head>
          <body style="font-family: monospace; padding: 20px; white-space: pre-line;">
            <h2>Rapor Önizlemesi</h2>
            <hr>
            ${previewContent}
            <hr>
            <button onclick="window.close()" style="margin-top: 20px; padding: 10px 20px;">Kapat</button>
          </body>
        </html>
      `);
      previewWindow.document.close();
    }
    
    toast({
      title: 'Önizleme Hazır',
      description: 'Rapor önizlemesi yeni pencerede açıldı.',
    });
  };

  const handleGenerateReport = async () => {
    if ((selectedTemplate === 'customer-statement' || selectedTemplate === 'summary-report') && !filters.accountId) {
      toast({
        title: 'Hata',
        description: 'Lütfen bir cari hesap seçin.',
        variant: 'destructive',
      });
      return;
    }

    setIsGenerating(true);
    toast({
      title: 'Rapor Oluşturuluyor',
      description: 'Raporunuz hazırlanıyor, lütfen bekleyin...',
    });
    
    // Simulate report generation
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setIsGenerating(false);
    
    toast({
      title: 'Rapor Hazır',
      description: 'Raporunuz başarıyla oluşturuldu ve indirme işlemi başlatıldı.',
    });

    try {
      // Generate report via API
      const reportData = {
        template: selectedTemplate,
        filters,
        dateRange
      };

      const response = await fetch('/api/current-accounts/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(reportData),
      });

      if (response.ok) {
        // If the API returns a file, handle it
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `${selectedTemplate}-${Date.now()}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        toast({
          title: 'Rapor İndiriliyor',
          description: 'Raporunuz başarıyla oluşturuldu ve indirme işlemi başlatıldı.',
        });
      } else {
        // Fallback to local generation if API fails
        let csvContent = '';
        if (selectedTemplate === 'balance-sheet') {
          const headers = ['Cari Kodu', 'Cari Adı', 'Borç', 'Alacak', 'Bakiye'];
          const rows = accounts.slice(0, 50).map(acc => [
            acc.code,
            acc.name,
            Math.abs(Math.min(acc.currentBalance || 0, 0)),
            Math.max(acc.currentBalance || 0, 0),
            acc.currentBalance || 0
          ]);
          csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
        } else if (selectedTemplate === 'aging-analysis') {
          csvContent = 'Yaşlandırma Analizi\nVadesi Gelmemiş,0-30 Gün,31-60 Gün,61-90 Gün,91-120 Gün,120+ Gün\n';
          csvContent += `${reportStats?.agingData.current},${reportStats?.agingData.days30},${reportStats?.agingData.days60},${reportStats?.agingData.days90},${reportStats?.agingData.days120},${reportStats?.agingData.over120}`;
        } else {
          csvContent = 'Rapor Türü,Tarih\n' + selectedTemplate + ',' + new Date().toLocaleDateString();
        }

        const dataStr = "data:text/csv;charset=utf-8," + encodeURIComponent(csvContent);
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", `${selectedTemplate}-${Date.now()}.csv`);
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
        
        toast({
          title: 'Rapor İndiriliyor',
          description: 'Raporunuz yerel olarak oluşturuldu ve indiriliyor.',
        });
      }
    } catch (error) {
      console.error('Error generating report:', error);
      toast({
        title: 'Hata',
        description: 'Rapor oluşturulurken bir hata oluştu.',
        variant: 'destructive',
      });
    }
  };

  const handleCustomReportGeneration = (report: CustomReport) => {
    console.log('Generating custom report:', report);
    // Here you would typically trigger an API call to generate the report
    toast({
      title: 'Rapor Oluşturuluyor',
      description: `"${report.name}" raporu hazırlanıyor ve indirilecek.`,
    });
  };

  const handleSaveTemplate = (template: CustomReport) => {
    console.log('Saving report template:', template);
    toast({
      title: 'Şablon Kaydedildi',
      description: `"${template.name}" rapor şablonu kaydedildi.`,
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
    }).format(amount);
  };

  const getTemplateBadgeColor = (category: string) => {
    switch (category) {
      case 'financial': return 'bg-blue-100 text-blue-800';
      case 'operational': return 'bg-green-100 text-green-800';
      case 'analysis': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cari Hesap Raporları</h1>
          <p className="text-muted-foreground">
            Kapsamlı raporlar oluşturun ve analiz yapın
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={() => setIsSettingsOpen(true)}>
            <Settings className="mr-2 h-4 w-4" />
            Rapor Ayarları
          </Button>
        </div>
      </div>

      <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rapor Ayarları</DialogTitle>
            <DialogDescription>
              Genel rapor ayarlarını yapılandırın.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p>Rapor ayarları yakında eklenecektir.</p>
          </div>
          <DialogFooter>
            <Button onClick={() => setIsSettingsOpen(false)}>Kapat</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Statistics Overview */}
      {reportStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Toplam Hesap</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{reportStats.totalAccounts}</div>
              <p className="text-xs text-muted-foreground">
                {reportStats.activeAccounts} aktif hesap
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Net Bakiye</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${reportStats.totalBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(reportStats.totalBalance)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Toplam Alacak</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(reportStats.totalCredit)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Riskli Hesap</CardTitle>
              <AlertTriangle className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                {reportStats.riskAccounts}
              </div>
              <p className="text-xs text-muted-foreground">
                %{((reportStats.riskAccounts / reportStats.totalAccounts) * 100).toFixed(1)} oranında
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="templates">Rapor Şablonları</TabsTrigger>
          <TabsTrigger value="custom">Özel Rapor</TabsTrigger>
          <TabsTrigger value="scheduled">Zamanlanmış Raporlar</TabsTrigger>
          <TabsTrigger value="analytics">Analiz ve Grafikler</TabsTrigger>
        </TabsList>

        {/* Report Templates Tab */}
        <TabsContent value="templates" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Hazır Rapor Şablonları</CardTitle>
              <CardDescription>
                Önceden tanımlanmış rapor şablonlarından birini seçin
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {reportTemplates.map((template) => (
                  <div
                    key={template.id}
                    className={`border rounded-lg p-4 cursor-pointer transition-all hover:shadow-md ${
                      selectedTemplate === template.id ? 'ring-2 ring-primary border-primary' : ''
                    }`}
                    onClick={() => setSelectedTemplate(template.id)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        {template.icon}
                        <h3 className="font-semibold">{template.name}</h3>
                      </div>
                      <div className="flex space-x-1">
                        {template.isPopular && (
                          <Badge variant="secondary" className="text-xs">Popüler</Badge>
                        )}
                        <Badge className={getTemplateBadgeColor(template.category)}>
                          {template.category === 'financial' ? 'Mali' : 
                           template.category === 'operational' ? 'Operasyonel' : 'Analiz'}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {template.description}
                    </p>
                  </div>
                ))}
              </div>

              {selectedTemplate && (
                <Card className="mt-6">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Filter className="h-5 w-5" />
                      <span>Rapor Parametreleri</span>
                    </CardTitle>
                    <CardDescription>Rapor kriterlerini ayarlayın</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      {(selectedTemplate === 'customer-statement' || selectedTemplate === 'summary-report') && (
                        <div className="space-y-2">
                          <Label>Cari Hesap</Label>
                          <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
                            <PopoverTrigger asChild>
                              <Button variant="outline" role="combobox" aria-expanded={popoverOpen} className="w-full justify-between">
                                {filters.accountId ? accounts.find((account) => account.id === filters.accountId)?.name : "Cari hesap seçin..."}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                              <Command>
                                <CommandInput placeholder="Cari hesap ara..." />
                                <CommandEmpty>Hesap bulunamadı.</CommandEmpty>
                                <CommandGroup>
                                  {accounts.map((account) => (
                                    <CommandItem key={account.id} value={account.id} onSelect={(currentValue) => {
                                      setFilters({ ...filters, accountId: currentValue === filters.accountId ? "" : currentValue });
                                      setPopoverOpen(false);
                                    }}>
                                      <Check className={`mr-2 h-4 w-4 ${filters.accountId === account.id ? "opacity-100" : "opacity-0"}`} />
                                      {account.name}
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </Command>
                            </PopoverContent>
                          </Popover>
                        </div>
                      )}
                      <div className="space-y-2">
                        <Label>Tarih Aralığı</Label>
                        <div className="flex space-x-2">
                          <Input type="date" value={dateRange.from?.toISOString().split('T')[0] || ''} onChange={(e) => setDateRange({ ...dateRange, from: e.target.value ? new Date(e.target.value) : undefined })} />
                          <Input type="date" value={dateRange.to?.toISOString().split('T')[0] || ''} onChange={(e) => setDateRange({ ...dateRange, to: e.target.value ? new Date(e.target.value) : undefined })} />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Hesap Türü</Label>
                        <Select value={filters.accountType} onValueChange={(value) => setFilters({ ...filters, accountType: value })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ALL">Tümü</SelectItem>
                            <SelectItem value={CurrentAccountType.CUSTOMER}>Müşteri</SelectItem>
                            <SelectItem value={CurrentAccountType.SUPPLIER}>Tedarikçi</SelectItem>
                            <SelectItem value={CurrentAccountType.BOTH}>Müşteri/Tedarikçi</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Risk Seviyesi</Label>
                        <Select value={filters.riskLevel} onValueChange={(value) => setFilters({ ...filters, riskLevel: value })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ALL">Tümü</SelectItem>
                            <SelectItem value={RiskLevel.LOW}>Düşük</SelectItem>
                            <SelectItem value={RiskLevel.MEDIUM}>Orta</SelectItem>
                            <SelectItem value={RiskLevel.HIGH}>Yüksek</SelectItem>
                            <SelectItem value={RiskLevel.CRITICAL}>Kritik</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Hesap Durumu</Label>
                        <Select value={filters.status} onValueChange={(value) => setFilters({ ...filters, status: value })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ALL">Tümü</SelectItem>
                            <SelectItem value={AccountStatus.ACTIVE}>Aktif</SelectItem>
                            <SelectItem value={AccountStatus.INACTIVE}>Pasif</SelectItem>
                            <SelectItem value={AccountStatus.SUSPENDED}>Askıda</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="flex items-center justify-end space-x-3 mt-8 pt-4 border-t">
                      <Button variant="outline" size="sm" onClick={handlePreviewReport}><Eye className="mr-2 h-4 w-4" />Önizleme</Button>
                      <Button onClick={handleGenerateReport} disabled={isGenerating} size="sm">
                        {isGenerating ? 'Oluşturuluyor...' : <><Download className="mr-2 h-4 w-4" />Raporu Oluştur</>}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Custom Report Tab */}
        <TabsContent value="custom" className="space-y-6">
          <ReportCustomizer
            onGenerateReport={handleCustomReportGeneration}
            onSaveTemplate={handleSaveTemplate}
          />
        </TabsContent>

        <TabsContent value="scheduled">
          <ScheduledReports />
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">Analiz Türü</h3>
              <p className="text-sm text-muted-foreground">Görüntülemek istediğiniz analiz türünü seçin</p>
            </div>
            <Select value={activeAnalysisType} onValueChange={setActiveAnalysisType}>
              <SelectTrigger className="w-64">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="aging">Yaşlandırma Analizi</SelectItem>
                <SelectItem value="balance-trend">Bakiye Trend Analizi</SelectItem>
                <SelectItem value="payment-performance">Ödeme Performansı</SelectItem>
                <SelectItem value="risk-distribution">Risk Dağılımı</SelectItem>
                <SelectItem value="account-activity">Hesap Aktivitesi</SelectItem>
                <SelectItem value="collection-efficiency">Tahsilat Verimliliği</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {reportStats && (
            <>
              {activeAnalysisType === 'aging' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Yaşlandırma Analizi</CardTitle>
                    <CardDescription>
                      Alacakların yaşlandırma dağılımı
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        <div className="text-center">
                          <div className="text-sm text-muted-foreground">Vadesi Gelmemiş</div>
                          <div className="text-lg font-bold text-green-600">
                            {formatCurrency(reportStats.agingData.current)}
                          </div>
                          <Progress value={40} className="mt-2" />
                        </div>
                        <div className="text-center">
                          <div className="text-sm text-muted-foreground">0-30 Gün</div>
                          <div className="text-lg font-bold text-yellow-600">
                            {formatCurrency(reportStats.agingData.days30)}
                          </div>
                          <Progress value={30} className="mt-2" />
                        </div>
                        <div className="text-center">
                          <div className="text-sm text-muted-foreground">31-60 Gün</div>
                          <div className="text-lg font-bold text-orange-600">
                            {formatCurrency(reportStats.agingData.days60)}
                          </div>
                          <Progress value={15} className="mt-2" />
                        </div>
                        <div className="text-center">
                          <div className="text-sm text-muted-foreground">61-90 Gün</div>
                          <div className="text-lg font-bold text-red-600">
                            {formatCurrency(reportStats.agingData.days90)}
                          </div>
                          <Progress value={8} className="mt-2" />
                        </div>
                        <div className="text-center">
                          <div className="text-sm text-muted-foreground">91-120 Gün</div>
                          <div className="text-lg font-bold text-red-700">
                            {formatCurrency(reportStats.agingData.days120)}
                          </div>
                          <Progress value={5} className="mt-2" />
                        </div>
                        <div className="text-center">
                          <div className="text-sm text-muted-foreground">120+ Gün</div>
                          <div className="text-lg font-bold text-red-800">
                            {formatCurrency(reportStats.agingData.over120)}
                          </div>
                          <Progress value={2} className="mt-2" />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {activeAnalysisType === 'balance-trend' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Bakiye Trend Analizi</CardTitle>
                    <CardDescription>Son 6 aylık bakiye değişimi</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">+15.2%</div>
                        <div className="text-sm text-muted-foreground">Genel Artış</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{formatCurrency(2850000)}</div>
                        <div className="text-sm text-muted-foreground">Ortalama Bakiye</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-orange-600">142</div>
                        <div className="text-sm text-muted-foreground">Aktif Hesap</div>
                      </div>
                    </div>
                    <div className="mt-6 h-64 w-full bg-muted flex items-center justify-center rounded-lg">
                      <p className="text-muted-foreground">Bakiye Trend Grafiği</p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {activeAnalysisType === 'payment-performance' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Ödeme Performansı</CardTitle>
                    <CardDescription>Müşterilerin ödeme alışkanlıkları</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">78%</div>
                        <div className="text-sm text-muted-foreground">Zamanında Ödeme</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-yellow-600">15%</div>
                        <div className="text-sm text-muted-foreground">Gecikmeli Ödeme</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-red-600">7%</div>
                        <div className="text-sm text-muted-foreground">Ödenmemiş</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">12.5</div>
                        <div className="text-sm text-muted-foreground">Ort. Gün</div>
                      </div>
                    </div>
                    <div className="mt-6 h-64 w-full bg-muted flex items-center justify-center rounded-lg">
                      <p className="text-muted-foreground">Ödeme Performansı Grafiği</p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {activeAnalysisType === 'risk-distribution' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Risk Seviyesi Dağılımı</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="flex items-center"><div className="w-3 h-3 bg-green-500 rounded mr-2"></div>Düşük Risk</span>
                          <span className="font-semibold">65%</span>
                        </div>
                        <Progress value={65} className="h-2" />
                        <div className="flex justify-between items-center">
                          <span className="flex items-center"><div className="w-3 h-3 bg-yellow-500 rounded mr-2"></div>Orta Risk</span>
                          <span className="font-semibold">25%</span>
                        </div>
                        <Progress value={25} className="h-2" />
                        <div className="flex justify-between items-center">
                          <span className="flex items-center"><div className="w-3 h-3 bg-orange-500 rounded mr-2"></div>Yüksek Risk</span>
                          <span className="font-semibold">8%</span>
                        </div>
                        <Progress value={8} className="h-2" />
                        <div className="flex justify-between items-center">
                          <span className="flex items-center"><div className="w-3 h-3 bg-red-500 rounded mr-2"></div>Kritik Risk</span>
                          <span className="font-semibold">2%</span>
                        </div>
                        <Progress value={2} className="h-2" />
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle>Hesap Türü Dağılımı</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="flex items-center"><div className="w-3 h-3 bg-blue-500 rounded mr-2"></div>Müşteri</span>
                          <span className="font-semibold">45%</span>
                        </div>
                        <Progress value={45} className="h-2" />
                        <div className="flex justify-between items-center">
                          <span className="flex items-center"><div className="w-3 h-3 bg-purple-500 rounded mr-2"></div>Tedarikçi</span>
                          <span className="font-semibold">35%</span>
                        </div>
                        <Progress value={35} className="h-2" />
                        <div className="flex justify-between items-center">
                          <span className="flex items-center"><div className="w-3 h-3 bg-cyan-500 rounded mr-2"></div>Müşteri/Tedarikçi</span>
                          <span className="font-semibold">15%</span>
                        </div>
                        <Progress value={15} className="h-2" />
                        <div className="flex justify-between items-center">
                          <span className="flex items-center"><div className="w-3 h-3 bg-gray-500 rounded mr-2"></div>Diğer</span>
                          <span className="font-semibold">5%</span>
                        </div>
                        <Progress value={5} className="h-2" />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {activeAnalysisType === 'account-activity' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Hesap Aktivitesi</CardTitle>
                    <CardDescription>Hesapların hareket sıklığı ve aktivite seviyeleri</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">42%</div>
                        <div className="text-sm text-muted-foreground">Yüksek Aktif</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">35%</div>
                        <div className="text-sm text-muted-foreground">Orta Aktif</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-yellow-600">18%</div>
                        <div className="text-sm text-muted-foreground">Düşük Aktif</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-600">5%</div>
                        <div className="text-sm text-muted-foreground">Pasif</div>
                      </div>
                    </div>
                    <div className="h-64 w-full bg-muted flex items-center justify-center rounded-lg">
                      <p className="text-muted-foreground">Aktivite Dağılımı Grafiği</p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {activeAnalysisType === 'collection-efficiency' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Tahsilat Verimliliği</CardTitle>
                    <CardDescription>Alacak tahsilatı performans metrikleri</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">87.5%</div>
                        <div className="text-sm text-muted-foreground">Tahsilat Oranı</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">18.2 gün</div>
                        <div className="text-sm text-muted-foreground">Ort. Tahsilat Süresi</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-orange-600">{formatCurrency(125000)}</div>
                        <div className="text-sm text-muted-foreground">Aylık Tahsilat</div>
                      </div>
                    </div>
                    <div className="h-64 w-full bg-muted flex items-center justify-center rounded-lg">
                      <p className="text-muted-foreground">Tahsilat Verimlilik Grafiği</p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Top Debtors and Creditors - only show for aging analysis */}
              {activeAnalysisType === 'aging' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <TrendingDown className="mr-2 h-5 w-5 text-red-500" />
                        En Yüksek Borçlular
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {reportStats.topDebtors.map((debtor, index) => (
                          <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                            <div>
                              <div className="font-medium">{debtor.name}</div>
                              <div className="text-sm text-muted-foreground">
                                {debtor.overdueDays} gün gecikme
                              </div>
                            </div>
                            <div className="text-lg font-bold text-red-600">
                              {formatCurrency(debtor.amount)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <TrendingUp className="mr-2 h-5 w-5 text-green-500" />
                        En Yüksek Alacaklılar
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {reportStats.topCreditors.map((creditor, index) => (
                          <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                            <div>
                              <div className="font-medium">{creditor.name}</div>
                            </div>
                            <div className="text-lg font-bold text-green-600">
                              {formatCurrency(creditor.amount)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}