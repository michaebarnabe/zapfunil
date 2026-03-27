import { NextRequest, NextResponse } from 'next/server'
import { obterSessao } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'
import { gerarHeatmap } from '@/lib/analytics/heatmap'

/**
 * GET /api/analytics/heatmap?link_id=xxx&periodo=30
 *
 * Retorna a matriz 7×24 de cliques por dia/hora (horário BRT).
 */
export async function GET(request: NextRequest) {
  const sessao = await obterSessao()
  if (!sessao) {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 })
  }

  const { searchParams } = request.nextUrl
  const linkId  = searchParams.get('link_id')
  const periodo = parseInt(searchParams.get('periodo') ?? '30', 10)

  if (!linkId) {
    return NextResponse.json({ erro: 'link_id é obrigatório' }, { status: 400 })
  }

  const supabase = createServerSupabaseClient()

  const { data: link } = await supabase
    .from('links')
    .select('id')
    .eq('id', linkId)
    .eq('usuario_id', sessao.userId)
    .single()

  if (!link) {
    return NextResponse.json({ erro: 'Link não encontrado' }, { status: 404 })
  }

  const heatmap = await gerarHeatmap(linkId, periodo)

  return NextResponse.json(heatmap)
}
