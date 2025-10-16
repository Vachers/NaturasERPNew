"use client"

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  ShoppingCart, 
  TrendingUp, 
  Users, 
  Package,
  Star,
  MapPin,
  Filter,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { 
  SalesData, 
  ProductPerformance, 
  CustomerSegment, 
  RegionalSalesData 
} from '@/types/analytics';
import { cn } from '@/lib/utils';

interface SalesSectionProps {
  performance: SalesData[];
  products: ProductPerformance[];
  segments: CustomerSegment[];
  regions: RegionalSalesData[];
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat('tr-TR').format(value);
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 border rounded-lg shadow-lg">
        <p className="font-medium text-gray-900 mb-2">{label}</p>
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center gap-2 text-sm">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-gray-600">{entry.name}:</span>
            <span className="font-medium text-gray-900">
              {typeof entry.value === 'number' && entry.value > 1000
                ? formatCurrency(entry.value)
                : entry.value}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
}

export function SalesSection({ performance, products, segments, regions }: SalesSectionProps) {
  const [activeTab, setActiveTab] = useState('performance');
  const [sortBy, setSortBy] = useState<'revenue' | 'growth' | 'margin'>('revenue');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Calculate summary metrics
  const totalSales = performance.reduce((sum, item) => sum + item.totalSales, 0);
  const totalUnits = performance.reduce((sum, item) => sum + item.units, 0);
  const avgOrderValue = totalSales / totalUnits;
  
  const currentMonth = performance[performance.length - 1];
  const previousMonth = performance[performance.length - 2];
  const salesGrowth = previousMonth ? 
    ((currentMonth.totalSales - previousMonth.totalSales) / previousMonth.totalSales) * 100 : 0;

  // Prepare chart data
  const salesPerformanceData = performance.map(item => ({
    period: item.period,
    satislar: item.totalSales / 1000000, // Convert to millions
    birimler: item.units,
    avgOrder: item.averageOrderValue,
    donusum: item.conversion
  }));

  // Sort products
  const sortedProducts = [...products].sort((a, b) => {
    const aValue = a[sortBy];
    const bValue = b[sortBy];
    
    if (sortOrder === 'desc') {
      return bValue - aValue;
    } else {
      return aValue - bValue;
    }
  });

  // Top performing products
  const topProducts = products.slice(0, 5);

  // Segment colors
  const segmentColors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

  // Regional sales data for scatter plot
  const regionalScatterData = regions.map(region => ({
    region: region.region,
    satislar: region.sales / 1000000,
    musteriler: region.customers,
    buyume: region.growth
  }));

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
      className="space-y-6"
    >
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-1 flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-green-600" />
            Satış Analytics
          </h2>
          <p className="text-sm text-gray-600">
            Satış performansı, ürün analizi ve müşteri segmentasyonu
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-green-700 bg-green-50">
            Büyüme: {salesGrowth.toFixed(1)}%
          </Badge>
          <Badge variant="outline" className="text-blue-700 bg-blue-50">
            Ortalama Sipariş: {formatCurrency(avgOrderValue)}
          </Badge>
        </div>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">Toplam Satış</p>
                <p className="text-2xl font-bold text-green-900">
                  {formatCurrency(totalSales)}
                </p>
              </div>
              <ShoppingCart className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">Toplam Birim</p>
                <p className="text-2xl font-bold text-blue-900">
                  {formatNumber(totalUnits)}
                </p>
              </div>
              <Package className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Ortalama Sipariş</p>
                <p className="text-2xl font-bold text-purple-900">
                  {formatCurrency(avgOrderValue)}
                </p>
              </div>
              <Star className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600 font-medium">Büyüme Oranı</p>
                <p className="text-2xl font-bold text-orange-900">
                  {salesGrowth.toFixed(1)}%
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Charts */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="performance">Performans</TabsTrigger>
          <TabsTrigger value="products">Ürün Analizi</TabsTrigger>
          <TabsTrigger value="segments">Müşteri Segmentleri</TabsTrigger>
          <TabsTrigger value="regions">Bölgesel Satışlar</TabsTrigger>
        </TabsList>

        <TabsContent value="performance" className="mt-6">
          <div className="grid gap-6">
            {/* Sales Performance Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  Satış Performans Trendi
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <AreaChart data={salesPerformanceData}>
                    <defs>
                      <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="period" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `₺${value}M`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="satislar"
                      stroke="#10b981"
                      fillOpacity={1}
                      fill="url(#colorSales)"
                      name="Satışlar (₺M)"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="donusum" 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      name="Dönüşüm Oranı (%)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Units vs Average Order Value */}
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Satış Birimleri</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={salesPerformanceData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="period" axisLine={false} tickLine={false} />
                      <YAxis axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="birimler" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Birimler" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Ortalama Sipariş Değeri</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={salesPerformanceData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="period" axisLine={false} tickLine={false} />
                      <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `₺${value}`} />
                      <Tooltip content={<CustomTooltip />} />
                      <Line 
                        type="monotone" 
                        dataKey="avgOrder" 
                        stroke="#8b5cf6" 
                        strokeWidth={3}
                        name="Ortalama Sipariş (₺)"
                        dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="products" className="mt-6">
          <div className="space-y-6">
            {/* Product Performance Table */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5 text-blue-600" />
                    Ürün Performansı
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">Sırala:</span>
                    <Button
                      variant={sortBy === 'revenue' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setSortBy('revenue')}
                    >
                      Gelir
                    </Button>
                    <Button
                      variant={sortBy === 'growth' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setSortBy('growth')}
                    >
                      Büyüme
                    </Button>
                    <Button
                      variant={sortBy === 'margin' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setSortBy('margin')}
                    >
                      Marj
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                    >
                      {sortOrder === 'asc' ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ürün Adı</TableHead>
                      <TableHead>Kategori</TableHead>
                      <TableHead className="text-right">Toplam Gelir</TableHead>
                      <TableHead className="text-right">Satılan Birim</TableHead>
                      <TableHead className="text-right">Ortalama Fiyat</TableHead>
                      <TableHead className="text-right">Marj (%)</TableHead>
                      <TableHead className="text-right">Büyüme (%)</TableHead>
                      <TableHead className="text-right">Stok</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedProducts.slice(0, 10).map((product) => (
                      <TableRow key={product.id}>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{product.category}</Badge>
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(product.totalRevenue)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatNumber(product.unitsSold)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(product.averagePrice)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant={product.margin > 20 ? 'default' : 'secondary'}>
                            {product.margin.toFixed(1)}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className={cn(
                            "flex items-center justify-end gap-1",
                            product.growth > 0 ? "text-green-600" : "text-red-600"
                          )}>
                            {product.growth > 0 ? 
                              <ArrowUp className="h-3 w-3" /> : 
                              <ArrowDown className="h-3 w-3" />
                            }
                            {Math.abs(product.growth).toFixed(1)}%
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant={product.stock < 50 ? 'destructive' : 'outline'}>
                            {product.stock}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="segments" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Customer Segments Pie Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-purple-600" />
                  Müşteri Segmentleri
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={segments}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      innerRadius={40}
                      paddingAngle={5}
                      dataKey="revenue"
                      nameKey="segment"
                    >
                      {segments.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={segmentColors[index % segmentColors.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatCurrency(value)} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Segment Metrics Table */}
            <Card>
              <CardHeader>
                <CardTitle>Segment Metrikleri</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {segments.map((segment, index) => (
                    <div key={segment.segment} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: segmentColors[index % segmentColors.length] }}
                        />
                        <div>
                          <p className="font-medium text-gray-900">{segment.segment}</p>
                          <p className="text-sm text-gray-600">{segment.customers} müşteri</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-gray-900">
                          {formatCurrency(segment.revenue)}
                        </p>
                        <p className="text-sm text-gray-600">
                          Ort: {formatCurrency(segment.averageOrderValue)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="regions" className="mt-6">
          <div className="grid gap-6">
            {/* Regional Sales Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-orange-600" />
                  Bölgesel Satış Performansı
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={regions}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="region" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `₺${(value/1000000).toFixed(1)}M`} />
                    <Tooltip 
                      formatter={(value: number) => [formatCurrency(value), 'Satışlar']}
                      labelFormatter={(label) => `Bölge: ${label}`}
                    />
                    <Bar dataKey="sales" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Regional Performance Table */}
            <Card>
              <CardHeader>
                <CardTitle>Bölgesel Detaylar</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Bölge</TableHead>
                      <TableHead className="text-right">Satışlar</TableHead>
                      <TableHead className="text-right">Müşteriler</TableHead>
                      <TableHead className="text-right">Büyüme (%)</TableHead>
                      <TableHead className="text-right">Müşteri Başı Ortalama</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {regions
                      .sort((a, b) => b.sales - a.sales)
                      .map((region) => (
                        <TableRow key={region.region}>
                          <TableCell className="font-medium">{region.region}</TableCell>
                          <TableCell className="text-right font-medium">
                            {formatCurrency(region.sales)}
                          </TableCell>
                          <TableCell className="text-right">{region.customers}</TableCell>
                          <TableCell className="text-right">
                            <div className={cn(
                              "flex items-center justify-end gap-1",
                              region.growth > 0 ? "text-green-600" : "text-red-600"
                            )}>
                              {region.growth > 0 ? 
                                <ArrowUp className="h-3 w-3" /> : 
                                <ArrowDown className="h-3 w-3" />
                              }
                              {Math.abs(region.growth).toFixed(1)}%
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(region.sales / region.customers)}
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}