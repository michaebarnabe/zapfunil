import { obterSessao, isTrialValido, getDiasRestantesTrial, getCurrentDateBRT } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'
import { Card, CardBody } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CheckCircle, Zap, ShieldCheck, CreditCard, AlertTriangle } from 'lucide-react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { BotaoCancelarPlano } from '@/components/dashboard/BotaoCancelarPlano'
import { CountdownTimer } from '@/components/dashboard/CountdownTimer'
import { UpgradeFallback } from '@/components/dashboard/UpgradeFallback'
export const dynamic = 'force-dynamic'
export default async function PlanoPage() {
  const sessao = await obterSessao()

  const isTrial = isTrialValido(sessao?.trial_expires_at)
  const trialExpirou = !isTrial && sessao?.trial_expires_at !== null
  const isPro = sessao?.plano === 'pro'
  const temAcesso = isPro || isTrial

  const diasRestantesTrial = getDiasRestantesTrial(sessao?.trial_expires_at)
  const isCancelado = sessao?.cancela_ao_final === true
  const dataExpiracaoPro = sessao?.pro_expires_at ? new Date(sessao.pro_expires_at) : null
  const diasRestantesPro = dataExpiracaoPro 
    ? Math.ceil((dataExpiracaoPro.getTime() - getCurrentDateBRT().getTime()) / (1000 * 60 * 60 * 24)) 
    : 0

  const dataExpiracaoFormatada = dataExpiracaoPro 
    ? dataExpiracaoPro.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })
    : ''

  const planoExibido = isTrial
    ? 'INTEL LEAD - Trial'
    : isPro
      ? 'INTEL LEAD'
      : 'Acesso Expirado'

  const precoNormal = 49.90
  const precoPromocional = 29.90
  const textoOferta = trialExpirou
    ? 'Promoção especial para você que testou a INTEL LEAD!'
    : 'Assine agora e garanta o preço promocional!'

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      {/* Fallback de ativação pós-checkout */}
      <UpgradeFallback />
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Seu Plano</h1>
        <p className="text-gray-500 mt-2">Gerencie sua assinatura e acesso</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Status Atual */}
        <Card className={temAcesso ? 'border-brand-500 ring-2 ring-brand-500/10' : 'border-red-300 ring-2 ring-red-500/10'}>
          <CardBody className="p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className={`h-12 w-12 rounded-2xl flex items-center justify-center ${temAcesso ? 'bg-brand-50 text-brand-500' : 'bg-red-50 text-red-500'}`}>
                {!temAcesso ? <AlertTriangle className="h-6 w-6" /> : <ShieldCheck className="h-6 w-6" />}
              </div>
              <div>
                <p className="text-sm text-gray-400 font-medium uppercase tracking-wider">Status Atual</p>
                <h2 className="text-xl font-bold text-gray-900">{planoExibido}</h2>
              </div>
            </div>

            {isTrial && (
              <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-xl">
                <p className="text-sm text-amber-700 font-medium">
                  Você tem <span className="font-bold">{diasRestantesTrial} dias restantes</span> do seu trial
                </p>
              </div>
            )}

            {isCancelado && temAcesso && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-xl">
                <p className="text-sm text-blue-700 font-medium whitespace-pre-line">
                  Sua assinatura foi cancelada, mas você ainda tem <span className="font-bold">acesso por mais {diasRestantesPro} dias</span> (até {dataExpiracaoFormatada}).
                </p>
              </div>
            )}

            {!temAcesso && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-sm text-red-700 font-medium">
                  Seu período de acesso expirou. Assine agora para recuperar o acesso às suas ferramentas!
                </p>
              </div>
            )}

            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Recursos PRO</span>
                <span className="font-bold text-gray-900">{temAcesso ? 'Ativados (Ilimitado)' : 'Bloqueados'}</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-1000 ${temAcesso ? 'bg-brand-500 w-full' : 'bg-red-500 w-0'}`}
                />
              </div>
              <p className="text-xs text-gray-400">
                {temAcesso
                  ? 'Você tem acesso total a todas as funcionalidades da INTEL LEAD.'
                  : 'Assine para desbloquear seus links e estatísticas.'}
              </p>
            </div>

            {isPro && !isTrial && !isCancelado && (
              <BotaoCancelarPlano totalLinks={0} />
            )}
            
            {!temAcesso && (
              <p className="text-sm font-medium text-red-600 font-bold">Assinatura necessária →</p>
            )}
          </CardBody>
        </Card>
        {/* Upgrade Card - Sempre visível se não for PRO definitivo */}
        {(!isPro || isTrial) && (
          <div className="bg-gradient-to-br from-brand-600 to-brand-700 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden group border border-brand-400/20">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-125 transition-all duration-700">
              <Zap className="h-32 w-32" />
            </div>

            <div className="relative z-10">
              <div className="flex justify-between items-start mb-4">
                {trialExpirou && (
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider backdrop-blur-md border border-white/30">
                    <span className="flex h-2 w-2 rounded-full bg-yellow-400 animate-pulse"></span>
                    40% de Desconto Especial
                  </div>
                )}
                {trialExpirou && <CountdownTimer />}
              </div>

              <h3 className="text-2xl font-bold mb-2">
                {trialExpirou ? 'Recupere seu Acesso' : 'Garanta seu Acesso'}
              </h3>
              <p className="text-brand-100 text-sm mb-6 leading-relaxed">
                {trialExpirou 
                  ? 'Sua oferta especial expira em breve. Não perca o acesso às suas ferramentas!' 
                  : 'Saia do Trial e desbloqueie a INTEL LEAD sem limites para sempre.'}
              </p>

              <div className="mb-8">
                {trialExpirou ? (
                  <>
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="text-sm text-brand-200 line-through font-medium">R$ {precoNormal.toFixed(2)}</span>
                      <span className="text-xs bg-white text-brand-700 px-1.5 py-0.5 rounded font-black">ECONOMIZE R$ 20</span>
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-5xl font-black">R$ {precoPromocional.toFixed(2)}</span>
                      <span className="text-brand-200 text-lg">/1º mês</span>
                    </div>
                  </>
                ) : (
                  <div className="flex items-baseline gap-1">
                    <span className="text-5xl font-black">R$ {precoNormal.toFixed(2)}</span>
                    <span className="text-brand-200 text-lg">/mês</span>
                  </div>
                )}
              </div>

              <ul className="space-y-3 mb-8">
                {['Links ilimitados', 'Cliques ilimitados', 'Dashboard em tempo real', 'Suporte Prioritário'].map(f => (
                  <li key={f} className="flex items-center gap-2 text-sm font-medium">
                    <div className="h-5 w-5 rounded-full bg-white/20 flex items-center justify-center">
                      <CheckCircle className="h-3.5 w-3.5 text-brand-200" />
                    </div>
                    {f}
                  </li>
                ))}
              </ul>

              <Link href={`/dashboard/plano/checkout?preco=${trialExpirou ? precoPromocional : precoNormal}`}>
                <Button variant="secondary" className="w-full h-14 text-lg font-black shadow-xl shadow-black/20 hover:scale-[1.02] transition-transform active:scale-95">
                  {trialExpirou ? 'Aproveitar Oferta' : 'Fazer Upgrade Agora'}
                </Button>
              </Link>
              
              <p className="text-center mt-4 text-[10px] text-brand-200 uppercase tracking-widest font-bold opacity-60">
                Pagamento 100% Seguro
              </p>
            </div>
          </div>
        )}
      </div>
      {temAcesso && (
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
      )}
    </div>
  )
}