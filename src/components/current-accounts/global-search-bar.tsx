'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Search,
  Building2,
  TrendingUp,
  TrendingDown,
  Calendar,
  MapPin,
  Phone,
  Mail,
  FileText,
  User,
  DollarSign,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import Link from 'next/link';
import { CurrentAccount, CurrentAccountMovement, MovementType } from '@/types/current-accounts';
import { formatCurrency, formatDate, formatAccountType } from '@/lib/current-accounts-utils';

export interface GlobalSearchResult {
  id: string;
  type: 'account' | 'movement';
  title: string;
  description: string;
  subtitle?: string;
  href: string;
  icon: React.ElementType;
  metadata?: {
    amount?: number;
    date?: Date;
    status?: string;
    category?: string;
  };
}

interface GlobalSearchBarProps {
  accounts: CurrentAccount[];
  movements?: CurrentAccountMovement[];
  placeholder?: string;
  className?: string;
  variant?: 'inline' | 'modal';
  onResultSelect?: (result: GlobalSearchResult) => void;
  maxResults?: number;
  enableNaturalLanguage?: boolean;
}

// Natural language patterns for bonus feature
const NATURAL_LANGUAGE_PATTERNS = [
  {
    pattern: /geçen (ay|hafta|yıl).*borç/i,
    description: 'Geçen dönemdeki borç hareketleri',
    filter: (movements: CurrentAccountMovement[]) => {
      const now = new Date();
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      return movements.filter(m => 
        m.type === MovementType.DEBIT && m.date >= lastMonth
      );
    }
  },
  {
    pattern: /bu ay.*alacak/i,
    description: 'Bu ayki alacak hareketleri',
    filter: (movements: CurrentAccountMovement[]) => {
      const now = new Date();
      const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      return movements.filter(m => 
        m.type === MovementType.CREDIT && m.date >= thisMonth
      );
    }
  },
  {
    pattern: /vadesi geçen/i,
    description: 'Vadesi geçen hareketler',
    filter: (movements: CurrentAccountMovement[]) => {
      const now = new Date();
      return movements.filter(m => 
        m.dueDate && m.dueDate < now && !m.isPaid
      );
    }
  },
  {
    pattern: /yüksek riskli/i,
    description: 'Yüksek riskli hesaplar',
    filter: (accounts: CurrentAccount[]) => {
      return accounts.filter(a => 
        a.riskLevel === 'YUKSEK' || a.riskLevel === 'KRITIK'
      );
    }
  },
];

