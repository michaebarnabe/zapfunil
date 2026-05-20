import { createServerSupabaseClient } from '@/lib/supabase'
import { obterSessao } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { LeadsClient } from '@/components/dashboard/crm/LeadsClient'

export const metadata = {
  title: 'Leads (CRM) | IntelLead',
  description: 'Gerencie seus leads invisíveis e acompanhe a jornada de intenção.',
}

export default async function LeadsPage() {
  const sessao = await obterSessao()
  if (!sessao) redirect('/login')

  const supabase = createServerSupabaseClient()

  // 1. Busca os slugs dos links deste usuário
  const { data: userLinks } = await supabase
    .from('links')
    .select('slug')
    .eq('usuario_id', sessao.userId)
  
  const slugs = userLinks?.map((l: any) => l.slug.toLowerCase()) || []

  if (slugs.length === 0) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Leads de Intenção</h1>
          <p className="text-gray-500">Acompanhe os visitantes anônimos e identifique oportunidades de remarketing.</p>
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
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Leads de Intenção</h1>
          <p className="text-gray-500">Acompanhe os visitantes anônimos e identifique oportunidades de remarketing.</p>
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
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Leads de Intenção</h1>
        <p className="text-gray-500">Acompanhe seus leads identificados e o resumo do tráfego anônimo.</p>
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

