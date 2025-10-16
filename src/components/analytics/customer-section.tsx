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
  ComposedChart,
  FunnelChart,
  Funnel,
  LabelList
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
  Users, 
  Heart, 
  UserPlus, 
  UserMinus,
  Star,
  TrendingUp,
  TrendingDown,
  Award,
  Target,
  Smile,
  Frown,
  Meh
} from 'lucide-react';
import { 
  CustomerMetrics,
  CustomerLifetimeValue,
  ChurnAnalysis,
  CustomerSatisfactionData
} from '@/types/analytics';
import { cn } from '@/lib/utils';

interface CustomerSectionProps {
  metrics: CustomerMetrics;
  ltv: CustomerLifetimeValue[];
  churn: ChurnAnalysis[];
  satisfaction: CustomerSatisfactionData[];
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
              {entry.name?.includes('LTV') || entry.name?.includes('Gelir') 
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

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: number;
  icon: any;
  color: string;
  format?: 'currency' | 'number' | 'percentage';
}

function MetricCard({ title, value, change, icon: Icon, color, format = 'number' }: MetricCardProps) {
  const formatValue = (val: string | number) => {
    if (typeof val === 'string') return val;
    
    switch (format) {
      case 'currency':
        return formatCurrency(val);
      case 'percentage':
        return `${val.toFixed(1)}%`;
      case 'number':
      default:
        return formatNumber(val);
    }
  };

  return (
    <Card className={cn(`bg-gradient-to-br border-2`, 
      color === 'blue' && 'from-blue-50 to-blue-100 border-blue-200',
      color === 'green' && 'from-green-50 to-green-100 border-green-200',
      color === 'purple' && 'from-purple-50 to-purple-100 border-purple-200',
      color === 'orange' && 'from-orange-50 to-orange-100 border-orange-200',
      color === 'red' && 'from-red-50 to-red-100 border-red-200',
      color === 'indigo' && 'from-indigo-50 to-indigo-100 border-indigo-200'
    )}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className={cn("text-sm font-medium mb-1",
              color === 'blue' && 'text-blue-600',
              color === 'green' && 'text-green-600',
              color === 'purple' && 'text-purple-600',
              color === 'orange' && 'text-orange-600',
              color === 'red' && 'text-red-600',
              color === 'indigo' && 'text-indigo-600'
            )}>
              {title}
            </p>
            <p className={cn("text-2xl font-bold",
              color === 'blue' && 'text-blue-900',
              color === 'green' && 'text-green-900',
              color === 'purple' && 'text-purple-900',
              color === 'orange' && 'text-orange-900',
              color === 'red' && 'text-red-900',
              color === 'indigo' && 'text-indigo-900'
            )}>
              {formatValue(value)}
            </p>
            {change !== undefined && (
              <div className="flex items-center gap-1 mt-1">
                {change > 0 ? (
                  <TrendingUp className="h-3 w-3 text-green-600" />
                ) : (
                  <TrendingDown className="h-3 w-3 text-red-600" />
                )}
                <span className={cn("text-xs font-medium",
                  change > 0 ? 'text-green-600' : 'text-red-600'
                )}>
                  {Math.abs(change).toFixed(1)}%
                </span>
              </div>
            )}
          </div>
          <Icon className={cn("h-8 w-8",
            color === 'blue' && 'text-blue-600',
            color === 'green' && 'text-green-600',
            color === 'purple' && 'text-purple-600',
            color === 'orange' && 'text-orange-600',
            color === 'red' && 'text-red-600',
            color === 'indigo' && 'text-indigo-600'
          )} />
        </div>
      </CardContent>
    </Card>
  );
}

export function CustomerSection({ metrics, ltv, churn, satisfaction }: CustomerSectionProps) {
  const [activeTab, setActiveTab] = useState('overview');

  // Prepare chart data
  const churnTrendData = churn.map(item => ({
    period: item.period,
    yeniMusteri: item.newCustomers,
    ayrilanMusteri: item.churnedCustomers,
    netBuyume: item.netGrowth,
    churnOrani: item.churnRate,
    tutmaOrani: item.retentionRate
  }));

  const satisfactionTrendData = satisfaction.map(item => ({
    period: item.period,
    nps: item.nps,
    csat: item.csat,
    ces: item.ces,
    yanitSayisi: item.responses
  }));

  // LTV segments with colors
  const ltvColors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];
  const ltvSegments = ltv.map((segment, index) => ({
    ...segment,
    color: ltvColors[index % ltvColors.length]
  }));

