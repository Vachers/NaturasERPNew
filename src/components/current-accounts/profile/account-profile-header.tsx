'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Edit, 
  Plus, 
  FileText, 
  Printer, 
  MoreVertical,
  Building2,
  User,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { CurrentAccount, CurrentAccountType } from '@/types/current-accounts';
import EditAccountModal from './edit-account-modal';
import NewMovementModal from './new-movement-modal';

interface AccountProfileHeaderProps {
  account: CurrentAccount;
  onAccountUpdate?: (updatedAccount: CurrentAccount) => void;
  onMovementAdd?: (newMovement: any) => void;
}

export default function AccountProfileHeader({
  account,
  onAccountUpdate,
  onMovementAdd
}: AccountProfileHeaderProps) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isNewMovementModalOpen, setIsNewMovementModalOpen] = useState(false);

  const getAccountTypeIcon = (type: CurrentAccountType) => {
    switch (type) {
      case CurrentAccountType.CUSTOMER:
        return <User className="h-5 w-5" />;
      case CurrentAccountType.SUPPLIER:
        return <Building2 className="h-5 w-5" />;
      case CurrentAccountType.EMPLOYEE:
        return <User className="h-5 w-5" />;
      default:
        return <Building2 className="h-5 w-5" />;
    }
  };

  const getAccountTypeLabel = (type: CurrentAccountType) => {
    switch (type) {
      case CurrentAccountType.CUSTOMER:
        return 'Müşteri';
      case CurrentAccountType.SUPPLIER:
        return 'Tedarikçi';
      case CurrentAccountType.BOTH:
        return 'Müşteri/Tedarikçi';
      case CurrentAccountType.EMPLOYEE:
        return 'Personel';
      case CurrentAccountType.BANK:
        return 'Banka';
      case CurrentAccountType.OTHER:
        return 'Diğer';
      default:
        return 'Bilinmeyen';
    }
  };

  const getStatusBadge = (isActive: boolean) => {
    return (
      <Badge variant={isActive ? 'default' : 'secondary'} className="flex items-center gap-1">
        {isActive ? (
          <CheckCircle className="h-3 w-3" />
        ) : (
          <XCircle className="h-3 w-3" />
        )}
        {isActive ? 'Aktif' : 'Pasif'}
      </Badge>
    );
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              {getAccountTypeIcon(account.type)}
              <CardTitle className="text-2xl">{account.name}</CardTitle>
              {getStatusBadge(account.isActive)}
            </div>
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span>
                <strong>Kod:</strong> {account.code}
              </span>
              <span>
                <strong>Tip:</strong> {getAccountTypeLabel(account.type)}
              </span>
              {account.taxInfo?.taxNumber && (
                <span>
                  <strong>Vergi No:</strong> {account.taxInfo.taxNumber}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={() => setIsEditModalOpen(true)} variant="outline" size="sm">
              <Edit className="h-4 w-4 mr-2" />
              Düzenle
            </Button>
            <Button onClick={() => setIsNewMovementModalOpen(true)} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Yeni Hareket Ekle
            </Button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <MoreVertical className="h-4 w-4 mr-2" />
                  Diğer
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <FileText className="h-4 w-4 mr-2" />
                  Rapor Al
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Printer className="h-4 w-4 mr-2" />
                  Yazdır
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>

      {account.notes && (
        <CardContent className="pt-0">
          <div className="bg-muted/50 p-3 rounded-md">
            <p className="text-sm text-muted-foreground">
              <strong>Not:</strong> {account.notes}
            </p>
          </div>
        </CardContent>
      )}

      {/* Modals */}
      <EditAccountModal
        account={account}
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSave={(updatedAccount) => {
          if (onAccountUpdate) {
            onAccountUpdate(updatedAccount);
          }
          setIsEditModalOpen(false);
        }}
      />

      <NewMovementModal
        accountId={account.id}
        accountName={account.name}
        isOpen={isNewMovementModalOpen}
        onClose={() => setIsNewMovementModalOpen(false)}
        onSave={(newMovement) => {
          if (onMovementAdd) {
            onMovementAdd(newMovement);
          }
          setIsNewMovementModalOpen(false);
        }}
      />
    </Card>
  );
}