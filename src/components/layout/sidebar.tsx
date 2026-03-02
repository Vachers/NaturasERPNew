"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import {
  Building2, Truck, Package, Warehouse, Settings, Scale, FileText,
  FlaskConical, Users, UserCheck, ClipboardList, Lightbulb, Database,
  ChevronLeft, ChevronRight, Home, BarChart3, ChevronDown, Dot,
  CreditCard, Factory, Cpu, FileBarChart, Search, X,
  FileSpreadsheet, Plus, Wheat
} from "lucide-react"
import { useSidebar } from "@/hooks/use-sidebar"

interface MenuItem {
  title: string
  href: string
  icon?: any
  children?: MenuItem[]
  separator?: boolean
}

const sidebarItems: MenuItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: Home },
  { title: "Analitik", href: "/dashboard/analytics", icon: BarChart3 },
  { separator: true, title: "Operasyon", href: "#" },
  {
    title: "Cari İşlemler", href: "/dashboard/current-accounts", icon: CreditCard,
    children: [
      { title: "Cari Kartlar", href: "/dashboard/current-accounts/cards" },
      { title: "Hareketler", href: "/dashboard/current-accounts/movements" },
      { title: "Raporlar", href: "/dashboard/current-accounts/reports" },
    ],
  },
  {
    title: "Sevkiyat", href: "/dashboard/shipment", icon: Truck,
    children: [
      { title: "Dashboard", href: "/dashboard/shipment" },
      { title: "Liste", href: "/dashboard/shipment/list" },
      { title: "Yeni Sevkiyat", href: "/dashboard/shipment/new", icon: Plus },
      { title: "Takvim", href: "/dashboard/shipment/calendar" },
      { title: "Şablonlar", href: "/dashboard/shipment/templates" },
      { title: "Raporlar", href: "/dashboard/shipment/reports" },
    ],
  },
  {
    title: "Nakliye", href: "/dashboard/logistics", icon: Truck,
    children: [
      { title: "Nakliye Firmaları", href: "/dashboard/logistics/companies" },
      { title: "Şoförler", href: "/dashboard/logistics/drivers" },
      { title: "Faturalar", href: "/dashboard/logistics/invoices" },
      { title: "Ödeme Planı", href: "/dashboard/logistics/payments" },
    ],
  },
  {
    title: "Üretim", href: "/dashboard/production", icon: Factory,
    children: [
      { title: "Üretim Özet", href: "/dashboard/production/summary" },
      { title: "Üretim Planı", href: "/dashboard/production/planning" },
      { title: "Hareketler", href: "/dashboard/production/movements" },
      { title: "Reçeteler", href: "/dashboard/production/recipes" },
    ],
  },
  {
    title: "Stok", href: "/dashboard/inventory", icon: Warehouse,
    children: [
      { title: "Stok Durumu", href: "/dashboard/inventory" },
    ],
  },
  {
    title: "Tanımlar", href: "/dashboard/definitions", icon: Settings,
    children: [
      { title: "Ürün Kategorileri", href: "/dashboard/definitions/categories" },
      { title: "Ürün Tipleri", href: "/dashboard/definitions/product-types" },
      { title: "Depolar", href: "/dashboard/definitions/warehouses" },
      { title: "Depo Bölümleri", href: "/dashboard/definitions/warehouse-sections" },
      { title: "Ürünler", href: "/dashboard/definitions/products" },
    ],
  },
  { separator: true, title: "Otomasyon", href: "#" },
  {
    title: "Otomasyon", href: "/dashboard/automation", icon: Cpu,
    children: [
      { title: "Üretim Listesi", href: "/dashboard/automation" },
      { title: "Yeni Üretim Kaydı", href: "/dashboard/automation/production/new", icon: Plus },
    ],
  },
  { title: "Dozajlama", href: "/dashboard/dosage", icon: Scale },
  { separator: true, title: "Dokümanlar", href: "#" },
  {
    title: "Belgeler", href: "/dashboard/documents", icon: FileText,
    children: [
      { title: "Doküman Yönetimi", href: "/dashboard/documents/management" },
      { title: "Şablonlar", href: "/dashboard/documents/templates" },
      { title: "İş Akışları", href: "/dashboard/documents/workflow" },
    ],
  },
  {
    title: "Worksheet", href: "/dashboard/worksheet", icon: FileSpreadsheet,
    children: [
      { title: "Çalışma Sayfaları", href: "/dashboard/worksheet" },
      { title: "Yeni Worksheet", href: "/dashboard/worksheet/new", icon: Plus },
      { title: "Şablonlar", href: "/dashboard/worksheet/templates" },
    ],
  },
  { title: "Raporlar", href: "/dashboard/reports", icon: FileBarChart },
  { separator: true, title: "Laboratuvar", href: "#" },
  {
    title: "Laboratuvar", href: "/dashboard/laboratory", icon: FlaskConical,
    children: [
      { title: "Analizler", href: "/dashboard/laboratory/analyses" },
      { title: "Numuneler", href: "/dashboard/laboratory/samples" },
      { title: "Test Sonuçları", href: "/dashboard/laboratory/results" },
    ],
  },
  { separator: true, title: "Yönetim", href: "#" },
  {
    title: "Personel", href: "/dashboard/personnel", icon: Users,
    children: [
      { title: "Personel Listesi", href: "/dashboard/personnel/employees" },
      { title: "Departmanlar", href: "/dashboard/personnel/departments" },
      { title: "Pozisyonlar", href: "/dashboard/personnel/positions" },
      { title: "Mesai Yönetimi", href: "/dashboard/personnel/overtime" },
      { title: "Maaş Yönetimi", href: "/dashboard/personnel/salary" },
      { title: "İzin Yönetimi", href: "/dashboard/personnel/leave" },
    ],
  },
  {
    title: "Kullanıcılar", href: "/dashboard/users", icon: UserCheck,
    children: [
      { title: "Kullanıcı Listesi", href: "/dashboard/users/list" },
      { title: "Roller ve Yetkiler", href: "/dashboard/users/roles" },
      { title: "Aktivite Logları", href: "/dashboard/users/logs" },
    ],
  },
  { separator: true, title: "Geliştirme", href: "#" },
  {
    title: "Görevler", href: "/dashboard/tasks", icon: ClipboardList,
    children: [
      { title: "Proje Yönetimi", href: "/dashboard/tasks/projects" },
      { title: "Görev Atama", href: "/dashboard/tasks/assignments" },
    ],
  },
  {
    title: "AR-GE", href: "/dashboard/arge", icon: Lightbulb,
    children: [
      { title: "Projeler", href: "/dashboard/arge/projeler" },
      { title: "Araştırmalar", href: "/dashboard/arge/arastirmalar" },
      { title: "İnovasyon", href: "/dashboard/arge/inovasyon" },
    ],
  },
  { separator: true, title: "Sistem", href: "#" },
  {
    title: "Sistem", href: "/dashboard/system", icon: Database,
    children: [
      { title: "Sistem Ayarları", href: "/dashboard/system/settings" },
      { title: "Yedekleme", href: "/dashboard/system/backup" },
    ],
  },
]

