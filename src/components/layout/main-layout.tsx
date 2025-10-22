"use client"

import React from "react"
import { Sidebar } from "./sidebar"
import { Topbar } from "./topbar"
import { SidebarProvider } from "@/hooks/use-sidebar"

interface MainLayoutProps {
  children: React.ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <SidebarProvider>
      <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex flex-1 flex-col">
          <Topbar />
          <main className="flex-1 bg-gray-50/50 p-8 pt-6 overflow-y-auto">
            <div className="w-full min-h-full">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  )
}
