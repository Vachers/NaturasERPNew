'use client';

import { useState, useEffect, useMemo } from 'react';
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
  Search,
  Truck,
  Package,
  MapPin,
  Calendar,
  Loader2,
  Eye,
  ArrowRight,
  TrendingUp,
  CheckCircle,
  Clock,
  XCircle,
  AlertCircle,
} from 'lucide-react';

interface Shipment {
  id: string;
  code: string;
  type: string;
  cariId: string;
  vehicleId: string | null;
  departureDate: string;
  arrivalDate: string | null;
  origin: string;
  destination: string;
  status: string;
  weight: number | null;
  volume: number | null;
  cost: number | null;
  notes: string | null;
  priority: string;
  urgencyLevel: string;
  createdAt: string;
}

interface ShipmentSummary {
  total: number;
  delivered: number;
  inTransit: number;
  planned: number;
  cancelled: number;
  totalWeight: number;
  totalCost: number;
}

interface AccountShipmentsTabProps {
  accountId: string;
  onCountChange?: (count: number) => void;
}

const STATUS_MAP: Record<string, { label: string; color: string; icon: typeof CheckCircle }> = {
  DELIVERED: { label: 'Teslim Edildi', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  IN_TRANSIT: { label: 'Yolda', color: 'bg-blue-100 text-blue-800', icon: Truck },
  PLANNED: { label: 'Planlandı', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  CANCELLED: { label: 'İptal', color: 'bg-red-100 text-red-800', icon: XCircle },
};

const TYPE_MAP: Record<string, string> = {
  GIDEN: 'Giden',
  GELEN: 'Gelen',
};

const PRIORITY_MAP: Record<string, { label: string; color: string }> = {
  LOW: { label: 'Düşük', color: 'bg-gray-100 text-gray-700' },
  NORMAL: { label: 'Normal', color: 'bg-blue-50 text-blue-700' },
  HIGH: { label: 'Yüksek', color: 'bg-orange-100 text-orange-700' },
  URGENT: { label: 'Acil', color: 'bg-red-100 text-red-700' },
  CRITICAL: { label: 'Kritik', color: 'bg-red-200 text-red-800' },
};

export default function AccountShipmentsTab({ accountId, onCountChange }: AccountShipmentsTabProps) {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [summary, setSummary] = useState<ShipmentSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  useEffect(() => {
    const fetchShipments = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch('/api/current-accounts/' + accountId + '/shipments');
        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Sevkiyatlar alınamadı');
        }
        setShipments(data.data || []);
        setSummary(data.summary || null);
        if (onCountChange) {
          onCountChange(data.summary?.total || 0);
        }
      } catch (err) {
        console.error('Error fetching shipments:', err);
        setError(err instanceof Error ? err.message : 'Bilinmeyen hata');
        setShipments([]);
      } finally {
        setLoading(false);
      }
    };
    if (accountId) fetchShipments();
  }, [accountId, onCountChange]);

  const filteredShipments = useMemo(() => {
    return shipments.filter(s => {
      const matchesSearch = !searchTerm ||
        s.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.notes?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
      const matchesType = typeFilter === 'all' || s.type === typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [shipments, searchTerm, statusFilter, typeFilter]);

  const formatDate = (dateStr: string) => {
    return new Intl.DateTimeFormat('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(dateStr));
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(amount);
  };

  const formatWeight = (weight: number) => {
    return weight >= 1000
      ? new Intl.NumberFormat('tr-TR').format(weight) + ' kg'
      : weight + ' kg';
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin mr-2" />
          <span>Sevkiyatlar yükleniyor...</span>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          <Card>
            <CardContent className="pt-4 pb-3 text-center">
              <div className="text-2xl font-bold">{summary.total}</div>
              <div className="text-xs text-muted-foreground">Toplam</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 pb-3 text-center">
              <div className="text-2xl font-bold text-green-600">{summary.delivered}</div>
              <div className="text-xs text-muted-foreground">Teslim</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 pb-3 text-center">
              <div className="text-2xl font-bold text-blue-600">{summary.inTransit}</div>
              <div className="text-xs text-muted-foreground">Yolda</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 pb-3 text-center">
              <div className="text-2xl font-bold text-yellow-600">{summary.planned}</div>
              <div className="text-xs text-muted-foreground">Planlanan</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 pb-3 text-center">
              <div className="text-2xl font-bold text-red-600">{summary.cancelled}</div>
              <div className="text-xs text-muted-foreground">İptal</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 pb-3 text-center">
              <div className="text-2xl font-bold">{formatWeight(summary.totalWeight)}</div>
              <div className="text-xs text-muted-foreground">Toplam Ağırlık</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 pb-3 text-center">
              <div className="text-2xl font-bold">{formatCurrency(summary.totalCost)}</div>
              <div className="text-xs text-muted-foreground">Toplam Maliyet</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center space-x-2 text-lg">
            <Truck className="h-5 w-5" />
            <span>Sevkiyat Raporları</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2 mb-4">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Sevkiyat ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-48 pl-8"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-36">
                <SelectValue placeholder="Durum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Durumlar</SelectItem>
                <SelectItem value="PLANNED">Planlandı</SelectItem>
                <SelectItem value="IN_TRANSIT">Yolda</SelectItem>
                <SelectItem value="DELIVERED">Teslim Edildi</SelectItem>
                <SelectItem value="CANCELLED">İptal</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Tür" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tümü</SelectItem>
                <SelectItem value="GIDEN">Giden</SelectItem>
                <SelectItem value="GELEN">Gelen</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          {filteredShipments.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground">
                {searchTerm || statusFilter !== 'all' || typeFilter !== 'all'
                  ? 'Kriterlere uygun sevkiyat bulunamadı'
                  : 'Bu cari hesaba ait sevkiyat kaydı bulunmuyor'}
              </p>
            </div>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Kod</TableHead>
                    <TableHead>Tür</TableHead>
                    <TableHead>Güzergah</TableHead>
                    <TableHead>Çıkış Tarihi</TableHead>
                    <TableHead>Varış Tarihi</TableHead>
                    <TableHead>Durum</TableHead>
                    <TableHead>Öncelik</TableHead>
                    <TableHead className="text-right">Ağırlık</TableHead>
                    <TableHead className="text-right">Maliyet</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredShipments.map((shipment) => {
                    const statusInfo = STATUS_MAP[shipment.status] || STATUS_MAP.PLANNED;
                    const priorityInfo = PRIORITY_MAP[shipment.priority] || PRIORITY_MAP.NORMAL;
                    const StatusIcon = statusInfo.icon;
                    return (
                      <TableRow key={shipment.id}>
                        <TableCell className="font-medium">{shipment.code}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {TYPE_MAP[shipment.type] || shipment.type}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1 text-sm">
                            <MapPin className="h-3 w-3 text-muted-foreground" />
                            <span>{shipment.origin}</span>
                            <ArrowRight className="h-3 w-3 text-muted-foreground" />
                            <span>{shipment.destination}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">
                          {formatDate(shipment.departureDate)}
                        </TableCell>
                        <TableCell className="text-sm">
                          {shipment.arrivalDate ? formatDate(shipment.arrivalDate) : '-'}
                        </TableCell>
                        <TableCell>
                          <Badge className={statusInfo.color}>
                            <StatusIcon className="h-3 w-3 mr-1" />
                            {statusInfo.label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={priorityInfo.color}>
                            {priorityInfo.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right text-sm">
                          {shipment.weight ? formatWeight(shipment.weight) : '-'}
                        </TableCell>
                        <TableCell className="text-right text-sm">
                          {shipment.cost ? formatCurrency(shipment.cost) : '-'}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
