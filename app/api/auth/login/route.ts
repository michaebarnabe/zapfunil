import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { criarSessao } from '@/lib/auth'
import { schemaLogin } from '@/lib/validations'
import { createHash } from 'crypto'

// Hash simples (para produção use bcrypt)
function hashSenha(senha: string): string {
  return createHash('sha256').update(senha + process.env.JWT_SECRET).digest('hex')
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Valida input
    const resultado = schemaLogin.safeParse(body)
    if (!resultado.success) {
      return NextResponse.json(
        { mensagem: 'Dados inválidos', erros: resultado.error.errors },
        { status: 400 }
      )
    }

    const { email, senha } = resultado.data
    const supabase = createServerSupabaseClient()

    // Busca usuário
    const { data: usuario } = await supabase
      .from('usuarios')
      .select('*')
      .eq('email', email.toLowerCase())
      .single()

    if (!usuario) {
      return NextResponse.json(
        { mensagem: 'E-mail ou senha incorretos' },
        { status: 401 }
      )
    }

    // Verifica senha
    const senhaHash = hashSenha(senha)
    if (usuario.senha_hash !== senhaHash) {
      return NextResponse.json(
        { mensagem: 'E-mail ou senha incorretos' },
        { status: 401 }
      )
    }

    // Registra primeiro login se ainda não existir
    if (!usuario.primeiro_login) {
      await supabase
        .from('usuarios')
        .update({ primeiro_login: new Date().toISOString() })
        .eq('id', usuario.id)
    }

    // Cria sessão
    await criarSessao({
      userId: usuario.id,
      email: usuario.email,
      nome: usuario.nome,
      plano: usuario.plano,
      role: (usuario as any).role,
      telefone: (usuario as any).telefone,
      trial_expires_at: usuario.trial_expires_at,
      agencia_id: usuario.agencia_id,
    })

    return NextResponse.json({
      mensagem: 'Login realizado com sucesso',
      usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email },
    })
  } catch (error) {
    console.error('[POST /api/auth/login]', error)
    return NextResponse.json(
      { mensagem: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
