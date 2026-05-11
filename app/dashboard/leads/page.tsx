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

  // Busca as sessões que interagiram com links DESTE usuário
  // Usamos uma query que filtra via visitor_events vinculados aos slugs do usuário
  const { data: sessions, error } = await supabase
    .from('visitor_sessions' as any)
    .select(`
      *,
      visitor_events!inner (
        slug,
        created_at
      )
    `)
    .in('visitor_events.slug', 
      (await supabase.from('links').select('slug').eq('usuario_id', sessao.userId)).data?.map(l => l.slug.toLowerCase()) || []
    )
    .order('last_seen_at', { ascending: false }) as any

  // Processa para remover duplicatas de sessão causadas pelo join do inner
  const uniqueSessions = Array.from(new Map((sessions as any[])?.map(s => [s.id, s])).values())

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
