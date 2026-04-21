import { NextRequest, NextResponse } from 'next/server'
import { obterSessao } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'

// PATCH /api/links/[id]/toggle — ativa ou pausa o link
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const sessao = await obterSessao()
    if (!sessao) return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 401 })

    const { id } = await params
    const supabase = createServerSupabaseClient()

    // Busca o estado atual (garantindo que pertence ao usuário)
    const { data: link, error: errBusca } = await supabase
      .from('links')
      .select('id, ativo')
      .eq('id', id)
      .eq('usuario_id', sessao.userId)
      .single()

    if (errBusca || !link) {
      return NextResponse.json({ mensagem: 'Link não encontrado' }, { status: 404 })
    }

    // Inverte o estado
    const novoEstado = !link.ativo

    const { data: atualizado, error } = await supabase
      .from('links')
      .update({ ativo: novoEstado })
      .eq('id', id)
      .eq('usuario_id', sessao.userId)
      .select('id, ativo')
      .single()

    if (error) throw error

    return NextResponse.json({ ativo: atualizado.ativo })
  } catch (error) {
    console.error('[PATCH /api/links/[id]/toggle]', error)
    return NextResponse.json({ mensagem: 'Erro ao atualizar status' }, { status: 500 })
  }
}
