'use client';

import { useState, useEffect } from 'react';
import { notFound } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { mockCurrentAccounts, mockCurrentAccountMovements } from '@/lib/mock-current-accounts-data';
import { CurrentAccount, CurrentAccountMovement } from '@/types/current-accounts';
import AccountProfileHeader from '@/components/current-accounts/profile/account-profile-header';
import AccountFinancialSummary from '@/components/current-accounts/profile/account-financial-summary';
import AccountDetailsTab from '@/components/current-accounts/profile/account-details-tab';
import AccountMovementsTab from '@/components/current-accounts/profile/account-movements-tab';
import { RelationshipGraph } from '@/components/current-accounts/relationship-graph';
import { CommunicationLog, useCommunicationLogs } from '@/components/current-accounts/communication-log';

export default function CariHesapDetayPage({ params }: { params: { id: string } }) {
  const [account, setAccount] = useState<CurrentAccount | null>(null);
  const [movements, setMovements] = useState<CurrentAccountMovement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { logs, addLog, updateLog, deleteLog } = useCommunicationLogs(params.id);

  // Initialize data on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const foundAccount = mockCurrentAccounts.find((acc) => acc.id === params.id);
        if (!foundAccount) {
          notFound();
          return;
        }
        
        const accountMovements = mockCurrentAccountMovements.filter(
          (movement) => movement.currentAccountId === params.id
        );
        
        setAccount(foundAccount);
        setMovements(accountMovements);
      } catch (error) {
        console.error('Error fetching account data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [params.id]);

  const handleAccountUpdate = (updatedAccount: CurrentAccount) => {
    setAccount(updatedAccount);
    // In a real app, you would also update the account in your global state/cache
    console.log('Account updated:', updatedAccount);
  };

  const handleMovementAdd = (newMovement: Partial<CurrentAccountMovement>) => {
    const fullMovement = {
      ...newMovement,
      id: newMovement.id || `mov_${Date.now()}`,
      currentAccountId: params.id,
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
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="overview">Genel Bakış</TabsTrigger>
          <TabsTrigger value="movements">
            Hareketler ({movements.length})
          </TabsTrigger>
          <TabsTrigger value="relationships">İlişkiler</TabsTrigger>
          <TabsTrigger value="communication">İletişim ({logs.length})</TabsTrigger>
          <TabsTrigger value="documents">Belgeler</TabsTrigger>
          <TabsTrigger value="contacts">İlgili Kişiler</TabsTrigger>
          <TabsTrigger value="history">Aktivite Geçmişi</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <AccountDetailsTab account={account} />
        </TabsContent>
        <TabsContent value="movements">
          <AccountMovementsTab accountId={account.id} />
        </TabsContent>
        <TabsContent value="relationships">
          <RelationshipGraph accounts={mockCurrentAccounts} relationships={[]} focusAccountId={account.id} />
        </TabsContent>
        <TabsContent value="communication">
          <CommunicationLog
            account={account}
            logs={logs}
            onAddLog={addLog}
            onUpdateLog={updateLog}
            onDeleteLog={deleteLog}
          />
        </TabsContent>
        <TabsContent value="contacts">
          <Card>
            <CardHeader>
              <CardTitle>İlgili Kişiler</CardTitle>
              <CardDescription>
                Bu hesaba bağlı kontak kişilerin listesi.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">İlgili kişiler özelliği yakında eklenecektir.</p>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="documents">
          <Card>
            <CardHeader>
              <CardTitle>Belgeler</CardTitle>
              <CardDescription>
                Hesaba yüklenmiş belgeler ve yeni belge yükleme alanı.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Belge yönetimi özelliği yakında eklenecektir.</p>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Aktivite Geçmişi</CardTitle>
              <CardDescription>
                Bu hesap üzerinde yapılan tüm işlemlerin kaydı.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Aktivite geçmişi özelliği yakında eklenecektir.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}