"use client";

import { Badge } from "@/components/ui/badge";
import {
  Building2, MapPin, Phone, Mail, Globe, Receipt,
  CreditCard, Calendar, User, FileText, Tag, Banknote,
  Shield, Clock
} from "lucide-react";
import { CurrentAccount, CurrentAccountType, AccountStatus, RiskLevel } from "@/types/current-accounts";

interface AccountDetailsTabProps {
  account: CurrentAccount;
}

const fmt = (amount?: number) => {
  if (amount == null) return "N/A";
  return new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" }).format(amount);
};

const fmtDate = (date?: Date | string) => {
  if (!date) return "\u2014";
  return new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(date));
};

const typeLabels: Record<string, string> = {
  CUSTOMER: "M\u00fc\u015fteri", SUPPLIER: "Tedarik\u00e7i", BOTH: "M\u00fc\u015fteri/Tedarik\u00e7i",
  EMPLOYEE: "Personel", BANK: "Banka", OTHER: "Di\u011fer",
  MUSTERI: "M\u00fc\u015fteri", TEDARIKCI: "Tedarik\u00e7i", MUSTERI_TEDARIKCI: "M\u00fc\u015fteri/Tedarik\u00e7i",
  PERSONEL: "Personel", BANKA: "Banka", DIGER: "Di\u011fer",
};

const statusLabels: Record<string, string> = {
  ACTIVE: "Aktif", INACTIVE: "Pasif", SUSPENDED: "Ask\u0131da", CLOSED: "Kapal\u0131",
};

const riskLabels: Record<string, string> = {
  LOW: "D\u00fc\u015f\u00fck", MEDIUM: "Orta", HIGH: "Y\u00fcksek", CRITICAL: "Kritik",
};

const riskColors: Record<string, string> = {
  LOW: "bg-green-100 text-green-700", MEDIUM: "bg-yellow-100 text-yellow-700",
  HIGH: "bg-orange-100 text-orange-700", CRITICAL: "bg-red-100 text-red-700",
};

// Info row component - clean, no card wrapper
function InfoRow({ icon, label, value, mono }: { icon: React.ReactNode; label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex items-center gap-3 py-2">
      <div className="text-muted-foreground/60 shrink-0">{icon}</div>
      <span className="text-sm text-muted-foreground w-28 shrink-0">{label}</span>
      <span className={`text-sm font-medium truncate ${mono ? "font-mono" : ""}`}>{value || "\u2014"}</span>
    </div>
  );
}

// Section header
function SectionHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2 pb-2 mb-1 border-b">
      <div className="text-muted-foreground">{icon}</div>
      <h3 className="text-sm font-semibold tracking-tight">{title}</h3>
    </div>
  );
}

