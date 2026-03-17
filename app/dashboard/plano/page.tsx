import { obterSessao } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'
import { Card, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { CheckCircle, Zap, ShieldCheck, CreditCard } from 'lucide-react'
import Link from 'next/link'
import { BotaoCancelarPlano } from '@/components/dashboard/BotaoCancelarPlano'

export const dynamic = 'force-dynamic'

export default async function PlanoPage() {
  const sessao = await obterSessao()
  const isPro = sessao?.plano === 'pro'

  const supabase = createServerSupabaseClient()
  const { count: totalLinks } = sessao?.userId 
    ? await supabase
        .from('links')
        .select('*', { count: 'exact', head: true })
        .eq('usuario_id', sessao.userId)
    : { count: 0 }

  const usoPercent = Math.min(100, Math.floor(((totalLinks || 0) / 3) * 100))

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Seu Plano</h1>
        <p className="text-gray-500 mt-2">Gerencie sua assinatura e limites</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Status Atual */}
        <Card className={isPro ? 'border-brand-500 ring-2 ring-brand-500/10' : ''}>
          <CardBody className="p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className={`h-12 w-12 rounded-2xl flex items-center justify-center ${isPro ? 'bg-brand-50 text-brand-500' : 'bg-gray-100 text-gray-500'}`}>
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-gray-400 font-medium uppercase tracking-wider">Plano Atual</p>
                <h2 className="text-xl font-bold text-gray-900">{isPro ? 'ZapFunil PRO' : 'Grátis'}</h2>
              </div>
            </div>

            <div className="space-y-4 mb-8">
               <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Links ativos</span>
                  <span className="font-bold text-gray-900">{isPro ? 'Ilimitados' : `${totalLinks || 0}/3`}</span>
               </div>
               <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-brand-500 transition-all duration-1000" 
                    style={{ width: isPro ? '100%' : `${usoPercent}%` }} 
                  />
               </div>
               <p className="text-xs text-gray-400">
                  {isPro 
                    ? 'Você tem acesso total a todas as funcionalidades.' 
                    : `Você está usando ${usoPercent}% do seu limite gratuito.`}
               </p>
            </div>

            {isPro ? (
              <BotaoCancelarPlano totalLinks={totalLinks || 0} />
            ) : (
              <p className="text-sm font-medium text-brand-600">Assine o Pro para remover limites →</p>
            )}
          </CardBody>
        </Card>

        {/* Upgrade Card (sempre aparece se for gratis) */}
        {!isPro && (
          <div className="bg-brand-600 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-125 transition-transform">
               <Zap className="h-32 w-32" />
            </div>
            
            <h3 className="text-2xl font-bold mb-2">Venda sem limites!</h3>
            <p className="text-brand-100 text-sm mb-6 leading-relaxed">
              Libere links ilimitados, QR Codes personalizados e rastreamento avançado por apenas:
            </p>

            <div className="mb-8">
               <span className="text-4xl font-black">R$ 29</span>
               <span className="text-brand-200">/mês</span>
            </div>

            <ul className="space-y-3 mb-8">
               {['Links ilimitados', 'Cliques ilimitados', 'Suporte prioritário', 'Estatísticas avançadas'].map(f => (
                 <li key={f} className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-brand-300" />
                    {f}
                 </li>
               ))}
            </ul>

            <Link href="/dashboard/plano/checkout">
               <Button variant="secondary" className="w-full h-12 font-bold shadow-lg shadow-black/20">
                  Fazer Upgrade PRO
               </Button>
            </Link>
          </div>
        )}
      </div>

      <Card>
        <CardBody className="p-6">
           <h4 className="font-bold text-gray-900 flex items-center gap-2 mb-4">
              <CreditCard className="h-4 w-4 text-gray-400" />
              Histórico de Faturamento
           </h4>
           <div className="text-center py-8 text-gray-400 text-sm border-2 border-dashed border-gray-100 rounded-2xl">
              Nenhuma fatura encontrada.
           </div>
        </CardBody>
      </Card>
    </div>
  )
}
