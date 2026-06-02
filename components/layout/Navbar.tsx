'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { Menu, X, TrendingUp } from 'lucide-react'

interface NavbarProps {
  usuarioNome?: string | null
}

export function Navbar({ usuarioNome }: NavbarProps) {
  const [menuAberto, setMenuAberto] = useState(false)

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/20 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 shadow-lg shadow-brand-600/30 transition-transform group-hover:scale-105">
              <TrendingUp className="h-4 w-4 text-white" />
            </div>
            <span className="text-xl font-black text-gray-900 tracking-tight">
              INTEL <span className="text-brand-600">LEAD</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            <Link href="/blog" className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors">
              Blog
            </Link>
            <Link href="/#como-funciona" className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors">
              Como funciona
            </Link>
            <Link href="/#planos" className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors">
              Planos
            </Link>
          </nav>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {usuarioNome ? (
              <>
                <span className="text-sm text-gray-600">Olá, <strong>{usuarioNome}</strong></span>
                <Link href="/dashboard">
                  <Button size="sm">Dashboard</Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm">Entrar</Button>
                </Link>
                <Link href="/cadastro">
                  <Button size="sm">Criar conta grátis</Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
            onClick={() => setMenuAberto(!menuAberto)}
            aria-label="Abrir menu"
          >
            {menuAberto ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {menuAberto && (
          <div className="md:hidden border-t border-gray-100 py-4 space-y-2 animate-fade-in">
            <Link href="/blog" className="block px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100">
              Blog
            </Link>
            <Link href="/#como-funciona" className="block px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100">
              Como funciona
            </Link>
            <Link href="/#planos" className="block px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100">
              Planos
            </Link>
            <div className="pt-2 flex flex-col gap-2">
              <Link href="/login">
                <Button variant="secondary" className="w-full">Entrar</Button>
              </Link>
              <Link href="/cadastro">
                <Button className="w-full">Criar conta grátis</Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
