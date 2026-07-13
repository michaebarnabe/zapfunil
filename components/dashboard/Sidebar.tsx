'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BarChart2, Link2, Plus, Home, TrendingUp, X, Globe, Clock, Menu, User, Settings, MessageSquare, Users } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { FeedbackModal } from './FeedbackModal'

const navItems = [
  { href: '/dashboard', label: 'Visão Geral', icon: Home },
  { href: '/dashboard/clientes', label: 'Clientes', icon: Users },
  { href: '/dashboard/links', label: 'Links', icon: Link2 },
  { href: '/dashboard/leads', label: 'Leads (CRM)', icon: Users },
  { href: '/dashboard/agencia', label: 'Config. da Agência', icon: Settings },
  { href: '/dashboard/plano', label: 'Meu Plano', icon: TrendingUp },
]

interface SidebarProps {
  isOpen: boolean
  setIsOpen: (open: boolean) => void
}

export function DashboardSidebar({ isOpen, setIsOpen }: SidebarProps) {
  const pathname = usePathname()
  const [diasRestantes, setDiasRestantes] = useState<number | null>(null)
  const [isTrial, setIsTrial] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [isInfluencer, setIsInfluencer] = useState(false)
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const [modoQA, setModoQA] = useState<'admin' | 'agencia'>('admin')

  // Fecha o menu ao mudar de rota no mobile
  useEffect(() => {
    setIsOpen(false)
  }, [pathname, setIsOpen])

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch('/api/auth/me')
        const data = await res.json()
        if (data.usuario) {
          setDiasRestantes(data.usuario.diasRestantesTrial)
          setIsTrial(data.usuario.diasRestantesTrial > 0 && data.usuario.plano === 'trial')
          setIsAdmin(data.usuario.role === 'admin')
          setIsInfluencer(data.usuario.role === 'influencer')
        }
      } catch (e) {
        console.error('Erro ao buscar usuário')
      }
    }
    fetchUser()
  }, [])

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white">
      {/* Logo & Close Button (Mobile) */}
      <div className="flex h-16 items-center justify-between px-6 border-b border-gray-100">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600">
            <TrendingUp className="h-4 w-4 text-white" />
          </div>
          <span className="text-xl font-black text-gray-900 tracking-tight">
            INTEL <span className="text-brand-600">LEAD</span>
          </span>
        </Link>
        <Button
          variant="ghost"
          size="sm"
          className="lg:hidden p-1"
          onClick={() => setIsOpen(false)}
        >
          <X className="h-6 w-6 text-gray-400" />
        </Button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {/* Switch de QA para Admins */}
        {isAdmin && (
          <div className="px-3 py-2 mb-2 bg-indigo-50/50 rounded-xl border border-indigo-100 flex items-center justify-between">
            <span className="text-[10px] font-bold text-indigo-800 uppercase tracking-wider">Modo de Visão</span>
            <div className="flex bg-white rounded-lg p-0.5 shadow-sm border border-indigo-100">
              <button 
                onClick={() => setModoQA('admin')}
                className={cn('px-2 py-1 text-[10px] font-bold rounded-md transition-colors', modoQA === 'admin' ? 'bg-indigo-600 text-white' : 'text-gray-500 hover:bg-gray-50')}
              >
                ADMIN
              </button>
              <button 
                onClick={() => setModoQA('agencia')}
                className={cn('px-2 py-1 text-[10px] font-bold rounded-md transition-colors', modoQA === 'agencia' ? 'bg-brand-600 text-white' : 'text-gray-500 hover:bg-gray-50')}
              >
                AGÊNCIA
              </button>
            </div>
          </div>
        )}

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

        {/* Link de Gestão (Visível apenas para Admin no Modo Admin) */}
        {isAdmin && modoQA === 'admin' && (
          <div className="pt-4 mt-4 border-t border-gray-100">
            <p className="px-3 mb-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Administração Master</p>
            <Link
              href="/gestao"
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                pathname.startsWith('/gestao')
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              )}
            >
              <Settings className={cn('h-5 w-5', pathname.startsWith('/gestao') ? 'text-indigo-500' : 'text-gray-400')} />
              Gestão Global (Admin)
            </Link>
          </div>
        )}

        {/* Link de Feedback (Visível apenas para Influencer) */}
        {(isInfluencer || isAdmin) && (
          <div className="pt-4 mt-4 border-t border-gray-100">
            <p className="px-3 mb-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Parceria</p>
            <button
              onClick={() => setFeedbackOpen(true)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors text-gray-600 hover:bg-gray-50 hover:text-gray-900"
            >
              <MessageSquare className="h-5 w-5 text-gray-400" />
              Enviar Feedback
            </button>
          </div>
        )}
      </nav>

      {/* Trial/Upgrade CTA */}
      <div className="p-4 border-t border-gray-50">
        {diasRestantes !== null && diasRestantes > 0 ? (
          <div className="rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 p-4 text-white">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="h-4 w-4" />
              <p className="text-sm font-semibold">Período de teste</p>
            </div>
            <p className="text-xs text-amber-100 mb-3">
              Você tem {diasRestantes} dias restantes do seu trial
            </p>
            <Link 
              href="/dashboard/plano" 
              className="block w-full text-center text-xs font-semibold bg-white text-amber-600 px-3 py-2 rounded-lg hover:bg-amber-50 transition-colors"
            >
              Ativar agora →
            </Link>
          </div>
        ) : (
          <div className="rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 p-4 text-white">
            <p className="text-sm font-semibold mb-1">Assinatura Ativa</p>
            <p className="text-xs text-brand-100 mb-3">Acesso completo a todos os recursos</p>
            <Link 
              href="/dashboard/plano" 
              className="block w-full text-center text-xs font-semibold bg-white text-brand-600 px-3 py-2 rounded-lg hover:bg-brand-50 transition-colors"
            >
              Gerenciar →
            </Link>
          </div>
        )}
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Sidebar (Fixed) */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-gray-100 h-screen sticky top-0">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar (Drawer) */}
      <div 
        className={cn(
          "fixed inset-0 z-50 lg:hidden transition-opacity duration-300",
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
      >
        {/* Overlay */}
        <div 
          className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm" 
          onClick={() => setIsOpen(false)}
        />
        
        {/* Drawer content */}
        <aside 
          className={cn(
            "absolute inset-y-0 left-0 w-72 max-w-[80vw] bg-white shadow-2xl transition-transform duration-300 ease-in-out",
            isOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          {SidebarContent}
        </aside>
      </div>

      <FeedbackModal isOpen={feedbackOpen} setIsOpen={setFeedbackOpen} />
    </>
  )
}
