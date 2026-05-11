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

  // 2. Busca os IDs de sessão que interagiram com esses slugs
  const { data: events } = (await supabase
    .from('visitor_events' as any)
    .select('session_id')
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
  const { data: sessions } = await supabase
    .from('visitor_sessions' as any)
    .select('*')
    .in('id', sessionIds)
    .order('last_seen_at', { ascending: false }) as any

  // Processa para remover duplicatas de sessão causadas pelo join do inner
  const uniqueSessions = Array.from(new Map((sessions as any[])?.map((s: any) => [s.id, s])).values())

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Leads de Intenção</h1>
        <p className="text-gray-500">Acompanhe os visitantes anônimos e identifique oportunidades de remarketing.</p>
      </div>

      <LeadsClient initialLeads={(uniqueSessions as any[]) || []} />
    </div>
  )
}
