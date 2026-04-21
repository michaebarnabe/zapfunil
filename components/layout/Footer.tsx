import Link from 'next/link'
import { Zap } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t border-gray-100 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 shadow-lg shadow-brand-500/20">
                <Zap className="h-4 w-4 text-white fill-current" />
              </div>
              <span className="text-xl font-black text-gray-900 tracking-tight">
                INTEL <span className="text-brand-500">LEAD</span>
              </span>
            </Link>
            <p className="text-sm text-gray-500 max-w-xs">
              Links inteligentes de WhatsApp com rastreamento de cliques e funil de origem do lead.
            </p>
          </div>

          {/* Product */}
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-3">Produto</h4>
            <ul className="space-y-2">
              <li><Link href="/#como-funciona" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">Como funciona</Link></li>
              <li><Link href="/#planos" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">Planos</Link></li>
              <li><Link href="/cadastro" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">Criar conta</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-3">Legal</h4>
            <ul className="space-y-2">
              <li><Link href="/privacidade" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">Privacidade</Link></li>
              <li><Link href="/termos" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">Termos de uso</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-400">
            © {new Date().getFullYear()} INTEL LEAD. Todos os direitos reservados.
          </p>
          <p className="text-xs text-gray-400">
            Feito com 💚 para vendedores brasileiros
          </p>
        </div>
      </div>
    </footer>
  )
}
