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
    
    // Contact Info
    phone: account.contactInfo?.phone,
    mobile: account.contactInfo?.mobile,
    fax: account.contactInfo?.fax,
    email: account.contactInfo?.email,
    website: account.contactInfo?.website,
    contactPerson: account.contactInfo?.contactPerson,
    contactTitle: account.contactInfo?.contactTitle,
    contactPhone: account.contactInfo?.contactPhone,
    contactEmail: account.contactInfo?.contactEmail,
    
    // Addresses
    billingStreet: account.billingAddress?.street,
    billingDistrict: account.billingAddress?.district,
    billingCity: account.billingAddress?.city || '',
    billingPostalCode: account.billingAddress?.postalCode,
    billingCountry: account.billingAddress?.country || 'Türkiye',
    billingFullAddress: account.billingAddress?.fullAddress,
    shippingStreet: account.shippingAddress?.street,
    shippingDistrict: account.shippingAddress?.district,
    shippingCity: account.shippingAddress?.city,
    shippingPostalCode: account.shippingAddress?.postalCode,
    shippingCountry: account.shippingAddress?.country,
    shippingFullAddress: account.shippingAddress?.fullAddress,
    sameAsBilling: false,

    // Tax Info
    taxNumber: account.taxInfo?.taxNumber,
    taxOffice: account.taxInfo?.taxOffice,
    identityNumber: account.taxInfo?.identityNumber,
    mersisNumber: account.taxInfo?.mersisNumber,
    tradeRegisterNumber: account.taxInfo?.tradeRegisterNumber,
    isVatExempt: account.taxInfo?.isVatExempt || false,
    vatRate: account.taxInfo?.vatRate,
    accountType: account.type,

    // Financial Info
    creditLimit: account.financialLimits?.creditLimit,
    riskLimit: account.financialLimits?.riskLimit,
    paymentTermDays: account.financialLimits?.paymentTermDays,
    discountRate: account.financialLimits?.discountRate,
    earlyPaymentDiscount: account.financialLimits?.earlyPaymentDiscount,
    latePaymentInterest: account.financialLimits?.latePaymentInterest,
    category: account.category,
    riskLevel: account.riskLevel,
    riskScore: account.riskScore,
    currentBalance: account.currentBalance,
    salesRepresentativeId: account.salesRepresentativeId,
    groupCode: account.groupCode,
    parentAccountId: account.parentAccountId,

    // Additional Info
    notes: account.notes,
    tags: account.tags,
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
    const updatedAccount = unflattenAccountData(formData, account);
    if (onSave) {
      onSave(updatedAccount);
    }
    toast({
      title: 'Başarılı!',
      description: 'Cari hesap bilgileri başarıyla güncellendi.',
    });
    onClose();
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