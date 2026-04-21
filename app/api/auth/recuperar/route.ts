import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { schemaRecuperar } from '@/lib/validations'
import { enviarEmailRecuperacaoSenha } from '@/lib/notifications'
import { randomUUID } from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Valida input
    const resultado = schemaRecuperar.safeParse(body)
    if (!resultado.success) {
      return NextResponse.json(
        { mensagem: 'E-mail inválido', erros: resultado.error.errors },
        { status: 400 }
      )
    }

    const { email } = resultado.data
    const supabase = createServerSupabaseClient()

    // Busca usuário
    const { data: usuario } = await supabase
      .from('usuarios')
      .select('id, nome, email')
      .eq('email', email.toLowerCase())
      .single()

    // Por segurança, sempre retornar sucesso para não expor e-mails cadastrados
    // Mas só enviar e-mail se o usuário existir
    if (usuario) {
      console.log(`[API Recuperar] Usuário encontrado: ${usuario.email}, gerando token...`)
      const token = randomUUID()
      const expiracao = new Date(Date.now() + 60 * 60 * 1000) // 1 hora

      // Salva token no banco
      const { error: updateError } = await supabase
        .from('usuarios')
        .update({
          reset_token: token,
          reset_token_expires_at: expiracao.toISOString()
        })
        .eq('id', usuario.id)

      if (!updateError) {
        // Envia e-mail
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
        const link = `${appUrl}/login/resetar?token=${token}`
        console.log(`[API Recuperar] Token salvo, enviando e-mail para ${usuario.email}...`)
        await enviarEmailRecuperacaoSenha(usuario.email, usuario.nome, link)
      } else {
        console.error('[API Recuperar] Erro ao salvar token:', updateError)
        return NextResponse.json(
          { mensagem: 'Erro ao processar solicitação' },
          { status: 500 }
        )
      }
    } else {
      console.log(`[API Recuperar] Usuário não encontrado para o e-mail: ${email}`)
    }

    return NextResponse.json({
      mensagem: 'Se este e-mail estiver cadastrado, você receberá um link para redefinir sua senha em instantes.'
    })
  } catch (error) {
    console.error('[POST /api/auth/recuperar]', error)
    return NextResponse.json(
      { mensagem: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
