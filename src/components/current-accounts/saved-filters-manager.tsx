'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuGroup,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import {
  Bookmark,
  BookmarkPlus,
  MoreHorizontal,
  Edit,
  Trash2,
  Share2,
  Star,
  StarOff,
  Filter,
  Clock,
  Users,
  Tag,
  Search,
  Copy,
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { CurrentAccountFilters, MovementFilters } from '@/types/current-accounts';

export interface SavedFilter {
  id: string;
  name: string;
  description?: string;
  filterType: 'account' | 'movement';
  filters: CurrentAccountFilters | MovementFilters;
  category?: string;
  tags?: string[];
  isDefault?: boolean;
  isFavorite?: boolean;
  isPublic?: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  usageCount: number;
  lastUsed?: Date;
}

interface SavedFiltersManagerProps {
  currentFilters: CurrentAccountFilters | MovementFilters;
  filterType: 'account' | 'movement';
  onApplyFilter: (filters: CurrentAccountFilters | MovementFilters) => void;
  className?: string;
}

// Mock data - in real app, this would come from API/localStorage
const MOCK_SAVED_FILTERS: SavedFilter[] = [
  {
    id: '1',
    name: 'İstanbul Yüksek Riskli Müşteriler',
    description: 'İstanbul\'daki yüksek riskli müşteri hesapları',
    filterType: 'account',
    filters: {
      search: '',
      type: 'MUSTERI',
      riskLevel: 'YUKSEK',
      city: 'İstanbul',
    } as CurrentAccountFilters,
    category: 'risk-analysis',
    tags: ['istanbul', 'yüksek-risk', 'müşteri'],
    isFavorite: true,
    isPublic: true,
    createdBy: 'user1',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
    usageCount: 25,
    lastUsed: new Date('2024-01-20'),
  },
  {
    id: '2',
    name: 'Bu Ay Vadesi Geçenler',
    description: 'Bu ay içinde vadesi geçen ödemeler',
    filterType: 'movement',
    filters: {
      search: '',
      isPaid: false,
      isOverdue: true,
      dateFrom: new Date(2024, 0, 1),
      dateTo: new Date(2024, 0, 31),
    } as MovementFilters,
    category: 'collections',
    tags: ['vade', 'ödenmemiş'],
    isFavorite: false,
    isPublic: false,
    createdBy: 'user1',
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
    usageCount: 12,
    lastUsed: new Date('2024-01-18'),
  },
];

const FILTER_CATEGORIES = [
  { value: 'risk-analysis', label: 'Risk Analizi', icon: '⚠️' },
  { value: 'collections', label: 'Tahsilat', icon: '💰' },
  { value: 'reporting', label: 'Raporlama', icon: '📊' },
  { value: 'operations', label: 'Operasyonlar', icon: '⚙️' },
  { value: 'sales', label: 'Satış', icon: '📈' },
  { value: 'custom', label: 'Özel', icon: '🔧' },
];

