"use client"

import * as React from "react"
import {
  Bar,
  BarChart,
  Line,
  LineChart,
  Pie,
  PieChart,
  Area,
  AreaChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell
} from "recharts"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { TrendingUp, TrendingDown, Minus, DollarSign, Package, Users, AlertTriangle } from "lucide-react"

// KPI Card Component
export function KPICard({
  title,
  value,
  unit = "",
  trend,
  trendValue,
  icon,
  className,
  variant = "default"
}: {
  title: string
  value: string | number
  unit?: string
  trend?: "up" | "down" | "neutral"
  trendValue?: string
  icon?: React.ReactNode
  className?: string
  variant?: "default" | "success" | "warning" | "danger"
}) {
  const getTrendIcon = () => {
    switch (trend) {
      case "up":
        return <TrendingUp className="h-4 w-4 text-green-600" />
      case "down":
        return <TrendingDown className="h-4 w-4 text-red-600" />
      case "neutral":
        return <Minus className="h-4 w-4 text-gray-600" />
      default:
        return null
    }
  }

  const getVariantStyles = () => {
    switch (variant) {
      case "success":
        return "border-green-200 bg-green-50"
      case "warning":
        return "border-yellow-200 bg-yellow-50"
      case "danger":
        return "border-red-200 bg-red-50"
      default:
        return ""
    }
  }

  return (
    <Card className={cn("p-6", getVariantStyles(), className)}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div className="flex items-center gap-2">
            <p className="text-2xl font-bold">
              {value}{unit}
            </p>
            {trend && trendValue && (
              <div className="flex items-center gap-1">
                {getTrendIcon()}
                <span className={cn(
                  "text-sm font-medium",
                  trend === "up" && "text-green-600",
                  trend === "down" && "text-red-600",
                  trend === "neutral" && "text-gray-600"
                )}>
                  {trendValue}
                </span>
              </div>
            )}
          </div>
        </div>
        {icon && (
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
            {icon}
          </div>
        )}
      </div>
    </Card>
  )
}

