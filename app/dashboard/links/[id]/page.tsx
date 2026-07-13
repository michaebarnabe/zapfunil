import { notFound } from 'next/navigation'
import { obterSessao } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Link2, MousePointerClick, QrCode, ExternalLink, ArrowLeft, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { formatarData, gerarUrlWhatsApp, identificarOrigem, gerarUrlIntelLead } from '@/lib/utils'
import { QRCodeDisplay } from '@/components/dashboard/QRCodeDisplay'
import { CopyButton } from '@/components/dashboard/CopyButton'
import { ToggleAtivoButton } from '@/components/dashboard/ToggleAtivoButton'
import { ScoreIntencaoCard } from '@/components/analytics/ScoreIntencaoCard'
import { HeatmapCard } from '@/components/analytics/HeatmapCard'
import { CanaisQualidadeCard } from '@/components/analytics/CanaisQualidadeCard'
import { PerfilClienteCard } from '@/components/analytics/PerfilClienteCard'
import { GeoDistribucaoCard } from '@/components/analytics/GeoDistribucaoCard'
import { UTMComparisonCard } from '@/components/analytics/UTMComparisonCard'
import { ShareReportButton } from '@/components/dashboard/ShareReportButton'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
  return { title: `Link #${id.slice(0, 8)}` }
}

