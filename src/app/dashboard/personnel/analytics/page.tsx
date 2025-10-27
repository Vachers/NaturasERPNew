'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, ChevronRight, TrendingUp, Users, DollarSign, Clock, AlertTriangle, Award } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area } from 'recharts';

interface AnalyticsData {
  period: number;
  departmentFilter: string | null;
  overview: {
    totalEmployees: number;
    totalDepartments: number;
    totalPositions: number;
    totalOvertimeRequests: number;
    approvedOvertimeHours: number;
    totalOvertimePayment: number;
    totalSalaryCost: number;
    totalBenefitsCost: number;
  };
  departments: Array<{
    departmentId: string;
    departmentName: string;
    budget: number;
    employeeCount: number;
  }>;
  positions: Array<{
    positionId: string;
    positionTitle: string;
    salaryRangeMin: number;
    salaryRangeMax: number;
    employeeCount: number;
  }>;
  overtime: {
    byStatus: Array<{
      status: string;
      overtimeType: string;
      _count: { id: number };
      _sum: { totalHours: number; totalPayment: number };
    }>;
    byDepartment: Array<{
      departmentId: string;
      departmentName: string;
      totalHours: number;
      totalPayment: number;
      requestCount: number;
    }>;
  };
  benefits: Array<{
    benefitTypeId: string;
    benefitName: string;
    employeeCount: number;
    totalCost: number;
  }>;
  skills: Array<{
    skillName: string;
    proficiencyLevel: string;
    _count: { id: number };
  }>;
  hiring: Array<{
    departmentId: string;
    departmentName: string;
    newHires: number;
  }>;
  salary: Array<{
    departmentId: string;
    departmentName: string;
    averageSalary: number;
    minSalary: number;
    maxSalary: number;
    employeeCount: number;
  }>;
  costs: {
    salaryBudget: number;
    benefitsCost: number;
    overtimeCost: number;
    totalHRCost: number;
  };
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658', '#ff7c7c'];

export default function HRAnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('30');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [departments, setDepartments] = useState<Array<{ id: string; name: string }>>([]);

  useEffect(() => {
    fetchAnalyticsData();
    fetchDepartments();
  }, [period, departmentFilter]);

  const fetchDepartments = async () => {
    try {
      const response = await fetch('/api/personnel/departments');
      if (response.ok) {
        const result = await response.json();
        setDepartments(result.data || []);
      }
    } catch (error) {
      console.error('Error fetching departments:', error);
    }
  };

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (period) params.append('period', period);
      if (departmentFilter && departmentFilter !== 'all') params.append('departmentId', departmentFilter);

