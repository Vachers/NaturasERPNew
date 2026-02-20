'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { CurrentAccount } from '@/types/current-accounts';
import { BasicInfoForm } from '@/components/current-accounts/forms/basic-info-form';
import { ContactInfoForm } from '@/components/current-accounts/forms/contact-info-form';
import { TaxInfoForm } from '@/components/current-accounts/forms/tax-info-form';
import { FinancialInfoForm } from '@/components/current-accounts/forms/financial-info-form';
import { AdditionalInfoForm } from '@/components/current-accounts/forms/additional-info-form';

interface EditAccountModalProps {
  account: CurrentAccount;
  isOpen: boolean;
  onClose: () => void;
  onSave?: (updatedAccount: CurrentAccount) => void;
}

const flattenAccountData = (account: CurrentAccount) => {
  return {
    // Basic Info
    code: account.code,
    name: account.name,
    type: account.type,
    status: account.status,
    
    // Contact Info (flat structure)
    phone: account.phone,
    mobile: account.mobile,
    fax: account.fax,
    email: account.email,
    website: account.website,
    contactPerson: account.contactPerson,
    contactTitle: account.contactTitle,
    contactPhone: account.contactPhone,
    contactEmail: account.contactEmail,
    
    // Addresses (flat structure)
    billingStreet: account.billingStreet,
    billingDistrict: account.billingDistrict,
    billingCity: account.billingCity || '',
    billingPostalCode: account.billingPostalCode,
    billingCountry: account.billingCountry || 'Türkiye',
    billingFullAddress: account.billingFullAddress,
    shippingStreet: account.shippingStreet,
    shippingDistrict: account.shippingDistrict,
    shippingCity: account.shippingCity,
    shippingPostalCode: account.shippingPostalCode,
    shippingCountry: account.shippingCountry,
    shippingFullAddress: account.shippingFullAddress,
    sameAsBilling: false,

    // Tax Info (flat structure)
    taxNumber: account.taxNumber,
    taxOffice: account.taxOffice,
    identityNumber: account.identityNumber,
    mersisNumber: account.mersisNumber,
    tradeRegisterNumber: account.tradeRegisterNumber,
    isVatExempt: account.isVatExempt || false,
    vatRate: account.vatRate,
    accountType: account.type,

    // Financial Info (flat structure)
    creditLimit: account.creditLimit,
    riskLimit: account.riskLimit,
    paymentTermDays: account.paymentTermDays,
    discountRate: account.discountRate,
    earlyPaymentDiscount: account.earlyPaymentDiscount,
    latePaymentInterest: account.latePaymentInterest,
    category: account.category,
    riskLevel: account.riskLevel,
    riskScore: account.riskScore,
    currentBalance: account.currentBalance,
    salesRepresentativeId: account.salesRepresentativeId,
    groupCode: account.groupCode,
    parentAccountId: account.parentAccountId,

    // Additional Info
    notes: account.notes,
    tags: Array.isArray(account.tags) ? account.tags : (account.tags ? [account.tags] : []),
    isActive: account.isActive,
    attachments: account.attachments,
  };
};

const unflattenAccountData = (formData: any, originalAccount: CurrentAccount): CurrentAccount => {
  return {
    ...originalAccount,
    name: formData.name,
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
    
    // Contact Info (flat structure)
    phone: formData.phone,
    mobile: formData.mobile,
    fax: formData.fax,
    email: formData.email,
    website: formData.website,
    contactPerson: formData.contactPerson,
    contactTitle: formData.contactTitle,
    contactPhone: formData.contactPhone,
    contactEmail: formData.contactEmail,
    
    // Address Info (flat structure)
    billingStreet: formData.billingStreet,
    billingDistrict: formData.billingDistrict,
    billingCity: formData.billingCity,
    billingPostalCode: formData.billingPostalCode,
    billingCountry: formData.billingCountry,
    billingFullAddress: formData.billingFullAddress,
    shippingStreet: formData.shippingStreet,
    shippingDistrict: formData.shippingDistrict,
    shippingCity: formData.shippingCity,
    shippingPostalCode: formData.shippingPostalCode,
    shippingCountry: formData.shippingCountry,
    shippingFullAddress: formData.shippingFullAddress,
    
    // Tax Info (flat structure)
    taxNumber: formData.taxNumber,
    taxOffice: formData.taxOffice,
    identityNumber: formData.identityNumber,
    mersisNumber: formData.mersisNumber,
    tradeRegisterNumber: formData.tradeRegisterNumber,
    isVatExempt: formData.isVatExempt,
    vatRate: formData.vatRate,
    
    // Financial Info (flat structure)
    creditLimit: formData.creditLimit,
    riskLimit: formData.riskLimit,
    paymentTermDays: formData.paymentTermDays,
    discountRate: formData.discountRate,
    earlyPaymentDiscount: formData.earlyPaymentDiscount,
    latePaymentInterest: formData.latePaymentInterest,
  };
};

export default function EditAccountModal({ 
  account, 
  isOpen, 
  onClose,
  onSave 
}: EditAccountModalProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState(() => flattenAccountData(account));
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      setFormData(flattenAccountData(account));
      setCurrentStep(0);
    }
  }, [account, isOpen]);

  const handleDataChange = (newData: any) => {
    setFormData(prev => ({ ...prev, ...newData }));
  };

  const handleSave = async () => {
    try {
      const updatedAccount = unflattenAccountData(formData, account);
      
      const response = await fetch('/api/current-accounts/' + account.id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedAccount),
      });
      
      const result = await response.json();
      
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Güncelleme başarısız');
      }
      
      if (onSave) {
        onSave(result.data || updatedAccount);
      }
      toast({
        title: 'Başarılı!',
        description: 'Cari hesap bilgileri başarıyla güncellendi.',
      });
      onClose();
    } catch (error: any) {
      console.error('Error updating account:', error);
      toast({
        title: 'Hata',
        description: error.message || 'Cari hesap güncellenirken bir hata oluştu.',
        variant: 'destructive',
      });
    }
  };

  const handleSaveDraft = () => {
    toast({
      title: 'Taslak Kaydedildi',
      description: 'Değişiklikleriniz taslak olarak kaydedildi.',
    });
    onClose();
  };

  const nextStep = () => setCurrentStep(s => Math.min(s + 1, 4));
  const prevStep = () => setCurrentStep(s => Math.max(s - 1, 0));

  const renderStep = () => {
    const commonProps = {
      onCancel: onClose,
      onPrevious: prevStep,
      onNext: nextStep,
      onDataChange: handleDataChange,
    };

    switch(currentStep) {
      case 0:
        return <BasicInfoForm {...commonProps} data={formData} />;
      case 1:
        return <ContactInfoForm {...commonProps} data={formData} />;
      case 2:
        return <TaxInfoForm {...commonProps} data={formData} />;
      case 3:
        return <FinancialInfoForm {...commonProps} data={formData} />;
      case 4:
        return <AdditionalInfoForm {...commonProps} data={formData} onSave={handleSave} onSaveDraft={handleSaveDraft} />;
      default:
        return null;
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[95vw] w-[95vw] max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Cari Hesap Düzenle: {account.name}</DialogTitle>
          <DialogDescription>
            Hesap bilgilerini düzenleyin.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4">
          {renderStep()}
        </div>
      </DialogContent>
    </Dialog>
  );
}