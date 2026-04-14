import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { obterSessao, criarSessao } from '@/lib/auth'
import { createHash } from 'crypto'

// Função de hash consistente com o login
function hashSenha(senha: string): string {
  return createHash('sha256').update(senha + process.env.JWT_SECRET).digest('hex')
}

export async function PUT(request: NextRequest) {
  try {
    const sessao = await obterSessao()
    if (!sessao) {
      return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const { tipo, nome, telefone, email, senhaAtual, novaSenha } = body
    const supabase = createServerSupabaseClient()

    // --- ATUALIZAÇÃO DE DADOS BÁSICOS ---
    if (tipo === 'dados') {
      const { error } = await supabase
        .from('usuarios')
        .update({
          nome,
          telefone,
          email: email.toLowerCase()
        })
        .eq('id', sessao.userId)

      if (error) {
        console.error('Erro ao atualizar perfil:', error)
        return NextResponse.json({ mensagem: 'Erro ao atualizar dados' }, { status: 500 })
      }

      // Atualiza a sessão com os novos dados
      await criarSessao({
        ...sessao,
        nome,
        email: email.toLowerCase(),
        telefone
      })

      return NextResponse.json({ mensagem: 'Perfil atualizado com sucesso' })
    }

    // --- ALTERAÇÃO DE SENHA ---
    if (tipo === 'senha') {
      // 1. Busca usuário para conferir senha atual
      const { data: usuario, error: fetchError } = await supabase
        .from('usuarios')
        .select('senha_hash')
        .eq('id', sessao.userId)
        .single()

      if (fetchError || !usuario) {
        return NextResponse.json({ mensagem: 'Usuário não encontrado' }, { status: 404 })
      }

      // 2. Valida senha atual
      if (usuario.senha_hash !== hashSenha(senhaAtual)) {
        return NextResponse.json({ mensagem: 'Senha atual incorreta' }, { status: 400 })
      }

      // 3. Salva nova senha
      const { error: updateError } = await supabase
        .from('usuarios')
        .update({ senha_hash: hashSenha(novaSenha) })
        .eq('id', sessao.userId)

      if (updateError) {
        return NextResponse.json({ mensagem: 'Erro ao atualizar senha' }, { status: 500 })
      }

      // --- NOTIFICAÇÃO ---
      import('@/lib/notifications').then(n => {
        n.enviarEmailAlertaSenha(sessao.email);
      }).catch(e => console.error('[NOTIFICACOES] Erro ao disparar:', e));

      return NextResponse.json({ mensagem: 'Senha alterada com sucesso' })
    }

    return NextResponse.json({ mensagem: 'Operação inválida' }, { status: 400 })
  } catch (error) {
    console.error('[PUT /api/auth/perfil]', error)
    return NextResponse.json({ mensagem: 'Erro interno' }, { status: 500 })
  }
}