export function GlobalSearchBar({
  accounts,
  movements = [],
  placeholder = "Hesap ve hareketlerde ara...",
  className,
  variant = 'inline',
  onResultSelect,
  maxResults = 10,
  enableNaturalLanguage = false,
}: GlobalSearchBarProps) {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Debounced search
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);
    
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Search logic with natural language support
  const searchResults = useMemo((): GlobalSearchResult[] => {
    if (!debouncedSearchTerm.trim()) return [];
    
    const results: GlobalSearchResult[] = [];
    const searchLower = debouncedSearchTerm.toLowerCase();
    
    // Natural language processing (bonus feature)
    if (enableNaturalLanguage) {
      for (const pattern of NATURAL_LANGUAGE_PATTERNS) {
        if (pattern.pattern.test(debouncedSearchTerm)) {
          // This would need more sophisticated implementation
          // For now, we'll just show a suggestion
          results.push({
            id: `nl-${pattern.description}`,
            type: 'account',
            title: pattern.description,
            description: 'Doğal dil sorgusu - detaylar için tıklayın',
            href: '#',
            icon: Search,
            metadata: { category: 'natural-language' }
          });
        }
      }
    }
    
    // Search in accounts
    accounts.forEach(account => {
      const matchScore = calculateMatchScore(account, searchLower);
      if (matchScore > 0) {
        results.push({
          id: account.id,
          type: 'account',
          title: account.name,
          description: `${account.code} - ${formatAccountType(account.type)}`,
          subtitle: account.phone || account.email,
          href: `/dashboard/current-accounts/cards/${account.id}`,
          icon: Building2,
          metadata: {
            amount: account.currentBalance,
            status: account.status,
            category: 'account'
          }
        });
      }
    });
    
    // Search in movements
    movements.forEach(movement => {
      const account = accounts.find(a => a.id === movement.currentAccountId);
      if (!account) return;
      
      const matchScore = calculateMovementMatchScore(movement, account, searchLower);
      if (matchScore > 0) {
        results.push({
          id: movement.id,
          type: 'movement',
          title: `${movement.description || 'Hareket'}`,
          description: `${account.name} - ${formatCurrency(movement.amount)}`,
          subtitle: formatDate(movement.date),
          href: `/dashboard/current-accounts/cards/${account.id}?movement=${movement.id}`,
          icon: movement.type === MovementType.DEBIT ? TrendingDown : TrendingUp,
          metadata: {
            amount: movement.amount,
            date: movement.date,
            status: movement.isPaid ? 'Ödendi' : 'Bekliyor',
            category: 'movement'
          }
        });
      }
    });
    
    // Sort by relevance and limit results
    return results
      .sort((a, b) => {
        // Natural language results first
        if (a.metadata?.category === 'natural-language') return -1;
        if (b.metadata?.category === 'natural-language') return 1;
        // Then by type (accounts first)
        if (a.type !== b.type) return a.type === 'account' ? -1 : 1;
        return 0;
      })
      .slice(0, maxResults);
  }, [debouncedSearchTerm, accounts, movements, maxResults, enableNaturalLanguage]);

  const calculateMatchScore = (account: CurrentAccount, searchTerm: string): number => {
    let score = 0;
    
    // Exact matches get highest priority
    if (account.name.toLowerCase().includes(searchTerm)) score += 10;
    if (account.code.toLowerCase().includes(searchTerm)) score += 10;
    
    // Contact info matches
    if (account.email?.toLowerCase().includes(searchTerm)) score += 8;
    if (account.phone?.includes(searchTerm.replace(/\s/g, ''))) score += 8;
    
    // Tax info matches
    if (account.taxNumber?.includes(searchTerm)) score += 6;
    if (account.identityNumber?.includes(searchTerm)) score += 6;
    
    // Address matches
    if (account.billingCity?.toLowerCase().includes(searchTerm)) score += 4;
    if (account.billingFullAddress?.toLowerCase().includes(searchTerm)) score += 3;
    
    // Tag matches
    if (typeof account.tags === 'string') {
      if (account.tags.toLowerCase().includes(searchTerm)) score += 5;
    } else if (Array.isArray(account.tags)) {
      if (account.tags.some(tag => tag.toLowerCase().includes(searchTerm))) score += 5;
    }
    
    return score;
  };

  const calculateMovementMatchScore = (
    movement: CurrentAccountMovement, 
    account: CurrentAccount, 
    searchTerm: string
  ): number => {
    let score = 0;
    
    // Description match
    if (movement.description?.toLowerCase().includes(searchTerm)) score += 10;
    
    // Document number/reference match
    if (movement.documentNumber?.toLowerCase().includes(searchTerm)) score += 8;
    if (movement.reference?.toLowerCase().includes(searchTerm)) score += 6;
    
    // Account name match (for context)
    if (account.name.toLowerCase().includes(searchTerm)) score += 5;
    
    // Amount match (if searching for numbers)
    const numericSearch = parseFloat(searchTerm.replace(/[,.]/g, ''));
    if (!isNaN(numericSearch) && Math.abs(movement.amount - numericSearch) < 1) {
      score += 15;
    }
    
    return score;
  };

  const handleResultSelect = useCallback((result: GlobalSearchResult) => {
    setOpen(false);
    setSearchTerm('');
    onResultSelect?.(result);
  }, [onResultSelect]);

  const SearchInput = () => (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        placeholder={placeholder}
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="pl-10 pr-4"
        onFocus={() => setOpen(true)}
      />
    </div>
  );

  const SearchResults = () => (
    <Command className="border-0 shadow-none">
      <CommandList className="max-h-96">
        {isLoading ? (
          <div className="p-4 text-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
            <p className="text-sm text-muted-foreground mt-2">Aranıyor...</p>
          </div>
        ) : searchResults.length === 0 ? (
          <CommandEmpty>
            <div className="text-center py-6">
              <Search className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
              <p className="text-sm text-muted-foreground">
                {debouncedSearchTerm ? 'Sonuç bulunamadı' : 'Aramaya başlamak için yazın...'}
              </p>
              {enableNaturalLanguage && (
                <p className="text-xs text-muted-foreground mt-2">
                  💡 "geçen ayki borç hareketleri" gibi sorular sorabilirsiniz
                </p>
              )}
            </div>
          </CommandEmpty>
        ) : (
          <>
            {/* Group results by type */}
            {searchResults.some(r => r.type === 'account') && (
              <CommandGroup heading="Cari Hesaplar">
                {searchResults
                  .filter(r => r.type === 'account')
                  .map((result) => (
                    <CommandItem
                      key={result.id}
                      value={result.id}
                      onSelect={() => handleResultSelect(result)}
                      className="cursor-pointer"
                    >
                      <div className="flex items-center space-x-3 w-full">
                        <result.icon className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="font-medium truncate">{result.title}</p>
                            {result.metadata?.amount !== undefined && (
                              <span className={`text-sm font-medium ${
                                result.metadata.amount >= 0 ? 'text-green-600' : 'text-red-600'
                              }`}>
                                {formatCurrency(result.metadata.amount)}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground truncate">
                            {result.description}
                          </p>
                          {result.subtitle && (
                            <p className="text-xs text-muted-foreground truncate">
                              {result.subtitle}
                            </p>
                          )}
                        </div>
                      </div>
                    </CommandItem>
                  ))}
              </CommandGroup>
            )}

            {searchResults.some(r => r.type === 'movement') && (
              <>
                {searchResults.some(r => r.type === 'account') && <CommandSeparator />}
                <CommandGroup heading="Hareketler">
                  {searchResults
                    .filter(r => r.type === 'movement')
                    .map((result) => (
                      <CommandItem
                        key={result.id}
                        value={result.id}
                        onSelect={() => handleResultSelect(result)}
                        className="cursor-pointer"
                      >
                        <div className="flex items-center space-x-3 w-full">
                          <result.icon className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="font-medium truncate">{result.title}</p>
                              {result.metadata?.amount !== undefined && (
                                <span className="text-sm font-medium">
                                  {formatCurrency(result.metadata.amount)}
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground truncate">
                              {result.description}
                            </p>
                            <div className="flex items-center space-x-2 mt-1">
                              {result.subtitle && (
                                <span className="text-xs text-muted-foreground">
                                  {result.subtitle}
                                </span>
                              )}
                              {result.metadata?.status && (
                                <Badge variant="outline" className="text-xs">
                                  {result.metadata.status}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </CommandItem>
                    ))}
                </CommandGroup>
              </>
            )}

            {/* Show search tips */}
            {debouncedSearchTerm && searchResults.length < 3 && (
              <>
                <CommandSeparator />
                <div className="px-4 py-3 text-xs text-muted-foreground bg-muted/50">
                  💡 İpucu: Hesap adı, kodu, vergi numarası, telefon, e-posta veya tutar ile arama yapabilirsiniz
                </div>
              </>
            )}
          </>
        )}
      </CommandList>
    </Command>
  );

  if (variant === 'modal') {
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className={className}>
            <Search className="h-4 w-4 mr-2" />
            {placeholder}
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Global Arama</DialogTitle>
            <DialogDescription>
              Tüm cari hesaplar ve hareketler içinde arama yapın
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <SearchInput />
            <SearchResults />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div className={className}>
          <SearchInput />
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-[600px] p-0" align="start">
        <SearchResults />
      </PopoverContent>
    </Popover>
  );
}

// Hook for using global search programmatically
export function useGlobalSearch(accounts: CurrentAccount[], movements: CurrentAccountMovement[] = []) {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<GlobalSearchResult[]>([]);
  
  useEffect(() => {
    if (!searchTerm.trim()) {
      setResults([]);
      return;
    }
    
    // This would use the same search logic as the component
    // Implementation would be similar to the searchResults useMemo above
    const searchResults: GlobalSearchResult[] = [];
    // ... search logic here ...
    setResults(searchResults);
  }, [searchTerm, accounts, movements]);
  
  return {
    searchTerm,
    setSearchTerm,
    results,
    isSearching: searchTerm.trim() !== '' && results.length === 0,
  };
}