'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, ArrowRight, Check, Save, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { CurrentAccount, CurrentAccountType, CurrentAccountCategory, AccountStatus, RiskLevel } from '@/types/current-accounts';
import { BasicInfoForm } from '@/components/current-accounts/forms/basic-info-form';
import { ContactInfoForm } from '@/components/current-accounts/forms/contact-info-form';
import { TaxInfoForm } from '@/components/current-accounts/forms/tax-info-form';
import { FinancialInfoForm } from '@/components/current-accounts/forms/financial-info-form';
import { AdditionalInfoForm } from '@/components/current-accounts/forms/additional-info-form';
import { updateCurrentAccount } from '@/lib/api/current-accounts';
import { useToast } from '@/hooks/use-toast';

const STEPS = [
  { id: 'basic', title: 'Temel Bilgiler', description: 'Ad, kod ve tür bilgileri' },
  { id: 'contact', title: 'İletişim', description: 'Telefon, e-posta ve adres' },
  { id: 'tax', title: 'Vergi', description: 'Vergi numarası ve ofis bilgileri' },
  { id: 'financial', title: 'Mali', description: 'Kredi limitler ve ödeme şartları' },
  { id: 'additional', title: 'Ek Bilgiler', description: 'Notlar ve etiketler' }
];

const flattenAccountData = (account: CurrentAccount) => ({
  id: account.id,
  name: account.name,
  code: account.code,
  type: account.type,
  status: account.status,
  phone: account.phone || '',
  mobile: account.mobile || '',
  fax: account.fax || '',
  email: account.email || '',
  website: account.website || '',
  contactPerson: account.contactPerson || '',
  contactTitle: account.contactTitle || '',
  contactPhone: account.contactPhone || '',
  contactEmail: account.contactEmail || '',
  billingStreet: account.billingStreet || '',
  billingDistrict: account.billingDistrict || '',
  billingCity: account.billingCity || '',
  billingPostalCode: account.billingPostalCode || '',
  billingCountry: account.billingCountry || 'Türkiye',
  billingFullAddress: account.billingFullAddress || '',
  shippingStreet: account.shippingStreet || '',
  shippingDistrict: account.shippingDistrict || '',
  shippingCity: account.shippingCity || '',
  shippingPostalCode: account.shippingPostalCode || '',
  shippingCountry: account.shippingCountry || 'Türkiye',
  shippingFullAddress: account.shippingFullAddress || '',
  sameAsBilling: false,
  taxNumber: account.taxNumber || '',
  taxOffice: account.taxOffice || '',
  identityNumber: account.identityNumber || '',
  mersisNumber: account.mersisNumber || '',
  tradeRegisterNumber: account.tradeRegisterNumber || '',
  isVatExempt: account.isVatExempt || false,
  vatRate: account.vatRate || 0.20,
  accountType: account.type,
  creditLimit: account.creditLimit || 0,
  riskLimit: account.riskLimit || 0,
  paymentTermDays: account.paymentTermDays || 30,
  discountRate: account.discountRate || 0,
  earlyPaymentDiscount: account.earlyPaymentDiscount || 0,
  latePaymentInterest: account.latePaymentInterest || 0,
  category: account.category,
  riskLevel: account.riskLevel,
  riskScore: account.riskScore || 0,
  currentBalance: account.currentBalance,
  salesRepresentativeId: account.salesRepresentativeId || '',
  groupCode: account.groupCode || '',
  parentAccountId: account.parentAccountId || '',
  notes: account.notes || '',
  tags: Array.isArray(account.tags) ? account.tags : 
        typeof account.tags === 'string' ? JSON.parse(account.tags || '[]') : [],
  isActive: account.isActive,
  attachments: account.attachments || [],
});

const unflattenAccountData = (formData: any): Partial<CurrentAccount> => ({
  name: formData.name,
  code: formData.code,
  type: formData.type,
  status: formData.status,
  category: formData.category,
  riskLevel: formData.riskLevel,
  riskScore: formData.riskScore,
  notes: formData.notes,
  tags: formData.tags,
  isActive: formData.isActive,
  groupCode: formData.groupCode,
  salesRepresentativeId: formData.salesRepresentativeId,
  parentAccountId: formData.parentAccountId,
  currentBalance: formData.currentBalance,
  
  // Contact information (flat structure)
  phone: formData.phone,
  mobile: formData.mobile,
  fax: formData.fax,
  email: formData.email,
  website: formData.website,
  contactPerson: formData.contactPerson,
  contactTitle: formData.contactTitle,
  contactPhone: formData.contactPhone,
  contactEmail: formData.contactEmail,
  
  // Billing address (flat structure)
  billingStreet: formData.billingStreet,
  billingDistrict: formData.billingDistrict,
  billingCity: formData.billingCity,
  billingPostalCode: formData.billingPostalCode,
  billingCountry: formData.billingCountry,
  billingFullAddress: formData.billingFullAddress,
  
  // Shipping address (flat structure)
  shippingStreet: formData.shippingStreet,
  shippingDistrict: formData.shippingDistrict,
  shippingCity: formData.shippingCity,
  shippingPostalCode: formData.shippingPostalCode,
  shippingCountry: formData.shippingCountry,
  shippingFullAddress: formData.shippingFullAddress,
  
  // Tax information (flat structure)
  taxNumber: formData.taxNumber,
  taxOffice: formData.taxOffice,
  identityNumber: formData.identityNumber,
  mersisNumber: formData.mersisNumber,
  tradeRegisterNumber: formData.tradeRegisterNumber,
  isVatExempt: formData.isVatExempt,
  vatRate: formData.vatRate,
  
  // Financial limits (flat structure)
  creditLimit: formData.creditLimit,
  riskLimit: formData.riskLimit,
  paymentTermDays: formData.paymentTermDays,
  discountRate: formData.discountRate,
  earlyPaymentDiscount: formData.earlyPaymentDiscount,
  latePaymentInterest: formData.latePaymentInterest,
});

