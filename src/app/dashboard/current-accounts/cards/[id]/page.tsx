'use client';

import React, { useState, useEffect } from 'react';
import { notFound } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CurrentAccount, CurrentAccountMovement } from '@/types/current-accounts';
import AccountProfileHeader from '@/components/current-accounts/profile/account-profile-header';
import AccountFinancialSummary from '@/components/current-accounts/profile/account-financial-summary';
import AccountDetailsTab from '@/components/current-accounts/profile/account-details-tab';
import AccountMovementsTab from '@/components/current-accounts/profile/account-movements-tab';
import { RelationshipGraph } from '@/components/current-accounts/relationship-graph';
import { CommunicationLog } from '@/components/current-accounts/communication-log';
import DocumentsManager from '@/components/current-accounts/documents-manager';
import ContactsManager from '@/components/current-accounts/contacts-manager';
import ActivityHistory from '@/components/current-accounts/activity-history';
import AccountShipmentsTab from '@/components/current-accounts/account-shipments-tab';
import { useToast } from '@/hooks/use-toast';

export default function CariHesapDetayPage({ params }: { params: Promise<{ id: string }> }) {
  // Unwrap the params Promise using React.use()
  const resolvedParams = React.use(params);
  const accountId = resolvedParams.id;
  
  const [account, setAccount] = useState<CurrentAccount | null>(null);
  const [movements, setMovements] = useState<CurrentAccountMovement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // State to track tab counts from child components
  const [contactsCount, setContactsCount] = useState(0);
  const [documentsCount, setDocumentsCount] = useState(0);
  const [communicationsCount, setCommunicationsCount] = useState(0);
  const [relationshipsCount, setRelationshipsCount] = useState(0);
  const [activitiesCount, setActivitiesCount] = useState(0);
  const [shipmentsCount, setShipmentsCount] = useState(0);
  const { toast } = useToast();

  // Initialize data on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        console.log(`🔄 Fetching account details for ID: ${accountId}`);
        
        const response = await fetch(`/api/current-accounts/${accountId}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        const data = await response.json();
        
        if (!response.ok) {
          if (response.status === 404) {
            console.log(`❌ Account not found: ${accountId}`);
            notFound();
            return;
          }
          throw new Error(data.error || 'Hesap bilgileri alınamadı');
        }

        if (data.success && data.data) {
          console.log(`✅ Successfully fetched account: ${data.data.name}`);
          setAccount(data.data);
          setMovements(data.data.recentMovements || []);
        } else {
          throw new Error(data.error || 'Geçersiz API yanıtı');
        }
      } catch (error) {
        console.error('❌ Error fetching account data:', error);
        const errorMessage = error instanceof Error ? error.message : 'Bilinmeyen hata';
        setError(errorMessage);
        
        toast({
          title: "Hesap Bilgileri Yüklenemedi",
          description: errorMessage,
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [accountId, toast]);

  const handleAccountUpdate = (updatedAccount: CurrentAccount) => {
    setAccount(updatedAccount);
    // In a real app, you would also update the account in your global state/cache
    console.log('Account updated:', updatedAccount);
  };

  const handleMovementAdd = (newMovement: Partial<CurrentAccountMovement>) => {
    const fullMovement = {
      ...newMovement,
      id: newMovement.id || `mov_${Date.now()}`,
      currentAccountId: accountId,
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: 'current_user',
      updatedBy: 'current_user',
    } as CurrentAccountMovement;

    setMovements(prev => [fullMovement, ...prev]);
    
    // Update account balance
    if (account) {
      const balanceChange = newMovement.type === 'ALACAK' ?
        (newMovement.amount || 0) : -(newMovement.amount || 0);
      
      const updatedAccount = {
        ...account,
        currentBalance: account.currentBalance + balanceChange,
        totalCreditAmount: newMovement.type === 'ALACAK' ?
          (account.totalCreditAmount || 0) + (newMovement.amount || 0) :
          (account.totalCreditAmount || 0),
        totalDebitAmount: newMovement.type === 'BORC' ?
          (account.totalDebitAmount || 0) + (newMovement.amount || 0) :
          (account.totalDebitAmount || 0),
        movementCount: (account.movementCount || 0) + 1,
        lastMovementDate: new Date(),
        updatedAt: new Date(),
      };
      
      setAccount(updatedAccount);
    }
    
    console.log('New movement added:', fullMovement);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <div className="text-red-600 text-lg font-semibold">Hata Oluştu</div>
        <div className="text-muted-foreground text-center max-w-md">
          {error}
        </div>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
        >
          Sayfayı Yenile
        </button>
      </div>
    );
  }

  if (!account) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8">
      <AccountProfileHeader
        account={account}
        onAccountUpdate={handleAccountUpdate}
        onMovementAdd={handleMovementAdd}
      />
      <AccountFinancialSummary account={account} />

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-8">
          <TabsTrigger value="overview">Genel Bakış</TabsTrigger>
          <TabsTrigger value="movements">
            Hareketler ({movements.length})
          </TabsTrigger>
          <TabsTrigger value="shipments">Sevkiyatlar ({shipmentsCount})</TabsTrigger>
          <TabsTrigger value="relationships">İlişkiler ({relationshipsCount})</TabsTrigger>
          <TabsTrigger value="communication">İletişim ({communicationsCount})</TabsTrigger>
          <TabsTrigger value="documents">Belgeler ({documentsCount})</TabsTrigger>
          <TabsTrigger value="contacts">İlgili Kişiler ({contactsCount})</TabsTrigger>
          <TabsTrigger value="history">Aktivite ({activitiesCount})</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <AccountDetailsTab account={account} />
        </TabsContent>
        <TabsContent value="movements">
          <AccountMovementsTab accountId={account.id} />
        </TabsContent>
        <TabsContent value="shipments">
          <AccountShipmentsTab accountId={account.id} onCountChange={setShipmentsCount} />
        </TabsContent>
        <TabsContent value="relationships">
          <RelationshipGraph
            accounts={[]}
            focusAccountId={account.id}
            onCountChange={setRelationshipsCount}
          />
        </TabsContent>
        <TabsContent value="communication">
          <CommunicationLog
            account={account}
            onCountChange={setCommunicationsCount}
          />
        </TabsContent>
        <TabsContent value="contacts">
          <ContactsManager
            account={account}
            onCountChange={setContactsCount}
          />
        </TabsContent>
        <TabsContent value="documents">
          <DocumentsManager
            account={account}
            onCountChange={setDocumentsCount}
          />
        </TabsContent>
        <TabsContent value="history">
          <ActivityHistory
            account={account}
            onCountChange={setActivitiesCount}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}