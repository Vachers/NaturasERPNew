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
  ComposedChart,
  RadialBarChart,
  RadialBar,
  Cell
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  Settings, 
  Package, 
  Truck, 
  CheckCircle,
  AlertTriangle,
  Factory,
  BarChart3,
  TrendingUp,
  Clock,
  Target,
  Zap
} from 'lucide-react';
import { 
  OperationalMetrics,
  InventoryData,
  ProductionData,
  DeliveryMetrics
} from '@/types/analytics';
import { cn } from '@/lib/utils';

interface OperationalSectionProps {
  metrics: OperationalMetrics;
  inventory: InventoryData[];
  production: ProductionData[];
  delivery: DeliveryMetrics[];
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat('tr-TR').format(value);
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

interface GaugeChartProps {
  value: number;
  max: number;
  title: string;
  color: string;
  unit?: string;
}

function GaugeChart({ value, max, title, color, unit = '%' }: GaugeChartProps) {
  const percentage = Math.min((value / max) * 100, 100);
  
  const data = [
    { name: 'Value', value: percentage, fill: color },
    { name: 'Remaining', value: 100 - percentage, fill: '#f3f4f6' }
  ];

  return (
    <div className="text-center">
      <ResponsiveContainer width="100%" height={200}>
        <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="90%" data={data}>
          <RadialBar
            dataKey="value"
            cornerRadius={10}
            fill={color}
          />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="mt-2">
        <h3 className="font-medium text-gray-900">{title}</h3>
        <p className="text-2xl font-bold" style={{ color }}>
          {value.toFixed(1)}{unit}
        </p>
      </div>
    </div>
  );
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
            <span className="font-medium text-gray-900">{entry.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
}

export function OperationalSection({ metrics, inventory, production, delivery }: OperationalSectionProps) {
  const [activeTab, setActiveTab] = useState('overview');

  // Prepare chart data
  const productionEfficiencyData = production.map(item => ({
    period: new Date(item.date).toLocaleDateString('tr-TR', { month: 'short' }),
    planlanan: item.planned,
    gerceklesen: item.actual,
    verimlilik: item.efficiency,
    ariza: item.downtime
  }));

  const deliveryTrendData = delivery.map(item => ({
    period: new Date(item.date).toLocaleDateString('tr-TR', { month: 'short' }),
    zamaninda: item.onTime,
    geciken: item.late,
    memnuniyet: item.customerSatisfaction,
    ortalamaSure: item.averageDeliveryTime
  }));

  // Inventory health calculation
  const healthyInventory = inventory.filter(item => 
    item.currentStock > item.minimumStock && item.currentStock < item.maximumStock
  );
  const lowStock = inventory.filter(item => item.currentStock <= item.minimumStock);
  const overStock = inventory.filter(item => item.currentStock >= item.maximumStock);

  // Performance indicators colors
  const getPerformanceColor = (value: number, thresholds: { good: number; fair: number }) => {
    if (value >= thresholds.good) return 'text-green-600 bg-green-50';
    if (value >= thresholds.fair) return 'text-orange-600 bg-orange-50';
    return 'text-red-600 bg-red-50';
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.5 }}
      className="space-y-6"
    >
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-1 flex items-center gap-2">
            <Settings className="h-5 w-5 text-indigo-600" />
            Operasyonel Analytics
          </h2>
          <p className="text-sm text-gray-600">
            Üretim verimliliği, stok yönetimi ve teslimat performansı
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-indigo-700 bg-indigo-50">
            Üretim: {metrics.productionEfficiency.toFixed(1)}%
          </Badge>
          <Badge variant="outline" className="text-green-700 bg-green-50">
            Teslimat: {metrics.onTimeDelivery.toFixed(1)}%
          </Badge>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card className="text-center">
          <CardContent className="p-4">
            <Package className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Stok Devir Hızı</p>
            <p className="text-xl font-bold text-gray-900">
              {metrics.inventoryTurnover.toFixed(1)}x
            </p>
          </CardContent>
        </Card>

        <Card className="text-center">
          <CardContent className="p-4">
            <Factory className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Üretim Verimliliği</p>
            <p className="text-xl font-bold text-gray-900">
              {metrics.productionEfficiency.toFixed(1)}%
            </p>
          </CardContent>
        </Card>

        <Card className="text-center">
          <CardContent className="p-4">
            <Truck className="h-8 w-8 text-orange-600 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Teslimat Performansı</p>
            <p className="text-xl font-bold text-gray-900">
              {metrics.deliveryPerformance.toFixed(1)}%
            </p>
          </CardContent>
        </Card>

        <Card className="text-center">
          <CardContent className="p-4">
            <CheckCircle className="h-8 w-8 text-purple-600 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Kalite Skoru</p>
            <p className="text-xl font-bold text-gray-900">
              {metrics.qualityScore.toFixed(1)}%
            </p>
          </CardContent>
        </Card>

        <Card className="text-center">
          <CardContent className="p-4">
            <Zap className="h-8 w-8 text-indigo-600 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Kapasite Kullanımı</p>
            <p className="text-xl font-bold text-gray-900">
              {metrics.capacityUtilization.toFixed(1)}%
            </p>
          </CardContent>
        </Card>

        <Card className="text-center">
          <CardContent className="p-4">
            <Clock className="h-8 w-8 text-teal-600 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Zamanında Teslimat</p>
            <p className="text-xl font-bold text-gray-900">
              {metrics.onTimeDelivery.toFixed(1)}%
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Performance Gauges */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-indigo-600" />
            Performans Göstergeleri
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <GaugeChart
              value={metrics.productionEfficiency}
              max={100}
              title="Üretim Verimliliği"
              color="#10b981"
            />
            <GaugeChart
              value={metrics.deliveryPerformance}
              max={100}
              title="Teslimat Performansı"
              color="#3b82f6"
            />
            <GaugeChart
              value={metrics.qualityScore}
              max={100}
              title="Kalite Skoru"
              color="#8b5cf6"
            />
            <GaugeChart
              value={metrics.capacityUtilization}
              max={100}
              title="Kapasite Kullanımı"
              color="#f59e0b"
            />
          </div>
        </CardContent>
      </Card>

      {/* Main Charts */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Genel Bakış</TabsTrigger>
          <TabsTrigger value="production">Üretim</TabsTrigger>
          <TabsTrigger value="inventory">Stok Yönetimi</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Production vs Target */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-blue-600" />
                  Üretim Hedef vs Gerçekleşen
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <ComposedChart data={productionEfficiencyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="period" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar dataKey="planlanan" fill="#94a3b8" name="Planlanan" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="gerceklesen" fill="#3b82f6" name="Gerçekleşen" radius={[4, 4, 0, 0]} />
                    <Line type="monotone" dataKey="verimlilik" stroke="#10b981" strokeWidth={3} name="Verimlilik (%)" />
                  </ComposedChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Delivery Performance */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="h-5 w-5 text-orange-600" />
                  Teslimat Performansı
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={deliveryTrendData}>
                    <defs>
                      <linearGradient id="colorOnTime" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
                      </linearGradient>
                      <linearGradient id="colorLate" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="period" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="zamaninda"
                      stackId="1"
                      stroke="#10b981"
                      fill="url(#colorOnTime)"
                      name="Zamanında"
                    />
                    <Area
                      type="monotone"
                      dataKey="geciken"
                      stackId="1"
                      stroke="#ef4444"
                      fill="url(#colorLate)"
                      name="Geciken"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="production" className="mt-6">
          <div className="space-y-6">
            {/* Production Efficiency Trend */}
            <Card>
              <CardHeader>
                <CardTitle>Üretim Verimlilik Trendi</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={productionEfficiencyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="period" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="verimlilik" 
                      stroke="#10b981" 
                      strokeWidth={3}
                      name="Verimlilik (%)"
                      dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="ariza" 
                      stroke="#ef4444" 
                      strokeWidth={2}
                      name="Arıza Süresi (saat)"
                      dot={{ fill: '#ef4444', strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Production Summary */}
            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <CardContent className="p-4 text-center">
                  <TrendingUp className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Toplam Üretim</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatNumber(production.reduce((sum, item) => sum + item.actual, 0))}
                  </p>
                  <p className="text-xs text-gray-500">birim</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <AlertTriangle className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Toplam Hatalı</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatNumber(production.reduce((sum, item) => sum + item.defects, 0))}
                  </p>
                  <p className="text-xs text-gray-500">birim</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 text-center">
                  <Clock className="h-8 w-8 text-red-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Toplam Arıza</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {production.reduce((sum, item) => sum + item.downtime, 0).toFixed(1)}
                  </p>
                  <p className="text-xs text-gray-500">saat</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="inventory" className="mt-6">
          <div className="space-y-6">
            {/* Inventory Status Overview */}
            <div className="grid gap-4 md:grid-cols-3">
              <Card className="bg-green-50 border-green-200">
                <CardContent className="p-4 text-center">
                  <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <p className="text-sm text-green-600 font-medium">Sağlıklı Stok</p>
                  <p className="text-3xl font-bold text-green-900">{healthyInventory.length}</p>
                  <p className="text-xs text-green-700">kategori</p>
                </CardContent>
              </Card>
              
              <Card className="bg-orange-50 border-orange-200">
                <CardContent className="p-4 text-center">
                  <AlertTriangle className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                  <p className="text-sm text-orange-600 font-medium">Düşük Stok</p>
                  <p className="text-3xl font-bold text-orange-900">{lowStock.length}</p>
                  <p className="text-xs text-orange-700">kategori</p>
                </CardContent>
              </Card>

              <Card className="bg-red-50 border-red-200">
                <CardContent className="p-4 text-center">
                  <Package className="h-8 w-8 text-red-600 mx-auto mb-2" />
                  <p className="text-sm text-red-600 font-medium">Fazla Stok</p>
                  <p className="text-3xl font-bold text-red-900">{overStock.length}</p>
                  <p className="text-xs text-red-700">kategori</p>
                </CardContent>
              </Card>
            </div>

            {/* Inventory Details Table */}
            <Card>
              <CardHeader>
                <CardTitle>Stok Durumu Detayları</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Kategori</TableHead>
                      <TableHead className="text-right">Mevcut Stok</TableHead>
                      <TableHead className="text-right">Min. Stok</TableHead>
                      <TableHead className="text-right">Max. Stok</TableHead>
                      <TableHead className="text-right">Devir Hızı</TableHead>
                      <TableHead className="text-right">Değer</TableHead>
                      <TableHead>Durum</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {inventory.map((item) => {
                      let status = 'healthy';
                      let statusColor = 'bg-green-50 text-green-700';
                      let statusText = 'Sağlıklı';

                      if (item.currentStock <= item.minimumStock) {
                        status = 'low';
                        statusColor = 'bg-orange-50 text-orange-700';
                        statusText = 'Düşük';
                      } else if (item.currentStock >= item.maximumStock) {
                        status = 'high';
                        statusColor = 'bg-red-50 text-red-700';
                        statusText = 'Fazla';
                      }

                      return (
                        <TableRow key={item.category}>
                          <TableCell className="font-medium">{item.category}</TableCell>
                          <TableCell className="text-right">{formatNumber(item.currentStock)}</TableCell>
                          <TableCell className="text-right">{formatNumber(item.minimumStock)}</TableCell>
                          <TableCell className="text-right">{formatNumber(item.maximumStock)}</TableCell>
                          <TableCell className="text-right">{item.turnoverRate.toFixed(1)}x</TableCell>
                          <TableCell className="text-right font-medium">
                            {formatCurrency(item.value)}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={statusColor}>
                              {statusText}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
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