"use client"

import React from "react"
import { Bell, User, LogOut, Settings, Shield, Menu } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAuth } from "@/components/auth/auth-provider"
import { useSidebar } from "@/hooks/use-sidebar"

const roleLabels: Record<string, string> = {
  ADMIN: "Yönetici",
  MANAGER: "Müdür",
  USER: "Kullanıcı",
  VIEWER: "Görüntüleyici",
}

export function Topbar({ className }: { className?: string }) {
  const { user, logout } = useAuth()
  const { openMobile } = useSidebar()

  const initials = (user?.name || "")
    .split(" ")
    .map(w => w.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 2) || "?"

  const handleLogout = async () => {
    await logout()
  }

  return (
    <header className={cn(
      "sticky top-0 z-40 w-full bg-white/95 backdrop-blur border-b",
      className
    )}>
      <div className="flex h-14 items-center justify-between px-3 sm:px-4 lg:px-6">
        {/* Left: hamburger on mobile */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={openMobile}
            className="lg:hidden h-9 w-9 rounded-lg hover:bg-gray-100"
            aria-label="Menüyü aç"
          >
            <Menu className="h-5 w-5 text-gray-600" />
          </Button>
          <div className="flex-1" />
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Notifications */}
          <Button variant="ghost" size="icon" className="relative h-9 w-9 rounded-lg hover:bg-gray-100">
            <Bell className="h-4 w-4 text-gray-600" />
            <span className="sr-only">Bildirimler</span>
          </Button>

          {/* User menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-9 gap-2 px-2 hover:bg-gray-100 rounded-lg">
                <Avatar className="h-7 w-7">
                  <AvatarFallback className="bg-green-100 text-green-700 font-semibold text-xs">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium text-gray-700 hidden sm:inline">
                  {user?.name || "Kullanıcı"}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium">{user?.name || "Kullanıcı"}</p>
                  <p className="text-xs text-muted-foreground">{user?.email || ""}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <Shield className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">{roleLabels[user?.role || ""] || user?.role}</span>
                    {user?.department && (
                      <span className="text-xs text-muted-foreground">• {user.department}</span>
                    )}
                  </div>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <User className="mr-2 h-4 w-4" />
                <span>Profil</span>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Settings className="mr-2 h-4 w-4" />
                <span>Ayarlar</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-red-600 focus:text-red-600 focus:bg-red-50">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Çıkış Yap</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
