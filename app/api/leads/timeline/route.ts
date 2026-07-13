import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { obterSessao } from '@/lib/auth'

export async function GET(request: NextRequest) {
  const sessao = await obterSessao()
  if (!sessao) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const visitorId = searchParams.get('id')

  if (!visitorId) {
    return NextResponse.json({ error: 'ID do visitante é obrigatório' }, { status: 400 })
  }

  const supabase = createServerSupabaseClient()

  // Busca os eventos do visitante
  // Segurança: Só permitimos ver se o visitante interagiu com pelo menos um link da agência logada
  let linkQuery = supabase.from('links').select('slug')
  if (sessao.agencia_id) {
    linkQuery = linkQuery.eq('agencia_id', sessao.agencia_id)
  } else {
    linkQuery = linkQuery.eq('usuario_id', sessao.userId)
  }

  const { data: userLinks } = await linkQuery
  const slugs = userLinks?.map(l => l.slug.toLowerCase()) || []

  const { data: hasInteraction } = (await supabase
    .from('visitor_events' as any)
    .select('slug')
    .eq('session_id', visitorId)
    .in('slug', slugs)
    .limit(1)) as any

  if (!hasInteraction || hasInteraction.length === 0) {
    return NextResponse.json({ error: 'Acesso negado aos dados deste lead' }, { status: 403 })
  }

  const { data: events, error } = (await supabase
    .from('visitor_events' as any)
    .select('*')
    .eq('session_id', visitorId)
    .order('created_at', { ascending: false })) as any

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ events })
}
