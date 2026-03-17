import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { obterSessao, criarSessao } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const sessao = await obterSessao()
    if (!sessao) {
      return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 401 })
    }

    const supabase = createServerSupabaseClient()

    // Busca contagem de links ativos
    const { count } = await supabase
      .from('links')
      .select('*', { count: 'exact', head: true })
      .eq('usuario_id', sessao.userId)

    // Se tiver mais que 3 links, retornamos um erro informativo (ou deixamos o usuário decidir)
    // No caso, vamos permitir cancelar, mas o sistema vai bloquear a criação de novos links.
    // O usuário sugeriu um aviso. Vamos retornar a contagem para o frontend decidir o aviso.

    // Atualiza o plano no banco
    const { error } = await supabase
      .from('usuarios')
      .update({ plano: 'gratis' })
      .eq('id', sessao.userId)

    if (error) {
      console.error('Erro ao cancelar plano:', error)
      return NextResponse.json({ mensagem: 'Erro ao cancelar plano' }, { status: 500 })
    }

    // Atualiza a sessão
    await criarSessao({
      ...sessao,
      plano: 'gratis'
    })

    return NextResponse.json({ 
      mensagem: 'Plano cancelado com sucesso',
      totalLinks: count || 0
    })
  } catch (error) {
    console.error('[POST /api/auth/cancelar]', error)
    return NextResponse.json({ mensagem: 'Erro interno' }, { status: 500 })
  }
}
