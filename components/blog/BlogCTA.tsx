import Link from 'next/link'
import { Sparkles, ArrowRight } from 'lucide-react'

export function BlogCTA() {
  return (
    <div className="mt-16 bg-gradient-to-br from-brand-900 to-brand-700 rounded-3xl p-8 md:p-12 text-center text-white shadow-xl shadow-brand-900/20">
      <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-white/10 mb-6 backdrop-blur-sm">
        <Sparkles className="h-8 w-8 text-brand-300" />
      </div>
      <h2 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight">
        Pronto para transformar cliques em dados reais?
      </h2>
      <p className="text-brand-100 mb-8 max-w-2xl mx-auto text-lg leading-relaxed">
        Não perca mais dinheiro enviando tráfego cego para o WhatsApp. Descubra a origem, capture UTMs e gere leads qualificados antes mesmo do primeiro "Olá".
      </p>
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link 
          href="/cadastro" 
          className="bg-white text-brand-900 px-8 py-4 rounded-full font-bold text-lg hover:bg-brand-50 transition-colors inline-flex items-center justify-center gap-2"
        >
          Criar minha conta Grátis
          <ArrowRight className="h-5 w-5" />
        </Link>
        <Link 
          href="/" 
          className="bg-brand-800/50 hover:bg-brand-800/80 text-white px-8 py-4 rounded-full font-bold text-lg border border-brand-700 transition-colors inline-flex items-center justify-center"
        >
          Saber mais
        </Link>
      </div>
    </div>
  )
}
