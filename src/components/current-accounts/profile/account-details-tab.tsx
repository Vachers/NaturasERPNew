'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Building2,
  MapPin,
  Phone,
  Mail,
  Globe,
  Receipt,
  CreditCard,
  Calendar,
  User,
  FileText,
  Tag
} from 'lucide-react';
import { CurrentAccount, CurrentAccountType, AccountStatus, RiskLevel } from '@/types/current-accounts';

interface AccountDetailsTabProps {
  account: CurrentAccount;
}

const DetailItem = ({ icon, label, value, isBadge, badgeVariant }: { icon: React.ReactNode, label: string, value: React.ReactNode, isBadge?: boolean, badgeVariant?: "default" | "secondary" | "destructive" | "outline" }) => (
  <div className="flex items-start space-x-3">
    <div className="flex-shrink-0 text-muted-foreground pt-1">{icon}</div>
    <div>
      <p className="text-sm text-muted-foreground">{label}</p>
      {isBadge ? (
        <Badge variant={badgeVariant}>{value}</Badge>
      ) : (
        <p className="text-sm font-medium">{value || '-'}</p>
      )}
    </div>
  </div>
);

export default function AccountDetailsTab({ account }: AccountDetailsTabProps) {
  const formatCurrency = (amount?: number) => {
    if (amount == null) return 'N/A';
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(amount);
  };

  const formatDate = (date?: Date) => {
    if (!date) return 'N/A';
    return new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date));
  };

  const getAccountTypeLabel = (type: CurrentAccountType) => ({
    [CurrentAccountType.CUSTOMER]: 'Müşteri',
    [CurrentAccountType.SUPPLIER]: 'Tedarikçi',
    [CurrentAccountType.BOTH]: 'Müşteri/Tedarikçi',
    [CurrentAccountType.EMPLOYEE]: 'Personel',
    [CurrentAccountType.BANK]: 'Banka',
    [CurrentAccountType.OTHER]: 'Diğer',
  })[type] || 'Bilinmeyen';

  const getStatusLabel = (status: AccountStatus) => ({
    [AccountStatus.ACTIVE]: 'Aktif',
    [AccountStatus.INACTIVE]: 'Pasif',
    [AccountStatus.SUSPENDED]: 'Askıda',
    [AccountStatus.CLOSED]: 'Kapalı',
  })[status] || 'Bilinmeyen';

  const getRiskLabel = (riskLevel: RiskLevel) => ({
    [RiskLevel.LOW]: 'Düşük',
    [RiskLevel.MEDIUM]: 'Orta',
    [RiskLevel.HIGH]: 'Yüksek',
    [RiskLevel.CRITICAL]: 'Kritik',
  })[riskLevel] || 'Bilinmeyen';

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
      {/* Left Column */}
      <div className="md:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Building2 className="h-5 w-5" />Temel Bilgiler</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            <DetailItem icon={<></>} label="Cari Kodu" value={<span className="font-mono">{account.code}</span>} />
            <DetailItem icon={<></>} label="Cari Adı" value={account.name} />
            <DetailItem icon={<></>} label="Hesap Türü" value={getAccountTypeLabel(account.type)} />
            <DetailItem icon={<></>} label="Durum" value={getStatusLabel(account.status)} isBadge badgeVariant={account.status === AccountStatus.ACTIVE ? 'default' : 'secondary'} />
            <DetailItem icon={<></>} label="Risk Seviyesi" value={getRiskLabel(account.riskLevel)} isBadge badgeVariant={account.riskLevel === RiskLevel.LOW ? 'default' : 'destructive'} />
            <DetailItem icon={<></>} label="Risk Skoru" value={`${Math.round(account.riskScore || 0)}/100`} />
            {account.groupCode && <DetailItem icon={<></>} label="Grup Kodu" value={account.groupCode} />}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Receipt className="h-5 w-5" />Vergi & Finansal Bilgiler</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            <DetailItem icon={<></>} label="Vergi Numarası" value={<span className="font-mono">{account.taxInfo?.taxNumber}</span>} />
            <DetailItem icon={<></>} label="Vergi Dairesi" value={account.taxInfo?.taxOffice} />
            <DetailItem icon={<></>} label="TC Kimlik No" value={<span className="font-mono">{account.taxInfo?.identityNumber}</span>} />
            <DetailItem icon={<></>} label="Kredi Limiti" value={formatCurrency(account.financialLimits?.creditLimit)} />
            <DetailItem icon={<></>} label="Risk Limiti" value={formatCurrency(account.financialLimits?.riskLimit)} />
            <DetailItem icon={<></>} label="Ödeme Vadesi" value={`${account.financialLimits?.paymentTermDays || 0} gün`} />
          </CardContent>
        </Card>

        {(account.notes || (account.tags && account.tags.length > 0)) && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5" />Notlar ve Etiketler</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {account.notes && <p className="text-sm text-muted-foreground p-3 bg-muted/30 rounded-md">{account.notes}</p>}
              {account.tags && account.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {account.tags.map((tag, index) => (
                    <Badge key={index} variant="outline"><Tag className="h-3 w-3 mr-1" />{tag}</Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Right Column */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Phone className="h-5 w-5" />İletişim</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <DetailItem icon={<Phone className="h-4 w-4" />} label="Telefon" value={account.contactInfo?.phone} />
            <DetailItem icon={<Mail className="h-4 w-4" />} label="E-posta" value={account.contactInfo?.email} />
            <DetailItem icon={<Globe className="h-4 w-4" />} label="Website" value={account.contactInfo?.website} />
            {account.contactInfo?.contactPerson && (
              <>
                <Separator />
                <DetailItem icon={<User className="h-4 w-4" />} label="İlgili Kişi" value={`${account.contactInfo.contactPerson} (${account.contactInfo.contactTitle || 'N/A'})`} />
                <DetailItem icon={<Phone className="h-4 w-4" />} label="Kişi Telefonu" value={account.contactInfo.contactPhone} />
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><MapPin className="h-5 w-5" />Adresler</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {account.billingAddress && (
              <div>
                <p className="text-sm font-medium mb-1">Fatura Adresi</p>
                <p className="text-sm text-muted-foreground">{account.billingAddress.fullAddress || `${account.billingAddress.street}, ${account.billingAddress.district}, ${account.billingAddress.city}`}</p>
              </div>
            )}
            {account.shippingAddress && (
              <div>
                <p className="text-sm font-medium mb-1">Sevkiyat Adresi</p>
                <p className="text-sm text-muted-foreground">{account.shippingAddress.fullAddress || `${account.shippingAddress.street}, ${account.shippingAddress.district}, ${account.shippingAddress.city}`}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Calendar className="h-5 w-5" />Sistem Bilgileri</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <DetailItem icon={<></>} label="Oluşturma Tarihi" value={formatDate(account.createdAt)} />
            <DetailItem icon={<></>} label="Son Güncelleme" value={formatDate(account.updatedAt)} />
            <DetailItem icon={<></>} label="Oluşturan" value={account.createdBy} />
            {account.lastMovementDate && <DetailItem icon={<></>} label="Son Hareket" value={formatDate(account.lastMovementDate)} />}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}