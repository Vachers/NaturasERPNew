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
  CreditCard, Factory, Cpu, FileBarChart, Search, Activity,
  FileSpreadsheet, Plus, DollarSign, Calendar, Clock, Briefcase,
  BarChart2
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
    title: "Cari \u0130\u015flemler", href: "/dashboard/current-accounts", icon: CreditCard,
    children: [
      { title: "Cari Kartlar", href: "/dashboard/current-accounts/cards" },
      { title: "Hareketler", href: "/dashboard/current-accounts/movements" },
      { title: "Raporlar", href: "/dashboard/current-accounts/reports" },
    ],
  },
  {
    title: "Sevkiyat", href: "/dashboard/shipment", icon: Truck,
    children: [
      { title: "Sevkiyat Listesi", href: "/dashboard/shipment" },
      { title: "Yeni Sevkiyat", href: "/dashboard/shipment/new", icon: Plus },
    ],
  },
  {
    title: "\u00dcretim", href: "/dashboard/production", icon: Factory,
    children: [
      { title: "\u00dcretim \u00d6zet", href: "/dashboard/production/summary" },
      { title: "\u00dcretim Plan\u0131", href: "/dashboard/production/planning" },
      { title: "Hareketler", href: "/dashboard/production/movements" },
      { title: "Re\u00e7eteler", href: "/dashboard/production/recipes" },
    ],
  },
  {
    title: "Stok", href: "/dashboard/inventory", icon: Warehouse,
    children: [
      { title: "Stok Durumu", href: "/dashboard/inventory" },
      { title: "Depolar", href: "/dashboard/definitions/warehouses" },
      { title: "\u00dcr\u00fcnler", href: "/dashboard/definitions/products" },
    ],
  },
  {
    title: "Tan\u0131mlar", href: "/dashboard/definitions", icon: Settings,
    children: [
      { title: "\u00dcr\u00fcn Kategorileri", href: "/dashboard/definitions/categories" },
      { title: "\u00dcr\u00fcn Tipleri", href: "/dashboard/definitions/product-types" },
      { title: "Depolar", href: "/dashboard/definitions/warehouses" },
      { title: "Depo B\u00f6l\u00fcmleri", href: "/dashboard/definitions/warehouse-sections" },
      { title: "\u00dcr\u00fcnler", href: "/dashboard/definitions/products" },
    ],
  },
  { separator: true, title: "Otomasyon", href: "#" },
  {
    title: "Otomasyon", href: "/dashboard/automation", icon: Cpu,
    children: [
      { title: "\u00dcretim Listesi", href: "/dashboard/automation" },
      { title: "Yeni \u00dcretim Kayd\u0131", href: "/dashboard/automation/production/new", icon: Plus },
    ],
  },
  { title: "Dozajlama", href: "/dashboard/dosage", icon: Scale },
  { separator: true, title: "Dok\u00fcmanlar", href: "#" },
  {
    title: "Belgeler", href: "/dashboard/documents", icon: FileText,
    children: [
      { title: "Dok\u00fcman Y\u00f6netimi", href: "/dashboard/documents/management" },
      { title: "\u015eablonlar", href: "/dashboard/documents/templates" },
      { title: "\u0130\u015f Ak\u0131\u015flar\u0131", href: "/dashboard/documents/workflow" },
    ],
  },
  {
    title: "Worksheet", href: "/dashboard/worksheet", icon: FileSpreadsheet,
    children: [
      { title: "\u00c7al\u0131\u015fma Sayfalar\u0131", href: "/dashboard/worksheet" },
      { title: "Yeni Worksheet", href: "/dashboard/worksheet/new", icon: Plus },
      { title: "\u015eablonlar", href: "/dashboard/worksheet/templates" },
    ],
  },
  { title: "Raporlar", href: "/dashboard/reports", icon: FileBarChart },
  { separator: true, title: "Laboratuvar", href: "#" },
  {
    title: "Laboratuvar", href: "/dashboard/laboratory", icon: FlaskConical,
    children: [
      { title: "Analizler", href: "/dashboard/laboratory/analyses" },
      { title: "Numuneler", href: "/dashboard/laboratory/samples" },
      { title: "Test Sonu\u00e7lar\u0131", href: "/dashboard/laboratory/results" },
    ],
  },
  { separator: true, title: "Y\u00f6netim", href: "#" },
  {
    title: "Personel", href: "/dashboard/personnel", icon: Users,
    children: [
      { title: "Personel Listesi", href: "/dashboard/personnel/employees" },
      { title: "Departmanlar", href: "/dashboard/personnel/departments" },
      { title: "Pozisyonlar", href: "/dashboard/personnel/positions" },
      { title: "Mesai Y\u00f6netimi", href: "/dashboard/personnel/overtime" },
      { title: "Maa\u015f Y\u00f6netimi", href: "/dashboard/personnel/salary" },
      { title: "\u0130zin Y\u00f6netimi", href: "/dashboard/personnel/leave" },
    ],
  },
  {
    title: "Kullan\u0131c\u0131lar", href: "/dashboard/users", icon: UserCheck,
    children: [
      { title: "Kullan\u0131c\u0131 Listesi", href: "/dashboard/users/list" },
      { title: "Roller ve Yetkiler", href: "/dashboard/users/roles" },
      { title: "Aktivite Loglar\u0131", href: "/dashboard/users/logs" },
    ],
  },
  { separator: true, title: "Geli\u015ftirme", href: "#" },
  {
    title: "G\u00f6revler", href: "/dashboard/tasks", icon: ClipboardList,
    children: [
      { title: "Proje Y\u00f6netimi", href: "/dashboard/tasks/projects" },
      { title: "G\u00f6rev Atama", href: "/dashboard/tasks/assignments" },
    ],
  },
  {
    title: "AR-GE", href: "/dashboard/arge", icon: Lightbulb,
    children: [
      { title: "Projeler", href: "/dashboard/arge/projeler" },
      { title: "Ara\u015ft\u0131rmalar", href: "/dashboard/arge/arastirmalar" },
      { title: "\u0130novasyon", href: "/dashboard/arge/inovasyon" },
    ],
  },
  { separator: true, title: "Sistem", href: "#" },
  {
    title: "Sistem", href: "/dashboard/system", icon: Database,
    children: [
      { title: "Sistem Ayarlar\u0131", href: "/dashboard/system/settings" },
      { title: "Yedekleme", href: "/dashboard/system/backup" },
    ],
  },
]

