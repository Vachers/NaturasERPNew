'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Calendar,
  Download,
  Filter,
  Plus,
  Search,
  ArrowUpDown,
  Eye,
  Edit,
  Trash2,
  TrendingUp,
  TrendingDown,
  FileText,
  CreditCard,
  User
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import ViewMovementModal from '@/components/current-accounts/view-movement-modal';
import NewMovementModalGeneric from '@/components/current-accounts/new-movement-modal-generic';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  CurrentAccount,
  CurrentAccountMovement,
  MovementType,
  DocumentType,
  PaymentMethod,
  MovementFilters,
  AccountStatus
} from '@/types/current-accounts';

const documentTypeLabels = {
  [DocumentType.INVOICE]: 'Fatura',
  [DocumentType.RECEIPT]: 'Makbuz',
  [DocumentType.PAYMENT_ORDER]: 'Ödeme Emri',
  [DocumentType.COLLECTION]: 'Tahsilat',
  [DocumentType.CHECK]: 'Çek',
  [DocumentType.PROMISSORY_NOTE]: 'Senet',
  [DocumentType.BANK_TRANSFER]: 'Havale',
  [DocumentType.EXPENSE]: 'Gider',
  [DocumentType.INCOME]: 'Gelir',
  [DocumentType.ADVANCE]: 'Avans',
  [DocumentType.OTHER]: 'Diğer',
};

const paymentMethodLabels = {
  [PaymentMethod.CASH]: 'Nakit',
  [PaymentMethod.BANK_TRANSFER]: 'Banka Havalesi',
  [PaymentMethod.CREDIT_CARD]: 'Kredi Kartı',
  [PaymentMethod.CHECK]: 'Çek',
  [PaymentMethod.PROMISSORY_NOTE]: 'Senet',
  [PaymentMethod.OTHER]: 'Diğer',
};

interface MovementTableProps {
  movements: (CurrentAccountMovement & { account?: CurrentAccount })[];
  onSort: (field: string) => void;
  sortField: string;
  sortOrder: 'asc' | 'desc';
  onView: (movement: CurrentAccountMovement) => void;
  onEdit: (movement: CurrentAccountMovement) => void;
  onDelete: (movementId: string) => void;
}