  // Customer funnel data
  const customerFunnel = [
    { name: 'Potansiyel Müşteriler', value: 10000, fill: '#e5e7eb' },
    { name: 'İlgi Gösterenler', value: 5000, fill: '#d1d5db' },
    { name: 'Teklif Alanlar', value: 2500, fill: '#9ca3af' },
    { name: 'Aktif Müşteriler', value: metrics.activeCustomers, fill: '#6b7280' },
    { name: 'Sadık Müşteriler', value: Math.floor(metrics.activeCustomers * 0.3), fill: '#374151' }
  ];

  // Customer health score calculation
  const healthScore = (
    (metrics.retentionRate * 0.4) + 
    (metrics.satisfactionScore * 20 * 0.3) + 
    ((100 - metrics.churnRate) * 0.3)
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.5 }}
      className="space-y-6"
    >
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-1 flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-600" />
            Müşteri Analytics
          </h2>
          <p className="text-sm text-gray-600">
            Müşteri yaşam değeri, churn analizi ve memnuniyet skorları
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-blue-700 bg-blue-50">
            Müşteri Sağlığı: {healthScore.toFixed(0)}%
          </Badge>
          <Badge variant="outline" className="text-green-700 bg-green-50">
            Tutma: {metrics.retentionRate.toFixed(1)}%
          </Badge>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <MetricCard
          title="Toplam Müşteri"
          value={metrics.totalCustomers}
          icon={Users}
          color="blue"
          format="number"
        />
        <MetricCard
          title="Yeni Müşteri"
          value={metrics.newCustomers}
          change={15.2}
          icon={UserPlus}
          color="green"
          format="number"
        />
        <MetricCard
          title="Aktif Müşteri"
          value={metrics.activeCustomers}
          icon={Heart}
          color="purple"
          format="number"
        />
        <MetricCard
          title="Churn Oranı"
          value={metrics.churnRate}
          change={-2.1}
          icon={UserMinus}
          color="red"
          format="percentage"
        />
        <MetricCard
          title="Yaşam Değeri"
          value={metrics.lifetimeValue}
          change={8.5}
          icon={Award}
          color="orange"
          format="currency"
        />
        <MetricCard
          title="Memnuniyet"
          value={metrics.satisfactionScore}
          change={3.2}
          icon={Star}
          color="indigo"
          format="number"
        />
      </div>

      {/* Customer Health Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-blue-600" />
            Müşteri Sağlık Durumu
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="text-center">
              <div className="relative w-32 h-32 mx-auto mb-4">
                <div className="absolute inset-0 rounded-full border-8 border-gray-200"></div>
                <div 
                  className="absolute inset-0 rounded-full border-8 border-blue-500"
                  style={{
                    clipPath: `polygon(50% 50%, 50% 0%, ${50 + (metrics.retentionRate/100) * 50}% 0%, 100% 100%, 0% 100%)`
                  }}
                ></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">{metrics.retentionRate.toFixed(0)}%</p>
                    <p className="text-xs text-gray-600">Tutma</p>
                  </div>
                </div>
              </div>
              <h3 className="font-medium text-gray-900">Müşteri Tutma</h3>
            </div>

            <div className="text-center">
              <div className="relative w-32 h-32 mx-auto mb-4">
                <div className="absolute inset-0 rounded-full border-8 border-gray-200"></div>
                <div 
                  className="absolute inset-0 rounded-full border-8 border-green-500"
                  style={{
                    clipPath: `polygon(50% 50%, 50% 0%, ${50 + (metrics.satisfactionScore/5) * 100 / 2}% 0%, 100% 100%, 0% 100%)`
                  }}
                ></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">{metrics.satisfactionScore.toFixed(1)}</p>
                    <p className="text-xs text-gray-600">/ 5.0</p>
                  </div>
                </div>
              </div>
              <h3 className="font-medium text-gray-900">Memnuniyet Skoru</h3>
            </div>

            <div className="text-center">
              <div className="relative w-32 h-32 mx-auto mb-4">
                <div className="absolute inset-0 rounded-full border-8 border-gray-200"></div>
                <div 
                  className="absolute inset-0 rounded-full border-8 border-orange-500"
                  style={{
                    clipPath: `polygon(50% 50%, 50% 0%, ${50 + ((100-metrics.churnRate)/100) * 50}% 0%, 100% 100%, 0% 100%)`
                  }}
                ></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">{(100-metrics.churnRate).toFixed(0)}%</p>
                    <p className="text-xs text-gray-600">Sağlık</p>
                  </div>
                </div>
              </div>
              <h3 className="font-medium text-gray-900">Müşteri Sağlığı</h3>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Charts */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Genel Bakış</TabsTrigger>
          <TabsTrigger value="ltv">Yaşam Değeri</TabsTrigger>
          <TabsTrigger value="churn">Churn Analizi</TabsTrigger>
          <TabsTrigger value="satisfaction">Memnuniyet</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Customer Funnel */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-purple-600" />
                  Müşteri Hunisi
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <FunnelChart>
                    <Funnel
                      dataKey="value"
                      data={customerFunnel}
                      isAnimationActive
                    >
                      <LabelList position="center" fill="#fff" stroke="none" />
                    </Funnel>
                    <Tooltip formatter={(value: number) => formatNumber(value)} />
                  </FunnelChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Customer Acquisition Cost vs LTV */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-orange-600" />
                  CAC vs LTV
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg">
                    <div>
                      <h4 className="font-medium text-orange-900">Müşteri Edinme Maliyeti</h4>
                      <p className="text-2xl font-bold text-orange-800">
                        {formatCurrency(metrics.acquisitionCost)}
                      </p>
                    </div>
                    <UserPlus className="h-8 w-8 text-orange-600" />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                    <div>
                      <h4 className="font-medium text-green-900">Yaşam Boyu Değer</h4>
                      <p className="text-2xl font-bold text-green-800">
                        {formatCurrency(metrics.lifetimeValue)}
                      </p>
                    </div>
                    <Heart className="h-8 w-8 text-green-600" />
                  </div>

                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-blue-900">LTV/CAC Oranı</h4>
                      <Badge variant="outline" className="text-blue-700 bg-blue-100">
                        {(metrics.lifetimeValue / metrics.acquisitionCost).toFixed(1)}x
                      </Badge>
                    </div>
                    <Progress 
                      value={Math.min((metrics.lifetimeValue / metrics.acquisitionCost) * 20, 100)} 
                      className="h-3"
                    />
                    <p className="text-xs text-blue-700 mt-2">
                      Hedef: 3x ve üzeri (Sağlıklı oran)
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="ltv" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* LTV by Segment Pie Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-purple-600" />
                  Segmente Göre LTV
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={ltvSegments}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      innerRadius={40}
                      paddingAngle={5}
                      dataKey="averageLTV"
                      nameKey="segment"
                    >
                      {ltvSegments.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatCurrency(value)} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* LTV Segment Details */}
            <Card>
              <CardHeader>
                <CardTitle>Segment Detayları</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {ltvSegments.map((segment, index) => (
                    <div key={segment.segment} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: segment.color }}
                        />
                        <div>
                          <p className="font-medium text-gray-900">{segment.segment}</p>
                          <p className="text-sm text-gray-600">{formatNumber(segment.customers)} müşteri</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-gray-900">
                          {formatCurrency(segment.averageLTV)}
                        </p>
                        <p className="text-sm text-gray-600">
                          Toplam: {formatCurrency(segment.revenue)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="churn" className="mt-6">
          <div className="space-y-6">
            {/* Churn Trend Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserMinus className="h-5 w-5 text-red-600" />
                  Churn Trendi ve Müşteri Akışı
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <ComposedChart data={churnTrendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="period" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar dataKey="yeniMusteri" fill="#10b981" name="Yeni Müşteri" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="ayrilanMusteri" fill="#ef4444" name="Ayrılan Müşteri" radius={[4, 4, 0, 0]} />
                    <Line type="monotone" dataKey="churnOrani" stroke="#f59e0b" strokeWidth={3} name="Churn Oranı (%)" />
                    <Line type="monotone" dataKey="tutmaOrani" stroke="#3b82f6" strokeWidth={3} name="Tutma Oranı (%)" />
                  </ComposedChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Churn Metrics */}
            <div className="grid gap-4 md:grid-cols-3">
              <Card className="bg-red-50 border-red-200">
                <CardContent className="p-4 text-center">
                  <UserMinus className="h-8 w-8 text-red-600 mx-auto mb-2" />
                  <p className="text-sm text-red-600 font-medium">Ortalama Churn</p>
                  <p className="text-2xl font-bold text-red-900">
                    {(churn.reduce((sum, item) => sum + item.churnRate, 0) / churn.length).toFixed(1)}%
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-green-50 border-green-200">
                <CardContent className="p-4 text-center">
                  <Heart className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <p className="text-sm text-green-600 font-medium">Ortalama Tutma</p>
                  <p className="text-2xl font-bold text-green-900">
                    {(churn.reduce((sum, item) => sum + item.retentionRate, 0) / churn.length).toFixed(1)}%
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="p-4 text-center">
                  <TrendingUp className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <p className="text-sm text-blue-600 font-medium">Net Büyüme</p>
                  <p className="text-2xl font-bold text-blue-900">
                    +{churn.reduce((sum, item) => sum + item.netGrowth, 0)}
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="satisfaction" className="mt-6">
          <div className="grid gap-6">
            {/* Satisfaction Trends */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-yellow-600" />
                  Memnuniyet Skorları Trendi
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={satisfactionTrendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="period" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="nps" 
                      stroke="#3b82f6" 
                      strokeWidth={3}
                      name="NPS Skoru"
                      dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="csat" 
                      stroke="#10b981" 
                      strokeWidth={3}
                      name="CSAT Skoru"
                      dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="ces" 
                      stroke="#f59e0b" 
                      strokeWidth={3}
                      name="CES Skoru"
                      dot={{ fill: '#f59e0b', strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Satisfaction Metrics */}
            <div className="grid gap-4 md:grid-cols-3">
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-blue-600 font-medium">Net Promoter Score</p>
                      <p className="text-3xl font-bold text-blue-900">
                        {satisfaction[satisfaction.length - 1]?.nps || 0}
                      </p>
                      <p className="text-xs text-blue-700">Mükemmel: 70+</p>
                    </div>
                    <Smile className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-green-50 border-green-200">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-green-600 font-medium">Customer Satisfaction</p>
                      <p className="text-3xl font-bold text-green-900">
                        {satisfaction[satisfaction.length - 1]?.csat.toFixed(1) || 0}
                      </p>
                      <p className="text-xs text-green-700">/ 5.0</p>
                    </div>
                    <Star className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-orange-50 border-orange-200">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-orange-600 font-medium">Customer Effort Score</p>
                      <p className="text-3xl font-bold text-orange-900">
                        {satisfaction[satisfaction.length - 1]?.ces.toFixed(1) || 0}
                      </p>
                      <p className="text-xs text-orange-700">Düşük daha iyi</p>
                    </div>
                    <Meh className="h-8 w-8 text-orange-600" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}