export default function AccountDetailsTab({ account }: AccountDetailsTabProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Sol: 2 kolon */}
      <div className="lg:col-span-2 space-y-6">
        {/* Temel Bilgiler */}
        <div className="bg-white rounded-xl border p-5">
          <SectionHeader icon={<Building2 className="h-4 w-4" />} title="Temel Bilgiler" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
            <InfoRow icon={<FileText className="h-3.5 w-3.5" />} label="Cari Kodu" value={account.code} mono />
            <InfoRow icon={<Building2 className="h-3.5 w-3.5" />} label="Cari Ad\u0131" value={account.name} />
            <InfoRow icon={<Tag className="h-3.5 w-3.5" />} label="Hesap T\u00fcr\u00fc" value={
              <Badge variant="outline" className="text-xs">{typeLabels[account.type] || account.type}</Badge>
            } />
            <InfoRow icon={<Shield className="h-3.5 w-3.5" />} label="Durum" value={
              <Badge variant={account.status === AccountStatus.ACTIVE ? "default" : "secondary"} className="text-xs">
                {statusLabels[account.status] || account.status}
              </Badge>
            } />
            <InfoRow icon={<Shield className="h-3.5 w-3.5" />} label="Risk Seviyesi" value={
              <Badge className={`text-xs ${riskColors[account.riskLevel] || "bg-gray-100 text-gray-700"}`}>
                {riskLabels[account.riskLevel] || account.riskLevel}
              </Badge>
            } />
            <InfoRow icon={<Shield className="h-3.5 w-3.5" />} label="Risk Skoru" value={`${Math.round(account.riskScore || 0)}/100`} />
            {account.groupCode && (
              <InfoRow icon={<Tag className="h-3.5 w-3.5" />} label="Grup Kodu" value={account.groupCode} />
            )}
          </div>
        </div>

        {/* Vergi & Finansal */}
        <div className="bg-white rounded-xl border p-5">
          <SectionHeader icon={<Receipt className="h-4 w-4" />} title="Vergi & Finansal Bilgiler" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
            <InfoRow icon={<Receipt className="h-3.5 w-3.5" />} label="Vergi No" value={account.taxNumber} mono />
            <InfoRow icon={<Building2 className="h-3.5 w-3.5" />} label="Vergi Dairesi" value={account.taxOffice} />
            <InfoRow icon={<CreditCard className="h-3.5 w-3.5" />} label="TC Kimlik No" value={account.identityNumber} mono />
            <InfoRow icon={<Banknote className="h-3.5 w-3.5" />} label="Kredi Limiti" value={fmt(account.creditLimit)} />
            <InfoRow icon={<Shield className="h-3.5 w-3.5" />} label="Risk Limiti" value={fmt(account.riskLimit)} />
            <InfoRow icon={<Clock className="h-3.5 w-3.5" />} label="\u00d6deme Vadesi" value={`${account.paymentTermDays || 0} g\u00fcn`} />
          </div>
        </div>

        {/* Notlar ve Etiketler */}
        {(account.notes || (account.tags && account.tags.length > 0)) && (
          <div className="bg-white rounded-xl border p-5">
            <SectionHeader icon={<FileText className="h-4 w-4" />} title="Notlar ve Etiketler" />
            {account.notes && (
              <p className="text-sm text-muted-foreground bg-muted/30 rounded-lg p-3 mt-2">{account.notes}</p>
            )}
            {account.tags && account.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {(typeof account.tags === "string" ? [account.tags] : account.tags).map((tag, i) => (
                  <Badge key={i} variant="outline" className="text-xs">
                    <Tag className="h-2.5 w-2.5 mr-1" />{tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sa\u011f kolon */}
      <div className="space-y-6">
        {/* \u0130leti\u015fim */}
        <div className="bg-white rounded-xl border p-5">
          <SectionHeader icon={<Phone className="h-4 w-4" />} title="\u0130leti\u015fim" />
          <div className="space-y-0">
            <InfoRow icon={<Phone className="h-3.5 w-3.5" />} label="Telefon" value={account.phone} />
            <InfoRow icon={<Mail className="h-3.5 w-3.5" />} label="E-posta" value={account.email} />
            <InfoRow icon={<Globe className="h-3.5 w-3.5" />} label="Website" value={account.website} />
          </div>
          {account.contactPerson && (
            <>
              <div className="border-t my-3" />
              <div className="space-y-0">
                <InfoRow icon={<User className="h-3.5 w-3.5" />} label="\u0130lgili Ki\u015fi" value={`${account.contactPerson}${account.contactTitle ? " (" + account.contactTitle + ")" : ""}`} />
                <InfoRow icon={<Phone className="h-3.5 w-3.5" />} label="Ki\u015fi Tel" value={account.contactPhone} />
              </div>
            </>
          )}
        </div>

        {/* Adresler */}
        <div className="bg-white rounded-xl border p-5">
          <SectionHeader icon={<MapPin className="h-4 w-4" />} title="Adresler" />
          {(account.billingFullAddress || account.billingCity) ? (
            <div className="mt-2">
              <p className="text-xs font-medium text-muted-foreground mb-1">Fatura Adresi</p>
              <p className="text-sm">{account.billingFullAddress || [account.billingStreet, account.billingDistrict, account.billingCity].filter(Boolean).join(", ")}</p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground mt-2">Fatura adresi girilmemi\u015f</p>
          )}
          {(account.shippingFullAddress || account.shippingCity) && (
            <div className="mt-3 pt-3 border-t">
              <p className="text-xs font-medium text-muted-foreground mb-1">Sevkiyat Adresi</p>
              <p className="text-sm">{account.shippingFullAddress || [account.shippingStreet, account.shippingDistrict, account.shippingCity].filter(Boolean).join(", ")}</p>
            </div>
          )}
        </div>

        {/* Sistem Bilgileri */}
        <div className="bg-white rounded-xl border p-5">
          <SectionHeader icon={<Calendar className="h-4 w-4" />} title="Sistem Bilgileri" />
          <div className="space-y-0">
            <InfoRow icon={<Calendar className="h-3.5 w-3.5" />} label="Olu\u015fturma" value={fmtDate(account.createdAt)} />
            <InfoRow icon={<Clock className="h-3.5 w-3.5" />} label="G\u00fcncelleme" value={fmtDate(account.updatedAt)} />
            <InfoRow icon={<User className="h-3.5 w-3.5" />} label="Olu\u015fturan" value={account.createdBy} />
            {account.lastMovementDate && (
              <InfoRow icon={<Receipt className="h-3.5 w-3.5" />} label="Son Hareket" value={fmtDate(account.lastMovementDate)} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
