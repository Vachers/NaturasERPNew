"use client"

import React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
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
  BarChart3
} from "lucide-react"
import { useSidebar } from "@/hooks/use-sidebar"

const sidebarItems = [
  {
    title: "Ana Sayfa",
    href: "/",
    icon: Home,
  },
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: BarChart3,
  },
  {
    title: "Cari Bilgiler",
    href: "/cari",
    icon: Building2,
    children: [
      { title: "Cari Kart Listesi", href: "/cari/kartlar" },
      { title: "Cari Hareketler", href: "/cari/hareketler" },
      { title: "Cari Raporlar", href: "/cari/raporlar" },
    ],
  },
  {
    title: "Sevkiyat",
    href: "/sevkiyat",
    icon: Truck,
    children: [
      { title: "Sevkiyat Listeleri", href: "/sevkiyat/listeler" },
      { title: "Yeni Sevkiyat", href: "/sevkiyat/yeni" },
      { title: "Gelen Sevkiyatlar", href: "/sevkiyat/gelen" },
      { title: "Giden Sevkiyatlar", href: "/sevkiyat/giden" },
      { title: "Sevkiyat Raporları", href: "/sevkiyat/raporlar" },
      { title: "Araç Bilgileri", href: "/sevkiyat/araclar" },
    ],
  },
  {
    title: "Üretim",
    href: "/uretim",
    icon: Package,
    children: [
      { title: "Üretim Özet", href: "/uretim/ozet" },
      { title: "Üretim Hareketleri", href: "/uretim/hareketler" },
      { title: "Üretim Planlama", href: "/uretim/planlama" },
    ],
  },
  {
    title: "Stok",
    href: "/stok",
    icon: Warehouse,
    children: [
      { title: "Stok Özet", href: "/stok/ozet" },
      { title: "Depo Detayları", href: "/stok/depo" },
      { title: "Ürünlere Göre Stok", href: "/stok/urunler" },
      { title: "Stok Hareketleri", href: "/stok/hareketler" },
    ],
  },
  {
    title: "Otomasyon",
    href: "/otomasyon",
    icon: Settings,
    children: [
      { title: "Otomasyon Verileri", href: "/otomasyon/veriler" },
      { title: "Hammade Karıştırma", href: "/otomasyon/karistirma" },
    ],
  },
  {
    title: "Dozajlama",
    href: "/dozajlama",
    icon: Scale,
  },
  {
    title: "Belge Oluştur",
    href: "/belge",
    icon: FileText,
    children: [
      { title: "Teklif", href: "/belge/teklif" },
      { title: "Proforma", href: "/belge/proforma" },
      { title: "LOI", href: "/belge/loi" },
    ],
  },
  {
    title: "Laboratuvar",
    href: "/labaratuvar",
    icon: FlaskConical,
    children: [
      { title: "Analiz Sonuçları", href: "/labaratuvar/analizler" },
      { title: "Numune Kayıtları", href: "/labaratuvar/numuneler" },
    ],
  },
  {
    title: "Personel",
    href: "/personel",
    icon: Users,
    children: [
      { title: "Personel Listesi", href: "/personel/liste" },
      { title: "Maaş ve Kazançlar", href: "/personel/maas" },
      { title: "Mesai Takibi", href: "/personel/mesai" },
    ],
  },
  {
    title: "Kullanıcılar",
    href: "/kullanicilar",
    icon: UserCheck,
    children: [
      { title: "Kullanıcı Listesi", href: "/kullanicilar/liste" },
      { title: "Yetkilendirme", href: "/kullanicilar/yetki" },
    ],
  },
  {
    title: "Task & Bugs",
    href: "/task",
    icon: ClipboardList,
    children: [
      { title: "Görevler", href: "/task/gorevler" },
      { title: "Hatalar", href: "/task/hatalar" },
    ],
  },
  {
    title: "ARGE",
    href: "/arge",
    icon: Lightbulb,
    children: [
      { title: "Projeler", href: "/arge/projeler" },
      { title: "Araştırmalar", href: "/arge/arastirmalar" },
    ],
  },
  {
    title: "Sistem",
    href: "/sistem",
    icon: Database,
    children: [
      { title: "DB Explorer", href: "/sistem/db" },
      { title: "Sistem Ayarları", href: "/sistem/ayarlar" },
      { title: "Yapay Zeka API", href: "/sistem/ai" },
      { title: "SMTP", href: "/sistem/smtp" },
      { title: "SMS", href: "/sistem/sms" },
    ],
  },
]

interface SidebarProps {
  className?: string
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname()
  const { isCollapsed, toggleSidebar } = useSidebar()

  return (
    <div className={cn(
      "relative border-r bg-gray-100/40 dark:bg-gray-800/40 transition-all duration-300",
      isCollapsed ? "w-16" : "w-64",
      className
    )}>
      <div className="flex h-full flex-col">
        <div className="flex h-16 items-center border-b px-4">
          {!isCollapsed && (
            <div className="flex items-center gap-2">
              <Building2 className="h-6 w-6" />
              <span className="font-semibold">Pareto ERP</span>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className={cn(
              "ml-auto",
              isCollapsed && "mx-auto"
            )}
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </Button>
        </div>
        <ScrollArea className="flex-1 px-2 py-4">
          <nav className="grid gap-1">
            {sidebarItems.map((item) => (
              <SidebarItem
                key={item.href}
                item={item}
                pathname={pathname}
                isCollapsed={isCollapsed}
              />
            ))}
          </nav>
        </ScrollArea>
      </div>
    </div>
  )
}

interface SidebarItemProps {
  item: typeof sidebarItems[0]
  pathname: string
  isCollapsed: boolean
}

function SidebarItem({ item, pathname, isCollapsed }: SidebarItemProps) {
  const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
  const [isExpanded, setIsExpanded] = React.useState(isActive)

  if (item.children) {
    return (
      <div>
        <Button
          variant={isActive ? "secondary" : "ghost"}
          className={cn(
            "w-full justify-start",
            isCollapsed && "justify-center px-2",
            isActive && "bg-secondary"
          )}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <item.icon className={cn("h-4 w-4", !isCollapsed && "mr-2")} />
          {!isCollapsed && (
            <>
              <span className="flex-1 text-left">{item.title}</span>
              <ChevronRight
                className={cn(
                  "h-4 w-4 transition-transform",
                  isExpanded && "rotate-90"
                )}
              />
            </>
          )}
        </Button>
        {isExpanded && !isCollapsed && (
          <div className="ml-4 mt-1 space-y-1">
            {item.children.map((child) => (
              <Link key={child.href} href={child.href}>
                <Button
                  variant={pathname === child.href ? "secondary" : "ghost"}
                  className="w-full justify-start"
                  size="sm"
                >
                  <span className="ml-2">{child.title}</span>
                </Button>
              </Link>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <Link href={item.href}>
      <Button
        variant={isActive ? "secondary" : "ghost"}
        className={cn(
          "w-full justify-start",
          isCollapsed && "justify-center px-2",
          isActive && "bg-secondary"
        )}
      >
        <item.icon className={cn("h-4 w-4", !isCollapsed && "mr-2")} />
        {!isCollapsed && <span>{item.title}</span>}
      </Button>
    </Link>
  )
}