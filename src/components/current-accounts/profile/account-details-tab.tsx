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

export default function AccountDetailsTab({ account }: AccountDetailsTabProps) {
  const formatCurrency = (amount?: number) => {
    if (amount == null) return 'Belirtilmemiş';
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (date?: Date) => {
    if (!date) return 'Belirtilmemiş';
    return new Intl.DateTimeFormat('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(date));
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

  const getStatusLabel = (status: AccountStatus) => {
    switch (status) {
      case AccountStatus.ACTIVE:
        return 'Aktif';
      case AccountStatus.INACTIVE:
        return 'Pasif';
      case AccountStatus.SUSPENDED:
        return 'Askıda';
      case AccountStatus.CLOSED:
        return 'Kapalı';
      default:
        return 'Bilinmeyen';
    }
  };

  const getRiskLabel = (riskLevel: RiskLevel) => {
    switch (riskLevel) {
      case RiskLevel.LOW:
        return 'Düşük';
      case RiskLevel.MEDIUM:
        return 'Orta';
      case RiskLevel.HIGH:
        return 'Yüksek';
      case RiskLevel.CRITICAL:
        return 'Kritik';
      default:
        return 'Bilinmeyen';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Temel Bilgiler */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Temel Bilgiler
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Cari Kodu</label>
              <p className="font-mono font-medium">{account.code}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Cari Adı</label>
              <p className="font-medium">{account.name}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Hesap Türü</label>
              <p>{getAccountTypeLabel(account.type)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Durum</label>
              <Badge variant={account.status === AccountStatus.ACTIVE ? 'default' : 'secondary'}>
                {getStatusLabel(account.status)}
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Risk Seviyesi</label>
              <Badge variant={account.riskLevel === RiskLevel.LOW ? 'default' : 'destructive'}>
                {getRiskLabel(account.riskLevel)}
              </Badge>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Risk Skoru</label>
              <p>{Math.round(account.riskScore || 0)}/100</p>
            </div>
          </div>

          {account.groupCode && (
            <div>
              <label className="text-sm font-medium text-muted-foreground">Grup Kodu</label>
              <p>{account.groupCode}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* İletişim Bilgileri */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Phone className="h-5 w-5" />
            İletişim Bilgileri
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {account.contactInfo?.phone && (
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <div>
                <label className="text-sm font-medium text-muted-foreground">Telefon</label>
                <p>{account.contactInfo.phone}</p>
              </div>
            </div>
          )}

          {account.contactInfo?.mobile && (
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <div>
                <label className="text-sm font-medium text-muted-foreground">Cep Telefonu</label>
                <p>{account.contactInfo.mobile}</p>
              </div>
            </div>
          )}

          {account.contactInfo?.email && (
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <div>
                <label className="text-sm font-medium text-muted-foreground">E-posta</label>
                <p>{account.contactInfo.email}</p>
              </div>
            </div>
          )}

          {account.contactInfo?.website && (
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <div>
                <label className="text-sm font-medium text-muted-foreground">Website</label>
                <p>{account.contactInfo.website}</p>
              </div>
            </div>
          )}

          {account.contactInfo?.contactPerson && (
            <>
              <Separator />
              <div>
                <label className="text-sm font-medium text-muted-foreground">İletişim Kişisi</label>
                <p className="font-medium">{account.contactInfo.contactPerson}</p>
                {account.contactInfo.contactTitle && (
                  <p className="text-sm text-muted-foreground">{account.contactInfo.contactTitle}</p>
                )}
              </div>

              {account.contactInfo?.contactPhone && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Kişi Telefonu</label>
                  <p>{account.contactInfo.contactPhone}</p>
                </div>
              )}

              {account.contactInfo?.contactEmail && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Kişi E-postası</label>
                  <p>{account.contactInfo.contactEmail}</p>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Adres Bilgileri */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Adres Bilgileri
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {account.billingAddress && (
            <div>
              <label className="text-sm font-medium text-muted-foreground">Fatura Adresi</label>
              <p className="text-sm leading-relaxed">
                {account.billingAddress.fullAddress || 
                  `${account.billingAddress.street || ''}, ${account.billingAddress.district || ''}, ${account.billingAddress.city}, ${account.billingAddress.postalCode || ''}`
                }
              </p>
            </div>
          )}

          {account.shippingAddress && (
            <div>
              <label className="text-sm font-medium text-muted-foreground">Sevkiyat Adresi</label>
              <p className="text-sm leading-relaxed">
                {account.shippingAddress.fullAddress || 
                  `${account.shippingAddress.street || ''}, ${account.shippingAddress.district || ''}, ${account.shippingAddress.city}, ${account.shippingAddress.postalCode || ''}`
                }
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Vergi Bilgileri */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            Vergi Bilgileri
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {account.taxInfo?.taxNumber && (
            <div>
              <label className="text-sm font-medium text-muted-foreground">Vergi Numarası</label>
              <p className="font-mono">{account.taxInfo.taxNumber}</p>
            </div>
          )}

          {account.taxInfo?.taxOffice && (
            <div>
              <label className="text-sm font-medium text-muted-foreground">Vergi Dairesi</label>
              <p>{account.taxInfo.taxOffice}</p>
            </div>
          )}

          {account.taxInfo?.identityNumber && (
            <div>
              <label className="text-sm font-medium text-muted-foreground">TC Kimlik No</label>
              <p className="font-mono">{account.taxInfo.identityNumber}</p>
            </div>
          )}

          {account.taxInfo?.mersisNumber && (
            <div>
              <label className="text-sm font-medium text-muted-foreground">MERSİS No</label>
              <p className="font-mono">{account.taxInfo.mersisNumber}</p>
            </div>
          )}

          <div>
            <label className="text-sm font-medium text-muted-foreground">KDV Durumu</label>
            <p>
              {account.taxInfo?.isVatExempt ? 'KDV Muaf' : 'KDV Dahil'} 
              {account.taxInfo?.vatRate && !account.taxInfo.isVatExempt && (
                <span className="text-muted-foreground">
                  {' '}(%{(account.taxInfo.vatRate * 100).toFixed(0)})
                </span>
              )}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Mali Bilgiler */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Mali Bilgiler
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Kredi Limiti</label>
              <p>{formatCurrency(account.financialLimits?.creditLimit)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Risk Limiti</label>
              <p>{formatCurrency(account.financialLimits?.riskLimit)}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Ödeme Vadesi</label>
              <p>{account.financialLimits?.paymentTermDays || 0} gün</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">İndirim Oranı</label>
              <p>%{((account.financialLimits?.discountRate || 0) * 100).toFixed(1)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sistem Bilgileri */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Sistem Bilgileri
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground">Oluşturma Tarihi</label>
            <p>{formatDate(account.createdAt)}</p>
          </div>

          <div>
            <label className="text-sm font-medium text-muted-foreground">Son Güncelleme</label>
            <p>{formatDate(account.updatedAt)}</p>
          </div>

          <div>
            <label className="text-sm font-medium text-muted-foreground">Oluşturan</label>
            <p>{account.createdBy}</p>
          </div>

          {account.lastMovementDate && (
            <div>
              <label className="text-sm font-medium text-muted-foreground">Son Hareket Tarihi</label>
              <p>{formatDate(account.lastMovementDate)}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Notlar ve Etiketler */}
      {(account.notes || (account.tags && account.tags.length > 0)) && (
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Notlar ve Etiketler
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {account.notes && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">Notlar</label>
                <p className="text-sm leading-relaxed bg-muted/50 p-3 rounded-md mt-1">
                  {account.notes}
                </p>
              </div>
            )}

            {account.tags && account.tags.length > 0 && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">Etiketler</label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {account.tags.map((tag, index) => (
                    <Badge key={index} variant="outline" className="flex items-center gap-1">
                      <Tag className="h-3 w-3" />
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}