function SidebarContent({ isMobile = false }: { isMobile?: boolean }) {
  const pathname = usePathname()
  const { isCollapsed, toggleSidebar, closeMobile } = useSidebar()
  const [expandedItems, setExpandedItems] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState("")

  const collapsed = isMobile ? false : isCollapsed

  useEffect(() => {
    const activeItems: string[] = []
    sidebarItems.forEach(item => {
      if (item.children) {
        const hasActiveChild = item.children.some(child =>
          pathname === child.href || pathname.startsWith(child.href + "/")
        )
        if (hasActiveChild) activeItems.push(item.href)
      }
    })
    setExpandedItems(activeItems)
  }, [pathname])

  const toggleExpanded = (href: string) => {
    setExpandedItems(prev =>
      prev.includes(href) ? prev.filter(i => i !== href) : [...prev, href]
    )
  }

  const handleLinkClick = () => {
    if (isMobile) closeMobile()
  }

  const filteredItems = searchQuery
    ? sidebarItems.filter(item => {
        if (item.separator) return false
        const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase())
        const childMatches = item.children?.some(child =>
          child.title.toLowerCase().includes(searchQuery.toLowerCase())
        )
        return matchesSearch || childMatches
      })
    : sidebarItems

  return (
    <>
      {/* Header */}
      <div className="flex h-14 items-center justify-between border-b px-3 flex-shrink-0">
        {!collapsed ? (
          <Link href="/dashboard" className="flex items-center gap-2.5" onClick={handleLinkClick}>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-green-600 to-green-700 shadow-sm">
              <Wheat className="h-4 w-4 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-gray-900 leading-tight">NATURAS FEED</span>
              <span className="text-[10px] text-gray-400 leading-tight">ERP Sistemi</span>
            </div>
          </Link>
        ) : (
          <Link href="/dashboard" className="mx-auto">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-green-600 to-green-700 shadow-sm">
              <Wheat className="h-4 w-4 text-white" />
            </div>
          </Link>
        )}
        {isMobile ? (
          <Button variant="ghost" size="icon" onClick={closeMobile} className="h-7 w-7 hover:bg-gray-100">
            <X className="h-4 w-4 text-gray-500" />
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className={cn("h-7 w-7 hover:bg-gray-100 flex-shrink-0", collapsed && "hidden")}
          >
            <ChevronLeft className="h-4 w-4 text-gray-500" />
          </Button>
        )}
      </div>

      {/* Collapsed expand button */}
      {collapsed && !isMobile && (
        <div className="flex justify-center py-2 border-b">
          <Button variant="ghost" size="icon" onClick={toggleSidebar} className="h-7 w-7 hover:bg-gray-100">
            <ChevronRight className="h-4 w-4 text-gray-500" />
          </Button>
        </div>
      )}

      {/* Search */}
      {!collapsed && (
        <div className="border-b p-3 flex-shrink-0">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Menüde ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-md border border-gray-200 bg-gray-50 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-green-500 focus:bg-white focus:ring-1 focus:ring-green-500"
            />
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-2 py-2">
        <nav className="space-y-0.5">
          <TooltipProvider delayDuration={0}>
            {filteredItems.map((item, index) => {
              if (item.separator) {
                return !collapsed ? (
                  <div key={"sep-" + index} className="pt-4 pb-1 px-3">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">{item.title}</span>
                  </div>
                ) : (
                  <div key={"sep-" + index} className="my-2 mx-2 border-t border-gray-100" />
                )
              }

              const isActive = pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href + "/"))
              const isExpanded = expandedItems.includes(item.href)
              const hasChildren = item.children && item.children.length > 0

              const buttonContent = (
                <div>
                  {hasChildren ? (
                    <button
                      onClick={() => toggleExpanded(item.href)}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors",
                        isActive ? "bg-green-50 text-green-700" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
                        collapsed && "justify-center px-2"
                      )}
                    >
                      {item.icon && <item.icon className={cn("h-4 w-4 flex-shrink-0", isActive ? "text-green-600" : "text-gray-400")} />}
                      {!collapsed && (
                        <>
                          <span className="flex-1 text-left">{item.title}</span>
                          <ChevronDown className={cn("h-3.5 w-3.5 text-gray-400 transition-transform", isExpanded && "rotate-180")} />
                        </>
                      )}
                    </button>
                  ) : (
                    <Link
                      href={item.href}
                      onClick={handleLinkClick}
                      className={cn(
                        "flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors",
                        isActive ? "bg-green-50 text-green-700" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
                        collapsed && "justify-center px-2"
                      )}
                    >
                      {item.icon && <item.icon className={cn("h-4 w-4 flex-shrink-0", isActive ? "text-green-600" : "text-gray-400")} />}
                      {!collapsed && <span className="flex-1">{item.title}</span>}
                    </Link>
                  )}
                </div>
              )

              return (
                <div key={item.href}>
                  {collapsed && !isMobile ? (
                    <Tooltip>
                      <TooltipTrigger asChild>{buttonContent}</TooltipTrigger>
                      <TooltipContent side="right" className="text-xs">{item.title}</TooltipContent>
                    </Tooltip>
                  ) : buttonContent}

                  {/* Children */}
                  {hasChildren && isExpanded && !collapsed && (
                    <div className="ml-4 mt-0.5 space-y-0.5 border-l border-gray-100 pl-2.5">
                      {item.children?.map(child => {
                        const isChildActive = pathname === child.href
                        return (
                          <Link
                            key={child.href}
                            href={child.href}
                            onClick={handleLinkClick}
                            className={cn(
                              "flex items-center gap-2 rounded-md px-2.5 py-1 text-xs transition-colors",
                              isChildActive
                                ? "bg-green-50 text-green-700 font-medium"
                                : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
                            )}
                          >
                            {child.icon === Plus ? (
                              <Plus className="h-3 w-3" />
                            ) : (
                              <Dot className="h-4 w-4 -ml-1 text-gray-300" />
                            )}
                            <span>{child.title}</span>
                          </Link>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </TooltipProvider>
        </nav>
      </div>

      {/* Footer */}
      {!collapsed && (
        <div className="border-t p-3 flex-shrink-0">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-1.5">
              <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] text-gray-400">Sistem Aktif</span>
            </div>
            <span className="text-[10px] text-gray-300">V.1.2.3</span>
          </div>
        </div>
      )}
    </>
  )
}

export function Sidebar({ className }: { className?: string }) {
  const { isMobileOpen, closeMobile, isCollapsed } = useSidebar()

  return (
    <>
      {/* Desktop sidebar */}
      <aside className={cn(
        "hidden lg:flex h-full flex-col border-r bg-white transition-all duration-300 ease-in-out relative flex-shrink-0",
        isCollapsed ? "w-[60px]" : "w-[260px]",
        className
      )}>
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={closeMobile}
          />
          {/* Sidebar panel */}
          <aside className="absolute left-0 top-0 h-full w-[280px] bg-white shadow-2xl flex flex-col animate-in slide-in-from-left duration-200">
            <SidebarContent isMobile />
          </aside>
        </div>
      )}
    </>
  )
}
