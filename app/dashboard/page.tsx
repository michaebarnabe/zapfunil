import { obterSessao } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { ReferrerStats } from '@/components/dashboard/ReferrerStats'
import { ClienteFilter } from '@/components/dashboard/ClienteFilter'
import { Link2, MousePointerClick, TrendingUp, Plus, Users } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { gerarUrlIntelLead } from '@/lib/utils'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Dashboard',
}

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ cliente_id?: string }> }) {
  const sessao = await obterSessao()
  if (!sessao || !sessao.agencia_id) return null

  const resolvedParams = await searchParams
  const selectedClienteId = resolvedParams.cliente_id

  const supabase = createServerSupabaseClient()

  // Buscar clientes da agência para filtro/hub
  const { data: clientes } = await supabase
    .from('clientes')
    .select('id, nome, email, slug_dominio')
    .eq('agencia_id', sessao.agencia_id)
    .order('nome')

  // Buscar dados da agência para pegar domínio global
  const { data: agencia } = await supabase
    .from('agencias')
    .select('slug_dominio')
    .eq('id', sessao.agencia_id)
    .single()

  if (!selectedClienteId) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Hub de Clientes</h1>
            <p className="text-gray-500 mt-1">Selecione um cliente para acessar o painel analítico isolado.</p>
          </div>
          <div className="flex items-center gap-3">
             <Link href="/dashboard/clientes">
               <Button className="bg-primary hover:bg-primary/90 text-white">
                 <Users className="h-4 w-4 mr-2" />
                 Gerenciar Clientes
               </Button>
             </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {clientes?.map(c => (
            <Link key={c.id} href={`/dashboard?cliente_id=${c.id}`}>
              <Card className="hover:border-primary/50 hover:shadow-md transition-all cursor-pointer group border border-gray-100">
                <CardBody className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary group-hover:text-white transition-colors text-primary">
                    <Users className="h-6 w-6" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-gray-900 truncate">{c.nome}</h3>
                    <p className="text-xs text-gray-500 mt-1 truncate">
                      {c.slug_dominio ? c.slug_dominio : 'Domínio da Agência'}
                    </p>
                  </div>
                </CardBody>
              </Card>
            </Link>
          ))}
          {(!clientes || clientes.length === 0) && (
            <div className="col-span-full py-16 text-center">
               <div className="mx-auto h-16 w-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
                 <Users className="h-8 w-8 text-gray-400" />
               </div>
               <h3 className="font-semibold text-gray-900 mb-1">Nenhum cliente</h3>
               <p className="text-sm text-gray-500 mb-4">Adicione seu primeiro cliente para começar.</p>
               <Link href="/dashboard/clientes">
                 <Button variant="secondary">Adicionar Cliente</Button>
               </Link>
            </div>
          )}
        </div>
      </div>
    )
  }

  const clienteAtual = clientes?.find(c => c.id === selectedClienteId)

  // 1. Busca os links do cliente específico
  const { data: links } = await supabase
    .from('links')
    .select('*, cliques(count)')
    .eq('agencia_id', sessao.agencia_id)
    .eq('cliente_id', selectedClienteId)
    .order('data_criacao', { ascending: false })

  const totalLinks = links?.length || 0

  // 2. Busca o total global de cliques para os cards
  let totalCliques = 0
  if (totalLinks > 0) {
    const { count } = await supabase
      .from('cliques')
      .select('*', { count: 'exact', head: true })
      .in('link_id', (links || []).map((l) => l.id))
    totalCliques = count || 0
  }

  // 3. Busca os últimos 100 cliques para a análise de origens
  let cliquesRecentes: any[] = []
  if (totalLinks > 0) {
    const { data } = await supabase
      .from('cliques')
      .select('referrer, link_id')
      .in('link_id', (links || []).map((l) => l.id))
      .order('data_clique', { ascending: false })
      .limit(100)
    cliquesRecentes = data || []
  }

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
          count: count as number,
          percentage: Math.round(((count as number) / totalRecentes) * 100)
        }))
        .sort((a, b) => b.count - a.count)
    : []

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Título e Filtro B2B2B */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Painel: {clienteAtual?.nome || 'Cliente'}
          </h1>
          <p className="text-gray-500 mt-1">Estatísticas isoladas deste cliente</p>
        </div>
        
        <div className="flex items-center gap-3">
          {clientes && clientes.length > 0 && (
            <ClienteFilter clientes={clientes} defaultSelected={selectedClienteId || ""} />
          )}
          
          <Link href="/dashboard/clientes">
            <Button variant="secondary">
              <Users className="h-4 w-4" />
              Ver Clientes
            </Button>
          </Link>
          <Link href={selectedClienteId ? `/dashboard/links/criar?cliente_id=${selectedClienteId}` : "/dashboard/links/criar"}>
            <Button className="bg-primary hover:bg-primary/90 text-white">
              <Plus className="h-4 w-4" />
              Criar link
            </Button>
          </Link>
        </div>
      </div>

      {/* Cards de métricas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Link2 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{totalLinks}</p>
              <p className="text-sm text-gray-500">Links ativos</p>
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
            <h3 className="font-semibold text-gray-900">Gestão de Clientes</h3>
          </CardHeader>
          <CardBody className="flex-1 flex flex-col justify-center items-center text-center p-8 bg-primary/5">
             <div className="h-16 w-16 bg-primary/20 rounded-full flex items-center justify-center mb-4">
                <Users className="h-8 w-8 text-primary" />
             </div>
             <h4 className="font-bold text-gray-900 mb-2">Plataforma Multi-Tenant</h4>
             <p className="text-sm text-gray-600 max-w-[280px]">
                Você está no controle. Seus clientes só verão o que você permitir através dos relatórios gerados pela Inteligência Artificial.
             </p>
          </CardBody>
        </Card>

        <ReferrerStats data={referrersFormatados} />
      </div>

      {/* Seus links cadastrados (Tabela resumida) */}
      <Card>
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-base font-semibold text-gray-900">Links Recentes</h2>
          <Link href="/dashboard/links" className="text-sm text-primary font-medium hover:underline">
            Ver todos →
          </Link>
        </div>

        {!links || links.length === 0 ? (
          <CardBody className="text-center py-12">
            <div className="mx-auto h-16 w-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
              <Link2 className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Nenhum link ainda</h3>
            <p className="text-sm text-gray-500 mb-4">Crie um link para os seus clientes</p>
            <Link href={selectedClienteId ? `/dashboard/links/criar?cliente_id=${selectedClienteId}` : "/dashboard/links/criar"}>
              <Button className="bg-primary hover:bg-primary/90 text-white">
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
                  <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Link2 className="h-4 w-4 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">{link.nome_link}</p>
                    <p className="text-xs text-gray-400 truncate break-all">
                      {new URL(gerarUrlIntelLead(link.slug, clienteAtual?.slug_dominio, agencia?.slug_dominio)).host}/<span className="text-primary">{link.slug}</span>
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
