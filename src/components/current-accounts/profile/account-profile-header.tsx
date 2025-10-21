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
  XCircle,
  Download
} from 'lucide-react';
import { CurrentAccount, CurrentAccountType } from '@/types/current-accounts';
import { formatCurrency, formatDate } from '@/lib/current-accounts-utils';
import { useToast } from '@/hooks/use-toast';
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
  const { toast } = useToast();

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

  const handleGenerateReport = async () => {
    try {
      // Create a comprehensive account report
      const reportData = {
        account,
        generated: new Date().toISOString(),
        reportType: 'Cari Hesap Raporu'
      };

      // Generate PDF content
      const reportContent = generateAccountReportHTML(account);
      
      // Create a new window for printing/saving
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(reportContent);
        printWindow.document.close();
        
        // Focus and trigger save dialog
        printWindow.focus();
        setTimeout(() => {
          printWindow.print();
        }, 100);
      }

      toast({
        title: 'Rapor Oluşturuldu',
        description: 'Cari hesap raporu başarıyla hazırlandı.',
      });
    } catch (error) {
      console.error('Report generation failed:', error);
      toast({
        title: 'Hata',
        description: 'Rapor oluşturulurken bir hata oluştu.',
        variant: 'destructive',
      });
    }
  };

  const handlePrint = () => {
    try {
      const printContent = generateAccountPrintHTML(account);
      
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(printContent);
        printWindow.document.close();
        printWindow.focus();
        
        setTimeout(() => {
          printWindow.print();
          printWindow.close();
        }, 100);
      }

      toast({
        title: 'Yazdırma',
        description: 'Yazdırma işlemi başlatıldı.',
      });
    } catch (error) {
      console.error('Print failed:', error);
      toast({
        title: 'Hata',
        description: 'Yazdırma işlemi başarısız oldu.',
        variant: 'destructive',
      });
    }
  };

  const handleExportData = async () => {
    try {
      // Export account data as JSON
      const exportData = {
        account,
        exportDate: new Date().toISOString(),
        exportType: 'account_data'
      };

      const dataStr = JSON.stringify(exportData, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      
      const exportFileDefaultName = `cari_hesap_${account.code}_${new Date().toISOString().split('T')[0]}.json`;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();

      toast({
        title: 'Veri Dışa Aktarıldı',
        description: 'Cari hesap verileri başarıyla indirildi.',
      });
    } catch (error) {
      console.error('Export failed:', error);
      toast({
        title: 'Hata',
        description: 'Veri dışa aktarma işlemi başarısız oldu.',
        variant: 'destructive',
      });
    }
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
              {account.taxNumber && (
                <span>
                  <strong>Vergi No:</strong> {account.taxNumber}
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
                <DropdownMenuItem onClick={handleGenerateReport}>
                  <FileText className="h-4 w-4 mr-2" />
                  Rapor Al
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handlePrint}>
                  <Printer className="h-4 w-4 mr-2" />
                  Yazdır
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportData}>
                  <Download className="h-4 w-4 mr-2" />
                  Veri Dışa Aktar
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

// Helper function to generate HTML report content
function generateAccountReportHTML(account: CurrentAccount): string {
  const currentDate = formatDate(new Date(), true);
  
  return `
<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Cari Hesap Raporu - ${account.name}</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            line-height: 1.6;
            color: #333;
        }
        .header {
            text-align: center;
            border-bottom: 2px solid #333;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .company-info {
            margin-bottom: 30px;
        }
        .info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-bottom: 30px;
        }
        .info-section {
            background: #f5f5f5;
            padding: 15px;
            border-radius: 5px;
        }
        .info-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 8px;
        }
        .label {
            font-weight: bold;
            color: #555;
        }
        .value {
            color: #333;
        }
        .balance-positive {
            color: #16a34a;
            font-weight: bold;
        }
        .balance-negative {
            color: #dc2626;
            font-weight: bold;
        }
        .footer {
            margin-top: 40px;
            text-align: center;
            font-size: 12px;
            color: #666;
            border-top: 1px solid #ddd;
            padding-top: 20px;
        }
        .status-badge {
            padding: 4px 8px;
            border-radius: 4px;
            color: white;
            font-size: 12px;
            font-weight: bold;
        }
        .status-active {
            background-color: #16a34a;
        }
        .status-inactive {
            background-color: #dc2626;
        }
        @media print {
            body {
                print-color-adjust: exact;
            }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>CARİ HESAP RAPORU</h1>
        <h2>${account.name}</h2>
        <p>Rapor Tarihi: ${currentDate}</p>
    </div>

    <div class="company-info">
        <h3>Hesap Bilgileri</h3>
        <div class="info-grid">
            <div class="info-section">
                <h4>Temel Bilgiler</h4>
                <div class="info-row">
                    <span class="label">Hesap Kodu:</span>
                    <span class="value">${account.code}</span>
                </div>
                <div class="info-row">
                    <span class="label">Hesap Adı:</span>
                    <span class="value">${account.name}</span>
                </div>
                <div class="info-row">
                    <span class="label">Hesap Türü:</span>
                    <span class="value">${getAccountTypeLabel(account.type)}</span>
                </div>
                <div class="info-row">
                    <span class="label">Durum:</span>
                    <span class="status-badge ${account.isActive ? 'status-active' : 'status-inactive'}">
                        ${account.isActive ? 'Aktif' : 'Pasif'}
                    </span>
                </div>
            </div>

            <div class="info-section">
                <h4>İletişim Bilgileri</h4>
                ${account.email ? `
                <div class="info-row">
                    <span class="label">E-posta:</span>
                    <span class="value">${account.email}</span>
                </div>
                ` : ''}
                ${account.phone ? `
                <div class="info-row">
                    <span class="label">Telefon:</span>
                    <span class="value">${account.phone}</span>
                </div>
                ` : ''}
                ${account.contactPerson ? `
                <div class="info-row">
                    <span class="label">İletişim Kişisi:</span>
                    <span class="value">${account.contactPerson}</span>
                </div>
                ` : ''}
            </div>
        </div>

        <div class="info-grid">
            <div class="info-section">
                <h4>Adres Bilgileri</h4>
                ${account.billingFullAddress ? `
                <div class="info-row">
                    <span class="label">Fatura Adresi:</span>
                    <span class="value">${account.billingFullAddress}</span>
                </div>
                ` : ''}
                ${account.billingCity ? `
                <div class="info-row">
                    <span class="label">Şehir:</span>
                    <span class="value">${account.billingCity}</span>
                </div>
                ` : ''}
                ${account.billingCountry ? `
                <div class="info-row">
                    <span class="label">Ülke:</span>
                    <span class="value">${account.billingCountry}</span>
                </div>
                ` : ''}
            </div>

            <div class="info-section">
                <h4>Vergi Bilgileri</h4>
                ${account.taxNumber ? `
                <div class="info-row">
                    <span class="label">Vergi Numarası:</span>
                    <span class="value">${account.taxNumber}</span>
                </div>
                ` : ''}
                ${account.taxOffice ? `
                <div class="info-row">
                    <span class="label">Vergi Dairesi:</span>
                    <span class="value">${account.taxOffice}</span>
                </div>
                ` : ''}
            </div>
        </div>

        <div class="info-section">
            <h4>Mali Bilgiler</h4>
            <div class="info-grid">
                <div>
                    <div class="info-row">
                        <span class="label">Güncel Bakiye:</span>
                        <span class="value ${account.currentBalance >= 0 ? 'balance-positive' : 'balance-negative'}">
                            ${formatCurrency(account.currentBalance)}
                        </span>
                    </div>
                    <div class="info-row">
                        <span class="label">Toplam Alacak:</span>
                        <span class="value balance-positive">${formatCurrency(account.totalCreditAmount || 0)}</span>
                    </div>
                    <div class="info-row">
                        <span class="label">Toplam Borç:</span>
                        <span class="value balance-negative">${formatCurrency(account.totalDebitAmount || 0)}</span>
                    </div>
                </div>
                <div>
                    <div class="info-row">
                        <span class="label">Kredi Limiti:</span>
                        <span class="value">${formatCurrency(account.creditLimit || 0)}</span>
                    </div>
                    <div class="info-row">
                        <span class="label">Vadesi Geçen:</span>
                        <span class="value balance-negative">${formatCurrency(account.overdueAmount || 0)}</span>
                    </div>
                    <div class="info-row">
                        <span class="label">Hareket Sayısı:</span>
                        <span class="value">${account.movementCount || 0}</span>
                    </div>
                </div>
            </div>
        </div>

        ${account.notes ? `
        <div class="info-section">
            <h4>Notlar</h4>
            <p>${account.notes}</p>
        </div>
        ` : ''}
    </div>

    <div class="footer">
        <p>Bu rapor ${currentDate} tarihinde otomatik olarak oluşturulmuştur.</p>
        <p>ParetoERP - Cari Hesap Yönetim Sistemi</p>
    </div>
</body>
</html>
  `;
}

// Helper function to generate print content
function generateAccountPrintHTML(account: CurrentAccount): string {
  const currentDate = formatDate(new Date(), true);
  
  return `
<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Yazdır - ${account.name}</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            line-height: 1.4;
            font-size: 12px;
        }
        .header {
            text-align: center;
            margin-bottom: 20px;
        }
        .info-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
        }
        .info-table th,
        .info-table td {
            border: 1px solid #333;
            padding: 8px;
            text-align: left;
        }
        .info-table th {
            background-color: #f0f0f0;
            font-weight: bold;
        }
        .balance-positive {
            color: #16a34a;
            font-weight: bold;
        }
        .balance-negative {
            color: #dc2626;
            font-weight: bold;
        }
        @media print {
            body {
                print-color-adjust: exact;
                margin: 0;
            }
        }
    </style>
</head>
<body>
    <div class="header">
        <h2>CARİ HESAP BİLGİLERİ</h2>
        <h3>${account.name}</h3>
        <p>Yazdırma Tarihi: ${currentDate}</p>
    </div>

    <table class="info-table">
        <tr>
            <th>Hesap Kodu</th>
            <td>${account.code}</td>
            <th>Hesap Türü</th>
            <td>${getAccountTypeLabel(account.type)}</td>
        </tr>
        <tr>
            <th>Durum</th>
            <td>${account.isActive ? 'Aktif' : 'Pasif'}</td>
            <th>Güncel Bakiye</th>
            <td class="${account.currentBalance >= 0 ? 'balance-positive' : 'balance-negative'}">
                ${formatCurrency(account.currentBalance)}
            </td>
        </tr>
        ${account.email ? `
        <tr>
            <th>E-posta</th>
            <td colspan="3">${account.email}</td>
        </tr>
        ` : ''}
        ${account.phone ? `
        <tr>
            <th>Telefon</th>
            <td colspan="3">${account.phone}</td>
        </tr>
        ` : ''}
        ${account.taxNumber ? `
        <tr>
            <th>Vergi No</th>
            <td>${account.taxNumber}</td>
            <th>Vergi Dairesi</th>
            <td>${account.taxOffice || '-'}</td>
        </tr>
        ` : ''}
        <tr>
            <th>Toplam Alacak</th>
            <td class="balance-positive">${formatCurrency(account.totalCreditAmount || 0)}</td>
            <th>Toplam Borç</th>
            <td class="balance-negative">${formatCurrency(account.totalDebitAmount || 0)}</td>
        </tr>
        <tr>
            <th>Kredi Limiti</th>
            <td>${formatCurrency(account.creditLimit || 0)}</td>
            <th>Vadesi Geçen</th>
            <td class="balance-negative">${formatCurrency(account.overdueAmount || 0)}</td>
        </tr>
    </table>

    ${account.notes ? `
    <div style="margin-top: 20px;">
        <strong>Notlar:</strong>
        <div style="border: 1px solid #333; padding: 10px; margin-top: 5px;">
            ${account.notes}
        </div>
    </div>
    ` : ''}

    <div style="text-align: center; margin-top: 30px; font-size: 10px; color: #666;">
        Bu belge ${currentDate} tarihinde ParetoERP sistemi tarafından oluşturulmuştur.
    </div>
</body>
</html>
  `;
}

// Helper function for account type labels (reused from the main component)
function getAccountTypeLabel(type: CurrentAccountType): string {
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
}