'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  ArrowLeft, Edit, Plus, MoreVertical, Building2, User, Truck,
  FileText, Printer, Download, CheckCircle, XCircle,
  Receipt, Package, Users, MessageSquare, FolderOpen, Contact, History,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { CurrentAccount } from '@/types/current-accounts';
import AccountFinancialSummary from '@/components/current-accounts/profile/account-financial-summary';
import AccountDetailsTab from '@/components/current-accounts/profile/account-details-tab';
import AccountMovementsTab from '@/components/current-accounts/profile/account-movements-tab';
import { RelationshipGraph } from '@/components/current-accounts/relationship-graph';
import { CommunicationLog } from '@/components/current-accounts/communication-log';
import DocumentsManager from '@/components/current-accounts/documents-manager';
import ContactsManager from '@/components/current-accounts/contacts-manager';
import ActivityHistory from '@/components/current-accounts/activity-history';
import AccountShipmentsTab from '@/components/current-accounts/account-shipments-tab';
import EditAccountModal from '@/components/current-accounts/profile/edit-account-modal';
import NewMovementModal from '@/components/current-accounts/profile/new-movement-modal';

const typeLabel: Record<string, string> = {
  MUSTERI: 'Müşteri', TEDARIKCI: 'Tedarikçi', PERSONEL: 'Personel',
  DIGER: 'Diğer', MUSTERI_TEDARIKCI: 'Müşteri/Tedarikçi', BANKA: 'Banka',
  CUSTOMER: 'Müşteri', SUPPLIER: 'Tedarikçi', EMPLOYEE: 'Personel',
  OTHER: 'Diğer', BOTH: 'Müşteri/Tedarikçi', BANK: 'Banka',
};
const typeColor: Record<string, string> = {
  MUSTERI: 'bg-blue-50 text-blue-700 border-blue-200', TEDARIKCI: 'bg-purple-50 text-purple-700 border-purple-200',
  PERSONEL: 'bg-emerald-50 text-emerald-700 border-emerald-200', DIGER: 'bg-gray-50 text-gray-700 border-gray-200',
  MUSTERI_TEDARIKCI: 'bg-indigo-50 text-indigo-700 border-indigo-200', BANKA: 'bg-amber-50 text-amber-700 border-amber-200',
  CUSTOMER: 'bg-blue-50 text-blue-700 border-blue-200', SUPPLIER: 'bg-purple-50 text-purple-700 border-purple-200',
};
const typeIcon: Record<string, React.ReactNode> = {
  MUSTERI: <User className="h-4 w-4" />, TEDARIKCI: <Truck className="h-4 w-4" />,
  PERSONEL: <User className="h-4 w-4" />, CUSTOMER: <User className="h-4 w-4" />,
  SUPPLIER: <Truck className="h-4 w-4" />,
};