export function Sidebar({ className }: { className?: string }) {
  const pathname = usePathname()
  const { isCollapsed, toggleSidebar } = useSidebar()
  const [expandedItems, setExpandedItems] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState("")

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
    <aside className={cn(
      "flex h-full flex-col border-r bg-white transition-all duration-300 ease-in-out relative flex-shrink-0",
      isCollapsed ? "w-[60px]" : "w-[260px]",
      className
    )}>
      {/* Header */}
      <div className="flex h-14 items-center justify-between border-b px-3 flex-shrink-0">
        {!isCollapsed ? (
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-green-600 to-green-700 shadow-sm">
              <Building2 className="h-4 w-4 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-gray-900 leading-tight">NATURA FEED</span>
              <span className="text-[10px] text-gray-400 leading-tight">ERP Sistemi</span>
            </div>
          </Link>
        ) : (
          <Link href="/dashboard" className="mx-auto">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-green-600 to-green-700 shadow-sm">
              <Building2 className="h-4 w-4 text-white" />
            </div>
          </Link>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className={cn("h-7 w-7 hover:bg-gray-100 flex-shrink-0", isCollapsed && "hidden")}
        >
          <ChevronLeft className="h-4 w-4 text-gray-500" />
        </Button>
      </div>

      {/* Collapsed expand button */}
      {isCollapsed && (
        <div className="flex justify-center py-2 border-b">
          <Button variant="ghost" size="icon" onClick={toggleSidebar} className="h-7 w-7 hover:bg-gray-100">
            <ChevronRight className="h-4 w-4 text-gray-500" />
          </Button>
        </div>
      )}

      {/* Search */}
      {!isCollapsed && (
        <div className="border-b p-3 flex-shrink-0">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Men\u00fcde ara..."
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
                return !isCollapsed ? (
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
                        isCollapsed && "justify-center px-2"
                      )}
                    >
                      {item.icon && <item.icon className={cn("h-4 w-4 flex-shrink-0", isActive ? "text-green-600" : "text-gray-400")} />}
                      {!isCollapsed && (
                        <>
                          <span className="flex-1 text-left">{item.title}</span>
                          <ChevronDown className={cn("h-3.5 w-3.5 text-gray-400 transition-transform", isExpanded && "rotate-180")} />
                        </>
                      )}
                    </button>
                  ) : (
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors",
                        isActive ? "bg-green-50 text-green-700" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
                        isCollapsed && "justify-center px-2"
                      )}
                    >
                      {item.icon && <item.icon className={cn("h-4 w-4 flex-shrink-0", isActive ? "text-green-600" : "text-gray-400")} />}
                      {!isCollapsed && <span className="flex-1">{item.title}</span>}
                    </Link>
                  )}
                </div>
              )

              return (
                <div key={item.href}>
                  {isCollapsed ? (
                    <Tooltip>
                      <TooltipTrigger asChild>{buttonContent}</TooltipTrigger>
                      <TooltipContent side="right" className="text-xs">{item.title}</TooltipContent>
                    </Tooltip>
                  ) : buttonContent}

                  {/* Children */}
                  {hasChildren && isExpanded && !isCollapsed && (
                    <div className="ml-4 mt-0.5 space-y-0.5 border-l border-gray-100 pl-2.5">
                      {item.children?.map(child => {
                        const isChildActive = pathname === child.href
                        return (
                          <Link
                            key={child.href}
                            href={child.href}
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
      {!isCollapsed && (
        <div className="border-t p-3 flex-shrink-0">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-1.5">
              <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] text-gray-400">Sistem Aktif</span>
            </div>
            <span className="text-[10px] text-gray-300">V.1.2.1</span>
          </div>
        </div>
      )}
    </aside>
  )
}
