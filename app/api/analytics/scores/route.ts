import { NextRequest, NextResponse } from 'next/server'
import { obterSessao } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'
import { detectarDevice, calcularScore } from '@/lib/analytics/intention-score'

/**
 * GET /api/analytics/scores?link_id=xxx&periodo=30
 *
 * Retorna distribuição de scores de intenção para um link.
 * Protegido por sessão.
 */
export async function GET(request: NextRequest) {
  const sessao = await obterSessao()
  if (!sessao) {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 })
  }

  const { searchParams } = request.nextUrl
  const linkId   = searchParams.get('link_id')
  const periodo  = parseInt(searchParams.get('periodo') ?? '30', 10)

  if (!linkId) {
    return NextResponse.json({ erro: 'link_id é obrigatório' }, { status: 400 })
  }

  const supabase = createServerSupabaseClient()
  const desde = new Date(Date.now() - periodo * 24 * 60 * 60 * 1000).toISOString()

  // Verifica que o link pertence ao usuário
  const { data: link } = await supabase
    .from('links')
    .select('id')
    .eq('id', linkId)
    .eq('usuario_id', sessao.userId)
    .single()

  if (!link) {
    return NextResponse.json({ erro: 'Link não encontrado' }, { status: 404 })
  }

  const { data: cliques, error } = await supabase
    .from('cliques')
    .select('intention_score, device_type, data_clique')
    .eq('link_id', linkId)
    .gte('data_clique', desde)

  if (error) {
    return NextResponse.json({ erro: 'Erro interno' }, { status: 500 })
  }

  const scores = (cliques ?? []).map((c) => c.intention_score ?? 0)
  const total  = scores.length

  // Distribuição por faixas
  const baixo  = scores.filter((s) => s <= 40).length
  const medio  = scores.filter((s) => s > 40 && s <= 70).length
  const alto   = scores.filter((s) => s > 70).length

  const media = total > 0
    ? Math.round(scores.reduce((a, b) => a + b, 0) / total)
    : 0

  // Distribuição por device
  const por_device = { mobile: 0, tablet: 0, desktop: 0 }
  for (const c of cliques ?? []) {
    if (c.device_type === 'mobile')  por_device.mobile++
    if (c.device_type === 'tablet')  por_device.tablet++
    if (c.device_type === 'desktop') por_device.desktop++
  }

  return NextResponse.json({
    total,
    score_medio: media,
    distribuicao: { baixo, medio, alto },
    por_device,
    periodo_dias: periodo,
  })
}
