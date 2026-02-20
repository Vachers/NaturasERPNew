"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import {
  Building2,
  Truck,
  Package,
  Warehouse,
  Settings,
  Scale,
  FileText,
  FlaskConical,
  Users,
  UserCheck,
  ClipboardList,
  Lightbulb,
  Database,
  ChevronLeft,
  ChevronRight,
  Home,
  BarChart3,
  ChevronDown,
  Circle,
  Dot,
  CreditCard,
  Factory,
  Cpu,
  FileBarChart,
  Search,
  Plus,
  Activity,
  TrendingUp,
  BookOpen,
  Boxes,
  Clock,
  BarChart2,
  Briefcase,
  DollarSign,
  Calendar,
  Grid3X3,
  FileSpreadsheet,
  Share2,
  Download,
  Upload
} from "lucide-react"
import { useSidebar } from "@/hooks/use-sidebar"

interface MenuItem {
  title: string
  href: string
  icon?: any
  badge?: string | number
  badgeVariant?: "default" | "secondary" | "destructive" | "outline"
  children?: MenuItem[]
  separator?: boolean
}

const sidebarItems: MenuItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: Home,
  },
  {
    title: "Analytics",
    href: "/dashboard/analytics",
    icon: BarChart3,
    badge: "Yeni",
    badgeVariant: "default"
  },
  {
    separator: true,
    title: "Operasyon",
    href: "#",
  },
  {
    title: "Cari İşlemler",
    href: "/dashboard/current-accounts",
    icon: CreditCard,
    children: [
      {
        title: "Cari Kartlar",
        href: "/dashboard/current-accounts/cards",
        icon: Circle
      },
      {
        title: "Hareketler",
        href: "/dashboard/current-accounts/movements",
        icon: Circle
      },
      {
        title: "Raporlar",
        href: "/dashboard/current-accounts/reports",
        icon: Circle
      },
      {
        title: "Yeni Cari",
        href: "/dashboard/current-accounts/cards/new",
        icon: Plus
      },
    ],
  },
  {
    title: "Sevkiyat",
    href: "/dashboard/shipment",
    icon: Truck,
    badge: 3,
    badgeVariant: "secondary",
    children: [
      {
        title: "Sevkiyat Listesi",
        href: "/dashboard/shipment",
        icon: Circle
      },
      {
        title: "Yeni Sevkiyat",
        href: "/dashboard/shipment/new",
        icon: Plus,
        badge: "Yeni"
      },
      {
        title: "Gelen Mallar",
        href: "/dashboard/shipment?type=incoming",
        icon: Circle
      },
      {
        title: "Giden Mallar",
        href: "/dashboard/shipment?type=outgoing",
        icon: Circle
      },
      {
        title: "Depo Transferleri",
        href: "/dashboard/shipment?type=transfer",
        icon: Circle
      },
    ],
  },
  {
    title: "Üretim",
    href: "/dashboard/production",
    icon: Factory,
    children: [
      {
        title: "Üretim Özet",
        href: "/dashboard/production/summary",
        icon: Circle
      },
      {
        title: "Yeni Üretim",
        href: "/dashboard/production/new",
        icon: Plus
      },
      {
        title: "Üretim Planı",
        href: "/dashboard/production/planning",
        icon: Circle
      },
      {
        title: "Hareketler",
        href: "/dashboard/production/movements",
        icon: Circle
      },
      {
        title: "Reçeteler",
        href: "/dashboard/production/recipes",
        icon: Circle
      },
    ],
  },
  {
    title: "Stok",
    href: "/dashboard/inventory",
    icon: Warehouse,
    children: [
      {
        title: "Stok Özet",
        href: "/dashboard/inventory/summary",
        icon: Circle
      },
      {
        title: "Depolar",
        href: "/dashboard/inventory/warehouses",
        icon: Circle
      },
      {
        title: "Ürünler",
        href: "/dashboard/inventory/products",
        icon: Circle
      },
      {
        title: "Hareketler",
        href: "/dashboard/inventory/movements",
        icon: Circle
      },
      {
        title: "Sayım",
        href: "/dashboard/inventory/counting",
        icon: Circle
      },
    ],
  },
  {
    title: "Tanımlar",
    href: "/dashboard/definitions",
    icon: Settings,
    children: [
      {
        title: "Ürün Kategorileri",
        href: "/dashboard/definitions/categories",
        icon: Circle
      },
      {
        title: "Ürün Tipleri",
        href: "/dashboard/definitions/product-types",
        icon: Circle
      },
      {
        title: "Depolar",
        href: "/dashboard/definitions/warehouses",
        icon: Warehouse
      },
      {
        title: "Depo Bölümleri",
        href: "/dashboard/definitions/warehouse-sections",
        icon: Circle
      },
      {
        title: "Ürünler",
        href: "/dashboard/definitions/products",
        icon: Package
      },
    ],
  },
  {
    separator: true,
    title: "Otomasyon",
    href: "#",
  },
  {
    title: "Otomasyon",
    href: "/dashboard/automation",
    icon: Cpu,
    children: [
      {
        title: "Üretim Listesi",
        href: "/dashboard/automation",
        icon: Boxes
      },
      {
        title: "Yeni Üretim Kaydı",
        href: "/dashboard/automation/production/new",
        icon: Plus,
        badge: "Yeni"
      },
    ],
  },
  {
    title: "Dozajlama",
    href: "/dashboard/dosage",
    icon: Scale,
  },
  {
    separator: true,
    title: "Dokümanlar",
    href: "#",
  },
  {
    title: "Belgeler",
    href: "/dashboard/documents",
    icon: FileText,
    children: [
      {
        title: "Doküman Yönetimi",
        href: "/dashboard/documents/management",
        icon: Circle
      },
      {
        title: "Şablonlar",
        href: "/dashboard/documents/templates",
        icon: Circle
      },
      {
        title: "İş Akışları",
        href: "/dashboard/documents/workflow",
        icon: Circle
      },
    ],
  },
  {
    title: "Worksheet",
    href: "/dashboard/worksheet",
    icon: FileSpreadsheet,
    badge: "Excel",
    badgeVariant: "default",
    children: [
      {
        title: "Çalışma Sayfaları",
        href: "/dashboard/worksheet",
        icon: Grid3X3
      },
      {
        title: "Yeni Worksheet",
        href: "/dashboard/worksheet/new",
        icon: Plus,
        badge: "Yeni"
      },
      {
        title: "Şablonlar",
        href: "/dashboard/worksheet/templates",
        icon: Circle
      },
      {
        title: "Paylaşılan",
        href: "/dashboard/worksheet/shared",
        icon: Share2,
        badge: "İşbirliği"
      },
      {
        separator: true,
        title: "İçe/Dışa Aktarım",
        href: "#",
      },
      {
        title: "Excel'den İçe Aktar",
        href: "/dashboard/worksheet/import",
        icon: Upload
      },
      {
        title: "Excel'e Dışa Aktar",
        href: "/dashboard/worksheet/export",
        icon: Download
      },
    ],
  },
  {
    title: "Raporlar",
    href: "/dashboard/reports",
    icon: FileBarChart,
    children: [
      {
        title: "Finansal Raporlar",
        href: "/dashboard/reports/financial",
        icon: Circle
      },
      {
        title: "Operasyonel Raporlar",
        href: "/dashboard/reports/operational",
        icon: Circle
      },
      {
        title: "İnsan Kaynakları",
        href: "/dashboard/reports/hr",
        icon: Circle
      },
      {
        title: "Gelişmiş Analitik",
        href: "/dashboard/reports/analytics",
        icon: Circle
      },
    ],
  },
  {
    separator: true,
    title: "Laboratuvar",
    href: "#",
  },
  {
    title: "Laboratuvar",
    href: "/dashboard/laboratory",
    icon: FlaskConical,
    children: [
      {
        title: "Analizler",
        href: "/dashboard/laboratory/analyses",
        icon: Circle
      },
      {
        title: "Yeni Analiz",
        href: "/dashboard/laboratory/analyses/new",
        icon: Plus
      },
      {
        title: "Numuneler",
        href: "/dashboard/laboratory/samples",
        icon: Circle
      },
      {
        title: "Yeni Numune",
        href: "/dashboard/laboratory/samples/new",
        icon: Plus
      },
      {
        title: "Test Sonuçları",
        href: "/dashboard/laboratory/results",
        icon: Circle
      },
    ],
  },
  {
    separator: true,
    title: "Yönetim",
    href: "#",
  },
  {
    title: "Personel",
    href: "/dashboard/personnel",
    icon: Users,
    children: [
      {
        title: "Personel Listesi",
        href: "/dashboard/personnel/employees",
        icon: Users
      },
      {
        title: "Departmanlar",
        href: "/dashboard/personnel/departments",
        icon: Building2
      },
      {
        title: "Pozisyonlar",
        href: "/dashboard/personnel/positions",
        icon: Briefcase
      },
      {
        separator: true,
        title: "Mesai Yönetimi",
        href: "#",
      },
      {
        title: "Mesai Yönetimi",
        href: "/dashboard/personnel/overtime",
        icon: Clock,
        badge: "Yeni"
      },
      {
        title: "Benim Mesailerim",
        href: "/dashboard/personnel/overtime/my",
        icon: UserCheck,
        badge: "Kişisel"
      },
      {
        separator: true,
        title: "İK Modülleri",
        href: "#",
      },
      {
        title: "HR Analiz Paneli",
        href: "/dashboard/personnel/analytics",
        icon: BarChart2,
        badge: "Yeni"
      },
      {
        title: "Maaş Yönetimi",
        href: "/dashboard/personnel/salary",
        icon: DollarSign
      },
      {
        title: "Devam Takibi",
        href: "/dashboard/personnel/attendance",
        icon: Activity
      },
      {
        title: "İzin Yönetimi",
        href: "/dashboard/personnel/leave",
        icon: Calendar
      },
    ],
  },
  {
    title: "Kullanıcılar",
    href: "/dashboard/users",
    icon: UserCheck,
    children: [
      {
        title: "Kullanıcı Listesi",
        href: "/dashboard/users/list",
        icon: Circle
      },
      {
        title: "Roller ve Yetkiler",
        href: "/dashboard/users/roles",
        icon: Circle
      },
      {
        title: "Aktivite Logları",
        href: "/dashboard/users/logs",
        icon: Circle
      },
    ],
  },
  {
    separator: true,
    title: "Geliştirme",
    href: "#",
  },
  {
    title: "Görevler",
    href: "/dashboard/tasks",
    icon: ClipboardList,
    badge: 5,
    badgeVariant: "destructive",
    children: [
      {
        title: "Proje Yönetimi",
        href: "/dashboard/tasks/projects",
        icon: Circle
      },
      {
        title: "Görev Atama",
        href: "/dashboard/tasks/assignments",
        icon: Circle,
        badge: "5"
      },
    ],
  },
  {
    title: "AR-GE",
    href: "/dashboard/arge",
    icon: Lightbulb,
    children: [
      {
        title: "Projeler",
        href: "/dashboard/arge/projeler",
        icon: Circle
      },
      {
        title: "Araştırmalar",
        href: "/dashboard/arge/arastirmalar",
        icon: Circle
      },
      {
        title: "İnovasyon",
        href: "/dashboard/arge/inovasyon",
        icon: Circle
      },
    ],
  },
  {
    separator: true,
    title: "Sistem",
    href: "#",
  },
  {
    title: "Sistem",
    href: "/dashboard/system",
    icon: Database,
    children: [
      {
        title: "Sistem Ayarları",
        href: "/dashboard/system/settings",
        icon: Circle
      },
      {
        title: "Yedekleme",
        href: "/dashboard/system/backup",
        icon: Circle
      },
    ],
  },
]

