import { NextRequest, NextResponse } from 'next/server'
import { obterSessao } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'
import { verificarAlertas } from '@/lib/analytics/alerts'

/**
 * GET /api/analytics/alerts?link_id=xxx
 *
 * Retorna alertas em tempo real para o link (rajada de alta intenção, pico de tráfego).
 */
export async function GET(request: NextRequest) {
  const sessao = await obterSessao()
  if (!sessao) {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 })
  }

  const { searchParams } = request.nextUrl
  const linkId = searchParams.get('link_id')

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

  const alertas = await verificarAlertas(linkId)

  return NextResponse.json({
    alertas,
    total: alertas.length,
  })
}
