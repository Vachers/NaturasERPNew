'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  ArrowLeft, Edit, Plus, MoreVertical, Building2, User, Truck,
  Phone, Mail, MapPin, FileText, Globe, CreditCard, TrendingUp,
  TrendingDown, Calendar, Hash, Shield, Printer, Download,
  CheckCircle, XCircle, Banknote, Receipt, Package,
} from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import EditAccountModal from '@/components/current-accounts/profile/edit-account-modal';

const typeLabel: Record<string, string> = {
  MUSTERI: 'Müşteri', TEDARIKCI: 'Tedarikçi', PERSONEL: 'Personel',
  DIGER: 'Diğer', MUSTERI_TEDARIKCI: 'Müşteri/Tedarikçi', BANKA: 'Banka',
  CUSTOMER: 'Müşteri', SUPPLIER: 'Tedarikçi', EMPLOYEE: 'Personel',
  OTHER: 'Diğer', BOTH: 'Müşteri/Tedarikçi', BANK: 'Banka',
};
const typeColor: Record<string, string> = {
  MUSTERI: 'bg-blue-100 text-blue-700', TEDARIKCI: 'bg-purple-100 text-purple-700',
  PERSONEL: 'bg-emerald-100 text-emerald-700', DIGER: 'bg-gray-100 text-gray-700',
  MUSTERI_TEDARIKCI: 'bg-indigo-100 text-indigo-700', BANKA: 'bg-amber-100 text-amber-700',
  CUSTOMER: 'bg-blue-100 text-blue-700', SUPPLIER: 'bg-purple-100 text-purple-700',
};
const typeIcon: Record<string, React.ReactNode> = {
  MUSTERI: <User className="h-5 w-5" />, TEDARIKCI: <Truck className="h-5 w-5" />,
  PERSONEL: <User className="h-5 w-5" />, CUSTOMER: <User className="h-5 w-5" />,
  SUPPLIER: <Truck className="h-5 w-5" />,
};