export function Sidebar({ className }: { className?: string }) {
  const pathname = usePathname()
  const { isCollapsed, toggleSidebar } = useSidebar()
  const [expandedItems, setExpandedItems] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState("")

  // Auto-expand active menu items
  useEffect(() => {
    const activeItems: string[] = []
    sidebarItems.forEach(item => {
      if (item.children) {
        const hasActiveChild = item.children.some(child => 
          pathname === child.href || pathname.startsWith(child.href + "/")
        )
        if (hasActiveChild) {
          activeItems.push(item.href)
        }
      }
    })
    setExpandedItems(activeItems)
  }, [pathname])

  const toggleExpanded = (href: string) => {
    setExpandedItems(prev =>
      prev.includes(href)
        ? prev.filter(item => item !== href)
        : [...prev, href]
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
    <aside
      className={cn(
        "flex h-full flex-col border-r bg-white transition-all duration-300 ease-in-out relative flex-shrink-0",
        isCollapsed ? "w-[70px]" : "w-[280px]",
        className
      )}
    >
      {/* Floating Expand Button - Only shown when collapsed */}
      {isCollapsed && (
        <div className="fixed top-4 left-[72px] z-[100]">
          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="default"
                  size="sm"
                  onClick={toggleSidebar}
                  className="h-8 w-8 rounded-full bg-green-600 hover:bg-green-700 shadow-2xl border-2 border-white text-white flex items-center justify-center"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right" className="bg-gray-900 text-white">
                Menüyü Genişlet
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      )}

      {/* Header */}
      <div className="flex h-20 items-center justify-between border-b bg-white px-4 pt-2 flex-shrink-0">
        <Link
          href="/dashboard"
          className={cn(
            "flex items-center gap-3 transition-opacity",
            isCollapsed && "opacity-0 pointer-events-none"
          )}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-green-600 to-green-700 shadow-md">
            <Building2 className="h-5 w-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-gray-900">NATURA FEED</span>
            <span className="text-xs text-gray-500">Yem Üretim Sistemi</span>
          </div>
        </Link>
        
        {!isCollapsed && (
          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleSidebar}
                  className="h-8 w-8 hover:bg-gray-100"
                >
                  <ChevronLeft className="h-4 w-4 text-gray-600" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">
                Menüyü Daralt
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
      </div>

      {/* Search Bar */}
      {!isCollapsed && (
        <div className="border-b bg-gray-50/50 p-4 flex-shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Menüde ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition-colors focus:border-green-500 focus:ring-1 focus:ring-green-500"
            />
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <nav className="space-y-1">
          <TooltipProvider delayDuration={0}>
            {filteredItems.map((item, index) => {
              if (item.separator) {
                return (
                  <div
                    key={`separator-${index}`}
                    className={cn(
                      "mb-2 mt-4 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400",
                      isCollapsed && "hidden"
                    )}
                  >
                    {item.title}
                  </div>
                )
              }

              const isActive = pathname === item.href || 
                              (item.href !== "/" && pathname.startsWith(item.href + "/"))
              const isExpanded = expandedItems.includes(item.href)
              const hasChildren = item.children && item.children.length > 0

              return (
                <div key={item.href}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div>
                        {hasChildren ? (
                          <button
                            onClick={() => toggleExpanded(item.href)}
                            className={cn(
                              "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                              isActive
                                ? "bg-green-50 text-green-700 hover:bg-green-100"
                                : "text-gray-700 hover:bg-gray-100",
                              isCollapsed && "justify-center px-2"
                            )}
                          >
                            {item.icon && (
                              <item.icon className={cn(
                                "h-5 w-5 flex-shrink-0",
                                isActive ? "text-green-700" : "text-gray-500"
                              )} />
                            )}
                            {!isCollapsed && (
                              <>
                                <span className="flex-1 text-left">{item.title}</span>
                                {item.badge && (
                                  <Badge 
                                    variant={item.badgeVariant || "secondary"}
                                    className="ml-auto mr-2 h-5 px-1.5 text-xs"
                                  >
                                    {item.badge}
                                  </Badge>
                                )}
                                <ChevronDown
                                  className={cn(
                                    "h-4 w-4 transition-transform",
                                    isExpanded && "rotate-180"
                                  )}
                                />
                              </>
                            )}
                          </button>
                        ) : (
                          <Link
                            href={item.href}
                            className={cn(
                              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                              isActive
                                ? "bg-green-50 text-green-700 hover:bg-green-100"
                                : "text-gray-700 hover:bg-gray-100",
                              isCollapsed && "justify-center px-2"
                            )}
                          >
                            {item.icon && (
                              <item.icon className={cn(
                                "h-5 w-5 flex-shrink-0",
                                isActive ? "text-green-700" : "text-gray-500"
                              )} />
                            )}
                            {!isCollapsed && (
                              <>
                                <span className="flex-1">{item.title}</span>
                                {item.badge && (
                                  <Badge 
                                    variant={item.badgeVariant || "secondary"}
                                    className="ml-auto h-5 px-1.5 text-xs"
                                  >
                                    {item.badge}
                                  </Badge>
                                )}
                              </>
                            )}
                          </Link>
                        )}
                      </div>
                    </TooltipTrigger>
                    {isCollapsed && (
                      <TooltipContent side="right" className="p-0 max-w-xs">
                        <div className="p-3">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-medium">{item.title}</span>
                            {item.badge && (
                              <Badge variant={item.badgeVariant || "secondary"} className="ml-auto">
                                {item.badge}
                              </Badge>
                            )}
                          </div>
                          {hasChildren && (
                            <div className="space-y-1">
                              <div className="text-xs text-muted-foreground mb-1">Alt Menüler:</div>
                              {item.children?.slice(0, 4).map((child) => (
                                <div key={child.href} className="text-xs text-gray-600 flex items-center gap-1">
                                  <span>• {child.title}</span>
                                  {child.badge && (
                                    <Badge variant="outline" className="h-4 px-1 text-[10px]">
                                      {child.badge}
                                    </Badge>
                                  )}
                                </div>
                              ))}
                              {item.children && item.children.length > 4 && (
                                <div className="text-xs text-muted-foreground">+{item.children.length - 4} daha...</div>
                              )}
                            </div>
                          )}
                        </div>
                      </TooltipContent>
                    )}
                  </Tooltip>

                  {/* Children Items */}
                  {hasChildren && isExpanded && !isCollapsed && (
                    <div className="ml-5 mt-1 space-y-0.5 border-l border-gray-200 pl-2">
                      {item.children?.map((child) => {
                        const isChildActive = pathname === child.href
                        
                        return (
                          <Link
                            key={child.href}
                            href={child.href}
                            className={cn(
                              "flex items-center gap-2 rounded-md px-3 py-1.5 text-sm transition-colors",
                              isChildActive
                                ? "bg-green-50 text-green-700 font-medium"
                                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                            )}
                          >
                            {child.icon === Plus ? (
                              <Plus className="h-3 w-3" />
                            ) : (
                              <Dot className="h-4 w-4 -ml-1" />
                            )}
                            <span>{child.title}</span>
                            {child.badge && (
                              <Badge 
                                variant="outline" 
                                className="ml-auto h-5 px-1.5 text-xs"
                              >
                                {child.badge}
                              </Badge>
                            )}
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
      <div className="border-t bg-gray-50/50 p-3 flex-shrink-0">
        {!isCollapsed ? (
          <div className="flex items-center justify-between rounded-lg bg-gradient-to-r from-green-50 to-emerald-50 p-3 border border-green-100">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-green-600" />
              <span className="text-xs font-medium text-gray-700">Sistem Durumu</span>
            </div>
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              Aktif
            </Badge>
          </div>
        ) : (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex justify-center">
                  <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                </div>
              </TooltipTrigger>
              <TooltipContent side="right">
                Sistem Aktif
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
      </div>
    </aside>
  )
}
