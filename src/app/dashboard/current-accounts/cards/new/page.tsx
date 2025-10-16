'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, ArrowRight, Check, Save } from 'lucide-react';
import Link from 'next/link';
import { CurrentAccount, CurrentAccountType, CurrentAccountCategory, AccountStatus, RiskLevel } from '@/types/current-accounts';
import { BasicInfoForm } from '@/components/current-accounts/forms/basic-info-form';
import { ContactInfoForm } from '@/components/current-accounts/forms/contact-info-form';
import { TaxInfoForm } from '@/components/current-accounts/forms/tax-info-form';
import { FinancialInfoForm } from '@/components/current-accounts/forms/financial-info-form';
import { AdditionalInfoForm } from '@/components/current-accounts/forms/additional-info-form';
import { createCurrentAccount } from '@/lib/api/current-accounts';
import { useToast } from '@/hooks/use-toast';

const STEPS = [
  { id: 'basic', title: 'Temel Bilgiler', description: 'Ad, kod ve tür bilgileri' },
  { id: 'contact', title: 'İletişim', description: 'Telefon, e-posta ve adres' },
  { id: 'tax', title: 'Vergi', description: 'Vergi numarası ve ofis bilgileri' },
  { id: 'financial', title: 'Mali', description: 'Kredi limitler ve ödeme şartları' },
  { id: 'additional', title: 'Ek Bilgiler', description: 'Notlar ve etiketler' }
];

const createDefaultFlattenedData = () => ({
  name: '',
  code: '',
  type: CurrentAccountType.CUSTOMER,
  status: AccountStatus.ACTIVE,
  phone: '',
  mobile: '',
  fax: '',
  email: '',
  website: '',
  contactPerson: '',
  contactTitle: '',
  contactPhone: '',
  contactEmail: '',
  billingStreet: '',
  billingDistrict: '',
  billingCity: '',
  billingPostalCode: '',
  billingCountry: 'Türkiye',
  billingFullAddress: '',
  shippingStreet: '',
  shippingDistrict: '',
  shippingCity: '',
  shippingPostalCode: '',
  shippingCountry: 'Türkiye',
  shippingFullAddress: '',
  sameAsBilling: false,
  taxNumber: '',
  taxOffice: '',
  identityNumber: '',
  mersisNumber: '',
  tradeRegisterNumber: '',
  isVatExempt: false,
  vatRate: 0.20,
  accountType: CurrentAccountType.CUSTOMER,
  creditLimit: 0,
  riskLimit: 0,
  paymentTermDays: 30,
  discountRate: 0,
  earlyPaymentDiscount: 0,
  latePaymentInterest: 0,
  category: CurrentAccountCategory.REGULAR,
  riskLevel: RiskLevel.LOW,
  riskScore: 0,
  currentBalance: 0,
  salesRepresentativeId: '',
  groupCode: '',
  parentAccountId: '',
  notes: '',
  tags: [],
  isActive: true,
  attachments: [],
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
  attachments: formData.attachments,
  groupCode: formData.groupCode,
  salesRepresentativeId: formData.salesRepresentativeId,
  parentAccountId: formData.parentAccountId,
  currentBalance: formData.currentBalance,
  contactInfo: {
    phone: formData.phone,
    mobile: formData.mobile,
    fax: formData.fax,
    email: formData.email,
    website: formData.website,
    contactPerson: formData.contactPerson,
    contactTitle: formData.contactTitle,
    contactPhone: formData.contactPhone,
    contactEmail: formData.contactEmail,
  },
  billingAddress: {
    street: formData.billingStreet,
    district: formData.billingDistrict,
    city: formData.billingCity,
    postalCode: formData.billingPostalCode,
    country: formData.billingCountry,
    fullAddress: formData.billingFullAddress,
  },
  shippingAddress: {
    street: formData.shippingStreet,
    district: formData.shippingDistrict,
    city: formData.shippingCity,
    postalCode: formData.shippingPostalCode,
    country: formData.shippingCountry,
    fullAddress: formData.shippingFullAddress,
  },
  taxInfo: {
    taxNumber: formData.taxNumber,
    taxOffice: formData.taxOffice,
    identityNumber: formData.identityNumber,
    mersisNumber: formData.mersisNumber,
    tradeRegisterNumber: formData.tradeRegisterNumber,
    isVatExempt: formData.isVatExempt,
    vatRate: formData.vatRate,
  },
  financialLimits: {
    creditLimit: formData.creditLimit,
    riskLimit: formData.riskLimit,
    paymentTermDays: formData.paymentTermDays,
    discountRate: formData.discountRate,
    earlyPaymentDiscount: formData.earlyPaymentDiscount,
    latePaymentInterest: formData.latePaymentInterest,
  },
});

export default function NewCurrentAccountPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState(createDefaultFlattenedData());

  const handleDataChange = (newData: any) => {
    setFormData(prev => ({ ...prev, ...newData }));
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
    router.push('/dashboard/current-accounts/cards');
  };

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      const unflattenedData = unflattenAccountData(formData);
      const newAccount: CurrentAccount = {
        ...unflattenedData,
        id: `acc_${Date.now()}`,
        code: unflattenedData.code || `CRI${Date.now().toString().slice(-4)}`,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 'current-user',
        updatedBy: 'current-user',
      } as CurrentAccount;
      
      const result = await createCurrentAccount(newAccount);
      
      if (result.success) {
        toast({ title: 'Başarılı', description: 'Yeni cari hesap başarıyla oluşturuldu.' });
        router.push(`/dashboard/current-accounts/cards/${result.data?.id}`);
      } else {
        throw new Error(result.error || 'Failed to create account');
      }
    } catch (error) {
      console.error('Error creating account:', error);
      toast({ title: 'Hata', description: 'Hesap oluşturulurken bir hata oluştu.', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveDraft = () => {
    console.log("Draft saved:", formData);
    toast({ title: 'Taslak Kaydedildi', description: 'Form bilgileri taslak olarak kaydedildi.' });
    router.push('/dashboard/current-accounts/cards');
  };

  const renderStepContent = () => {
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

  const progress = ((currentStep + 1) / STEPS.length) * 100;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/current-accounts/cards">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Geri Dön
          </Link>
        </Button>
        
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Yeni Cari Hesap</h1>
          <p className="text-muted-foreground">
            Müşteri veya tedarikçi hesabı oluşturun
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