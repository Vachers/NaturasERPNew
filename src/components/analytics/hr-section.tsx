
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
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ScatterChart,
  Scatter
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
  UserPlus, 
  UserMinus, 
  GraduationCap,
  DollarSign,
  Star,
  TrendingUp,
  TrendingDown,
  Award,
  Target,
  BookOpen,
  Calendar,
  Clock,
  AlertTriangle
} from 'lucide-react';
import { 
  HRMetrics,
  EmployeePerformance,
  DepartmentMetrics,
  TrainingData,
  SalaryAnalysis
} from '@/types/analytics';
import { cn } from '@/lib/utils';

interface HRSectionProps {
  metrics: HRMetrics;
  performance: EmployeePerformance[];
  departments: DepartmentMetrics[];
  training: TrainingData[];
  salary: SalaryAnalysis[];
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
              {entry.name?.includes('Maaş') || entry.name?.includes('Bütçe')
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
  format?: 'currency' | 'number' | 'percentage' | 'hours';
}

function MetricCard({ title, value, change, icon: Icon, color, format = 'number' }: MetricCardProps) {
  const formatValue = (val: string | number) => {
    if (typeof val === 'string') return val;
    
    switch (format) {
      case 'currency':
        return formatCurrency(val);
      case 'percentage':
        return `${val.toFixed(1)}%`;
      case 'hours':
        return `${val} saat`;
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

export function HRSection({ metrics, performance, departments, training, salary }: HRSectionProps) {
  const [activeTab, setActiveTab] = useState('overview');

  // Prepare chart data
  const departmentChartData = departments.map(dept => ({
    department: dept.department,
    personel: dept.employees,
    performans: dept.averagePerformance,
    maas: dept.averageSalary / 1000, // Convert to thousands
    butce: dept.budget / 1000000, // Convert to millions
    turnover: dept.turnoverRate,
    egitim: dept.trainingCompleted
  }));

  const trainingChartData = training.map(course => ({
    kurs: course.course.length > 15 ? course.course.substring(0, 15) + '...' : course.course,
    kayitli: course.enrolled,
    tamamlanan: course.completed,
    oran: course.completionRate,
    puan: course.averageScore,
    maliyet: course.cost / 1000 // Convert to thousands
  }));

  // Performance distribution
  const performanceRanges = [
    { range: '4.5-5.0', count: performance.filter(p => p.performanceScore >= 4.5).length, color: '#10b981' },
    { range: '4.0-4.4', count: performance.filter(p => p.performanceScore >= 4.0 && p.performanceScore < 4.5).length, color: '#3b82f6' },
    { range: '3.5-3.9', count: performance.filter(p => p.performanceScore >= 3.5 && p.performanceScore < 4.0).length, color: '#f59e0b' },
    { range: '3.0-3.4', count: performance.filter(p => p.performanceScore >= 3.0 && p.performanceScore < 3.5).length, color: '#ef4444' },
    { range: '< 3.0', count: performance.filter(p => p.performanceScore < 3.0).length, color: '#dc2626' }
  ];

  // Department performance radar chart
  const radarData = departments.map(dept => ({
    department: dept.department,
    performans: dept.averagePerformance * 20, // Scale to 100
    turnover: 100 - dept.turnoverRate * 10, // Invert and scale
    egitim: dept.trainingCompleted,
    butceKullanimi: dept.budgetUtilization,
    personelSayisi: (dept.employees / 50) * 100 // Scale based on max employees
  }));

  // Salary analysis
  const salaryComparisonData = salary.map(item => ({
    pozisyon: item.position.length > 12 ? item.position.substring(0, 12) + '...' : item.position,
    ortalama: item.averageSalary / 1000,
    minimum: item.minSalary / 1000,
    maksimum: item.maxSalary / 1000,
    pazarKarsilastirma: item.marketComparison,
    personelSayisi: item.employees
  }));

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6, duration: 0.5 }}
      className="space-y-6"
    >
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-1 flex items-center gap-2">
            <Users className="h-5 w-5 text-purple-600" />
            İnsan Kaynakları Analytics
          </h2>
          <p className="text-sm text-gray-600">
            Personel performansı, eğitim analizi ve departman metrikleri
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-purple-700 bg-purple-50">
            Performans: {metrics.performanceScore.toFixed(1)}/5.0
          </Badge>
          <Badge variant="outline" className="text-green-700 bg-green-50">
            Turnover: {metrics.turnoverRate.toFixed(1)}%
          </Badge>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
        <MetricCard
          title="Toplam Personel"
          value={metrics.totalEmployees}
          icon={Users}
          color="blue"
          format="number"
        />
        <MetricCard
          title="Yeni İşe Alım"
          value={metrics.newHires}
          change={12.5}
          icon={UserPlus}
          color="green"
          format="number"
        />
        <MetricCard
          title="Turnover Oranı"
          value={metrics.turnoverRate}
          change={-3.2}
          icon={UserMinus}
          color="red"
          format="percentage"
        />
        <MetricCard
          title="Ortalama Maaş"
          value={metrics.averageSalary}
          change={5.8}
          icon={DollarSign}
          color="orange"
          format="currency"
        />
        <MetricCard
          title="Eğitim Saati"
          value={metrics.trainingHours}
          icon={GraduationCap}
          color="indigo"
          format="hours"
        />
        <MetricCard
          title="Performans"
          value={metrics.performanceScore}
          change={2.1}
          icon={Star}
          color="purple"
          format="number"
        />
        <MetricCard
          title="Memnuniyet"
          value={metrics.satisfactionScore}
          change={4.3}
          icon={Award}
          color="green"
          format="number"
        />
        <MetricCard
          title="Devamsızlık"
          value={metrics.absenteeism}
          change={-1.8}
          icon={Clock}
          color="red"
          format="percentage"
        />
      </div>

      {/* HR Health Dashboard */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-indigo-600" />
            İK Sağlık Durumu
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-4">
            <div className="text-center">
              <div className="w-24 h-24 mx-auto mb-3 relative">
                <div className="absolute inset-0 rounded-full border-8 border-gray-200"></div>
                <div 
                  className="absolute inset-0 rounded-full border-8 border-green-500 transition-all duration-1000"
                  style={{
                    clipPath: `polygon(50% 50%, 50% 0%, ${50 + (100 - metrics.turnoverRate) * 0.5}% 0%, 100% 100%, 0% 100%)`
                  }}
                ></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-lg font-bold text-gray-900">
                    {(100 - metrics.turnoverRate).toFixed(0)}%
                  </span>
                </div>
              </div>
              <h3 className="font-medium text-gray-900">Personel Tutma</h3>
            </div>

            <div className="text-center">
              <div className="w-24 h-24 mx-auto mb-3 relative">
                <div className="absolute inset-0 rounded-full border-8 border-gray-200"></div>
                <div 
                  className="absolute inset-0 rounded-full border-8 border-blue-500 transition-all duration-1000"
                  style={{
                    clipPath: `polygon(50% 50%, 50% 0%, ${50 + (metrics.performanceScore / 5) * 50}% 0%, 100% 100%, 0% 100%)`
                  }}
                ></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-lg font-bold text-gray-900">
                    {metrics.performanceScore.toFixed(1)}
                  </span>
                </div>
              </div>
              <h3 className="font-medium text-gray-900">Ortalama Performans</h3>
            </div>

            <div className="text-center">
              <div className="w-24 h-24 mx-auto mb-3 relative">
                <div className="absolute inset-0 rounded-full border-8 border-gray-200"></div>
                <div 
                  className="absolute inset-0 rounded-full border-8 border-purple-500 transition-all duration-1000"
                  style={{
                    clipPath: `polygon(50% 50%, 50% 0%, ${50 + (metrics.satisfactionScore / 5) * 50}% 0%, 100% 100%, 0% 100%)`
                  }}
                ></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-lg font-bold text-gray-900">
                    {metrics.satisfactionScore.toFixed(1)}
                  </span>
                </div>
              </div>
              <h3 className="font-medium text-gray-900">Personel Memnuniyeti</h3>
            </div>

            <div className="text-center">
              <div className="w-24 h-24 mx-auto mb-3 relative">
                <div className="absolute inset-0 rounded-full border-8 border-gray-200"></div>
                <div 
                  className="absolute inset-0 rounded-full border-8 border-orange-500 transition-all duration-1000"
                  style={{
                    clipPath: `polygon(50% 50%, 50% 0%, ${50 + (100 - metrics.absenteeism) * 0.5}% 0%, 100% 100%, 0% 100%)`
                  }}
                ></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-lg font-bold text-gray-900">
                    {(100 - metrics.absenteeism).toFixed(0)}%
                  </span>
                </div>
              </div>
              <h3 className="font-medium text-gray-900">Devam Oranı</h3>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Charts */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Genel Bakış</TabsTrigger>
          <TabsTrigger value="performance">Performans</TabsTrigger>
          <TabsTrigger value="training">Eğitim</TabsTrigger>
          <TabsTrigger value="salary">Maaş Analizi</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Department Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-600" />
                  Departman Özeti
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={departmentChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis 
                      dataKey="department" 
                      axisLine={false} 
                      tickLine={false}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar dataKey="personel" fill="#3b82f6" name="Personel Sayısı" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Performance Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-yellow-600" />
                  Performans Dağılımı
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={performanceRanges}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      innerRadius={40}
                      paddingAngle={5}
                      dataKey="count"
                      nameKey="range"
                    >
                      {performanceRanges.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Department Radar Chart */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-indigo-600" />
                Departman Performans Radarı
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="department" />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} tickCount={5} />
                  <Radar
                    name="Performans"
                    dataKey="performans"
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.3}
                  />
                  <Radar
                    name="Eğitim Tamamlama"
                    dataKey="egitim"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.3}
                  />
                  <Radar
                    name="Bütçe Kullanımı"
                    dataKey="butceKullanimi"
                    stroke="#f59e0b"
                    fill="#f59e0b"
                    fillOpacity={0.3}
                  />
                  <Tooltip />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="mt-6">
          <div className="space-y-6">
            {/* Top Performers Table */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-gold-600" />
                  En Yüksek Performans Gösterenler
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Personel Adı</TableHead>
                      <TableHead>Departman</TableHead>
                      <TableHead>Pozisyon</TableHead>
                      <TableHead className="text-right">Performans Skoru</TableHead>
                      <TableHead className="text-right">Hedefler</TableHead>
                      <TableHead className="text-right">Tamamlanan</TableHead>
                      <TableHead className="text-right">Başarı Oranı</TableHead>
                      <TableHead>Son Değerlendirme</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {performance
                      .sort((a, b) => b.performanceScore - a.performanceScore)
                      .slice(0, 8)
                      .map((emp) => (
                        <TableRow key={emp.id}>
                          <TableCell className="font-medium">{emp.name}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{emp.department}</Badge>
                          </TableCell>
                          <TableCell className="text-sm">{emp.position}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Star className="h-4 w-4 text-yellow-500" />
                              <span className="font-medium">{emp.performanceScore.toFixed(1)}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">{emp.goals}</TableCell>
                          <TableCell className="text-right">{emp.completedGoals}</TableCell>
                          <TableCell className="text-right">
                            <Badge variant={emp.completedGoals / emp.goals >= 0.8 ? 'default' : 'secondary'}>
                              {((emp.completedGoals / emp.goals) * 100).toFixed(0)}%
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm">
                            {new Date(emp.lastReview).toLocaleDateString('tr-TR')}
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Department Performance Comparison */}
            <Card>
              <CardHeader>
                <CardTitle>Departman Performans Karşılaştırması</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={departmentChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="department" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar dataKey="performans" fill="#8b5cf6" name="Ortalama Performans" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="turnover" fill="#ef4444" name="Turnover Oranı (%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="training" className="mt-6">
          <div className="space-y-6">
            {/* Training Overview */}
            <div className="grid gap-4 md:grid-cols-4">
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="p-4 text-center">
                  <GraduationCap className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <p className="text-sm text-blue-600 font-medium">Toplam Kurs</p>
                  <p className="text-2xl font-bold text-blue-900">{training.length}</p>
                </CardContent>
              </Card>

              <Card className="bg-green-50 border-green-200">
                <CardContent className="p-4 text-center">
                  <UserPlus className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <p className="text-sm text-green-600 font-medium">Toplam Katılım</p>
                  <p className="text-2xl font-bold text-green-900">
                    {training.reduce((sum, course) => sum + course.enrolled, 0)}
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-orange-50 border-orange-200">
                <CardContent className="p-4 text-center">
                  <Award className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                  <p className="text-sm text-orange-600 font-medium">Tamamlama Oranı</p>
                  <p className="text-2xl font-bold text-orange-900">
                    {(training.reduce((sum, course) => sum + course.completionRate, 0) / training.length).toFixed(1)}%
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-purple-50 border-purple-200">
                <CardContent className="p-4 text-center">
                  <DollarSign className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                  <p className="text-sm text-purple-600 font-medium">Toplam Maliyet</p>
                  <p className="text-2xl font-bold text-purple-900">
                    {formatCurrency(training.reduce((sum, course) => sum + course.cost, 0))}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Training Completion Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-indigo-600" />
                  Eğitim Tamamlama Durumu
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={trainingChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis 
                      dataKey="kurs" 
                      axisLine={false} 
                      tickLine={false}
                      angle={-45}
                      textAnchor="end"
                      height={100}
                    />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar dataKey="kayitli" fill="#94a3b8" name="Kayıtlı" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="tamamlanan" fill="#10b981" name="Tamamlanan" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Training Details Table */}
            <Card>
              <CardHeader>
                <CardTitle>Eğitim Detayları</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Eğitim Adı</TableHead>
                      <TableHead>Departman</TableHead>
                      <TableHead className="text-right">Kayıtlı</TableHead>
                      <TableHead className="text-right">Tamamlanan</TableHead>
                      <TableHead className="text-right">Tamamlama %</TableHead>
                      <TableHead className="text-right">Ortalama Puan</TableHead>
                      <TableHead className="text-right">Maliyet</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {training.map((course, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{course.course}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{course.department}</Badge>
                        </TableCell>
                        <TableCell className="text-right">{course.enrolled}</TableCell>
                        <TableCell className="text-right">{course.completed}</TableCell>
                        <TableCell className="text-right">
                          <Badge variant={course.completionRate >= 80 ? 'default' : 'secondary'}>
                            {course.completionRate.toFixed(0)}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Star className="h-4 w-4 text-yellow-500" />
                            {course.averageScore.toFixed(1)}
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(course.cost)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="salary" className="mt-6">
          <div className="space-y-6">
            {/* Salary Overview Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-green-600" />
                  Pozisyon Bazlı Maaş Analizi
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={salaryComparisonData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis 
                      dataKey="pozisyon" 
                      axisLine={false} 
                      tickLine={false}
                      angle={-45}
                      textAnchor="end"
                      height={100}
                    />
                    <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `₺${value}K`} />
                    <Tooltip 
                      formatter={(value: number, name: string) => [`₺${value}K`, name]}
                      labelFormatter={(label) => `Pozisyon: ${label}`}
                    />
                    <Legend />
                    <Bar dataKey="minimum" fill="#94a3b8" name="Minimum Maaş (₺K)" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="ortalama" fill="#3b82f6" name="Ortalama Maaş (₺K)" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="maksimum" fill="#10b981" name="Maksimum Maaş (₺K)" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Salary Analysis Table */}
            <Card>
              <CardHeader>
                <CardTitle>Detaylı Maaş Analizi</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Departman</TableHead>
                      <TableHead>Pozisyon</TableHead>
                      <TableHead className="text-right">Ortalama Maaş</TableHead>
                      <TableHead className="text-right">Min - Max</TableHead>
                      <TableHead className="text-right">Personel Sayısı</TableHead>
                      <TableHead className="text-right">Pazar Karşılaştırması</TableHead>
                      <TableHead>Durum</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {salary.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Badge variant="outline">{item.department}</Badge>
                        </TableCell>
                        <TableCell className="font-medium">{item.position}</TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(item.averageSalary)}
                        </TableCell>
                        <TableCell className="text-right text-sm text-gray-600">
                          {formatCurrency(item.minSalary)} - {formatCurrency(item.maxSalary)}
                        </TableCell>
                        <TableCell className="text-right">{item.employees}</TableCell>
                        <TableCell className="text-right">
                          <div className={cn(
                            "flex items-center justify-end gap-1",
                            item.marketComparison > 0 ? "text-green-600" : "text-red-600"
                          )}>
                            {item.marketComparison > 0 ? 
                              <TrendingUp className="h-3 w-3" /> : 
                              <TrendingDown className="h-3 w-3" />
                            }
                            {Math.abs(item.marketComparison).toFixed(1)}%
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={item.marketComparison >= 0 ? 'default' : 'destructive'}>
                            {item.marketComparison >= 0 ? 'Rekabetçi' : 'Düşük'}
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
      </Tabs>
    </motion.div>
  );
}