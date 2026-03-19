import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'

/**
 * POST /api/analytics/tempo-pagina
 *
 * Endpoint chamado pelo frontend quando o usuário sai da página intermediária
 * (antes do redirecionamento final). Atualiza o campo `tempo_pagina` do clique
 * mais recente para o link em questão.
 *
 * Body: { link_id: string, segundos: number }
 *
 * Não requer autenticação — é uma beacon call disparada pelo cliente.
 * Por isso, a segurança é feita validando o link_id e limitando segundos.
 */
export async function POST(request: NextRequest) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ erro: 'JSON inválido' }, { status: 400 })
  }

  const { link_id, segundos } = body as { link_id?: string; segundos?: number }

  if (!link_id || typeof link_id !== 'string') {
    return NextResponse.json({ erro: 'link_id inválido' }, { status: 400 })
  }

  const seg = Number(segundos)
  if (!Number.isFinite(seg) || seg < 0 || seg > 3600) {
    return NextResponse.json({ erro: 'segundos deve ser entre 0 e 3600' }, { status: 400 })
  }

  const supabase = createServerSupabaseClient()

  // Verifica que o link existe (sem exigir autenticação)
  const { data: link, error: linkError } = await supabase
    .from('links')
    .select('id')
    .eq('id', link_id)
    .single()

  if (linkError || !link) {
    return NextResponse.json({ erro: 'Link não encontrado' }, { status: 404 })
  }

  // Busca o clique mais recente deste link nos últimos 5 minutos sem tempo_pagina
  const desde5min = new Date(Date.now() - 5 * 60 * 1000).toISOString()

  const { data: cliques, error: clickError } = await supabase
    .from('cliques')
    .select('id')
    .eq('link_id', link_id)
    .gte('data_clique', desde5min)
    .is('tempo_pagina', null)
    .order('data_clique', { ascending: false })
    .limit(1)

  if (clickError || !cliques || cliques.length === 0) {
    // Silencia: o clique pode não estar mais nessa janela
    return NextResponse.json({ ok: true })
  }

  const clique_id = cliques[0].id

  const { error: updateError } = await supabase
    .from('cliques')
    .update({ tempo_pagina: Math.round(seg) })
    .eq('id', clique_id)

  if (updateError) {
    console.error('[tempo-pagina] Erro ao atualizar:', updateError)
    return NextResponse.json({ erro: 'Erro interno' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
