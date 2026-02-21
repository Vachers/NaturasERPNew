"use client";

import { Badge } from "@/components/ui/badge";
import {
  TrendingUp, TrendingDown, CreditCard, DollarSign,
  Target, AlertTriangle, CheckCircle, AlertCircle
} from "lucide-react";
import { CurrentAccount, RiskLevel } from "@/types/current-accounts";
import { cn } from "@/lib/utils";

interface AccountFinancialSummaryProps {
  account: CurrentAccount;
}

const fmt = (amount: number) =>
  new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", minimumFractionDigits: 2 }).format(amount);

export default function AccountFinancialSummary({ account }: AccountFinancialSummaryProps) {
  const balance = account.currentBalance;
  const creditLimit = account.creditLimit || 0;
  const currentUsed = Math.abs(balance);
  const available = Math.max(0, creditLimit - currentUsed);
  const utilPct = creditLimit > 0 ? Math.min(100, (currentUsed / creditLimit) * 100) : 0;

  const riskColorMap: Record<string, string> = {
    [RiskLevel.LOW]: "text-green-600", [RiskLevel.MEDIUM]: "text-yellow-600",
    [RiskLevel.HIGH]: "text-orange-600", [RiskLevel.CRITICAL]: "text-red-600",
  };
  const riskBgMap: Record<string, string> = {
    [RiskLevel.LOW]: "bg-green-50", [RiskLevel.MEDIUM]: "bg-yellow-50",
    [RiskLevel.HIGH]: "bg-orange-50", [RiskLevel.CRITICAL]: "bg-red-50",
  };
  const riskLabelMap: Record<string, string> = {
    [RiskLevel.LOW]: "D\u00fc\u015f\u00fck", [RiskLevel.MEDIUM]: "Orta",
    [RiskLevel.HIGH]: "Y\u00fcksek", [RiskLevel.CRITICAL]: "Kritik",
  };
  const riskColor = riskColorMap[account.riskLevel] || "text-gray-600";
  const riskBg = riskBgMap[account.riskLevel] || "bg-gray-50";
  const riskLabel = riskLabelMap[account.riskLevel] || "?";

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {/* Bakiye */}
      <div className="bg-white rounded-xl border p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-muted-foreground font-medium">G\u00fcncel Bakiye</span>
          {balance >= 0 ? (
            <TrendingUp className="h-4 w-4 text-green-500" />
          ) : (
            <TrendingDown className="h-4 w-4 text-red-500" />
          )}
        </div>
        <p className={cn("text-xl font-bold", balance >= 0 ? "text-green-600" : "text-red-600")}>
          {fmt(balance)}
        </p>
        <p className="text-[11px] text-muted-foreground mt-1">
          {balance >= 0 ? "Alacak Durumu" : "Bor\u00e7 Durumu"}
        </p>
      </div>

      {/* Bor\u00e7/Alacak */}
      <div className="bg-white rounded-xl border p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-muted-foreground font-medium">Bor\u00e7 / Alacak</span>
          <Target className="h-4 w-4 text-muted-foreground/50" />
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-red-600 text-sm font-semibold">{fmt(account.totalDebitAmount || 0)}</span>
          <span className="text-muted-foreground text-xs">/</span>
          <span className="text-green-600 text-sm font-semibold">{fmt(account.totalCreditAmount || 0)}</span>
        </div>
        <p className="text-[11px] text-muted-foreground mt-1">
          {account.movementCount || 0} hareket
        </p>
      </div>

      {/* Risk */}
      <div className={cn("rounded-xl border p-4", riskBg)}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-muted-foreground font-medium">Risk</span>
          {account.riskLevel === RiskLevel.LOW ? (
            <CheckCircle className="h-4 w-4 text-green-500" />
          ) : account.riskLevel === RiskLevel.CRITICAL ? (
            <AlertTriangle className="h-4 w-4 text-red-500" />
          ) : (
            <AlertCircle className="h-4 w-4 text-yellow-500" />
          )}
        </div>
        <div className="flex items-baseline gap-2">
          <span className={cn("text-xl font-bold", riskColor)}>{Math.round(account.riskScore || 0)}</span>
          <span className="text-xs text-muted-foreground">/ 100</span>
        </div>
        <p className={cn("text-[11px] font-medium mt-1", riskColor)}>{riskLabel} Risk</p>
      </div>

      {/* Kredi Limiti */}
      <div className="bg-white rounded-xl border p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-muted-foreground font-medium">Kredi Limiti</span>
          <CreditCard className="h-4 w-4 text-muted-foreground/50" />
        </div>
        <p className="text-xl font-bold">{fmt(creditLimit)}</p>
        <div className="mt-2">
          <div className="w-full bg-gray-100 rounded-full h-1.5">
            <div
              className={cn("h-1.5 rounded-full transition-all", utilPct > 80 ? "bg-red-500" : utilPct > 50 ? "bg-yellow-500" : "bg-green-500")}
              style={{ width: `${Math.min(100, utilPct)}%` }}
            />
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-[11px] text-muted-foreground">%{Math.round(utilPct)} kullan\u0131m</span>
            <span className="text-[11px] text-green-600 font-medium">{fmt(available)} kalan</span>
          </div>
        </div>
      </div>
    </div>
  );
}