function MovementTable({ movements, onSort, sortField, sortOrder, onView, onEdit, onDelete }: MovementTableProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
    }).format(amount);
  };

  const formatDateValue = (date: Date) => {
    return new Intl.DateTimeFormat('tr-TR').format(new Date(date));
  };

  const getMovementTypeColor = (type: MovementType) => {
    return type === MovementType.DEBIT ? 'text-red-600' : 'text-green-600';
  };

  const getPaymentStatusBadge = (isPaid: boolean, isOverdue?: boolean) => {
    if (isPaid) {
      return <Badge className="bg-green-100 text-green-800">Ödendi</Badge>;
    } else if (isOverdue) {
      return <Badge className="bg-red-100 text-red-800">Vadesi Geçti</Badge>;
    } else {
      return <Badge className="bg-yellow-100 text-yellow-800">Bekliyor</Badge>;
    }
  };

  const SortableHeader = ({ field, children }: { field: string; children: React.ReactNode }) => (
    <th 
      className="text-left p-3 font-medium cursor-pointer hover:bg-muted/50 transition-colors"
      onClick={() => onSort(field)}
    >
      <div className="flex items-center space-x-1">
        <span>{children}</span>
        <ArrowUpDown className="h-4 w-4 opacity-50" />
        {sortField === field && (
          <span className="text-xs">
            {sortOrder === 'asc' ? '↑' : '↓'}
          </span>
        )}
      </div>
    </th>
  );

  return (
    <div className="border rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="border-b bg-muted/30">
            <tr>
              <SortableHeader field="date">Tarih</SortableHeader>
              <SortableHeader field="currentAccountId">Cari Hesap</SortableHeader>
              <SortableHeader field="documentType">Belge</SortableHeader>
              <SortableHeader field="description">Açıklama</SortableHeader>
              <SortableHeader field="type">Tür</SortableHeader>
              <SortableHeader field="amount">Tutar</SortableHeader>
              <SortableHeader field="runningBalance">Bakiye</SortableHeader>
              <SortableHeader field="dueDate">Vade</SortableHeader>
              <SortableHeader field="isPaid">Durum</SortableHeader>
              <th className="text-left p-3 font-medium">İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {movements.map((movement, index) => (
              <tr key={movement.id} className={`border-b hover:bg-muted/20 ${index % 2 === 0 ? 'bg-background' : 'bg-muted/10'}`}>
                <td className="p-3 text-sm">
                  {formatDateValue(movement.date)}
                </td>
                <td className="p-3">
                  <div className="flex items-center space-x-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <div className="text-sm font-medium">
                        {movement.account?.name}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {movement.account?.code}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="p-3">
                  <div className="flex items-center space-x-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <div className="text-sm font-medium">
                        {movement.documentType ? documentTypeLabels[movement.documentType] : '-'}
                      </div>
                      {movement.documentNumber && (
                        <div className="text-xs text-muted-foreground">
                          {movement.documentNumber}
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="p-3">
                  <div className="text-sm">
                    {movement.description}
                  </div>
                  {movement.reference && (
                    <div className="text-xs text-muted-foreground">
                      Ref: {movement.reference}
                    </div>
                  )}
                </td>
                <td className="p-3">
                  <div className="flex items-center space-x-1">
                    {movement.type === MovementType.DEBIT ? (
                      <TrendingDown className="h-4 w-4 text-red-500" />
                    ) : (
                      <TrendingUp className="h-4 w-4 text-green-500" />
                    )}
                    <span className={`text-sm font-medium ${getMovementTypeColor(movement.type)}`}>
                      {movement.type === MovementType.DEBIT ? 'Borç' : 'Alacak'}
                    </span>
                  </div>
                </td>
                <td className="p-3">
                  <div className={`text-sm font-mono font-medium ${getMovementTypeColor(movement.type)}`}>
                    {formatCurrency(movement.amount)}
                  </div>
                  {movement.paymentMethod && (
                    <div className="flex items-center space-x-1 mt-1">
                      <CreditCard className="h-3 w-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        {paymentMethodLabels[movement.paymentMethod]}
                      </span>
                    </div>
                  )}
                </td>
                <td className="p-3">
                  <div className={`text-sm font-mono font-medium ${
                    (movement.runningBalance || 0) >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {formatCurrency(movement.runningBalance || 0)}
                  </div>
                </td>
                <td className="p-3 text-sm">
                  {movement.dueDate ? formatDateValue(movement.dueDate) : '-'}
                </td>
                <td className="p-3">
                  {getPaymentStatusBadge(movement.isPaid, movement.isOverdue)}
                </td>
                <td className="p-3">
                  <div className="flex items-center space-x-1">
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => onView(movement)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => onEdit(movement)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500" onClick={() => onDelete(movement.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function MovementsPage() {
  const [movements, setMovements] = useState<(CurrentAccountMovement & { account?: CurrentAccount })[]>([]);
  const [filteredMovements, setFilteredMovements] = useState<(CurrentAccountMovement & { account?: CurrentAccount })[]>([]);
  const [filters, setFilters] = useState<MovementFilters & { status?: 'paid' | 'unpaid' | 'overdue' }>({});
  const [sortField, setSortField] = useState<string>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
  const [selectedMovement, setSelectedMovement] = useState<(CurrentAccountMovement & { account?: CurrentAccount }) | null>(null);
  const { toast } = useToast();

  // Statistics
  const [stats, setStats] = useState({
    totalMovements: 0,
    totalDebit: 0,
    totalCredit: 0,
    netBalance: 0,
    paidCount: 0,
    unpaidCount: 0,
    overdueCount: 0,
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        
        // Fetch movements from API
        const response = await fetch('/api/current-accounts/movements');
        if (response.ok) {
          const data = await response.json();
          const movementsWithAccounts = data.movements || [];
          
          setMovements(movementsWithAccounts);
          setFilteredMovements(movementsWithAccounts);
          
          // Calculate statistics
          const totalDebit = movementsWithAccounts
            .filter((m: any) => m.type === MovementType.DEBIT)
            .reduce((sum: number, m: any) => sum + m.amount, 0);
            
          const totalCredit = movementsWithAccounts
            .filter((m: any) => m.type === MovementType.CREDIT)
            .reduce((sum: number, m: any) => sum + m.amount, 0);

          setStats({
            totalMovements: movementsWithAccounts.length,
            totalDebit,
            totalCredit,
            netBalance: totalCredit - totalDebit,
            paidCount: movementsWithAccounts.filter((m: any) => m.isPaid).length,
            unpaidCount: movementsWithAccounts.filter((m: any) => !m.isPaid).length,
            overdueCount: movementsWithAccounts.filter((m: any) => m.isOverdue).length,
          });
        } else {
          console.error('Failed to fetch movements:', response.statusText);
          // Set empty data on API failure
          setMovements([]);
          setFilteredMovements([]);
          setStats({
            totalMovements: 0,
            totalDebit: 0,
            totalCredit: 0,
            netBalance: 0,
            paidCount: 0,
            unpaidCount: 0,
            overdueCount: 0,
          });
        }
      } catch (error) {
        console.error('Error loading movements:', error);
        // Set empty data on error
        setMovements([]);
        setFilteredMovements([]);
        setStats({
          totalMovements: 0,
          totalDebit: 0,
          totalCredit: 0,
          netBalance: 0,
          paidCount: 0,
          unpaidCount: 0,
          overdueCount: 0,
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  // Apply filters and sorting
  useEffect(() => {
    let filtered = [...movements];

    // Apply tab filter
    if (activeTab === 'debit') {
      filtered = filtered.filter(m => m.type === MovementType.DEBIT);
    } else if (activeTab === 'credit') {
      filtered = filtered.filter(m => m.type === MovementType.CREDIT);
    } else if (activeTab === 'unpaid') {
      filtered = filtered.filter(m => !m.isPaid);
    } else if (activeTab === 'overdue') {
      filtered = filtered.filter(m => m.isOverdue);
    }

    // Apply search filter
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(m => 
        m.description.toLowerCase().includes(searchTerm) ||
        m.documentNumber?.toLowerCase().includes(searchTerm) ||
        m.reference?.toLowerCase().includes(searchTerm) ||
        m.account?.name.toLowerCase().includes(searchTerm) ||
        m.account?.code.toLowerCase().includes(searchTerm)
      );
    }

    // Apply status filter
    if (filters.status) {
      if (filters.status === 'paid') {
        filtered = filtered.filter(m => m.isPaid);
      } else if (filters.status === 'unpaid') {
        filtered = filtered.filter(m => !m.isPaid && !m.isOverdue);
      } else if (filters.status === 'overdue') {
        filtered = filtered.filter(m => m.isOverdue);
      }
    }

    // Apply document type filter
    if (filters.documentType && filters.documentType !== 'ALL') {
      filtered = filtered.filter(m => m.documentType === filters.documentType);
    }

    // Apply payment method filter
    if (filters.paymentMethod && filters.paymentMethod !== 'ALL') {
      filtered = filtered.filter(m => m.paymentMethod === filters.paymentMethod);
    }

    // Apply amount range filter
    if (filters.amountMin !== undefined) {
      filtered = filtered.filter(m => m.amount >= filters.amountMin!);
    }
    if (filters.amountMax !== undefined) {
      filtered = filtered.filter(m => m.amount <= filters.amountMax!);
    }

    // Apply date range filter
    if (filters.dateFrom) {
      filtered = filtered.filter(m => new Date(m.date) >= new Date(filters.dateFrom!));
    }
    if (filters.dateTo) {
      filtered = filtered.filter(m => new Date(m.date) <= new Date(filters.dateTo!));
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortField) {
        case 'date':
          aValue = new Date(a.date).getTime();
          bValue = new Date(b.date).getTime();
          break;
        case 'amount':
          aValue = a.amount;
          bValue = b.amount;
          break;
        case 'runningBalance':
          aValue = a.runningBalance || 0;
          bValue = b.runningBalance || 0;
          break;
        case 'dueDate':
          aValue = a.dueDate ? new Date(a.dueDate).getTime() : 0;
          bValue = b.dueDate ? new Date(b.dueDate).getTime() : 0;
          break;
        case 'description':
          aValue = a.description.toLowerCase();
          bValue = b.description.toLowerCase();
          break;
        case 'currentAccountId':
            aValue = a.account?.name.toLowerCase() || '';
            bValue = b.account?.name.toLowerCase() || '';
            break;
        default:
          aValue = a[sortField as keyof CurrentAccountMovement];
          bValue = b[sortField as keyof CurrentAccountMovement];
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredMovements(filtered);
  }, [movements, filters, sortField, sortOrder, activeTab]);

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const handleSaveMovement = async (movement: Partial<CurrentAccountMovement>) => {
    // Modal already handles the real API call, just reload data
    try {
      setIsLoading(true);
      const response = await fetch('/api/current-accounts/movements');
      if (response.ok) {
        const data = await response.json();
        const movementsWithAccounts = data.movements || [];
        setMovements(movementsWithAccounts);
        setFilteredMovements(movementsWithAccounts);
        
        const totalDebit = movementsWithAccounts
          .filter((m: any) => m.type === MovementType.DEBIT)
          .reduce((sum: number, m: any) => sum + m.amount, 0);
        const totalCredit = movementsWithAccounts
          .filter((m: any) => m.type === MovementType.CREDIT)
          .reduce((sum: number, m: any) => sum + m.amount, 0);
        setStats({
          totalMovements: movementsWithAccounts.length,
          totalDebit,
          totalCredit,
          netBalance: totalCredit - totalDebit,
          paidCount: movementsWithAccounts.filter((m: any) => m.isPaid).length,
          unpaidCount: movementsWithAccounts.filter((m: any) => !m.isPaid).length,
          overdueCount: movementsWithAccounts.filter((m: any) => m.isOverdue).length,
        });
      }
    } catch (error) {
      console.error('Error reloading movements:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteMovement = async () => {
    if (selectedMovement) {
      try {
        const response = await fetch('/api/current-accounts/movements?id=' + selectedMovement.id, {
          method: 'DELETE',
        });
        if (response.ok) {
          setMovements(prev => prev.filter(m => m.id !== selectedMovement.id));
          toast({ title: 'Başarılı', description: 'Hareket silindi.' });
        } else {
          throw new Error('Silme işlemi başarısız');
        }
      } catch (error) {
        toast({ title: 'Hata', description: 'Hareket silinirken bir hata oluştu.', variant: 'destructive' });
      }
    }
    setIsDeleteAlertOpen(false);
    setSelectedMovement(null);
  };

  const openViewModal = (movement: CurrentAccountMovement) => {
    setSelectedMovement(movement as any);
    setIsViewModalOpen(true);
  };

  const openEditModal = (movement: CurrentAccountMovement) => {
    setSelectedMovement(movement as any);
    setIsEditModalOpen(true);
  };

  const openDeleteAlert = (movementId: string) => {
    setSelectedMovement(movements.find(m => m.id === movementId) || null);
    setIsDeleteAlertOpen(true);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('tr-TR').format(new Date(date));
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
    }).format(amount);
  };

  const handleExport = () => {
    const header = [
      "Tarih", "Cari Hesap Adı", "Cari Hesap Kodu", "Belge Türü", "Belge No",
      "Açıklama", "Tür", "Tutar", "Bakiye", "Vade Tarihi", "Durum"
    ];
    const rows = filteredMovements.map(m => [
      formatDate(m.date),
      m.account?.name,
      m.account?.code,
      m.documentType ? documentTypeLabels[m.documentType] : '',
      m.documentNumber,
      m.description,
      m.type === MovementType.DEBIT ? 'Borç' : 'Alacak',
      m.amount,
      m.runningBalance,
      m.dueDate ? formatDate(m.dueDate) : '',
      m.isPaid ? 'Ödendi' : (m.isOverdue ? 'Vadesi Geçti' : 'Bekliyor')
    ].join(','));

    const csvContent = "data:text/csv;charset=utf-8," + [header.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "cari_hareketler.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cari Hareketler</h1>
          <p className="text-muted-foreground">
            Tüm cari hesap hareketlerini görüntüleyin ve yönetin
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Dışa Aktar
          </Button>
          <Button size="sm" onClick={() => setIsEditModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Hareket
          </Button>
        </div>
      </div>

      <NewMovementModalGeneric
        isOpen={isEditModalOpen}
        onClose={() => { setIsEditModalOpen(false); setSelectedMovement(null); }}
        onSave={handleSaveMovement}
        initialData={selectedMovement}
      />
      <ViewMovementModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        movement={selectedMovement}
      />
      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Emin misiniz?</AlertDialogTitle>
            <AlertDialogDescription>
              Bu işlem geri alınamaz. Bu, hareketi kalıcı olarak silecektir.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>İptal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteMovement}>Sil</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Hareket</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalMovements.toLocaleString('tr-TR')}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Borç</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatCurrency(stats.totalDebit)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Alacak</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(stats.totalCredit)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Bakiye</CardTitle>
            <TrendingUp className={`h-4 w-4 ${stats.netBalance >= 0 ? 'text-green-500' : 'text-red-500'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${stats.netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(stats.netBalance)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filtreler</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="search">Arama</Label>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Açıklama, belge no, referans..."
                  value={filters.search || ''}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  className="pl-8"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="documentType">Belge Türü</Label>
              <Select
                value={filters.documentType || 'ALL'}
                onValueChange={(value) => setFilters({ ...filters, documentType: value === 'ALL' ? undefined : value as DocumentType })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tümü</SelectItem>
                  {Object.entries(documentTypeLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="paymentMethod">Ödeme Yöntemi</Label>
              <Select
                value={filters.paymentMethod || 'ALL'}
                onValueChange={(value) => setFilters({ ...filters, paymentMethod: value === 'ALL' ? undefined : value as PaymentMethod })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tümü</SelectItem>
                  {Object.entries(paymentMethodLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Durum</Label>
              <Select
                value={filters.status || 'ALL'}
                onValueChange={(value) => setFilters({ ...filters, status: value === 'ALL' ? undefined : value as any })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tümü</SelectItem>
                  <SelectItem value="paid">Ödendi</SelectItem>
                  <SelectItem value="unpaid">Bekliyor</SelectItem>
                  <SelectItem value="overdue">Vadesi Geçti</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amountRange">Tutar Aralığı</Label>
              <div className="flex space-x-2">
                <Input
                  type="number"
                  placeholder="Min"
                  value={filters.amountMin || ''}
                  onChange={(e) => setFilters({ ...filters, amountMin: Number(e.target.value) || undefined })}
                />
                <Input
                  type="number"
                  placeholder="Max"
                  value={filters.amountMax || ''}
                  onChange={(e) => setFilters({ ...filters, amountMax: Number(e.target.value) || undefined })}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Movement List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Hareket Listesi</CardTitle>
              <CardDescription>
                {filteredMovements.length} hareket gösteriliyor
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="all">Tümü ({movements.length})</TabsTrigger>
              <TabsTrigger value="debit">Borç ({movements.filter(m => m.type === MovementType.DEBIT).length})</TabsTrigger>
              <TabsTrigger value="credit">Alacak ({movements.filter(m => m.type === MovementType.CREDIT).length})</TabsTrigger>
              <TabsTrigger value="unpaid">Ödenmemiş ({stats.unpaidCount})</TabsTrigger>
              <TabsTrigger value="overdue">Vadesi Geçen ({stats.overdueCount})</TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="mt-4">
              {isLoading ? (
                <div className="flex items-center justify-center h-48">
                  <div className="text-muted-foreground">Yükleniyor...</div>
                </div>
              ) : filteredMovements.length > 0 ? (
                <MovementTable
                  movements={filteredMovements}
                  onSort={handleSort}
                  sortField={sortField}
                  sortOrder={sortOrder}
                  onView={openViewModal}
                  onEdit={openEditModal}
                  onDelete={openDeleteAlert}
                />
              ) : (
                <div className="flex items-center justify-center h-48">
                  <div className="text-center">
                    <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium">Hareket bulunamadı</h3>
                    <p className="text-muted-foreground">
                      Filtrelerinizi değiştirerek tekrar deneyin.
                    </p>
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}