export default async function LinkDetailPage({ params }: PageProps) {
  const { id } = await params
  const sessao = await obterSessao()
  const supabase = createServerSupabaseClient()

  // Busca o link (verifica pertence ao usuário)
  const { data: link } = await supabase
    .from('links')
    .select('*')
    .eq('id', id)
    .eq('usuario_id', sessao!.userId)
    .single() as any

  if (!link) notFound()

  // Busca domínio do cliente se o link for de um cliente
  let clienteDominio = undefined
  if (link.cliente_id) {
    const { data: c } = await supabase
      .from('clientes')
      .select('slug_dominio')
      .eq('id', link.cliente_id)
      .single()
    if (c) clienteDominio = c.slug_dominio
  }

  // Busca domínio da agência
  const { data: a } = await supabase
    .from('agencias')
    .select('slug_dominio')
    .eq('id', link.agencia_id)
    .single()
  const agenciaDominio = a?.slug_dominio

  // Busca cliques recentes (apenas os últimos 20 para exibição)
  const { data: cliques } = await supabase
    .from('cliques')
    .select('*')
    .eq('link_id', id)
    .order('data_clique', { ascending: false })
    .limit(20)

  // Busca total real de cliques e visitantes únicos
  // Para ser robusto enquanto a View é aplicada, faremos duas consultas rápidas
  const [totalRes, unicosRes] = await Promise.all([
    supabase.from('cliques').select('*', { count: 'exact', head: true }).eq('link_id', id),
    supabase.from('cliques').select('ip', { count: 'exact', head: true }).eq('link_id', id)
  ])
  
  const totalCliques = totalRes.count || 0
  
  // Nota: Como o Supabase não faz COUNT DISTINCT ip direto no select, 
  // buscamos os IPs e filtramos (leiro no servidor é rápido para volumes até 10k)
  const { data: todosIps } = await supabase.from('cliques').select('ip').eq('link_id', id)
  const visitantesUnicos = new Set(todosIps?.map(i => i.ip)).size

  const zapUrl = gerarUrlIntelLead(link.slug, clienteDominio, agenciaDominio)
  const whatsappUrl = gerarUrlWhatsApp(link.numero_whatsapp, link.mensagem)
  const qrValue = `${zapUrl}?src=qr`

  // Agrupar por origem
  const origensCont: Record<string, number> = {}
  cliques?.forEach((c) => {
    const origem = identificarOrigem(c.referrer)
    origensCont[origem] = (origensCont[origem] || 0) + 1
  })

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 lg:gap-6 bg-white p-4 sm:p-0 rounded-2xl sm:rounded-none border sm:border-0 border-gray-100 shadow-sm sm:shadow-none">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/links">
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 sm:h-9 sm:w-auto sm:px-3">
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline ml-2">Voltar</span>
            </Button>
          </Link>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 truncate">{link.nome_link}</h1>
            <p className="text-gray-400 text-[10px] sm:text-xs uppercase tracking-wider font-medium">Criado em {formatarData(link.data_criacao)}</p>
          </div>
        </div>
        <div className="sm:ml-auto w-full sm:w-auto flex flex-col sm:flex-row gap-3">
          <ShareReportButton token={link.report_token} nomeLink={link.nome_link} />
          <ToggleAtivoButton linkId={id} ativo={link.ativo} />
          <Link href={`/dashboard/links/${id}/editar`} className="w-full sm:w-auto">
            <Button variant="secondary" size="sm" className="w-full sm:w-auto h-10 sm:h-9 font-semibold">
              Editar link
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Coluna principal */}
        <div className="lg:col-span-2 space-y-6">
          {/* Info do link */}
          <Card>
            <CardHeader>
              <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                <Link2 className="h-4 w-4 text-brand-500" />
                Detalhes do link
              </h2>
            </CardHeader>
            <CardBody className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Seu link INTEL LEAD</label>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <div className="flex-1 rounded-xl bg-brand-50 border border-brand-200 px-4 py-3 text-sm font-bold text-brand-700 break-all">
                    {zapUrl}
                  </div>
                  <div className="flex gap-2">
                    <CopyButton text={zapUrl} id="copy-zapurl" className="flex-1 sm:flex-none h-11 sm:h-10" />
                    <a href={zapUrl} target="_blank" rel="noopener noreferrer" className="flex-1 sm:flex-none">
                      <Button size="sm" variant="ghost" className="w-full h-11 sm:h-10 border border-gray-100 sm:border-0">
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </a>
                  </div>
                </div>
              </div>

              {/* Número */}
              <div>
                <label className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Número WhatsApp</label>
                <p className="mt-1 text-sm text-gray-700 font-medium">{link.numero_whatsapp}</p>
              </div>

              {/* Mensagem */}
              <div>
                <label className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Mensagem automática</label>
                <div className="mt-1 bg-[#DCF8C6] rounded-xl rounded-tl-none px-4 py-3 text-sm text-gray-800 inline-block max-w-full sm:max-w-md border border-green-100 italic">
                  &quot;{link.mensagem}&quot;
                </div>
              </div>

              {/* Testar */}
              <div className="pt-2">
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                  <Button variant="whatsapp" className="w-full sm:w-auto h-12 px-6" id="btn-testar-whatsapp">
                    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 mr-2">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413z"/>
                      <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.557 4.125 1.533 5.854L0 24l6.29-1.51A11.93 11.93 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.885 0-3.654-.5-5.187-1.374L3 21.5l.892-3.696A10 10 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
                    </svg>
                    Testar agora no WhatsApp
                  </Button>
                </a>
              </div>
            </CardBody>
          </Card>

          {/* Analytics Intelligence */}
          <div>
            <h2 className="font-semibold text-gray-800 flex items-center gap-2 mb-4">
              <Sparkles className="h-4 w-4 text-brand-500" />
              Analytics Intelligence
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <UTMComparisonCard linkId={id} />
              <ScoreIntencaoCard linkId={id} />
              <HeatmapCard linkId={id} />
              <CanaisQualidadeCard linkId={id} />
              <PerfilClienteCard linkId={id} />
            </div>
          </div>

          {/* Cliques recentes */}
          <Card>
            <CardHeader>
              <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                <MousePointerClick className="h-4 w-4 text-brand-500" />
                Cliques recentes
                <span className="ml-auto text-sm font-normal text-gray-400">últimos {cliques?.length || 0}</span>
              </h2>
            </CardHeader>
            {!cliques || cliques.length === 0 ? (
              <CardBody className="text-center py-8">
                <p className="text-gray-400 text-sm">Nenhum clique registrado ainda</p>
              </CardBody>
            ) : (
              <div className="divide-y divide-gray-50 max-h-[400px] overflow-y-auto">
                {cliques.map((c) => (
                  <div key={c.id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-gray-50/50 transition-colors">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-700">{identificarOrigem(c.referrer)}</p>
                      <p className="text-[10px] text-gray-400 uppercase tracking-wider">{formatarData(c.data_clique)}</p>
                    </div>
                    {c.referrer && (
                      <p className="text-[10px] text-gray-300 truncate max-w-full sm:max-w-[250px] italic">{c.referrer}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Coluna lateral */}
        <div className="space-y-6">
          {/* QR Code */}
          <Card>
            <CardHeader>
              <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                <QrCode className="h-4 w-4 text-brand-500" />
                QR Code
              </h2>
            </CardHeader>
            <CardBody className="text-center flex flex-col items-center">
              <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm inline-block">
                <QRCodeDisplay url={qrValue} />
              </div>
              <p className="text-[10px] text-brand-600 mt-4 text-center font-bold uppercase tracking-wider">
                QR Code inteligente
              </p>
              <p className="text-xs text-gray-400 mt-2">Escaneie para acessar o link rastreado</p>
            </CardBody>
          </Card>

          {/* Localização */}
          <GeoDistribucaoCard linkId={id} />

          {/* Origens */}
          {Object.keys(origensCont).length > 0 && (
            <Card>
              <CardHeader>
                <h2 className="font-semibold text-gray-900 text-sm uppercase tracking-wider">Origens dos cliques</h2>
              </CardHeader>
              <CardBody className="space-y-4">
                {Object.entries(origensCont)
                  .sort(([, a], [, b]) => b - a)
                  .map(([origem, count]) => {
                    const total = cliques?.length || 1
                    const pct = Math.round((count / total) * 100)
                    return (
                      <div key={origem}>
                        <div className="flex justify-between text-xs mb-1.5">
                          <span className="text-gray-700 font-bold">{origem}</span>
                          <span className="text-brand-600 font-bold">{pct}%</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-brand-500 rounded-full transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <p className="mt-1 text-[10px] text-gray-400">{count} clique{count !== 1 ? 's' : ''}</p>
                      </div>
                    )
                  })}
              </CardBody>
            </Card>
          )}

          {/* Stats Resumo */}
          <Card className="bg-brand-600 text-white overflow-hidden border-0 shadow-lg shadow-brand-100">
            <CardBody className="p-0">
              <div className="grid grid-cols-2 divide-x divide-brand-500/30">
                <div className="p-5 text-center">
                  <p className="text-[10px] text-brand-200 uppercase tracking-widest font-black mb-1 opacity-80">Total Bruto</p>
                  <p className="text-3xl font-black">{totalCliques ?? 0}</p>
                  <p className="text-[9px] text-brand-100/60 mt-1 uppercase">Cliques</p>
                </div>
                <div className="p-5 text-center bg-brand-700/30">
                  <p className="text-[10px] text-brand-200 uppercase tracking-widest font-black mb-1 opacity-80">Únicos (IP)</p>
                  <p className="text-3xl font-black">{visitantesUnicos ?? 0}</p>
                  <p className="text-[9px] text-brand-100/60 mt-1 uppercase">Visitantes</p>
                </div>
              </div>
              <div className="px-5 py-3 bg-brand-700/50 text-center border-t border-brand-500/20">
                 <p className="text-[10px] text-brand-100 font-medium uppercase tracking-tight">INTEL LEAD • Analytics Intelligence</p>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  )
}
