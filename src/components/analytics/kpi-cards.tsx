"use client"

import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  BarChart3, 
  Percent,
  ArrowUp,
  ArrowDown,
  Minus
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { KPIMetric } from '@/types/analytics';
import { cn } from '@/lib/utils';

interface KPICardsProps {
  kpis: KPIMetric[];
}

const iconMap: Record<string, any> = {
  TrendingUp,
  TrendingDown, 
  DollarSign,
  Users,
  BarChart3,
  Percent,
};

const colorClasses = {
  emerald: {
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    icon: 'text-emerald-600',
    gradient: 'from-emerald-500 to-emerald-600'
  },
  red: {
    bg: 'bg-red-50',
    border: 'border-red-200', 
    icon: 'text-red-600',
    gradient: 'from-red-500 to-red-600'
  },
  green: {
    bg: 'bg-green-50',
    border: 'border-green-200',
    icon: 'text-green-600', 
    gradient: 'from-green-500 to-green-600'
  },
  blue: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    icon: 'text-blue-600',
    gradient: 'from-blue-500 to-blue-600'
  },
  purple: {
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    icon: 'text-purple-600',
    gradient: 'from-purple-500 to-purple-600'
  },
  indigo: {
    bg: 'bg-indigo-50', 
    border: 'border-indigo-200',
    icon: 'text-indigo-600',
    gradient: 'from-indigo-500 to-indigo-600'
  },
};

function formatValue(value: number | string, format: string): string {
  if (typeof value === 'string') return value;
  
  switch (format) {
    case 'currency':
      return new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency: 'TRY',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(value);
    case 'percentage':
      return `${value.toFixed(1)}%`;
    case 'number':
      return new Intl.NumberFormat('tr-TR').format(value);
    default:
      return value.toString();
  }
}

function formatChange(change: number): string {
  const abs = Math.abs(change);
  return `${abs.toFixed(1)}%`;
}

function KPICard({ metric, index }: { metric: KPIMetric; index: number }) {
  const Icon = iconMap[metric.icon] || BarChart3;
  const colors = colorClasses[metric.color as keyof typeof colorClasses] || colorClasses.blue;
  
  const TrendIcon = metric.changeType === 'increase' 
    ? ArrowUp 
    : metric.changeType === 'decrease' 
    ? ArrowDown 
    : Minus;

  const trendColor = metric.changeType === 'increase' 
    ? 'text-green-600' 
    : metric.changeType === 'decrease'
    ? 'text-red-600'
    : 'text-gray-600';

  const trendBg = metric.changeType === 'increase' 
    ? 'bg-green-50' 
    : metric.changeType === 'decrease'
    ? 'bg-red-50'
    : 'bg-gray-50';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
    >
      <Card className={cn(
        "relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300",
        colors.bg,
        colors.border
      )}>
        {/* Background Gradient */}
        <div className={cn(
          "absolute inset-0 bg-gradient-to-br opacity-5",
          colors.gradient
        )} />
        
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              {/* Icon */}
              <div className={cn(
                "inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4 shadow-sm",
                colors.bg,
                colors.border,
                "border"
              )}>
                <Icon className={cn("h-6 w-6", colors.icon)} />
              </div>

              {/* Title */}
              <h3 className="text-sm font-medium text-gray-600 mb-2">
                {metric.title}
              </h3>

              {/* Value */}
              <div className="flex items-baseline gap-2 mb-3">
                <span className="text-3xl font-bold text-gray-900">
                  {typeof metric.value === 'string' 
                    ? metric.value 
                    : formatValue(metric.value, metric.format)
                  }
                </span>
              </div>

              {/* Change Indicator */}
              <div className="flex items-center gap-1.5">
                <div className={cn(
                  "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium",
                  trendBg,
                  trendColor
                )}>
                  <TrendIcon className="h-3 w-3" />
                  {formatChange(metric.change)}
                </div>
                <span className="text-xs text-gray-500">
                  önceki döneme göre
                </span>
              </div>

              {/* Description */}
              {metric.description && (
                <p className="text-xs text-gray-500 mt-2 line-clamp-2">
                  {metric.description}
                </p>
              )}
            </div>

            {/* Decorative Element */}
            <div className={cn(
              "w-1 h-16 rounded-full bg-gradient-to-b opacity-60",
              colors.gradient
            )} />
          </div>
        </CardContent>

        {/* Hover Effect */}
        <div className="absolute inset-0 bg-white opacity-0 hover:opacity-5 transition-opacity duration-300" />
      </Card>
    </motion.div>
  );
}

export function KPICards({ kpis }: KPICardsProps) {
  return (
    <div className="space-y-4">
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-1">
            Key Performance Indicators
          </h2>
          <p className="text-sm text-gray-600">
            Temel performans göstergelerinizin özeti
          </p>
        </div>
        <Badge variant="outline" className="text-xs">
          Güncel Veriler
        </Badge>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpis.map((kpi, index) => (
          <KPICard
            key={kpi.id}
            metric={kpi}
            index={index}
          />
        ))}
      </div>

      {/* Summary Stats */}
      <div className="mt-6">
        <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full" />
                  <span className="text-gray-600">
                    Artış Gösteren: {kpis.filter(k => k.changeType === 'increase').length}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full" />
                  <span className="text-gray-600">
                    Azalış Gösteren: {kpis.filter(k => k.changeType === 'decrease').length}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-gray-400 rounded-full" />
                  <span className="text-gray-600">
                    Sabit: {kpis.filter(k => k.changeType === 'neutral').length}
                  </span>
                </div>
              </div>
              <div className="text-gray-500">
                Son güncelleme: {new Date().toLocaleTimeString('tr-TR', { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}