export function SavedFiltersManager({
  currentFilters,
  filterType,
  onApplyFilter,
  className,
}: SavedFiltersManagerProps) {
  const [savedFilters, setSavedFilters] = useState<SavedFilter[]>(MOCK_SAVED_FILTERS);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingFilter, setEditingFilter] = useState<SavedFilter | null>(null);
  
  // Form states
  const [filterName, setFilterName] = useState('');
  const [filterDescription, setFilterDescription] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('custom');
  const [filterTags, setFilterTags] = useState<string>('');
  const [isPublic, setIsPublic] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  // Filter saved filters
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  const filteredSavedFilters = savedFilters.filter(filter => {
    const matchesType = filter.filterType === filterType;
    const matchesSearch = searchTerm === '' || 
      filter.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      filter.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || filter.category === categoryFilter;
    const matchesFavorites = !showFavoritesOnly || filter.isFavorite;
    
    return matchesType && matchesSearch && matchesCategory && matchesFavorites;
  });

  const resetForm = () => {
    setFilterName('');
    setFilterDescription('');
    setFilterCategory('custom');
    setFilterTags('');
    setIsPublic(false);
    setIsFavorite(false);
    setEditingFilter(null);
  };

  const handleCreateFilter = () => {
    if (!filterName.trim()) {
      toast({
        title: 'Hata',
        description: 'Filtre adı gereklidir.',
        variant: 'destructive',
      });
      return;
    }

    const newFilter: SavedFilter = {
      id: `filter-${Date.now()}`,
      name: filterName.trim(),
      description: filterDescription.trim() || undefined,
      filterType,
      filters: currentFilters,
      category: filterCategory,
      tags: filterTags.split(',').map(tag => tag.trim()).filter(Boolean),
      isFavorite,
      isPublic,
      createdBy: 'current-user', // In real app, get from auth context
      createdAt: new Date(),
      updatedAt: new Date(),
      usageCount: 0,
    };

    setSavedFilters(prev => [...prev, newFilter]);
    resetForm();
    setIsCreateDialogOpen(false);
    
    toast({
      title: 'Başarılı',
      description: 'Filtre kaydedildi.',
    });
  };

  const handleUpdateFilter = () => {
    if (!editingFilter || !filterName.trim()) return;

    setSavedFilters(prev =>
      prev.map(filter =>
        filter.id === editingFilter.id
          ? {
              ...filter,
              name: filterName.trim(),
              description: filterDescription.trim() || undefined,
              category: filterCategory,
              tags: filterTags.split(',').map(tag => tag.trim()).filter(Boolean),
              isFavorite,
              isPublic,
              updatedAt: new Date(),
            }
          : filter
      )
    );

    resetForm();
    setIsEditDialogOpen(false);
    
    toast({
      title: 'Başarılı',
      description: 'Filtre güncellendi.',
    });
  };

  const handleDeleteFilter = (filterId: string) => {
    setSavedFilters(prev => prev.filter(filter => filter.id !== filterId));
    toast({
      title: 'Başarılı',
      description: 'Filtre silindi.',
    });
  };

  const handleApplyFilter = (filter: SavedFilter) => {
    // Update usage statistics
    setSavedFilters(prev =>
      prev.map(f =>
        f.id === filter.id
          ? { ...f, usageCount: f.usageCount + 1, lastUsed: new Date() }
          : f
      )
    );

    onApplyFilter(filter.filters);
    
    toast({
      title: 'Filtre Uygulandı',
      description: `"${filter.name}" filtresi uygulandı.`,
    });
  };

  const handleToggleFavorite = (filterId: string) => {
    setSavedFilters(prev =>
      prev.map(filter =>
        filter.id === filterId
          ? { ...filter, isFavorite: !filter.isFavorite }
          : filter
      )
    );
  };

  const handleDuplicateFilter = (filter: SavedFilter) => {
    const duplicatedFilter: SavedFilter = {
      ...filter,
      id: `filter-${Date.now()}`,
      name: `${filter.name} (Kopya)`,
      createdAt: new Date(),
      updatedAt: new Date(),
      usageCount: 0,
      lastUsed: undefined,
    };

    setSavedFilters(prev => [...prev, duplicatedFilter]);
    
    toast({
      title: 'Başarılı',
      description: 'Filtre kopyalandı.',
    });
  };

  const handleEditFilter = (filter: SavedFilter) => {
    setEditingFilter(filter);
    setFilterName(filter.name);
    setFilterDescription(filter.description || '');
    setFilterCategory(filter.category || 'custom');
    setFilterTags(filter.tags?.join(', ') || '');
    setIsPublic(filter.isPublic || false);
    setIsFavorite(filter.isFavorite || false);
    setIsEditDialogOpen(true);
  };

  const isCurrentFiltersEmpty = () => {
    return Object.values(currentFilters).every(value => 
      value === undefined || value === '' || value === 'ALL' || 
      (Array.isArray(value) && value.length === 0)
    );
  };

  return (
    <div className={className}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm">
            <Bookmark className="h-4 w-4 mr-2" />
            Kaydedilmiş Filtreler
            {filteredSavedFilters.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {filteredSavedFilters.length}
              </Badge>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-80 max-h-96 overflow-y-auto">
          <DropdownMenuLabel className="flex items-center justify-between">
            Kaydedilmiş Filtreler
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm"
                  disabled={isCurrentFiltersEmpty()}
                  onClick={() => setIsCreateDialogOpen(true)}
                >
                  <BookmarkPlus className="h-4 w-4" />
                </Button>
              </DialogTrigger>
            </Dialog>
          </DropdownMenuLabel>
          
          <DropdownMenuSeparator />
          
          {/* Quick filters */}
          <div className="p-2 space-y-2">
            <div className="flex items-center space-x-2">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Filtre ara..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 h-8 text-sm"
                />
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                className={showFavoritesOnly ? 'text-yellow-500' : ''}
              >
                <Star className="h-4 w-4" />
              </Button>
            </div>
            
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="h-8 text-sm">
                <SelectValue placeholder="Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Kategoriler</SelectItem>
                {FILTER_CATEGORIES.map((category) => (
                  <SelectItem key={category.value} value={category.value}>
                    {category.icon} {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <DropdownMenuSeparator />

          {/* Filter list */}
          {filteredSavedFilters.length === 0 ? (
            <div className="p-4 text-center text-sm text-muted-foreground">
              {searchTerm ? 'Filtre bulunamadı' : 'Henüz kaydedilmiş filtre yok'}
            </div>
          ) : (
            <DropdownMenuGroup>
              {filteredSavedFilters.map((filter) => (
                <DropdownMenuItem
                  key={filter.id}
                  className="p-0"
                  onSelect={(e) => e.preventDefault()}
                >
                  <div className="flex items-center justify-between w-full p-2">
                    <div 
                      className="flex-1 cursor-pointer"
                      onClick={() => handleApplyFilter(filter)}
                    >
                      <div className="flex items-center space-x-2">
                        <div className="flex-1">
                          <div className="font-medium text-sm truncate">
                            {filter.name}
                            {filter.isFavorite && (
                              <Star className="inline h-3 w-3 ml-1 text-yellow-500 fill-current" />
                            )}
                          </div>
                          {filter.description && (
                            <div className="text-xs text-muted-foreground truncate">
                              {filter.description}
                            </div>
                          )}
                          <div className="flex items-center space-x-2 mt-1">
                            {filter.category && (
                              <Badge variant="outline" className="text-xs">
                                {FILTER_CATEGORIES.find(c => c.value === filter.category)?.label}
                              </Badge>
                            )}
                            {filter.usageCount > 0 && (
                              <span className="text-xs text-muted-foreground">
                                {filter.usageCount} kullanım
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => handleApplyFilter(filter)}>
                          <Filter className="h-4 w-4 mr-2" />
                          Uygula
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEditFilter(filter)}>
                          <Edit className="h-4 w-4 mr-2" />
                          Düzenle
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDuplicateFilter(filter)}>
                          <Copy className="h-4 w-4 mr-2" />
                          Kopyala
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleToggleFavorite(filter.id)}
                        >
                          {filter.isFavorite ? (
                            <>
                              <StarOff className="h-4 w-4 mr-2" />
                              Favorilerden Çıkar
                            </>
                          ) : (
                            <>
                              <Star className="h-4 w-4 mr-2" />
                              Favorilere Ekle
                            </>
                          )}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <DropdownMenuItem 
                              className="text-red-600"
                              onSelect={(e) => e.preventDefault()}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Sil
                            </DropdownMenuItem>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Filtreyi Sil</AlertDialogTitle>
                              <AlertDialogDescription>
                                "{filter.name}" filtresini silmek istediğinizden emin misiniz? 
                                Bu işlem geri alınamaz.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>İptal</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDeleteFilter(filter.id)}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                Sil
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Create Filter Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Filtre Kaydet</DialogTitle>
            <DialogDescription>
              Mevcut filtre ayarlarınızı kaydederek daha sonra hızlıca kullanabilirsiniz.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="filter-name">Filtre Adı *</Label>
              <Input
                id="filter-name"
                value={filterName}
                onChange={(e) => setFilterName(e.target.value)}
                placeholder="Örn: İstanbul Yüksek Riskli Müşteriler"
              />
            </div>
            
            <div>
              <Label htmlFor="filter-description">Açıklama</Label>
              <Textarea
                id="filter-description"
                value={filterDescription}
                onChange={(e) => setFilterDescription(e.target.value)}
                placeholder="Bu filtrenin ne işe yaradığını açıklayın..."
                rows={3}
              />
            </div>
            
            <div>
              <Label htmlFor="filter-category">Kategori</Label>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FILTER_CATEGORIES.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.icon} {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="filter-tags">Etiketler</Label>
              <Input
                id="filter-tags"
                value={filterTags}
                onChange={(e) => setFilterTags(e.target.value)}
                placeholder="etiket1, etiket2, etiket3"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Virgülle ayırın
              </p>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Switch
                  id="is-favorite"
                  checked={isFavorite}
                  onCheckedChange={setIsFavorite}
                />
                <Label htmlFor="is-favorite">Favorilere ekle</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Switch
                  id="is-public"
                  checked={isPublic}
                  onCheckedChange={setIsPublic}
                />
                <Label htmlFor="is-public">Herkese açık</Label>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              İptal
            </Button>
            <Button onClick={handleCreateFilter}>
              Kaydet
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Filter Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Filtre Düzenle</DialogTitle>
            <DialogDescription>
              Filtre ayarlarını güncelleyin.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-filter-name">Filtre Adı *</Label>
              <Input
                id="edit-filter-name"
                value={filterName}
                onChange={(e) => setFilterName(e.target.value)}
                placeholder="Filtre adı"
              />
            </div>
            
            <div>
              <Label htmlFor="edit-filter-description">Açıklama</Label>
              <Textarea
                id="edit-filter-description"
                value={filterDescription}
                onChange={(e) => setFilterDescription(e.target.value)}
                placeholder="Açıklama..."
                rows={3}
              />
            </div>
            
            <div>
              <Label htmlFor="edit-filter-category">Kategori</Label>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FILTER_CATEGORIES.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.icon} {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="edit-filter-tags">Etiketler</Label>
              <Input
                id="edit-filter-tags"
                value={filterTags}
                onChange={(e) => setFilterTags(e.target.value)}
                placeholder="etiket1, etiket2, etiket3"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Switch
                  id="edit-is-favorite"
                  checked={isFavorite}
                  onCheckedChange={setIsFavorite}
                />
                <Label htmlFor="edit-is-favorite">Favorilere ekle</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Switch
                  id="edit-is-public"
                  checked={isPublic}
                  onCheckedChange={setIsPublic}
                />
                <Label htmlFor="edit-is-public">Herkese açık</Label>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              İptal
            </Button>
            <Button onClick={handleUpdateFilter}>
              Güncelle
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}