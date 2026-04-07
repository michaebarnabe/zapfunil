'use client'

import { useRouter } from 'next/navigation'
import { LogOut, Bell, User, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface HeaderProps {
  usuarioNome: string
  usuarioPlano: string
  onOpenMenu: () => void
}

export function DashboardHeader({ usuarioNome, usuarioPlano, onOpenMenu }: HeaderProps) {
  const router = useRouter()

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  return (
    <header className="h-16 border-b border-gray-100 bg-white flex items-center justify-between px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={onOpenMenu}
          className="lg:hidden p-1 mr-1"
          id="btn-open-menu"
        >
          <Menu className="h-6 w-6 text-gray-600" />
        </Button>
        <div className="h-8 w-8 rounded-full bg-brand-100 flex items-center justify-center">
          <User className="h-4 w-4 text-brand-600" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-900 truncate max-w-[100px] sm:max-w-[200px]">{usuarioNome}</p>
          <p className="text-[10px] text-brand-600 font-bold uppercase tracking-wider">{usuarioPlano}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          className="text-gray-500"
          id="btn-logout"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Sair</span>
        </Button>
      </div>
    </header>
  )
}
