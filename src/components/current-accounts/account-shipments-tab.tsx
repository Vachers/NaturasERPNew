'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Search, Truck, Package, MapPin, ArrowRight, Loader2, Eye,
  MoreHorizontal, CheckCircle, Clock, AlertCircle,
  FileText,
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
  totalQuantity?: number;
  documents: Array<{
    url: string;
    name: string;
    type: string;
  }> | null;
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

const STATUS_MAP: Record<string, { label: string; variant: string }> = {
  DELIVERED: { label: 'Teslim Edildi', variant: 'default' },
  IN_TRANSIT: { label: 'Yolda', variant: 'secondary' },
  PLANNED: { label: 'Planlandi', variant: 'outline' },
  CANCELLED: { label: 'Iptal', variant: 'destructive' },
};

const TYPE_MAP: Record<string, string> = {
  GIDEN: 'Giden',
  GELEN: 'Gelen',
};

const PRIORITY_MAP: Record<string, string> = {
  LOW: 'Dusuk',
  NORMAL: 'Normal',
  HIGH: 'Yuksek',
  URGENT: 'Acil',
  CRITICAL: 'Kritik',
};

export default function AccountShipmentsTab({ accountId, onCountChange }: AccountShipmentsTabProps) {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [summary, setSummary] = useState<ShipmentSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');

  useEffect(() => {
    const fetchShipments = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch('/api/current-accounts/' + accountId + '/shipments');
        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Sevkiyatlar alinamadi');
        }
        setShipments(data.data || []);
        setSummary(data.summary || null);
        if (onCountChange) onCountChange(data.summary?.total || 0);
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
        s.destination.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;
      const matchesType = typeFilter === 'ALL' || s.type === typeFilter;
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
    return new Intl.NumberFormat('tr-TR').format(weight) + ' kg';
  };

  const delivered = summary?.delivered || 0;
  const inTransit = summary?.inTransit || 0;
  const planned = summary?.planned || 0;
  const totalWeight = summary?.totalWeight || 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <CardTitle className="flex items-center gap-2">
            <Truck className="h-5 w-5" />
            Sevkiyat Raporlari ({filteredShipments.length})
          </CardTitle>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600">Teslim Edildi</p>
                <p className="text-lg font-bold text-green-700">{delivered}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600">Yolda</p>
                <p className="text-lg font-bold text-blue-700">{inTransit}</p>
              </div>
              <Truck className="h-8 w-8 text-blue-600" />
            </div>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-yellow-600">Planlanan</p>
                <p className="text-lg font-bold text-yellow-700">{planned}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600">Toplam Agirlik</p>
                <p className="text-lg font-bold text-purple-700">{formatWeight(totalWeight)}</p>
              </div>
              <Package className="h-8 w-8 text-purple-600" />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 mt-4">
          <div className="flex items-center space-x-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input placeholder="Sevkiyat ara..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-64" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-36"><SelectValue placeholder="Durum" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tum Durumlar</SelectItem>
              <SelectItem value="PLANNED">Planlandi</SelectItem>
              <SelectItem value="IN_TRANSIT">Yolda</SelectItem>
              <SelectItem value="DELIVERED">Teslim Edildi</SelectItem>
              <SelectItem value="CANCELLED">Iptal</SelectItem>
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-32"><SelectValue placeholder="Tur" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tumunu</SelectItem>
              <SelectItem value="GIDEN">Giden</SelectItem>
              <SelectItem value="GELEN">Gelen</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin mr-2" />
            <span>Sevkiyatlar yukleniyor...</span>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            <AlertCircle className="h-8 w-8 text-red-600" />
            <div className="text-center">
              <p className="text-red-600 font-medium">Hata Olustu</p>
              <p className="text-muted-foreground text-sm">{error}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => window.location.reload()}>Tekrar Dene</Button>
          </div>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Kod</TableHead>
                  <TableHead>Tur</TableHead>
                  <TableHead>Guzergah</TableHead>
                  <TableHead>Cikis Tarihi</TableHead>
                  <TableHead>Varis Tarihi</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead>Oncelik</TableHead>
                  <TableHead className="text-right">Miktar</TableHead>
                  <TableHead className="text-right">Agirlik</TableHead>
                  <TableHead className="text-right">Maliyet</TableHead>
                  <TableHead className="text-center">Belgeler</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredShipments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={12} className="h-24 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <Package className="h-8 w-8 text-muted-foreground" />
                        <p className="text-muted-foreground">Sevkiyat bulunamadi</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredShipments.map((shipment) => {
                    const statusInfo = STATUS_MAP[shipment.status] || STATUS_MAP.PLANNED;
                    const docCount = shipment.documents?.length || 0;
                    return (
                      <TableRow key={shipment.id}>
                        <TableCell className="font-medium">
                          <a href={`/dashboard/shipment/${shipment.id}`} className="text-blue-600 hover:underline font-mono text-sm">
                            {shipment.code}
                          </a>
                        </TableCell>
                        <TableCell><Badge variant="outline">{TYPE_MAP[shipment.type] || shipment.type}</Badge></TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1 text-sm">
                            <MapPin className="h-3 w-3 text-muted-foreground" />
                            <span>{shipment.origin}</span>
                            <ArrowRight className="h-3 w-3 text-muted-foreground" />
                            <span>{shipment.destination}</span>
                          </div>
                        </TableCell>
                        <TableCell>{formatDate(shipment.departureDate)}</TableCell>
                        <TableCell>{shipment.arrivalDate ? formatDate(shipment.arrivalDate) : '-'}</TableCell>
                        <TableCell><Badge variant={statusInfo.variant as any}>{statusInfo.label}</Badge></TableCell>
                        <TableCell><Badge variant="outline">{PRIORITY_MAP[shipment.priority] || shipment.priority}</Badge></TableCell>
                        <TableCell className="text-right">
                          {shipment.totalQuantity ? parseFloat(shipment.totalQuantity.toString()).toFixed(2) : '-'}
                        </TableCell>
                        <TableCell className="text-right">{shipment.weight ? formatWeight(shipment.weight) : '-'}</TableCell>
                        <TableCell className="text-right">{shipment.cost ? formatCurrency(shipment.cost) : '-'}</TableCell>
                        <TableCell className="text-center">
                          {docCount > 0 ? (
                            <div className="flex items-center justify-center gap-1">
                              <FileText className="h-4 w-4 text-blue-600" />
                              <span className="text-sm font-medium text-blue-600">{docCount}</span>
                            </div>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild>
                                <a href={`/dashboard/shipment/${shipment.id}`} className="cursor-pointer">
                                  <Eye className="h-4 w-4 mr-2" />Detay Görüntüle
                                </a>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
