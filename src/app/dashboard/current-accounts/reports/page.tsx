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
import { mockCurrentAccounts, mockCurrentAccountMovements } from '@/lib/mock-current-accounts-data';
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

  useEffect(() => {
    setAccounts(mockCurrentAccounts);
    // Calculate report statistics
    const accounts = mockCurrentAccounts;
    const movements = mockCurrentAccountMovements;

    const totalBalance = accounts.reduce((sum, acc) => sum + acc.currentBalance, 0);
    const totalDebit = accounts.filter(acc => acc.currentBalance < 0).reduce((sum, acc) => sum + Math.abs(acc.currentBalance), 0);
    const totalCredit = accounts.filter(acc => acc.currentBalance > 0).reduce((sum, acc) => sum + acc.currentBalance, 0);

    // Calculate aging data (mock calculation)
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
    const sortedByBalance = [...accounts].sort((a, b) => a.currentBalance - b.currentBalance);
    const topDebtors = sortedByBalance
      .filter(acc => acc.currentBalance < 0)
      .slice(0, 5)
      .map(acc => ({
        name: acc.name,
        amount: Math.abs(acc.currentBalance),
        overdueDays: Math.floor(Math.random() * 90)
      }));

    const topCreditors = sortedByBalance
      .filter(acc => acc.currentBalance > 0)
      .slice(-5)
      .reverse()
      .map(acc => ({
        name: acc.name,
        amount: acc.currentBalance
      }));

    setReportStats({
      totalAccounts: accounts.length,
      activeAccounts: accounts.filter(acc => acc.isActive).length,
      totalBalance,
      totalDebit,
      totalCredit,
      riskAccounts: accounts.filter(acc => acc.riskLevel === RiskLevel.HIGH || acc.riskLevel === RiskLevel.CRITICAL).length,
      agingData,
      topDebtors,
      topCreditors
    });
  }, []);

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

    // In a real app, this would generate and download the report
    console.log('Report generated:', {
      template: selectedTemplate,
      dateRange,
      filters
    });

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
      template: selectedTemplate,
      dateRange,
      filters
    }));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "report.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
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
                    <CardTitle>Rapor Parametreleri</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                    <div className="flex items-center justify-end space-x-2 mt-4">
                      <Button variant="outline" size="sm"><Eye className="mr-2 h-4 w-4" />Önizleme</Button>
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
          {reportStats && (
            <>
              {/* Aging Analysis */}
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Hesap Türüne Göre Dağılım</CardTitle>
                </CardHeader>
                <CardContent>
                  {/* Placeholder for a chart */}
                  <div className="h-64 w-full bg-muted flex items-center justify-center">
                    <p>Hesap Türü Dağılım Grafiği</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Risk Seviyesine Göre Dağılım</CardTitle>
                </CardHeader>
                <CardContent>
                  {/* Placeholder for a chart */}
                  <div className="h-64 w-full bg-muted flex items-center justify-center">
                    <p>Risk Seviyesi Dağılım Grafiği</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Top Debtors and Creditors */}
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
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}