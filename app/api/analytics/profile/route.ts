import { NextRequest, NextResponse } from 'next/server'
import { obterSessao } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'
import { gerarPerfil } from '@/lib/analytics/ideal-customer'

/**
 * GET /api/analytics/profile?link_id=xxx&periodo=30
 *
 * Retorna o perfil de cliente ideal (canal, device, horário, insights).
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

  const perfil = await gerarPerfil(linkId, periodo)

  return NextResponse.json(perfil)
}
