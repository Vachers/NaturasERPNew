"use client"

import { useState, useEffect } from 'react';
import { AnalyticsHeader } from '@/components/analytics/analytics-header';
import { KPICards } from '@/components/analytics/kpi-cards';
import { FinancialSection } from '@/components/analytics/financial-section';
import { SalesSection } from '@/components/analytics/sales-section';
import { OperationalSection } from '@/components/analytics/operational-section';
import { CustomerSection } from '@/components/analytics/customer-section';
import { HRSection } from '@/components/analytics/hr-section';
import { generateAnalyticsDashboard } from '@/lib/mock-analytics-data';
import { AnalyticsDashboard, FilterOptions } from '@/types/analytics';
import { subMonths } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterOptions>({
    dateRange: {
      from: subMonths(new Date(), 12),
      to: new Date()
    }
  });

  // Simulate data loading
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      const dashboardData = generateAnalyticsDashboard(filters);
      setData(dashboardData);
      setLoading(false);
    };

    loadData();
  }, [filters]);

  const handleFiltersChange = (newFilters: FilterOptions) => {
    setFilters(newFilters);
  };

  const handleRefresh = () => {
    const dashboardData = generateAnalyticsDashboard(filters);
    setData(dashboardData);
  };

  if (loading) {
    return (
      <div className="flex-1 space-y-6 p-6">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-96 mt-2" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        
        {/* KPI Cards Skeleton */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        
        {/* Chart Sections Skeleton */}
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-96" />
          <Skeleton className="h-96" />
        </div>
        
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-96" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="text-center">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Veri Yüklenemedi</h2>
          <p className="text-gray-600 mb-4">Analytics verileri yüklenirken bir hata oluştu.</p>
          <button 
            onClick={handleRefresh}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Tekrar Dene
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-6 p-6">
      {/* Analytics Header */}
      <AnalyticsHeader
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onRefresh={handleRefresh}
        lastUpdated={data.lastUpdated}
      />

      {/* KPI Overview Cards */}
      <KPICards kpis={data.kpis} />

      {/* Financial Analytics Section */}
      <FinancialSection
        data={data.financials.data}
        cashFlow={data.financials.cashFlow}
        margins={data.financials.margins}
      />

      {/* Sales Analytics Section */}
      <SalesSection
        performance={data.sales.performance}
        products={data.sales.products}
        segments={data.sales.segments}
        regions={data.sales.regions}
      />

      {/* Operational Analytics Section */}
      <OperationalSection
        metrics={data.operations.metrics}
        inventory={data.operations.inventory}
        production={data.operations.production}
        delivery={data.operations.delivery}
      />

      {/* Customer Analytics Section */}
      <CustomerSection
        metrics={data.customers.metrics}
        ltv={data.customers.ltv}
        churn={data.customers.churn}
        satisfaction={data.customers.satisfaction}
      />

      {/* HR Analytics Section */}
      <HRSection
        metrics={data.hr.metrics}
        performance={data.hr.performance}
        departments={data.hr.departments}
        training={data.hr.training}
        salary={data.hr.salary}
      />
    </div>
  );
}