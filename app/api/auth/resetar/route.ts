import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { schemaResetar } from '@/lib/validations'
import { createHash } from 'crypto'

// Hash idêntico ao usado no login e cadastro
function hashSenha(senha: string): string {
  return createHash('sha256').update(senha + process.env.JWT_SECRET).digest('hex')
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Valida input
    const resultado = schemaResetar.safeParse(body)
    if (!resultado.success) {
      return NextResponse.json(
        { mensagem: 'Dados inválidos', erros: resultado.error.errors },
        { status: 400 }
      )
    }

    const { token, senha } = resultado.data
    const supabase = createServerSupabaseClient()

    // Busca usuário pelo token
    const { data: usuario } = await supabase
      .from('usuarios')
      .select('id, reset_token_expires_at')
      .eq('reset_token', token)
      .single()

    if (!usuario) {
      return NextResponse.json(
        { mensagem: 'Link de recuperação inválido ou já utilizado.' },
        { status: 400 }
      )
    }

    // Verifica expiração
    const expira = new Date(usuario.reset_token_expires_at!)
    if (expira < new Date()) {
      return NextResponse.json(
        { mensagem: 'Este link expirou. Solicite uma nova recuperação.' },
        { status: 400 }
      )
    }

    // Atualiza senha e limpa token
    const senhaHash = hashSenha(senha)
    const { error: updateError } = await supabase
      .from('usuarios')
      .update({
        senha_hash: senhaHash,
        reset_token: null,
        reset_token_expires_at: null
      })
      .eq('id', usuario.id)

    if (updateError) {
      console.error('[API Resetar] Erro:', updateError)
      return NextResponse.json(
        { mensagem: 'Erro ao atualizar senha' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      mensagem: 'Sua senha foi redefinida com sucesso! Você já pode fazer login.'
    })
  } catch (error) {
    console.error('[POST /api/auth/resetar]', error)
    return NextResponse.json(
      { mensagem: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
