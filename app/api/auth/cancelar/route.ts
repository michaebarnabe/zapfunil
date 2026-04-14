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
    
    // Marcar cancelamento ao final do período (grace period)
    const { error } = await supabase
      .from('usuarios')
      .update({ cancela_ao_final: true })
      .eq('id', sessao.userId)

    if (error) {
      console.error('Erro ao cancelar plano:', error)
      return NextResponse.json({ mensagem: 'Erro ao cancelar plano' }, { status: 500 })
    }

    // Atualiza a sessão mantendo o plano PRO mas com a flag de cancelamento
    await criarSessao({
      ...sessao,
      cancela_ao_final: true
    })

    // --- NOTIFICAÇÃO ---
    import('@/lib/notifications').then(n => {
      n.enviarEmailContaExcluida(sessao.email); // Usando a mesma lógica de despedida
    }).catch(e => console.error('[NOTIFICACOES] Erro ao disparar:', e));

    return NextResponse.json({ 
      mensagem: 'Cancelamento agendado com sucesso. Você manterá o acesso PRO até o final do ciclo atual.'
    })
  } catch (error) {
    console.error('[POST /api/auth/cancelar]', error)
    return NextResponse.json({ mensagem: 'Erro interno' }, { status: 500 })
  }
}
