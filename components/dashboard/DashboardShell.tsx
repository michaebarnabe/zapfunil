'use client'

import { useState } from 'react'
import { DashboardSidebar } from '@/components/dashboard/Sidebar'
import { DashboardHeader } from '@/components/dashboard/Header'

interface DashboardShellProps {
  children: React.ReactNode
  usuarioNome: string
  usuarioPlano: string
}

export function DashboardShell({ children, usuarioNome, usuarioPlano }: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar - Handles both Desktop and Mobile Drawer */}
      <DashboardSidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
      
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Header - Trigger for Mobile Menu */}
        <DashboardHeader 
          usuarioNome={usuarioNome} 
          usuarioPlano={usuarioPlano} 
          onOpenMenu={() => setSidebarOpen(true)} 
        />
        
        {/* Main Content Area - 100% width with 'respiro' */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 w-full">
          {children}
        </main>
      </div>
    </div>
  )
}