export default function CariDetayPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = React.use(params);
  const accountId = resolvedParams.id;
  const router = useRouter();
  const { toast } = useToast();

  const [account, setAccount] = useState<CurrentAccount | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isMovementOpen, setIsMovementOpen] = useState(false);

  // Tab counts
  const [contactsCount, setContactsCount] = useState(0);
  const [documentsCount, setDocumentsCount] = useState(0);
  const [communicationsCount, setCommunicationsCount] = useState(0);
  const [relationshipsCount, setRelationshipsCount] = useState(0);
  const [activitiesCount, setActivitiesCount] = useState(0);
  const [shipmentsCount, setShipmentsCount] = useState(0);

  const loadAccount = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/current-accounts/' + accountId);
      const data = await res.json();
      if (data.success && data.data) {
        setAccount(data.data);
      } else {
        toast({ title: 'Hata', description: data.error || 'Hesap bulunamadı', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Bağlantı Hatası', description: 'Sunucuya bağlanılamadı', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAccount(); }, [accountId]);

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

  return (
    <div className="flex flex-col gap-5 p-4 md:p-6">
      {/* Compact Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => router.push('/dashboard/current-accounts/cards')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <div className={'p-1.5 rounded-md ' + (typeColor[account.type] || 'bg-gray-50')}>
            {typeIcon[account.type] || <Building2 className="h-4 w-4" />}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-semibold truncate">{account.name}</h1>
              <span className="text-sm text-muted-foreground font-mono">{account.code}</span>
              <Badge variant="outline" className={'text-[11px] py-0 ' + (typeColor[account.type] || '')}>
                {typeLabel[account.type] || account.type}
              </Badge>
              <Badge variant={account.isActive ? 'default' : 'secondary'} className="text-[11px] py-0">
                {account.isActive ? 'Aktif' : 'Pasif'}
              </Badge>
            </div>
            {account.taxNumber && (
              <p className="text-xs text-muted-foreground">VN: {account.taxNumber} {account.taxOffice ? '· ' + account.taxOffice : ''}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => setIsEditOpen(true)}>
            <Edit className="h-3.5 w-3.5 mr-1" /> Düzenle
          </Button>
          <Button size="sm" className="h-8 text-xs" onClick={() => setIsMovementOpen(true)}>
            <Plus className="h-3.5 w-3.5 mr-1" /> Hareket
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="h-4 w-4" /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem><Printer className="h-4 w-4 mr-2" />Yazdır</DropdownMenuItem>
              <DropdownMenuItem><Download className="h-4 w-4 mr-2" />Dışa Aktar</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Financial Summary - compact row */}
      <AccountFinancialSummary account={account} />

      {/* Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="w-full justify-start overflow-x-auto flex-nowrap h-auto p-1 bg-muted/50">
          <TabsTrigger value="overview" className="text-xs gap-1.5 px-3 py-1.5">
            <FileText className="h-3.5 w-3.5" /> Genel
          </TabsTrigger>
          <TabsTrigger value="movements" className="text-xs gap-1.5 px-3 py-1.5">
            <Receipt className="h-3.5 w-3.5" /> Hareketler
          </TabsTrigger>
          <TabsTrigger value="shipments" className="text-xs gap-1.5 px-3 py-1.5">
            <Package className="h-3.5 w-3.5" /> Sevkiyatlar
            {shipmentsCount > 0 && <Badge variant="secondary" className="text-[10px] h-4 px-1 ml-0.5">{shipmentsCount}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="contacts" className="text-xs gap-1.5 px-3 py-1.5">
            <Contact className="h-3.5 w-3.5" /> Kişiler
            {contactsCount > 0 && <Badge variant="secondary" className="text-[10px] h-4 px-1 ml-0.5">{contactsCount}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="documents" className="text-xs gap-1.5 px-3 py-1.5">
            <FolderOpen className="h-3.5 w-3.5" /> Belgeler
            {documentsCount > 0 && <Badge variant="secondary" className="text-[10px] h-4 px-1 ml-0.5">{documentsCount}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="communication" className="text-xs gap-1.5 px-3 py-1.5">
            <MessageSquare className="h-3.5 w-3.5" /> İletişim
            {communicationsCount > 0 && <Badge variant="secondary" className="text-[10px] h-4 px-1 ml-0.5">{communicationsCount}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="relationships" className="text-xs gap-1.5 px-3 py-1.5">
            <Users className="h-3.5 w-3.5" /> İlişkiler
            {relationshipsCount > 0 && <Badge variant="secondary" className="text-[10px] h-4 px-1 ml-0.5">{relationshipsCount}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="history" className="text-xs gap-1.5 px-3 py-1.5">
            <History className="h-3.5 w-3.5" /> Aktivite
            {activitiesCount > 0 && <Badge variant="secondary" className="text-[10px] h-4 px-1 ml-0.5">{activitiesCount}</Badge>}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4">
          <AccountDetailsTab account={account} />
        </TabsContent>
        <TabsContent value="movements" className="mt-4">
          <AccountMovementsTab accountId={account.id} />
        </TabsContent>
        <TabsContent value="shipments" className="mt-4">
          <AccountShipmentsTab accountId={account.id} onCountChange={setShipmentsCount} />
        </TabsContent>
        <TabsContent value="contacts" className="mt-4">
          <ContactsManager account={account} onCountChange={setContactsCount} />
        </TabsContent>
        <TabsContent value="documents" className="mt-4">
          <DocumentsManager account={account} onCountChange={setDocumentsCount} />
        </TabsContent>
        <TabsContent value="communication" className="mt-4">
          <CommunicationLog account={account} onCountChange={setCommunicationsCount} />
        </TabsContent>
        <TabsContent value="relationships" className="mt-4">
          <RelationshipGraph accounts={[]} focusAccountId={account.id} onCountChange={setRelationshipsCount} />
        </TabsContent>
        <TabsContent value="history" className="mt-4">
          <ActivityHistory account={account} onCountChange={setActivitiesCount} />
        </TabsContent>
      </Tabs>

      {/* Modals */}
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
      <NewMovementModal
        accountId={account.id}
        accountName={account.name}
        isOpen={isMovementOpen}
        onClose={() => setIsMovementOpen(false)}
        onSave={() => {
          setIsMovementOpen(false);
          loadAccount();
        }}
      />
    </div>
  );
}
