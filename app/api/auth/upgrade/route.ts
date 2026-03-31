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

    // Atualiza o plano no banco com 30 dias de expiração (para simular ciclo de renovação)
    const proExpiresAt = new Date()
    proExpiresAt.setDate(proExpiresAt.getDate() + 30)

    const { error } = await supabase
      .from('usuarios')
      .update({ 
        plano: 'pro',
        pro_expires_at: proExpiresAt.toISOString(),
        trial_expires_at: null,
        cancela_ao_final: false
      })
      .eq('id', sessao.userId)

    if (error) {
      console.error('Erro ao atualizar plano:', error)
      return NextResponse.json({ mensagem: 'Erro ao atualizar plano' }, { status: 500 })
    }

    // Atualiza o plano na sessão por segurança (re-criando o cookie)
    await criarSessao({
      ...sessao,
      plano: 'pro',
      pro_expires_at: proExpiresAt.toISOString(),
      trial_expires_at: null,
      cancela_ao_final: false
    })

    return NextResponse.json({ mensagem: 'Upgrade realizado com sucesso' })
  } catch (error) {
    console.error('[POST /api/auth/upgrade]', error)
    return NextResponse.json({ mensagem: 'Erro interno' }, { status: 500 })
  }
}
