import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { criarSessao, getTrialExpirationDate } from '@/lib/auth'
import { schemaCadastro } from '@/lib/validations'
import { createHash } from 'crypto'

function hashSenha(senha: string): string {
  return createHash('sha256').update(senha + process.env.JWT_SECRET).digest('hex')
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Valida input
    const resultado = schemaCadastro.safeParse(body)
    if (!resultado.success) {
      return NextResponse.json(
        { mensagem: 'Dados inválidos', erros: resultado.error.errors },
        { status: 400 }
      )
    }

    const { nome, email, senha } = resultado.data
    const supabase = createServerSupabaseClient()

    // Verifica se email já existe
    const { data: existente } = await supabase
      .from('usuarios')
      .select('id')
      .eq('email', email.toLowerCase())
      .single()

    if (existente) {
      return NextResponse.json(
        { mensagem: 'Este e-mail já está cadastrado' },
        { status: 409 }
      )
    }

    // Cria usuário com trial PRO de 14 dias
    const trialExpiresAt = getTrialExpirationDate()
    const { data: novoUsuario, error } = await supabase
      .from('usuarios')
      .insert({
        nome: nome.trim(),
        email: email.toLowerCase(),
        senha_hash: hashSenha(senha),
        plano: 'free',
        trial_expires_at: trialExpiresAt,
      })
      .select()
      .single()

    if (error || !novoUsuario) {
      console.error('[POST /api/auth/cadastro] Erro ao criar usuário:', error)
      return NextResponse.json(
        { mensagem: 'Erro ao criar conta. Tente novamente.' },
        { status: 500 }
      )
    }

    // Cria sessão automaticamente com trial
    await criarSessao({
      userId: novoUsuario.id,
      email: novoUsuario.email,
      nome: novoUsuario.nome,
      plano: novoUsuario.plano,
      trial_expires_at: novoUsuario.trial_expires_at,
    })

    return NextResponse.json(
      {
        mensagem: 'Conta criada com sucesso',
        usuario: { id: novoUsuario.id, nome: novoUsuario.nome, email: novoUsuario.email },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('[POST /api/auth/cadastro]', error)
    return NextResponse.json(
      { mensagem: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