function formatTL(amount: number): string {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 2 }).format(amount);
}
function formatDate(d: string | Date | null | undefined): string {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

interface Movement {
  id: string; type: string; amount: number; date: string;
  description: string; reference?: string; documentType?: string;
}

export default function CariDetayPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = React.use(params);
  const accountId = resolvedParams.id;
  const router = useRouter();
  const { toast } = useToast();

  const [account, setAccount] = useState<any>(null);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [shipments, setShipments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadAccount();
  }, [accountId]);

  const loadAccount = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/current-accounts/' + accountId);
      const data = await res.json();
      if (data.success && data.data) {
        setAccount(data.data);
        setMovements(data.data.recentMovements || []);
      } else {
        toast({ title: 'Hata', description: data.error || 'Hesap bulunamadı', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Bağlantı Hatası', description: 'Sunucuya bağlanılamadı', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const loadMovements = async () => {
    try {
      const res = await fetch('/api/current-accounts/' + accountId + '/movements');
      const data = await res.json();
      if (data.success) setMovements(data.data || []);
    } catch { /* ignore */ }
  };

  const loadShipments = async () => {
    try {
      const res = await fetch('/api/shipments?cariId=' + accountId);
      const data = await res.json();
      if (data.success) setShipments(data.data || []);
    } catch { /* ignore */ }
  };

  useEffect(() => {
    if (activeTab === 'movements') loadMovements();
    if (activeTab === 'shipments') loadShipments();
  }, [activeTab]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }
  if (!account) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <p className="text-lg text-muted-foreground">Hesap bulunamadı</p>
        <Button variant="outline" onClick={() => router.push('/dashboard/current-accounts/cards')}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Geri Dön
        </Button>
      </div>
    );
  }

  const balance = account.currentBalance || 0;
  const creditLimit = account.creditLimit || 0;
  const creditUsage = creditLimit > 0 ? Math.min((Math.abs(balance) / creditLimit) * 100, 100) : 0;

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Top Bar */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard/current-accounts/cards')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <div className={'p-2 rounded-lg ' + (typeColor[account.type] || 'bg-gray-100')}>
              {typeIcon[account.type] || <Building2 className="h-5 w-5" />}
            </div>
            <div>
              <h1 className="text-xl font-semibold truncate">{account.name}</h1>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="font-mono">{account.code}</span>
                <span>·</span>
                <Badge variant="secondary" className={'text-xs ' + (typeColor[account.type] || '')}>
                  {typeLabel[account.type] || account.type}
                </Badge>
                <span>·</span>
                <Badge variant={account.isActive ? 'default' : 'secondary'} className="text-xs">
                  {account.isActive ? <><CheckCircle className="h-3 w-3 mr-1" />Aktif</> : <><XCircle className="h-3 w-3 mr-1" />Pasif</>}
                </Badge>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setIsEditOpen(true)}>
            <Edit className="h-4 w-4 mr-1" /> Düzenle
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon"><MoreVertical className="h-4 w-4" /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem><Printer className="h-4 w-4 mr-2" />Yazdır</DropdownMenuItem>
              <DropdownMenuItem><Download className="h-4 w-4 mr-2" />Dışa Aktar</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-red-600">Hesabı Sil</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className={'border-l-4 ' + (balance >= 0 ? 'border-l-green-500' : 'border-l-red-500')}>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Güncel Bakiye</p>
            <p className={'text-xl font-semibold tabular-nums ' + (balance >= 0 ? 'text-green-600' : 'text-red-600')}>
              {formatTL(balance)}
            </p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Kredi Limiti</p>
            <p className="text-xl font-semibold tabular-nums">{formatTL(creditLimit)}</p>
            {creditLimit > 0 && (
              <div className="mt-2">
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span>Kullanım</span>
                  <span>%{creditUsage.toFixed(0)}</span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div className={'h-full rounded-full transition-all ' + (creditUsage > 80 ? 'bg-red-500' : creditUsage > 50 ? 'bg-amber-500' : 'bg-blue-500')}
                    style={{ width: creditUsage + '%' }} />
                </div>
              </div>
            )}
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Toplam Alacak</p>
            <p className="text-xl font-semibold tabular-nums text-emerald-600">
              {formatTL(account.totalCreditAmount || 0)}
            </p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Toplam Borç</p>
            <p className="text-xl font-semibold tabular-nums text-orange-600">
              {formatTL(account.totalDebitAmount || 0)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full justify-start border-b rounded-none bg-transparent p-0 h-auto">
          {[
            { value: 'overview', label: 'Genel Bilgiler', icon: <FileText className="h-4 w-4" /> },
            { value: 'movements', label: 'Hareketler', icon: <Receipt className="h-4 w-4" />, count: account.movementCount },
            { value: 'shipments', label: 'Sevkiyatlar', icon: <Package className="h-4 w-4" />, count: account.shipmentCount },
          ].map(tab => (
            <TabsTrigger key={tab.value} value={tab.value}
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2.5 gap-2">
              {tab.icon}
              {tab.label}
              {tab.count !== undefined && tab.count > 0 && (
                <Badge variant="secondary" className="text-xs ml-1 h-5 px-1.5">{tab.count}</Badge>
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="mt-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Contact Info */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" /> İletişim Bilgileri
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <InfoRow icon={<Phone className="h-4 w-4" />} label="Telefon" value={account.phone} />
                  <InfoRow icon={<Phone className="h-4 w-4" />} label="Mobil" value={account.mobile} />
                  <InfoRow icon={<Mail className="h-4 w-4" />} label="E-posta" value={account.email} />
                  <InfoRow icon={<Globe className="h-4 w-4" />} label="Web" value={account.website} />
                  <InfoRow icon={<User className="h-4 w-4" />} label="İlgili Kişi" value={account.contactPerson} />
                  {account.contactPhone && <InfoRow icon={<Phone className="h-4 w-4" />} label="İlgili Tel" value={account.contactPhone} />}
                </div>
              </CardContent>
            </Card>

            {/* Address Info */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" /> Adres Bilgileri
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Fatura Adresi</p>
                    <p className="text-sm">{account.billingFullAddress || account.billingStreet || '—'}</p>
                    {(account.billingCity || account.billingDistrict) && (
                      <p className="text-sm text-muted-foreground">
                        {[account.billingDistrict, account.billingCity, account.billingCountry].filter(Boolean).join(', ')}
                      </p>
                    )}
                  </div>
                  {(account.shippingFullAddress || account.shippingStreet) && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Sevkiyat Adresi</p>
                      <p className="text-sm">{account.shippingFullAddress || account.shippingStreet}</p>
                      {(account.shippingCity || account.shippingDistrict) && (
                        <p className="text-sm text-muted-foreground">
                          {[account.shippingDistrict, account.shippingCity, account.shippingCountry].filter(Boolean).join(', ')}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Tax Info */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-muted-foreground" /> Vergi Bilgileri
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <InfoRow icon={<Hash className="h-4 w-4" />} label="Vergi No" value={account.taxNumber} />
                  <InfoRow icon={<Building2 className="h-4 w-4" />} label="Vergi Dairesi" value={account.taxOffice} />
                  <InfoRow icon={<Hash className="h-4 w-4" />} label="TC Kimlik" value={account.identityNumber} />
                  <InfoRow icon={<Hash className="h-4 w-4" />} label="MERSİS No" value={account.mersisNumber} />
                  <InfoRow icon={<Hash className="h-4 w-4" />} label="Ticaret Sicil" value={account.tradeRegisterNumber} />
                </div>
              </CardContent>
            </Card>

            {/* Financial Info */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Banknote className="h-4 w-4 text-muted-foreground" /> Mali Bilgiler
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <InfoRow icon={<Shield className="h-4 w-4" />} label="Risk Limiti" value={account.riskLimit ? formatTL(account.riskLimit) : null} />
                  <InfoRow icon={<Calendar className="h-4 w-4" />} label="Vade (Gün)" value={account.paymentTermDays?.toString()} />
                  <InfoRow icon={<TrendingDown className="h-4 w-4" />} label="İskonto Oranı" value={account.discountRate ? '%' + account.discountRate : null} />
                  <InfoRow icon={<Calendar className="h-4 w-4" />} label="Oluşturulma" value={formatDate(account.createdAt)} />
                  <InfoRow icon={<Calendar className="h-4 w-4" />} label="Son Güncelleme" value={formatDate(account.updatedAt)} />
                </div>
              </CardContent>
            </Card>

            {/* Notes */}
            {account.notes && (
              <Card className="md:col-span-2">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Notlar</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">{account.notes}</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Movements Tab */}
        <TabsContent value="movements" className="mt-6">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Cari Hareketler</CardTitle>
                <Button size="sm"><Plus className="h-4 w-4 mr-1" /> Yeni Hareket</Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="text-xs uppercase">Tarih</TableHead>
                    <TableHead className="text-xs uppercase">Tür</TableHead>
                    <TableHead className="text-xs uppercase">Açıklama</TableHead>
                    <TableHead className="text-xs uppercase">Referans</TableHead>
                    <TableHead className="text-xs uppercase text-right">Tutar</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {movements.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        Henüz hareket kaydı yok
                      </TableCell>
                    </TableRow>
                  ) : (
                    movements.map(m => (
                      <TableRow key={m.id}>
                        <TableCell className="text-sm">{formatDate(m.date)}</TableCell>
                        <TableCell>
                          <Badge variant={m.type === 'ALACAK' ? 'default' : 'secondary'}
                            className={'text-xs ' + (m.type === 'ALACAK' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700')}>
                            {m.type === 'ALACAK' ? 'Alacak' : 'Borç'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">{m.description || '—'}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{m.reference || '—'}</TableCell>
                        <TableCell className={'text-sm text-right font-semibold tabular-nums ' + (m.type === 'ALACAK' ? 'text-green-600' : 'text-red-600')}>
                          {m.type === 'ALACAK' ? '+' : '-'}{formatTL(m.amount)}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Shipments Tab */}
        <TabsContent value="shipments" className="mt-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Sevkiyatlar</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="text-xs uppercase">Kod</TableHead>
                    <TableHead className="text-xs uppercase">Tür</TableHead>
                    <TableHead className="text-xs uppercase">Çıkış</TableHead>
                    <TableHead className="text-xs uppercase">Varış</TableHead>
                    <TableHead className="text-xs uppercase">Tarih</TableHead>
                    <TableHead className="text-xs uppercase">Durum</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shipments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        Henüz sevkiyat kaydı yok
                      </TableCell>
                    </TableRow>
                  ) : (
                    shipments.map((s: any) => (
                      <TableRow key={s.id} className="cursor-pointer hover:bg-muted/50"
                        onClick={() => router.push('/dashboard/shipment')}>
                        <TableCell className="font-mono text-sm">{s.code}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="text-xs">
                            {s.type === 'GIDEN' ? 'Giden' : 'Gelen'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">{s.origin}</TableCell>
                        <TableCell className="text-sm">{s.destination}</TableCell>
                        <TableCell className="text-sm">{formatDate(s.departureDate)}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">{s.status}</Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Modal */}
      {isEditOpen && (
        <EditAccountModal
          account={account}
          isOpen={isEditOpen}
          onClose={() => setIsEditOpen(false)}
          onSave={(updated) => {
            setAccount(updated);
            setIsEditOpen(false);
            loadAccount();
          }}
        />
      )}
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value?: string | null }) {
  return (
    <div className="flex items-start gap-3">
      <div className="text-muted-foreground mt-0.5 shrink-0">{icon}</div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm truncate">{value || '—'}</p>
      </div>
    </div>
  );
}