interface EditCurrentAccountPageProps {
  params: Promise<{ id: string }>;
}

export default function EditCurrentAccountPage({ params }: EditCurrentAccountPageProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState<any>(null);
  const [accountId, setAccountId] = useState<string>('');
  const [originalAccount, setOriginalAccount] = useState<CurrentAccount | null>(null);

  useEffect(() => {
    const loadAccount = async () => {
      try {
        const resolvedParams = await params;
        const { id } = resolvedParams;
        setAccountId(id);

        const response = await fetch(`/api/current-accounts/${id}`);
        if (!response.ok) {
          throw new Error('Account not found');
        }
        
        const result = await response.json();
        if (result.success && result.data) {
          const account = result.data;
          setOriginalAccount(account);
          setFormData(flattenAccountData(account));
        } else {
          throw new Error(result.error || 'Failed to load account');
        }
      } catch (error) {
        console.error('Error loading account:', error);
        toast({ 
          title: 'Hata', 
          description: 'Cari hesap bilgileri yüklenirken bir hata oluştu.',
          variant: 'destructive'
        });
        router.push('/dashboard/current-accounts/cards');
      } finally {
        setIsLoading(false);
      }
    };

    loadAccount();
  }, [params, toast, router]);

  const handleDataChange = (newData: any) => {
    setFormData((prev: any) => ({ ...prev, ...newData }));
  };

  const nextStep = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleCancel = () => {
    router.push(`/dashboard/current-accounts/cards/${accountId}`);
  };

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      const unflattenedData = unflattenAccountData(formData);
      
      const result = await updateCurrentAccount(accountId, unflattenedData);
      
      if (result.success) {
        toast({ title: 'Başarılı', description: 'Cari hesap başarıyla güncellendi.' });
        router.push(`/dashboard/current-accounts/cards/${accountId}`);
      } else {
        throw new Error(result.error || 'Failed to update account');
      }
    } catch (error) {
      console.error('Error updating account:', error);
      toast({ 
        title: 'Hata', 
        description: 'Hesap güncellenirken bir hata oluştu.', 
        variant: 'destructive' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveDraft = () => {
    console.log("Draft saved:", formData);
    toast({ title: 'Taslak Kaydedildi', description: 'Form değişiklikleri taslak olarak kaydedildi.' });
    router.push(`/dashboard/current-accounts/cards/${accountId}`);
  };

  const renderStepContent = () => {
    if (!formData) return null;

    const commonProps = {
      onCancel: handleCancel,
      onPrevious: prevStep,
      onNext: nextStep,
      onDataChange: handleDataChange,
    };

    switch (STEPS[currentStep].id) {
      case 'basic':
        return <BasicInfoForm {...commonProps} data={formData} />;
      case 'contact':
        return <ContactInfoForm {...commonProps} data={formData} />;
      case 'tax':
        return <TaxInfoForm {...commonProps} data={formData} />;
      case 'financial':
        return <FinancialInfoForm {...commonProps} data={formData} />;
      case 'additional':
        return <AdditionalInfoForm {...commonProps} data={formData} onSave={handleSubmit} onSaveDraft={handleSaveDraft} isLoading={isSubmitting} />;
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="text-lg">Cari hesap bilgileri yükleniyor...</span>
        </div>
      </div>
    );
  }

  if (!formData || !originalAccount) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Cari hesap bulunamadı</h1>
          <Button asChild>
            <Link href="/dashboard/current-accounts/cards">
              Cari Hesaplar Listesine Dön
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const progress = ((currentStep + 1) / STEPS.length) * 100;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/dashboard/current-accounts/cards/${accountId}`}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Geri Dön
          </Link>
        </Button>
        
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cari Hesabı Düzenle</h1>
          <p className="text-muted-foreground">
            {originalAccount.name} ({originalAccount.code}) bilgilerini güncelleyin
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">
                Adım {currentStep + 1} / {STEPS.length}: {STEPS[currentStep].title}
              </CardTitle>
              <CardDescription>
                {STEPS[currentStep].description}
              </CardDescription>
            </div>
            <div className="text-sm text-muted-foreground">
              %{Math.round(progress)} tamamlandı
            </div>
          </div>
          <Progress value={progress} className="mt-4" />
        </CardHeader>
      </Card>

      {/* Step Indicator */}
      <div className="flex justify-center">
        <div className="flex items-center space-x-2">
          {STEPS.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium border-2 transition-colors ${
                  index < currentStep
                    ? 'bg-green-500 border-green-500 text-white'
                    : index === currentStep
                    ? 'bg-blue-500 border-blue-500 text-white'
                    : 'bg-white border-gray-300 text-gray-500'
                }`}
              >
                {index < currentStep ? (
                  <Check className="h-4 w-4" />
                ) : (
                  index + 1
                )}
              </div>
              {index < STEPS.length - 1 && (
                <div
                  className={`w-12 h-0.5 transition-colors ${
                    index < currentStep ? 'bg-green-500' : 'bg-gray-300'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Form Content */}
      <div>
        {renderStepContent()}
      </div>
    </div>
  );
}