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

const STEPS = [
  { id: 'basic', title: 'Temel Bilgiler', description: 'Ad, kod ve tür bilgileri' },
  { id: 'contact', title: 'İletişim', description: 'Telefon, e-posta ve adres' },
  { id: 'tax', title: 'Vergi', description: 'Vergi numarası ve ofis bilgileri' },
  { id: 'financial', title: 'Mali', description: 'Kredi limitler ve ödeme şartları' },
  { id: 'additional', title: 'Ek Bilgiler', description: 'Notlar ve etiketler' }
];

export default function NewCurrentAccountPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState<Partial<CurrentAccount>>({
    // Basic Info
    name: '',
    code: '',
    type: CurrentAccountType.CUSTOMER,
    category: CurrentAccountCategory.REGULAR,
    status: AccountStatus.ACTIVE,
    
    // Contact Info
    contactInfo: {
      phone: '',
      mobile: '',
      fax: '',
      email: '',
      website: '',
      contactPerson: '',
      contactTitle: '',
      contactPhone: '',
      contactEmail: ''
    },
    
    billingAddress: {
      street: '',
      district: '',
      city: '',
      postalCode: '',
      country: 'Türkiye',
      fullAddress: ''
    },
    
    shippingAddress: {
      street: '',
      district: '',
      city: '',
      postalCode: '',
      country: 'Türkiye',
      fullAddress: ''
    },
    
    // Tax Info
    taxInfo: {
      taxNumber: '',
      taxOffice: '',
      identityNumber: '',
      mersisNumber: '',
      tradeRegisterNumber: '',
      isVatExempt: false,
      vatRate: 0.20
    },
    
    // Financial Info
    financialLimits: {
      creditLimit: 0,
      riskLimit: 0,
      paymentTermDays: 30,
      discountRate: 0,
      earlyPaymentDiscount: 0,
      latePaymentInterest: 0
    },
    
    // Additional Info
    notes: '',
    tags: [],
    
    // System defaults
    currentBalance: 0,
    riskLevel: RiskLevel.LOW,
    riskScore: 0,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    createdBy: 'current-user',
    updatedBy: 'current-user',
    
    // Computed properties
    totalDebitAmount: 0,
    totalCreditAmount: 0,
    movementCount: 0,
    overdueAmount: 0
  });

  const updateFormData = (stepData: Partial<CurrentAccount>) => {
    setFormData(prev => ({
      ...prev,
      ...stepData
    }));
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

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      
      // Generate ID for the new account
      const newAccount: CurrentAccount = {
        ...formData,
        id: `acc_${Date.now()}`,
        code: formData.code || `CRI${Date.now().toString().slice(-4)}`,
      } as CurrentAccount;
      
      // Call API to create account
      const result = await createCurrentAccount(newAccount);
      
      if (result.success) {
        router.push(`/dashboard/current-accounts/cards/${result.data?.id}`);
      } else {
        throw new Error(result.error || 'Failed to create account');
      }
    } catch (error) {
      console.error('Error creating account:', error);
      alert('Hesap oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepContent = () => {
    switch (STEPS[currentStep].id) {
      case 'basic':
        return (
          <BasicInfoForm
            data={formData}
            onChange={updateFormData}
          />
        );
      case 'contact':
        return (
          <ContactInfoForm
            data={formData}
            onChange={updateFormData}
          />
        );
      case 'tax':
        return (
          <TaxInfoForm
            data={formData}
            onChange={updateFormData}
          />
        );
      case 'financial':
        return (
          <FinancialInfoForm
            data={formData}
            onChange={updateFormData}
          />
        );
      case 'additional':
        return (
          <AdditionalInfoForm
            data={formData}
            onChange={updateFormData}
          />
        );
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
      <Card>
        <CardContent className="p-6">
          {renderStepContent()}
        </CardContent>
      </Card>

      {/* Navigation Buttons */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={prevStep}
          disabled={currentStep === 0}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Önceki
        </Button>

        <div className="flex space-x-2">
          <Button variant="outline" asChild>
            <Link href="/dashboard/current-accounts/cards">
              İptal
            </Link>
          </Button>
          
          {currentStep === STEPS.length - 1 ? (
            <Button 
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                'Kaydediliyor...'
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Hesabı Oluştur
                </>
              )}
            </Button>
          ) : (
            <Button onClick={nextStep}>
              Sonraki
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}