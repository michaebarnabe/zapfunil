import { obterSessao } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { BarChart2, MousePointerClick, Link2, TrendingUp } from 'lucide-react'
import { identificarOrigem, gerarUrlIntelLead } from '@/lib/utils'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Estatísticas',
}

export default async function EstatisticasPage() {
  const sessao = await obterSessao()
  const supabase = createServerSupabaseClient()

  // Busca links do usuário
  const { data: links } = await supabase
    .from('links')
    .select('id, nome_link, slug')
    .eq('usuario_id', sessao!.userId)

  const linkIds = (links || []).map((l) => l.id)

  // Busca todos os cliques
  const { data: cliques } = await supabase
    .from('cliques')
    .select('*')
    .in('link_id', linkIds.length > 0 ? linkIds : ['nenhum'])
    .order('data_clique', { ascending: false })

  // Métricas gerais
  const totalCliques = cliques?.length || 0
  const totalLinks = links?.length || 0

  // Cliques por link
  const cliquesPorLink: Record<string, number> = {}
  cliques?.forEach((c) => {
    cliquesPorLink[c.link_id] = (cliquesPorLink[c.link_id] || 0) + 1
  })

  // Origens
  const origensCont: Record<string, number> = {}
  cliques?.forEach((c) => {
    const origem = identificarOrigem(c.referrer)
    origensCont[origem] = (origensCont[origem] || 0) + 1
  })

  // Cliques dos últimos 7 dias
  const hoje = new Date()
  const ultimos7Dias: Record<string, number> = {}
  for (let i = 6; i >= 0; i--) {
    const d = new Date(hoje)
    d.setDate(d.getDate() - i)
    const chave = d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit' })
    ultimos7Dias[chave] = 0
  }
  cliques?.forEach((c) => {
    const data = new Date(c.data_clique)
    const diff = Math.floor((hoje.getTime() - data.getTime()) / (1000 * 60 * 60 * 24))
    if (diff <= 6) {
      const chave = data.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit' })
      ultimos7Dias[chave] = (ultimos7Dias[chave] || 0) + 1
    }
  })

  const maxCliques = Math.max(...Object.values(ultimos7Dias), 1)

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Estatísticas</h1>
        <p className="text-gray-500 mt-1">Análise de desempenho dos seus links</p>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardBody className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-brand-50 flex items-center justify-center flex-shrink-0">
              <MousePointerClick className="h-5 w-5 text-brand-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{totalCliques}</p>
              <p className="text-xs text-gray-500">Total de cliques</p>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
              <Link2 className="h-5 w-5 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{totalLinks}</p>
              <p className="text-xs text-gray-500">Links ativos</p>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-purple-50 flex items-center justify-center flex-shrink-0">
              <TrendingUp className="h-5 w-5 text-purple-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {totalLinks > 0 ? Math.round(totalCliques / totalLinks) : 0}
              </p>
              <p className="text-xs text-gray-500">Média por link</p>
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico de barras — últimos 7 dias */}
        <Card>
          <CardHeader>
            <h2 className="font-semibold text-gray-900 flex items-center gap-2">
              <BarChart2 className="h-4 w-4 text-brand-500" />
              Cliques nos últimos 7 dias
            </h2>
          </CardHeader>
          <CardBody>
            {totalCliques === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-400 text-sm">Nenhum clique ainda</p>
                <p className="text-gray-300 text-xs mt-1">Compartilhe seus links para ver dados aqui</p>
              </div>
            ) : (
              <div className="flex items-end gap-2 h-32">
                {Object.entries(ultimos7Dias).map(([dia, count]) => (
                  <div key={dia} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-xs text-gray-500 font-medium">{count || ''}</span>
                    <div
                      className="w-full bg-brand-500 rounded-t-md transition-all duration-500"
                      style={{ height: `${(count / maxCliques) * 100}%`, minHeight: count > 0 ? '4px' : '2px', opacity: count > 0 ? 1 : 0.2, backgroundColor: count > 0 ? undefined : '#e5e7eb' }}
                    />
                    <span className="text-xs text-gray-400 text-center leading-tight">{dia}</span>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        {/* Origens */}
        <Card>
          <CardHeader>
            <h2 className="font-semibold text-gray-900">Origens dos cliques</h2>
          </CardHeader>
          <CardBody>
            {Object.keys(origensCont).length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-400 text-sm">Nenhum dado disponível</p>
              </div>
            ) : (
              <div className="space-y-3">
                {Object.entries(origensCont)
                  .sort(([, a], [, b]) => b - a)
                  .map(([origem, count]) => {
                    const pct = Math.round((count / totalCliques) * 100)
                    return (
                      <div key={origem}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="font-medium text-gray-700">{origem}</span>
                          <span className="text-gray-400">{count} clique{count !== 1 ? 's' : ''} ({pct}%)</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-brand-500 rounded-full transition-all duration-700"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      {/* Cliques por link */}
      <Card>
        <CardHeader>
          <h2 className="font-semibold text-gray-900">Desempenho por link</h2>
        </CardHeader>
        {!links || links.length === 0 ? (
          <CardBody className="text-center py-8">
            <p className="text-gray-400 text-sm">Nenhum link criado ainda</p>
          </CardBody>
        ) : (
          <div className="divide-y divide-gray-50">
            {links
              .map((link) => ({ ...link, cliques: cliquesPorLink[link.id] || 0 }))
              .sort((a, b) => b.cliques - a.cliques)
              .map((link) => {
                const pct = totalCliques > 0 ? Math.round((link.cliques / totalCliques) * 100) : 0
                return (
                  <div key={link.id} className="px-6 py-4">
                    <div className="flex justify-between items-center mb-2">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{link.nome_link}</p>
                        <p className="text-xs text-gray-400">{new URL(gerarUrlIntelLead(link.slug)).host}/{link.slug}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-gray-900">{link.cliques}</p>
                        <p className="text-xs text-gray-400">cliques</p>
                      </div>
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
          </div>
        )}
      </Card>
    </div>
  )
}
