'use client'

import { useRouter } from 'next/navigation'
import { LogOut, Bell, User } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface HeaderProps {
  usuarioNome: string
  usuarioPlano: string
}

export function DashboardHeader({ usuarioNome, usuarioPlano }: HeaderProps) {
  const router = useRouter()

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  return (
    <header className="h-16 border-b border-gray-100 bg-white flex items-center justify-between px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <div className="h-8 w-8 rounded-full bg-brand-100 flex items-center justify-center">
          <User className="h-4 w-4 text-brand-600" />
        </div>
        <div>
          <p className="text-sm font-medium text-gray-900">{usuarioNome}</p>
          <p className="text-xs text-brand-600 font-bold uppercase tracking-wider">{usuarioPlano}</p>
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