// Chart Container
export function ChartContainer({
  title,
  description,
  children,
  className,
  actions
}: {
  title: string
  description?: string
  children: React.ReactNode
  className?: string
  actions?: React.ReactNode
}) {
  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div>
          <CardTitle className="text-base font-medium">{title}</CardTitle>
          {description && (
            <CardDescription>{description}</CardDescription>
          )}
        </div>
        {actions}
      </CardHeader>
      <CardContent>
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            {children as React.ReactElement}
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

// Bar Chart Component
export function DashboardBarChart({
  data,
  xKey,
  yKey,
  title,
  description,
  color = "#8884d8",
  className
}: {
  data: any[]
  xKey: string
  yKey: string
  title: string
  description?: string
  color?: string
  className?: string
}) {
  return (
    <ChartContainer title={title} description={description} className={className}>
      <>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey={xKey}
            stroke="#888888"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="#888888"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip />
          <Bar dataKey={yKey} fill={color} radius={[4, 4, 0, 0]} />
        </BarChart>
      </>
    </ChartContainer>
  )
}

// Line Chart Component
export function DashboardLineChart({
  data,
  xKey,
  yKey,
  title,
  description,
  color = "#8884d8",
  className
}: {
  data: any[]
  xKey: string
  yKey: string
  title: string
  description?: string
  color?: string
  className?: string
}) {
  return (
    <ChartContainer title={title} description={description} className={className}>
      <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey={xKey}
            stroke="#888888"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="#888888"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip />
          <Line
            type="monotone"
            dataKey={yKey}
            stroke={color}
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
    </ChartContainer>
  )
}

// Area Chart Component
export function DashboardAreaChart({
  data,
  xKey,
  yKey,
  title,
  description,
  color = "#8884d8",
  className
}: {
  data: any[]
  xKey: string
  yKey: string
  title: string
  description?: string
  color?: string
  className?: string
}) {
  return (
    <ChartContainer title={title} description={description} className={className}>
      <>
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey={xKey}
            stroke="#888888"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="#888888"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip />
          <Area
            type="monotone"
            dataKey={yKey}
            stroke={color}
            fill={color}
            fillOpacity={0.6}
          />
        </AreaChart>
      </>
    </ChartContainer>
  )
}

// Pie Chart Component
export function DashboardPieChart({
  data,
  dataKey,
  nameKey,
  title,
  description,
  colors = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"],
  className
}: {
  data: any[]
  dataKey: string
  nameKey: string
  title: string
  description?: string
  colors?: string[]
  className?: string
}) {
  return (
    <ChartContainer title={title} description={description} className={className}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={40}
          outerRadius={80}
          fill="#8884d8"
          dataKey={dataKey}
          label
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ChartContainer>
  )
}

// Statistics Grid
export function StatisticsGrid({
  data,
  className
}: {
  data: Array<{
    title: string
    value: string | number
    unit?: string
    trend?: "up" | "down" | "neutral"
    trendValue?: string
    icon?: React.ReactNode
    variant?: "default" | "success" | "warning" | "danger"
  }>
  className?: string
}) {
  return (
    <div className={cn("grid gap-4 md:grid-cols-2 lg:grid-cols-4", className)}>
      {data.map((stat, index) => (
        <div key={`kpi-${index}`}>
          <KPICard
            title={stat.title}
            value={stat.value}
            unit={stat.unit}
            trend={stat.trend}
            trendValue={stat.trendValue}
            icon={stat.icon}
            variant={stat.variant}
          />
        </div>
      ))}
    </div>
  )
}

// Metrics Summary Card
export function MetricsSummary({
  title,
  metrics,
  className
}: {
  title: string
  metrics: Array<{
    label: string
    value: string | number
    change?: string
    trend?: "up" | "down" | "neutral"
  }>
  className?: string
}) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {metrics.map((metric, index) => (
          <div key={index}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{metric.label}</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold">{metric.value}</span>
                {metric.change && (
                  <Badge 
                    variant={metric.trend === "up" ? "default" : metric.trend === "down" ? "destructive" : "secondary"}
                    className="text-xs"
                  >
                    {metric.change}
                  </Badge>
                )}
              </div>
            </div>
            {index < metrics.length - 1 && <Separator className="mt-4" />}
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

// Alert Card Component
export function AlertCard({
  title,
  alerts,
  className
}: {
  title: string
  alerts: Array<{
    message: string
    type: "info" | "warning" | "error" | "success"
    timestamp?: string
  }>
  className?: string
}) {
  const getAlertIcon = (type: string) => {
    switch (type) {
      case "error":
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      case "success":
        return <TrendingUp className="h-4 w-4 text-green-500" />
      default:
        return <AlertTriangle className="h-4 w-4 text-blue-500" />
    }
  }

  const getAlertColor = (type: string) => {
    switch (type) {
      case "error":
        return "border-l-red-500"
      case "warning":
        return "border-l-yellow-500"
      case "success":
        return "border-l-green-500"
      default:
        return "border-l-blue-500"
    }
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {alerts.length === 0 ? (
          <p className="text-sm text-muted-foreground">Herhangi bir uyarı bulunmuyor</p>
        ) : (
          alerts.map((alert, index) => (
            <div
              key={index}
              className={cn(
                "flex items-start gap-3 p-3 rounded-lg border-l-4",
                getAlertColor(alert.type)
              )}
            >
              {getAlertIcon(alert.type)}
              <div className="flex-1">
                <p className="text-sm">{alert.message}</p>
                {alert.timestamp && (
                  <p className="text-xs text-muted-foreground mt-1">{alert.timestamp}</p>
                )}
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}

// Common chart colors
export const CHART_COLORS = {
  primary: "#3b82f6",
  secondary: "#64748b",
  success: "#10b981",
  warning: "#f59e0b",
  danger: "#ef4444",
  info: "#0ea5e9",
  purple: "#8b5cf6",
  pink: "#ec4899"
}