'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BarChart2, Link2, Plus, Home, Zap, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useState } from 'react'

const navItems = [
  { href: '/dashboard', label: 'Início', icon: Home },
  { href: '/dashboard/links', label: 'Meus Links', icon: Link2 },
  { href: '/dashboard/links/criar', label: 'Criar Link', icon: Plus },
  { href: '/dashboard/estatisticas', label: 'Estatísticas', icon: BarChart2 },
  { href: '/dashboard/plano', label: 'Meu Plano', icon: Zap },
]

export function DashboardSidebar() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-gray-100 min-h-screen">
        {/* Logo */}
        <div className="flex h-16 items-center px-6 border-b border-gray-100">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500">
              <Zap className="h-4 w-4 text-white fill-current" />
            </div>
            <span className="text-xl font-bold text-gray-900">
              Zap<span className="text-brand-500">Funil</span>
            </span>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                )}
              >
                <item.icon className={cn('h-5 w-5', isActive ? 'text-brand-500' : 'text-gray-400')} />
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Upgrade CTA */}
        <div className="p-4">
          <div className="rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 p-4 text-white">
            <p className="text-sm font-semibold mb-1">Faça upgrade para Pro</p>
            <p className="text-xs text-brand-100 mb-3">Links ilimitados + Analytics avançado</p>
            <Link href="/dashboard/plano" className="inline-flex text-xs font-semibold bg-white text-brand-600 px-3 py-1.5 rounded-lg hover:bg-brand-50 transition-colors">
              Ver planos →
            </Link>
          </div>
        </div>
      </aside>

      {/* Mobile sidebar placeholder */}
      <div className="lg:hidden"></div>
    </>
  )
}
