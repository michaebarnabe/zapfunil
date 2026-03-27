import { notFound } from 'next/navigation'
import { obterSessao } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Link2, MousePointerClick, QrCode, ExternalLink, ArrowLeft, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { formatarData, gerarUrlWhatsApp, identificarOrigem, gerarUrlZapFunil } from '@/lib/utils'
import { QRCodeDisplay } from '@/components/dashboard/QRCodeDisplay'
import { CopyButton } from '@/components/dashboard/CopyButton'
import { ScoreIntencaoCard } from '@/components/analytics/ScoreIntencaoCard'
import { HeatmapCard } from '@/components/analytics/HeatmapCard'
import { CanaisQualidadeCard } from '@/components/analytics/CanaisQualidadeCard'
import { PerfilClienteCard } from '@/components/analytics/PerfilClienteCard'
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
    .single()

  if (!link) notFound()

  // Busca cliques recentes (apenas os últimos 20 para exibição)
  const { data: cliques } = await supabase
    .from('cliques')
    .select('*')
    .eq('link_id', id)
    .order('data_clique', { ascending: false })
    .limit(20)

  // Busca total real de cliques (sem limite)
  const { count: totalCliques } = await supabase
    .from('cliques')
    .select('*', { count: 'exact', head: true })
    .eq('link_id', id)

  const zapUrl = gerarUrlZapFunil(link.slug)
  const whatsappUrl = gerarUrlWhatsApp(link.numero_whatsapp, link.mensagem)
  const qrValue = `${gerarUrlZapFunil(link.slug)}?src=qr`

  // Agrupar por origem
  const origensCont: Record<string, number> = {}
  cliques?.forEach((c) => {
    const origem = identificarOrigem(c.referrer)
    origensCont[origem] = (origensCont[origem] || 0) + 1
  })

  return (
    <div className="space-y-6 max-w-4xl animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/links">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">{link.nome_link}</h1>
          <p className="text-gray-400 text-sm">Criado em {formatarData(link.data_criacao)}</p>
        </div>
        <Link href={`/dashboard/links/${id}/editar`}>
          <Button variant="secondary" size="sm">
            Editar link
          </Button>
        </Link>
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
            <CardBody className="space-y-4">
              {/* URL ZapFunil */}
              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wide font-medium">Seu link</label>
                <div className="mt-1 flex items-center gap-2">
                  <div className="flex-1 rounded-xl bg-brand-50 border border-brand-200 px-4 py-2.5 text-sm font-medium text-brand-700">
                    {zapUrl}
                  </div>
                  <CopyButton text={zapUrl} id="copy-zapurl" />
                  <a href={zapUrl} target="_blank" rel="noopener noreferrer">
                    <Button size="sm" variant="ghost">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </a>
                </div>
              </div>

              {/* Número */}
              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wide font-medium">Número WhatsApp</label>
                <p className="mt-1 text-sm text-gray-700">{link.numero_whatsapp}</p>
              </div>

              {/* Mensagem */}
              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wide font-medium">Mensagem automática</label>
                <div className="mt-1 bg-[#DCF8C6] rounded-xl rounded-tl-none px-4 py-3 text-sm text-gray-800 inline-block max-w-md">
                  {link.mensagem}
                </div>
              </div>

              {/* Testar */}
              <div className="pt-2">
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                  <Button variant="whatsapp" id="btn-testar-whatsapp">
                    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413z"/>
                      <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.557 4.125 1.533 5.854L0 24l6.29-1.51A11.93 11.93 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.885 0-3.654-.5-5.187-1.374L3 21.5l.892-3.696A10 10 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
                    </svg>
                    Testar link no WhatsApp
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
                <span className="ml-auto text-sm font-normal text-gray-400">últimos {cliques?.length || 0} de {totalCliques ?? 0}</span>
              </h2>
            </CardHeader>
            {!cliques || cliques.length === 0 ? (
              <CardBody className="text-center py-8">
                <p className="text-gray-400 text-sm">Nenhum clique registrado ainda</p>
                <p className="text-gray-300 text-xs mt-1">Compartilhe seu link para começar a rastrear</p>
              </CardBody>
            ) : (
              <div className="divide-y divide-gray-50">
                {cliques.map((c) => (
                  <div key={c.id} className="px-6 py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-700">{identificarOrigem(c.referrer)}</p>
                      <p className="text-xs text-gray-400">{formatarData(c.data_clique)}</p>
                    </div>
                    {c.referrer && (
                      <p className="text-xs text-gray-300 truncate max-w-[200px]">{c.referrer}</p>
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
            <CardBody className="text-center">
              <QRCodeDisplay url={qrValue} />
              <p className="text-[10px] text-brand-600 mt-2 text-center font-medium">
                QR Code inteligente com rastreio de cliques.
              </p>
              <p className="text-xs text-gray-400 mt-3">Escaneie para acessar o link</p>
            </CardBody>
          </Card>

          {/* Origens */}
          {Object.keys(origensCont).length > 0 && (
            <Card>
              <CardHeader>
                <h2 className="font-semibold text-gray-900 text-sm">Origens dos cliques</h2>
              </CardHeader>
              <CardBody className="space-y-2">
                {Object.entries(origensCont)
                  .sort(([, a], [, b]) => b - a)
                  .map(([origem, count]) => {
                    const total = cliques?.length || 1
                    const pct = Math.round((count / total) * 100)
                    return (
                      <div key={origem}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-gray-600 font-medium">{origem}</span>
                          <span className="text-gray-400">{count} ({pct}%)</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-brand-500 rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
              </CardBody>
            </Card>
          )}

          {/* Stats */}
          <Card>
            <CardBody>
              <div className="text-center">
                <p className="text-4xl font-bold text-gray-900">{totalCliques ?? 0}</p>
                <p className="text-sm text-gray-500 mt-1">total de cliques</p>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  )
}
