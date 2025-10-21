'use client';

import { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Download,
  Calendar,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { CurrentAccountMovement, MovementType, DocumentType, PaymentMethod } from '@/types/current-accounts';

interface AccountMovementsTabProps {
  accountId: string;
}

export default function AccountMovementsTab({ accountId }: AccountMovementsTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [documentTypeFilter, setDocumentTypeFilter] = useState<string>('ALL');
  const [accountMovements, setAccountMovements] = useState<CurrentAccountMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch movements from API
  useEffect(() => {
    const fetchMovements = async () => {
      try {
        setLoading(true);
        setError(null);
        
        console.log(`🔄 Fetching movements for account: ${accountId}`);
        
        const response = await fetch(`/api/current-accounts/${accountId}/movements`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.error || 'Hareketler alınamadı');
        }

        if (data.success && data.data) {
          console.log(`✅ Successfully fetched ${data.data.length} movements`);
          setAccountMovements(data.data);
        } else {
          throw new Error(data.error || 'Geçersiz API yanıtı');
        }
      } catch (error) {
        console.error('❌ Error fetching movements:', error);
        const errorMessage = error instanceof Error ? error.message : 'Bilinmeyen hata';
        setError(errorMessage);
        setAccountMovements([]);
      } finally {
        setLoading(false);
      }
    };

    if (accountId) {
      fetchMovements();
    }
  }, [accountId]);

  // Apply filters
  const filteredMovements = useMemo(() => {
    return accountMovements.filter(movement => {
      const matchesSearch = !searchTerm || 
        movement.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        movement.documentNumber?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesType = typeFilter === 'ALL' || movement.type === typeFilter;
      const matchesStatus = statusFilter === 'ALL' || 
        (statusFilter === 'PAID' && movement.isPaid) ||
        (statusFilter === 'UNPAID' && !movement.isPaid) ||
        (statusFilter === 'OVERDUE' && movement.isOverdue);
      
      const matchesDocumentType = documentTypeFilter === 'ALL' || 
        movement.documentType === documentTypeFilter;

      return matchesSearch && matchesType && matchesStatus && matchesDocumentType;
    });
  }, [accountMovements, searchTerm, typeFilter, statusFilter, documentTypeFilter]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(new Date(date));
  };

  const getMovementTypeIcon = (type: MovementType) => {
    return type === MovementType.CREDIT ? 
      <TrendingUp className="h-4 w-4 text-green-600" /> : 
      <TrendingDown className="h-4 w-4 text-red-600" />;
  };

  const getMovementTypeLabel = (type: MovementType) => {
    return type === MovementType.CREDIT ? 'Alacak' : 'Borç';
  };

  const getMovementTypeBadge = (type: MovementType) => {
    return (
      <Badge variant={type === MovementType.CREDIT ? 'default' : 'destructive'}>
        {getMovementTypeLabel(type)}
      </Badge>
    );
  };

  const getPaymentStatusBadge = (movement: CurrentAccountMovement) => {
    if (movement.isOverdue) {
      return (
        <Badge variant="destructive" className="flex items-center gap-1">
          <AlertCircle className="h-3 w-3" />
          Vadesi Geçti
        </Badge>
      );
    }
    
    if (movement.isPaid) {
      return (
        <Badge variant="default" className="flex items-center gap-1">
          <CheckCircle className="h-3 w-3" />
          Ödendi
        </Badge>
      );
    }

    return (
      <Badge variant="secondary" className="flex items-center gap-1">
        <Clock className="h-3 w-3" />
        Ödenmedi
      </Badge>
    );
  };

  const getDocumentTypeLabel = (documentType?: DocumentType) => {
    switch (documentType) {
      case DocumentType.INVOICE:
        return 'Fatura';
      case DocumentType.RECEIPT:
        return 'Makbuz';
      case DocumentType.PAYMENT_ORDER:
        return 'Ödeme Emri';
      case DocumentType.COLLECTION:
        return 'Tahsilat';
      case DocumentType.CHECK:
        return 'Çek';
      case DocumentType.PROMISSORY_NOTE:
        return 'Senet';
      case DocumentType.BANK_TRANSFER:
        return 'Havale';
      case DocumentType.EXPENSE:
        return 'Gider';
      case DocumentType.INCOME:
        return 'Gelir';
      case DocumentType.ADVANCE:
        return 'Avans';
      case DocumentType.OTHER:
        return 'Diğer';
      default:
        return 'Belirtilmemiş';
    }
  };

  const totalBalance = useMemo(() => {
    return filteredMovements.reduce((acc, movement) => {
      return movement.type === MovementType.CREDIT 
        ? acc + movement.amount 
        : acc - movement.amount;
    }, 0);
  }, [filteredMovements]);

  const totalCredit = useMemo(() => {
    return filteredMovements
      .filter(m => m.type === MovementType.CREDIT)
      .reduce((sum, m) => sum + m.amount, 0);
  }, [filteredMovements]);

  const totalDebit = useMemo(() => {
    return filteredMovements
      .filter(m => m.type === MovementType.DEBIT)
      .reduce((sum, m) => sum + m.amount, 0);
  }, [filteredMovements]);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Hesap Hareketleri ({filteredMovements.length})
          </CardTitle>
          
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Dışa Aktar
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600">Toplam Alacak</p>
                <p className="text-lg font-bold text-green-700">{formatCurrency(totalCredit)}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </div>
          
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600">Toplam Borç</p>
                <p className="text-lg font-bold text-red-700">{formatCurrency(totalDebit)}</p>
              </div>
              <TrendingDown className="h-8 w-8 text-red-600" />
            </div>
          </div>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600">Net Bakiye</p>
                <p className={`text-lg font-bold ${totalBalance >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                  {formatCurrency(totalBalance)}
                </p>
              </div>
              {totalBalance >= 0 ? 
                <TrendingUp className="h-8 w-8 text-green-600" /> : 
                <TrendingDown className="h-8 w-8 text-red-600" />
              }
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 mt-4">
          <div className="flex items-center space-x-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Açıklama veya belge no ile ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-64"
            />
          </div>

          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Tür" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tümü</SelectItem>
              <SelectItem value={MovementType.CREDIT}>Alacak</SelectItem>
              <SelectItem value={MovementType.DEBIT}>Borç</SelectItem>
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Durum" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tümü</SelectItem>
              <SelectItem value="PAID">Ödendi</SelectItem>
              <SelectItem value="UNPAID">Ödenmedi</SelectItem>
              <SelectItem value="OVERDUE">Vadesi Geçti</SelectItem>
            </SelectContent>
          </Select>

          <Select value={documentTypeFilter} onValueChange={setDocumentTypeFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Belge Türü" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tümü</SelectItem>
              {Object.values(DocumentType).map((type) => (
                <SelectItem key={type} value={type}>
                  {getDocumentTypeLabel(type)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin mr-2" />
            <span>Hareketler yükleniyor...</span>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            <AlertCircle className="h-8 w-8 text-red-600" />
            <div className="text-center">
              <p className="text-red-600 font-medium">Hata Oluştu</p>
              <p className="text-muted-foreground text-sm">{error}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.location.reload()}
            >
              Tekrar Dene
            </Button>
          </div>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tarih</TableHead>
                  <TableHead>Belge</TableHead>
                  <TableHead>Açıklama</TableHead>
                  <TableHead>Tür</TableHead>
                  <TableHead className="text-right">Tutar</TableHead>
                  <TableHead>Vade</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMovements.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="h-24 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <Calendar className="h-8 w-8 text-muted-foreground" />
                        <p className="text-muted-foreground">Bu hesap için hareket bulunamadı</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredMovements.map((movement) => (
                    <TableRow key={movement.id}>
                      <TableCell className="font-medium">
                        {formatDate(movement.date)}
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium text-sm">
                            {movement.documentNumber || 'Belge No Yok'}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {getDocumentTypeLabel(movement.documentType)}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-48 truncate" title={movement.description}>
                          {movement.description}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getMovementTypeIcon(movement.type)}
                          {getMovementTypeBadge(movement.type)}
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        <span className={movement.type === MovementType.CREDIT ? 'text-green-600' : 'text-red-600'}>
                          {formatCurrency(movement.amount)}
                        </span>
                      </TableCell>
                      <TableCell>
                        {movement.dueDate ? formatDate(movement.dueDate) : '-'}
                      </TableCell>
                      <TableCell>
                        {getPaymentStatusBadge(movement)}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Eye className="h-4 w-4 mr-2" />
                              Görüntüle
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Edit className="h-4 w-4 mr-2" />
                              Düzenle
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive">
                              <Trash2 className="h-4 w-4 mr-2" />
                              Sil
                            </DropdownMenuItem>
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
    </Card>
  );
}