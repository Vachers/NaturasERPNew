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
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  BarChart3,
  PieChart as PieChartIcon,
  Activity
} from 'lucide-react';
import { FinancialData, CashFlowData, ProfitMarginData } from '@/types/analytics';
import { cn } from '@/lib/utils';

interface FinancialSectionProps {
  data: FinancialData[];
  cashFlow: CashFlowData[];
  margins: ProfitMarginData[];
}

const colors = {
  revenue: '#3b82f6',
  expenses: '#ef4444', 
  netProfit: '#10b981',
  grossProfit: '#8b5cf6',
  operatingExpenses: '#f59e0b',
  operatingCashFlow: '#06b6d4',
  investingCashFlow: '#f97316',
  financingCashFlow: '#84cc16',
  netCashFlow: '#6366f1'
};

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
  formatter?: (value: number, name: string) => [string, string];
}

function CustomTooltip({ active, payload, label, formatter }: CustomTooltipProps) {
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
              {formatter ? formatter(entry.value, entry.name)[0] : entry.value}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
}

export function FinancialSection({ data, cashFlow, margins }: FinancialSectionProps) {
  const [activeTab, setActiveTab] = useState('overview');

  // Calculate summary metrics
  const totalRevenue = data.reduce((sum, item) => sum + item.revenue, 0);
  const totalExpenses = data.reduce((sum, item) => sum + item.expenses, 0);
  const totalProfit = totalRevenue - totalExpenses;
  const profitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

  const currentMonth = data[data.length - 1];
  const previousMonth = data[data.length - 2];
  const revenueGrowth = previousMonth ? 
    ((currentMonth.revenue - previousMonth.revenue) / previousMonth.revenue) * 100 : 0;

  // Prepare chart data
  const revenueVsExpensesData = data.map(item => ({
    period: item.period,
    gelir: item.revenue / 1000000, // Convert to millions
    gider: item.expenses / 1000000,
    netKar: item.netProfit / 1000000
  }));

  const profitAnalysisData = data.map(item => ({
    period: item.period,
    brutKar: item.grossProfit / 1000000,
    netKar: item.netProfit / 1000000,
    operasyonelGider: item.operatingExpenses / 1000000
  }));

  const cashFlowData = cashFlow.map(item => ({
    period: item.period,
    operasyonel: item.operatingCashFlow / 1000000,
    yatirim: item.investingCashFlow / 1000000,
    finansman: item.financingCashFlow / 1000000,
    net: item.netCashFlow / 1000000
  }));

  const marginTrendsData = margins.map(item => ({
    period: item.period,
    brutMarj: item.grossMargin,
    operasyonelMarj: item.operatingMargin,
    netMarj: item.netMargin
  }));

  // Pie chart data for expense breakdown
  const expenseBreakdown = [
    { name: 'Mal Maliyeti', value: currentMonth.costOfGoods / 1000000, color: '#ef4444' },
    { name: 'Operasyonel Giderler', value: currentMonth.operatingExpenses / 1000000, color: '#f59e0b' }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.5 }}
      className="space-y-6"
    >
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-1 flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-blue-600" />
            Finansal Analytics
          </h2>
          <p className="text-sm text-gray-600">
            Gelir, gider ve karlılık analizleri
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-green-700 bg-green-50">
            Kar Marjı: {formatPercentage(profitMargin)}
          </Badge>
          <Badge variant="outline" className="text-blue-700 bg-blue-50">
            Büyüme: {formatPercentage(revenueGrowth)}
          </Badge>
        </div>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">Toplam Gelir</p>
                <p className="text-2xl font-bold text-blue-900">
                  {formatCurrency(totalRevenue)}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600 font-medium">Toplam Gider</p>
                <p className="text-2xl font-bold text-red-900">
                  {formatCurrency(totalExpenses)}
                </p>
              </div>
              <TrendingDown className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">Net Kar</p>
                <p className="text-2xl font-bold text-green-900">
                  {formatCurrency(totalProfit)}
                </p>
              </div>
              <BarChart3 className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Kar Marjı</p>
                <p className="text-2xl font-bold text-purple-900">
                  {formatPercentage(profitMargin)}
                </p>
              </div>
              <Activity className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Charts */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Genel Bakış</TabsTrigger>
          <TabsTrigger value="profit">Kar Analizi</TabsTrigger>
          <TabsTrigger value="cashflow">Nakit Akışı</TabsTrigger>
          <TabsTrigger value="margins">Kar Marjları</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Revenue vs Expenses Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-blue-600" />
                  Gelir vs Gider Analizi
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <ComposedChart data={revenueVsExpensesData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis 
                      dataKey="period" 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => `₺${value}M`}
                    />
                    <Tooltip 
                      content={<CustomTooltip formatter={(value, name) => [`₺${value.toFixed(1)}M`, name]} />}
                    />
                    <Legend />
                    <Bar dataKey="gelir" fill={colors.revenue} name="Gelir" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="gider" fill={colors.expenses} name="Gider" radius={[4, 4, 0, 0]} />
                    <Line type="monotone" dataKey="netKar" stroke={colors.netProfit} strokeWidth={3} name="Net Kar" />
                  </ComposedChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Expense Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChartIcon className="h-5 w-5 text-purple-600" />
                  Gider Dağılımı
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={expenseBreakdown}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      innerRadius={40}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {expenseBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => `₺${value.toFixed(1)}M`} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="profit" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Kar Analizi - Detaylı Görünüm</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <AreaChart data={profitAnalysisData}>
                  <defs>
                    <linearGradient id="colorBrutKar" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={colors.grossProfit} stopOpacity={0.8}/>
                      <stop offset="95%" stopColor={colors.grossProfit} stopOpacity={0.1}/>
                    </linearGradient>
                    <linearGradient id="colorNetKar" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={colors.netProfit} stopOpacity={0.8}/>
                      <stop offset="95%" stopColor={colors.netProfit} stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="period" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `₺${value}M`} />
                  <Tooltip content={<CustomTooltip formatter={(value, name) => [`₺${value.toFixed(1)}M`, name]} />} />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="brutKar"
                    stackId="1"
                    stroke={colors.grossProfit}
                    fill="url(#colorBrutKar)"
                    name="Brüt Kar"
                  />
                  <Area
                    type="monotone"
                    dataKey="netKar"
                    stackId="2"
                    stroke={colors.netProfit}
                    fill="url(#colorNetKar)"
                    name="Net Kar"
                  />
                  <Bar dataKey="operasyonelGider" fill={colors.operatingExpenses} name="Operasyonel Gider" opacity={0.7} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cashflow" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Nakit Akışı Analizi</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={cashFlowData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="period" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `₺${value}M`} />
                  <Tooltip content={<CustomTooltip formatter={(value, name) => [`₺${value.toFixed(1)}M`, name]} />} />
                  <Legend />
                  <Bar dataKey="operasyonel" fill={colors.operatingCashFlow} name="Operasyonel" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="yatirim" fill={colors.investingCashFlow} name="Yatırım" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="finansman" fill={colors.financingCashFlow} name="Finansman" radius={[2, 2, 0, 0]} />
                  <Line type="monotone" dataKey="net" stroke={colors.netCashFlow} strokeWidth={3} name="Net Nakit Akışı" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="margins" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Kar Marjı Trendleri</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={marginTrendsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="period" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `${value}%`} />
                  <Tooltip content={<CustomTooltip formatter={(value, name) => [`${value.toFixed(1)}%`, name]} />} />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="brutMarj" 
                    stroke={colors.grossProfit} 
                    strokeWidth={3} 
                    name="Brüt Marj"
                    dot={{ fill: colors.grossProfit, strokeWidth: 2, r: 4 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="operasyonelMarj" 
                    stroke={colors.operatingExpenses} 
                    strokeWidth={3} 
                    name="Operasyonel Marj"
                    dot={{ fill: colors.operatingExpenses, strokeWidth: 2, r: 4 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="netMarj" 
                    stroke={colors.netProfit} 
                    strokeWidth={3} 
                    name="Net Marj"
                    dot={{ fill: colors.netProfit, strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}