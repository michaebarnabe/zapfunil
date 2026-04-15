import { obterSessao } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { ReferrerStats } from '@/components/dashboard/ReferrerStats'
import { Link2, MousePointerClick, TrendingUp, Plus } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { gerarUrlIntelLead } from '@/lib/utils'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Dashboard',
}

export default async function DashboardPage() {
  const sessao = await obterSessao()
  if (!sessao) return null

  const supabase = createServerSupabaseClient()

  // 1. Busca os links do usuário
  const { data: links } = await supabase
    .from('links')
    .select('*, cliques(count), dominios_sistema:dominio_sistema_id (dominio)')
    .eq('usuario_id', sessao.userId)
    .order('data_criacao', { ascending: false })

  const totalLinks = links?.length || 0

  // 2. Busca o total global de cliques para os cards
  const { count: totalCliques } = await supabase
    .from('cliques')
    .select('*', { count: 'exact', head: true })
    .in('link_id', (links || []).map((l) => l.id))

  // 3. Busca os últimos 100 cliques para a análise de origens
  const { data: cliquesRecentes } = await supabase
    .from('cliques')
    .select('referrer, link_id')
    .in('link_id', (links || []).map((l) => l.id))
    .order('data_clique', { ascending: false })
    .limit(100)

  // 4. Processar origens (Referrers)
  const statsOrigem = cliquesRecentes?.reduce((acc: Record<string, number>, clique) => {
    let ref = 'Direto'
    if (clique.referrer) {
      const url = clique.referrer.toLowerCase()
      if (url.includes('instagram')) ref = 'Instagram'
      else if (url.includes('facebook')) ref = 'Facebook'
      else if (url.includes('t.co') || url.includes('twitter')) ref = 'Twitter/X'
      else if (url.includes('whatsapp')) ref = 'WhatsApp'
      else {
        try {
          ref = new URL(clique.referrer).hostname
        } catch {
          ref = 'Outros'
        }
      }
    }
    acc[ref] = (acc[ref] || 0) + 1
    return acc
  }, {})

  const totalRecentes = cliquesRecentes?.length || 0
  const referrersFormatados = statsOrigem 
    ? Object.entries(statsOrigem)
        .map(([name, count]) => ({
          name,
          count,
          percentage: Math.round((count / totalRecentes) * 100)
        }))
        .sort((a, b) => b.count - a.count)
    : []

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Título */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Olá, {sessao.nome.split(' ')[0]}! 👋
          </h1>
          <p className="text-gray-500 mt-1">Aqui está um resumo dos seus links</p>
        </div>
        <Link href="/dashboard/links/criar">
          <Button id="btn-criar-link">
            <Plus className="h-4 w-4" />
            Criar link
          </Button>
        </Link>
      </div>

      {/* Cards de métricas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-brand-50 flex items-center justify-center flex-shrink-0">
              <Link2 className="h-6 w-6 text-brand-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{totalLinks}</p>
              <p className="text-sm text-gray-500">Links criados</p>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
              <MousePointerClick className="h-6 w-6 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{totalCliques || 0}</p>
              <p className="text-sm text-gray-500">Total de cliques</p>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-purple-50 flex items-center justify-center flex-shrink-0">
              <TrendingUp className="h-6 w-6 text-purple-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {totalLinks > 0 ? Math.round((totalCliques || 0) / totalLinks) : 0}
              </p>
              <p className="text-sm text-gray-500">Média por link</p>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Grid Central: Gráfico e Origens */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="flex flex-col">
          <CardHeader>
            <h3 className="font-semibold text-gray-900">Dica de Conversão</h3>
          </CardHeader>
          <CardBody className="flex-1 flex flex-col justify-center items-center text-center p-8 bg-brand-50/10">
             <div className="h-16 w-16 bg-brand-100 rounded-full flex items-center justify-center mb-4">
                <TrendingUp className="h-8 w-8 text-brand-600" />
             </div>
             <h4 className="font-bold text-gray-900 mb-2">Aumente seus Resultados!</h4>
             <p className="text-sm text-gray-600 max-w-[280px]">
                Links que usam slugs curtas (ex: /promo) têm 35% mais cliques que links com números aleatórios.
             </p>
          </CardBody>
        </Card>

        <ReferrerStats data={referrersFormatados} />
      </div>

      {/* Seus links cadastrados (Tabela resumida) */}
      <Card>
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-base font-semibold text-gray-900">Seus principais links</h2>
          <Link href="/dashboard/links" className="text-sm text-brand-600 hover:text-brand-700 font-medium">
            Ver todos →
          </Link>
        </div>

        {!links || links.length === 0 ? (
          <CardBody className="text-center py-12">
            <div className="mx-auto h-16 w-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
              <Link2 className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Nenhum link ainda</h3>
            <p className="text-sm text-gray-500 mb-4">Crie seu primeiro link de WhatsApp agora</p>
            <Link href="/dashboard/links/criar">
              <Button id="btn-criar-primeiro-link">
                <Plus className="h-4 w-4" />
                Criar primeiro link
              </Button>
            </Link>
          </CardBody>
        ) : (
          <div className="divide-y divide-gray-50">
            {links.slice(0, 5).map((link) => (
              <div key={link.id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-gray-50/50 transition-colors gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-9 w-9 rounded-lg bg-brand-50 flex items-center justify-center flex-shrink-0">
                    <Link2 className="h-4 w-4 text-brand-500" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">{link.nome_link}</p>
                    <p className="text-xs text-gray-400 truncate break-all">
                      {new URL(gerarUrlIntelLead(link.slug, (link as any).dominios_sistema?.dominio || 'intellead.com.br')).host}/<span className="text-brand-600">{link.slug}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-4 flex-shrink-0 w-full sm:w-auto">
                  <div className="text-left sm:text-right">
                    <p className="text-sm font-bold text-gray-900">{(link as any).cliques?.[0]?.count || 0}</p>
                    <p className="text-[10px] text-gray-400 uppercase tracking-wider">cliques</p>
                  </div>
                  <Link href={`/dashboard/links/${link.id}`}>
                    <Button size="sm" variant="ghost" className="text-xs font-semibold h-8">Ver Detalhes</Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
