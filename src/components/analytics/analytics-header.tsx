"use client"

import { useState } from 'react';
import { Calendar, Filter, Download, RefreshCw, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { DateRange } from 'react-day-picker';
import { FilterOptions } from '@/types/analytics';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface AnalyticsHeaderProps {
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  onRefresh: () => void;
  lastUpdated: string;
}

const predefinedRanges = [
  { label: 'Son 7 Gün', days: 7 },
  { label: 'Son 30 Gün', days: 30 },
  { label: 'Son 3 Ay', days: 90 },
  { label: 'Son 6 Ay', days: 180 },
  { label: 'Son 1 Yıl', days: 365 },
];

const departments = [
  'Tüm Departmanlar',
  'Satış',
  'Üretim', 
  'Pazarlama',
  'İnsan Kaynakları',
  'Finans',
  'Lojistik',
  'Ar-Ge',
  'Kalite Kontrol'
];

const categories = [
  'Tüm Kategoriler',
  'Kimyasal Ürünler',
  'İnşaat Malzemeleri',
  'Endüstriyel Makineler',
  'Plastik Hammadde',
  'Metal İşleme',
  'Gıda Katkıları',
  'Tekstil Kimyasalları',
  'Temizlik Ürünleri'
];

const regions = [
  'Tüm Bölgeler',
  'İstanbul',
  'Ankara',
  'İzmir',
  'Bursa',
  'Antalya',
  'Adana',
  'Konya',
  'Gaziantep',
  'Kayseri',
  'Trabzon'
];

export function AnalyticsHeader({ 
  filters, 
  onFiltersChange, 
  onRefresh, 
  lastUpdated 
}: AnalyticsHeaderProps) {
  const [date, setDate] = useState<DateRange | undefined>({
    from: filters.dateRange.from,
    to: filters.dateRange.to,
  });
  const [isExporting, setIsExporting] = useState(false);

  const handleDateSelect = (selectedDate: DateRange | undefined) => {
    if (selectedDate?.from && selectedDate?.to) {
      setDate(selectedDate);
      onFiltersChange({
        ...filters,
        dateRange: {
          from: selectedDate.from,
          to: selectedDate.to,
        },
      });
    }
  };

  const handlePredefinedRange = (days: number) => {
    const to = new Date();
    const from = new Date();
    from.setDate(to.getDate() - days);
    
    const newRange = { from, to };
    setDate(newRange);
    onFiltersChange({
      ...filters,
      dateRange: newRange,
    });
  };

  const handleDepartmentChange = (department: string) => {
    onFiltersChange({
      ...filters,
      department: department === 'Tüm Departmanlar' ? undefined : department,
    });
  };

  const handleCategoryChange = (category: string) => {
    onFiltersChange({
      ...filters,
      category: category === 'Tüm Kategoriler' ? undefined : category,
    });
  };

  const handleRegionChange = (region: string) => {
    onFiltersChange({
      ...filters,
      region: region === 'Tüm Bölgeler' ? undefined : region,
    });
  };

  const handleExport = async (exportFormat: 'pdf' | 'excel') => {
    setIsExporting(true);
    
    // Simulate export delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Create a temporary download link
    const element = document.createElement('a');
    const file = new Blob(['Sample analytics data'], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `analytics-${exportFormat}-${format(new Date(), 'yyyy-MM-dd')}.${exportFormat === 'pdf' ? 'pdf' : 'xlsx'}`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    
    setIsExporting(false);
  };

  return (
    <div className="space-y-4">
      {/* Header Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Comprehensive business analytics and performance metrics
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            Son güncelleme: {format(new Date(lastUpdated), 'HH:mm')}
          </Badge>
          <Button onClick={onRefresh} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Yenile
          </Button>
        </div>
      </div>

      {/* Filters Card */}
      <Card className="p-4">
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
          <div className="flex flex-wrap gap-4 items-center">
            {/* Date Range Picker */}
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-500" />
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    id="date"
                    variant="outline"
                    className={cn(
                      "w-[240px] justify-start text-left font-normal",
                      !date && "text-muted-foreground"
                    )}
                  >
                    {date?.from ? (
                      date.to ? (
                        <>
                          {format(date.from, "dd/MM/yyyy")} -{" "}
                          {format(date.to, "dd/MM/yyyy")}
                        </>
                      ) : (
                        format(date.from, "dd/MM/yyyy")
                      )
                    ) : (
                      <span>Tarih seçin</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <div className="p-3 border-b">
                    <div className="grid grid-cols-2 gap-2">
                      {predefinedRanges.map((range) => (
                        <Button
                          key={range.days}
                          variant="ghost"
                          size="sm"
                          onClick={() => handlePredefinedRange(range.days)}
                          className="justify-start"
                        >
                          {range.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <CalendarComponent
                    initialFocus
                    mode="range"
                    defaultMonth={date?.from}
                    selected={date}
                    onSelect={handleDateSelect}
                    numberOfMonths={2}
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Department Filter */}
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <Select 
                value={filters.department || 'Tüm Departmanlar'} 
                onValueChange={handleDepartmentChange}
              >
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Departman" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((dept) => (
                    <SelectItem key={dept} value={dept}>
                      {dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Category Filter */}
            <Select 
              value={filters.category || 'Tüm Kategoriler'} 
              onValueChange={handleCategoryChange}
            >
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Kategori" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Region Filter */}
            <Select 
              value={filters.region || 'Tüm Bölgeler'} 
              onValueChange={handleRegionChange}
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Bölge" />
              </SelectTrigger>
              <SelectContent>
                {regions.map((region) => (
                  <SelectItem key={region} value={region}>
                    {region}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Export Buttons */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExport('pdf')}
              disabled={isExporting}
            >
              <Download className="h-4 w-4 mr-2" />
              PDF
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExport('excel')}
              disabled={isExporting}
            >
              <Download className="h-4 w-4 mr-2" />
              Excel
            </Button>
          </div>
        </div>

        {/* Active Filters Display */}
        {(filters.department || filters.category || filters.region) && (
          <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t">
            <span className="text-sm text-gray-500">Aktif Filtreler:</span>
            {filters.department && (
              <Badge variant="secondary" className="flex items-center gap-1">
                {filters.department}
                <button
                  onClick={() => handleDepartmentChange('Tüm Departmanlar')}
                  className="ml-1 hover:bg-gray-300 rounded-full p-0.5"
                >
                  ×
                </button>
              </Badge>
            )}
            {filters.category && (
              <Badge variant="secondary" className="flex items-center gap-1">
                {filters.category}
                <button
                  onClick={() => handleCategoryChange('Tüm Kategoriler')}
                  className="ml-1 hover:bg-gray-300 rounded-full p-0.5"
                >
                  ×
                </button>
              </Badge>
            )}
            {filters.region && (
              <Badge variant="secondary" className="flex items-center gap-1">
                {filters.region}
                <button
                  onClick={() => handleRegionChange('Tüm Bölgeler')}
                  className="ml-1 hover:bg-gray-300 rounded-full p-0.5"
                >
                  ×
                </button>
              </Badge>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}