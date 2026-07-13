import { createServerSupabaseClient } from '@/lib/supabase'
import { obterSessao } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { LeadsClient } from '@/components/dashboard/crm/LeadsClient'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'

export const metadata = {
  title: 'Leads (CRM) | IntelLead',
  description: 'Gerencie seus leads invisíveis e acompanhe a jornada de intenção.',
}

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ cliente_id?: string }> }) {
  const sessao = await obterSessao()
  if (!sessao || !sessao.agencia_id) redirect('/login')

  const resolvedParams = await searchParams
  const selectedClienteId = resolvedParams.cliente_id

  const supabase = createServerSupabaseClient()

  // Buscar clientes da agência para filtro
  const { data: clientes } = await supabase
    .from('clientes')
    .select('id, nome')
    .eq('agencia_id', sessao.agencia_id)
    .order('nome')

  const clienteAtual = selectedClienteId ? clientes?.find(c => c.id === selectedClienteId) : null

  // 1. Busca os slugs dos links (do CLIENTE se selecionado, senão da AGÊNCIA)
  let linksQuery = supabase
    .from('links')
    .select('slug')
    .eq('agencia_id', sessao.agencia_id)

  if (selectedClienteId) {
    linksQuery = linksQuery.eq('cliente_id', selectedClienteId)
  } else {
    linksQuery = linksQuery.is('cliente_id', null)
  }

  const { data: userLinks } = await linksQuery
  
  const slugs = userLinks?.map((l: any) => l.slug.toLowerCase()) || []

  if (slugs.length === 0) {
    return (
      <div className="space-y-8 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {selectedClienteId && (
              <Link href="/dashboard/clientes">
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
            )}
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {clienteAtual ? `CRM: ${clienteAtual.nome}` : 'CRM Geral (Agência)'}
              </h1>
              <p className="text-gray-500">
                {clienteAtual ? 'Nenhum link rastreado para este cliente ainda.' : 'Sua agência ainda não possui links gerais com rastreamento.'}
              </p>
            </div>
          </div>
        </div>
        <LeadsClient initialLeads={[]} />
      </div>
    )
  }

  // 2. Busca os IDs de sessão e os slugs que interagiram com esses links
  const { data: events } = (await supabase
    .from('visitor_events' as any)
    .select('session_id, slug')
    .in('slug', slugs)) as any
  
  const sessionIds = Array.from(new Set(events?.map((e: any) => e.session_id) || []))

  if (sessionIds.length === 0) {
    return (
      <div className="space-y-8 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {selectedClienteId && (
              <Link href="/dashboard/clientes">
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
            )}
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {clienteAtual ? `CRM: ${clienteAtual.nome}` : 'CRM Geral (Agência)'}
              </h1>
              <p className="text-gray-500">
                {clienteAtual ? 'Acompanhe os visitantes anônimos deste cliente.' : 'Acompanhe os visitantes anônimos da agência.'}
              </p>
            </div>
          </div>
        </div>
        <LeadsClient initialLeads={[]} />
      </div>
    )
  }

  // 3. Busca os detalhes das sessões encontradas
  const { data: sessions } = (await supabase
    .from('visitor_sessions' as any)
    .select('*')
    .in('id', sessionIds)
    .order('last_seen_at', { ascending: false })) as any

  // Processa para associar os slugs à sessão e remover duplicatas
  const uniqueSessions = Array.from(new Map((sessions as any[])?.map((s: any) => {
    const sessionSlugs = events
      ?.filter((e: any) => e.session_id === s.id)
      ?.map((e: any) => e.slug) || []
    
    return [s.id, { ...s, slugs: Array.from(new Set(sessionSlugs)) }]
  })).values())

  const knownLeads = uniqueSessions.filter((s: any) => s.nome || s.whatsapp_bound)
  const anonymousLeads = uniqueSessions.filter((s: any) => !s.nome && !s.whatsapp_bound)

  const anonymousSummary = anonymousLeads.reduce((acc: any, curr: any) => {
    const classif = curr.classification || 'Frio'
    if (!acc[classif]) acc[classif] = 0
    acc[classif]++
    return acc
  }, {})

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {selectedClienteId && (
            <Link href="/dashboard/clientes">
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
          )}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {clienteAtual ? `CRM: ${clienteAtual.nome}` : 'CRM Geral (Agência)'}
            </h1>
            <p className="text-gray-500">Acompanhe seus leads identificados e o resumo do tráfego anônimo.</p>
          </div>
        </div>
      </div>

      {Object.keys(anonymousSummary).length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(anonymousSummary).map(([key, count]) => (
            <div key={key} className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex flex-col items-center justify-center">
              <span className="text-sm text-gray-500 font-medium capitalize">{key}</span>
              <span className="text-2xl font-bold text-gray-900">{String(count)}</span>
              <span className="text-xs text-gray-400 mt-1">Visitantes Anônimos</span>
            </div>
          ))}
        </div>
      )}

      <LeadsClient initialLeads={knownLeads as any[]} />
    </div>
  )
}

