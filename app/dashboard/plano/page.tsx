import { obterSessao, isTrialValido, getDiasRestantesTrial } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'
import { Card, CardBody } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CheckCircle, ShieldCheck, AlertTriangle } from 'lucide-react'
import Link from 'next/link'
import { UpgradeFallback } from '@/components/dashboard/UpgradeFallback'

export const dynamic = 'force-dynamic'

export default async function PlanoPage() {
  const sessao = await obterSessao()
  if (!sessao || !sessao.agencia_id) return null

  const isTrial = isTrialValido(sessao.trial_expires_at)
  const diasRestantesTrial = getDiasRestantesTrial(sessao.trial_expires_at)

  const supabase = createServerSupabaseClient()

  // Buscar agência e seu plano atual
  const { data: agenciaInfo } = await supabase
    .from('agencias')
    .select('plano_id, planos(nome, limite_clientes)')
    .eq('id', sessao.agencia_id)
    .single()

  const { data: clientes } = await supabase
    .from('clientes')
    .select('id')
    .eq('agencia_id', sessao.agencia_id)

  const clientesUsados = clientes?.length || 0
  const limiteAtual = (agenciaInfo?.planos as any)?.limite_clientes || 0
  const nomePlanoAtual = (agenciaInfo?.planos as any)?.nome || 'Sem Plano / Trial'
  const temPlanoAssinado = !!agenciaInfo?.plano_id

  const porcentagemUso = limiteAtual > 0 ? Math.min((clientesUsados / limiteAtual) * 100, 100) : 0

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      <UpgradeFallback />
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Gerenciar Plano</h1>
        <p className="text-gray-500 mt-2">Sua assinatura define a capacidade de escala da sua agência.</p>
      </div>

      {/* Box de Status Atual */}
      <Card className="border-brand-500 ring-2 ring-brand-500/10 mb-8 max-w-3xl mx-auto">
        <CardBody className="p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className={`h-14 w-14 rounded-2xl flex items-center justify-center ${temPlanoAssinado ? 'bg-brand-50 text-brand-500' : 'bg-amber-50 text-amber-500'}`}>
                {temPlanoAssinado ? <ShieldCheck className="h-7 w-7" /> : <AlertTriangle className="h-7 w-7" />}
              </div>
              <div>
                <p className="text-sm text-gray-400 font-bold uppercase tracking-wider">Status da Assinatura</p>
                <h2 className="text-2xl font-black text-gray-900">{nomePlanoAtual}</h2>
              </div>
            </div>
            {isTrial && !temPlanoAssinado && (
              <div className="text-right">
                <span className="inline-block bg-amber-100 text-amber-700 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-1">Trial Ativo</span>
                <p className="text-sm text-gray-600 font-medium">Restam {diasRestantesTrial} dias</p>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 font-medium">Uso de Clientes (Agência)</span>
              <span className="font-bold text-gray-900">{clientesUsados} / {limiteAtual > 0 ? limiteAtual : '∞'}</span>
            </div>
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full transition-all duration-1000 bg-brand-500"
                style={{ width: `${limiteAtual === 0 && temPlanoAssinado ? 100 : porcentagemUso}%` }}
              />
            </div>
            <p className="text-xs text-gray-400 font-medium">
              {limiteAtual === 0 
                ? (temPlanoAssinado ? 'Você tem clientes ilimitados.' : 'Durante o trial você não tem limites restritos.')
                : clientesUsados >= limiteAtual 
                  ? 'Você atingiu o limite do seu plano. Faça upgrade para adicionar novos clientes.' 
                  : `Você ainda pode adicionar ${limiteAtual - clientesUsados} clientes.`}
            </p>
          </div>
        </CardBody>
      </Card>

      {/* Upgrade Options */}
      <div>
        <h2 className="text-2xl font-bold text-center mb-6">Opções de Upgrade</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* STARTER */}
          <div className="rounded-3xl border border-gray-200 bg-white p-8 relative flex flex-col hover:border-brand-300 transition-all">
            <div className="mb-6 text-center">
              <h3 className="text-2xl font-black text-gray-900 mb-1">Starter</h3>
              <p className="text-gray-500 text-sm font-semibold">Até 5 Clientes</p>
            </div>
            <div className="text-center mb-8">
              <div className="text-4xl font-black text-gray-900 tracking-tighter">R$ 39,90<span className="text-lg font-bold text-gray-400">/mês</span></div>
            </div>
            <ul className="space-y-3 mb-8 flex-1 text-sm font-medium">
              {['Todas as ferramentas de BI', 'Relatórios White-Label', 'Pixels CAPI Inclusos'].map(f => (
                <li key={f} className="flex items-center gap-2 text-gray-700">
                  <CheckCircle className="h-4 w-4 text-brand-500 flex-shrink-0" /> {f}
                </li>
              ))}
            </ul>
            <Link href="/dashboard/plano/checkout?plano=starter" className="block mt-auto">
              <Button variant="secondary" className="w-full font-bold border-2 border-brand-500 bg-transparent text-brand-600 hover:bg-brand-50 hover:text-brand-700">Assinar Starter</Button>
            </Link>
          </div>

          {/* PRO */}
          <div className="rounded-3xl border-2 border-brand-500 bg-white p-8 relative flex flex-col shadow-lg scale-105 z-10">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <span className="inline-flex items-center rounded-full bg-brand-500 px-4 py-1 text-[10px] font-black uppercase tracking-widest text-white">MAIS POPULAR</span>
            </div>
            <div className="mb-6 text-center">
              <h3 className="text-2xl font-black text-brand-600 mb-1">Pro</h3>
              <p className="text-gray-500 text-sm font-semibold">Até 20 Clientes</p>
            </div>
            <div className="text-center mb-8">
              <div className="text-4xl font-black text-gray-900 tracking-tighter">R$ 69,90<span className="text-lg font-bold text-gray-400">/mês</span></div>
            </div>
            <ul className="space-y-3 mb-8 flex-1 text-sm font-medium">
              {['Todas as ferramentas de BI', 'Relatórios White-Label', 'Pixels CAPI Inclusos'].map(f => (
                <li key={f} className="flex items-center gap-2 text-gray-900">
                  <CheckCircle className="h-4 w-4 text-brand-500 flex-shrink-0" /> {f}
                </li>
              ))}
            </ul>
            <Link href="/dashboard/plano/checkout?plano=pro" className="block mt-auto">
              <Button className="w-full font-bold shadow-lg shadow-brand-500/20">Assinar Pro</Button>
            </Link>
          </div>

          {/* SCALE */}
          <div className="rounded-3xl border border-gray-200 bg-white p-8 relative flex flex-col hover:border-brand-300 transition-all">
            <div className="mb-6 text-center">
              <h3 className="text-2xl font-black text-gray-900 mb-1">Scale</h3>
              <p className="text-gray-500 text-sm font-semibold">Até 50 Clientes</p>
            </div>
            <div className="text-center mb-8">
              <div className="text-4xl font-black text-gray-900 tracking-tighter">R$ 197,90<span className="text-lg font-bold text-gray-400">/mês</span></div>
            </div>
            <ul className="space-y-3 mb-8 flex-1 text-sm font-medium">
              {['Todas as ferramentas de BI', 'Relatórios White-Label', 'Pixels CAPI Inclusos'].map(f => (
                <li key={f} className="flex items-center gap-2 text-gray-700">
                  <CheckCircle className="h-4 w-4 text-brand-500 flex-shrink-0" /> {f}
                </li>
              ))}
            </ul>
            <Link href="/dashboard/plano/checkout?plano=scale" className="block mt-auto">
              <Button variant="secondary" className="w-full font-bold border-2 border-brand-500 bg-transparent text-brand-600 hover:bg-brand-50 hover:text-brand-700">Assinar Scale</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}