      const response = await fetch(`/api/personnel/analytics?${params}`);
      if (response.ok) {
        const result = await response.json();
        setData(result);
      } else {
        console.error('Failed to fetch analytics data');
      }
    } catch (error) {
      console.error('Error fetching analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(amount);
  };

  const formatNumber = (number: number) => {
    return new Intl.NumberFormat('tr-TR').format(number);
  };

  if (loading) {
    return (
      <div className="container mx-auto py-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-64 mb-6"></div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="container mx-auto py-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Veri yüklenemedi</h2>
          <p className="text-gray-500 mt-2">HR Analytics verileri alınırken bir hata oluştu.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">İnsan Kaynakları Analiz Paneli</h1>
          <p className="text-gray-500 mt-1">Detaylı personel ve departman analizleri</p>
        </div>
        <div className="flex space-x-4">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Dönem" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Son 7 gün</SelectItem>
              <SelectItem value="30">Son 30 gün</SelectItem>
              <SelectItem value="90">Son 90 gün</SelectItem>
              <SelectItem value="365">Son 1 yıl</SelectItem>
            </SelectContent>
          </Select>
          <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Tüm Departmanlar" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tüm Departmanlar</SelectItem>
              {departments.map((dept) => (
                <SelectItem key={dept.id} value={dept.id}>
                  {dept.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Personel</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(data.overview.totalEmployees)}</div>
            <p className="text-xs text-muted-foreground">
              {formatNumber(data.overview.totalDepartments)} departman
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mesai Saatleri</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(data.overview.approvedOvertimeHours)}</div>
            <p className="text-xs text-muted-foreground">
              {formatNumber(data.overview.totalOvertimeRequests)} talep
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Maaş Bütçesi</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(data.overview.totalSalaryCost)}</div>
            <p className="text-xs text-muted-foreground">
              Aylık toplam maaş
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam İK Maliyeti</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(data.costs.totalHRCost)}</div>
            <p className="text-xs text-muted-foreground">
              Maaş + Yan Haklar + Mesai
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Department Distribution & Position Analysis */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Departman Bazlı Personel Dağılımı</CardTitle>
            <CardDescription>
              Departmanlara göre aktif personel sayıları
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.departments}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="departmentName" 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis />
                <Tooltip formatter={(value, name) => [formatNumber(Number(value)), 'Personel Sayısı']} />
                <Bar dataKey="employeeCount" fill="#0088FE" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pozisyon Dağılımı</CardTitle>
            <CardDescription>
              Pozisyonlara göre personel sayıları
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={data.positions}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ positionTitle, employeeCount }) => `${positionTitle}: ${employeeCount}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="employeeCount"
                >
                  {data.positions.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => [formatNumber(Number(value)), 'Personel']} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Overtime Analytics */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Departman Bazlı Mesai Saatleri</CardTitle>
            <CardDescription>
              Son {period} günde departmanlara göre mesai saatleri
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.overtime.byDepartment}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="departmentName"
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis />
                <Tooltip formatter={(value, name) => [formatNumber(Number(value)), name]} />
                <Legend />
                <Bar dataKey="totalHours" fill="#00C49F" name="Mesai Saatleri" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Mesai Maliyeti</CardTitle>
            <CardDescription>
              Departmanlara göre mesai ödemeleri
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.overtime.byDepartment}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="departmentName"
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis />
                <Tooltip formatter={(value, name) => [formatCurrency(Number(value)), 'Mesai Ödemesi']} />
                <Bar dataKey="totalPayment" fill="#FFBB28" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Salary Analytics & Hiring Trends */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Departman Bazlı Maaş Analizi</CardTitle>
            <CardDescription>
              Ortalama, minimum ve maksimum maaşlar
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.salary}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="departmentName"
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis />
                <Tooltip formatter={(value, name) => [formatCurrency(Number(value)), name]} />
                <Legend />
                <Bar dataKey="averageSalary" fill="#8884d8" name="Ortalama Maaş" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>İşe Alım Trendleri</CardTitle>
            <CardDescription>
              Son 12 ayda departmanlara göre yeni işe alımlar
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={data.hiring}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="departmentName"
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis />
                <Tooltip formatter={(value, name) => [formatNumber(Number(value)), 'Yeni İşe Alım']} />
                <Area 
                  type="monotone" 
                  dataKey="newHires" 
                  stroke="#82ca9d" 
                  fill="#82ca9d" 
                  fillOpacity={0.6}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Benefits & Skills Analysis */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Yan Haklar Analizi</CardTitle>
            <CardDescription>
              Personele sağlanan yan haklar ve maliyetleri
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.benefits.map((benefit, index) => (
                <div key={benefit.benefitTypeId} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">{benefit.benefitName}</p>
                    <p className="text-sm text-gray-500">{benefit.employeeCount} personel</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatCurrency(benefit.totalCost)}</p>
                    <p className="text-sm text-gray-500">Toplam maliyet</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Yetenek Analizi</CardTitle>
            <CardDescription>
              Personel yetenek dağılımları ve seviyeleri
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.skills.slice(0, 8).map((skill, index) => (
                <div key={`${skill.skillName}-${skill.proficiencyLevel}`} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary">{skill.proficiencyLevel}</Badge>
                    <span className="font-medium">{skill.skillName}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500">{skill._count.id} kişi</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cost Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>İK Maliyet Dağılımı</CardTitle>
          <CardDescription>
            Detaylı maliyet analizi ve bütçe takibi
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{formatCurrency(data.costs.salaryBudget)}</div>
              <p className="text-sm text-gray-500">Maaş Bütçesi</p>
              <p className="text-xs text-gray-400">{((data.costs.salaryBudget / data.costs.totalHRCost) * 100).toFixed(1)}%</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-green-600">{formatCurrency(data.costs.benefitsCost)}</div>
              <p className="text-sm text-gray-500">Yan Haklar</p>
              <p className="text-xs text-gray-400">{((data.costs.benefitsCost / data.costs.totalHRCost) * 100).toFixed(1)}%</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-orange-600">{formatCurrency(data.costs.overtimeCost)}</div>
              <p className="text-sm text-gray-500">Mesai Ödemeleri</p>
              <p className="text-xs text-gray-400">{((data.costs.overtimeCost / data.costs.totalHRCost) * 100).toFixed(1)}%</p>
            </div>
            <div className="text-center p-4 border rounded-lg bg-gray-50">
              <div className="text-2xl font-bold text-gray-900">{formatCurrency(data.costs.totalHRCost)}</div>
              <p className="text-sm text-gray-500">Toplam İK Maliyeti</p>
              <p className="text-xs text-gray-400">100%</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}