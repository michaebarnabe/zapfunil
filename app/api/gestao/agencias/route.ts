import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { obterSessao } from '@/lib/auth'
import { createHash } from 'crypto'

function hashSenha(senha: string): string {
  return createHash('sha256').update(senha + process.env.JWT_SECRET).digest('hex')
}

export async function GET() {
  try {
    const sessao = await obterSessao()
    if (!sessao || sessao.role !== 'admin') {
      return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 403 })
    }

    const supabase = createServerSupabaseClient()

    // Busca agências com número de clientes (donos e finais) e links
    const { data: agencias, error } = await supabase
      .from('agencias')
      .select(`
        id, 
        nome_fantasia, 
        slug_dominio, 
        site_url, 
        documento_responsavel, 
        cor_primaria, 
        data_criacao,
        clientes(count),
        usuarios(id, nome, email, plano)
      `)
      .order('data_criacao', { ascending: false })

    if (error) throw error

    return NextResponse.json({ agencias })
  } catch (err: any) {
    return NextResponse.json({ mensagem: err.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const sessao = await obterSessao()
    if (!sessao || sessao.role !== 'admin') {
      return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 403 })
    }

    const body = await req.json()
    const { nome_fantasia, slug_dominio, site_url, documento_responsavel, cor_primaria, dono } = body

    if (!nome_fantasia) {
      return NextResponse.json({ mensagem: 'Nome da Agência é obrigatório' }, { status: 400 })
    }

    const supabase = createServerSupabaseClient()

    // 1. Criar Agência
    const { data: novaAgencia, error: errAgencia } = await supabase
      .from('agencias')
      .insert({
        nome_fantasia,
        slug_dominio: slug_dominio || null,
        site_url: site_url || null,
        documento_responsavel: documento_responsavel || null,
        cor_primaria: cor_primaria || '#25D366'
      })
      .select()
      .single()

    if (errAgencia) {
      return NextResponse.json({ mensagem: 'Erro ao criar agência', erro: errAgencia }, { status: 400 })
    }

    // 2. Criar dono da agência, se fornecido
    if (dono && dono.nome && dono.email && dono.senha) {
      const { data: existente } = await supabase
        .from('usuarios')
        .select('id')
        .eq('email', dono.email.toLowerCase())
        .single()

      if (existente) {
        // Se usuário já existe, apenas vincula
        await supabase
          .from('usuarios')
          .update({ agencia_id: novaAgencia.id })
          .eq('id', existente.id)
      } else {
        // Cria usuário novo
        await supabase
          .from('usuarios')
          .insert({
            nome: dono.nome,
            email: dono.email.toLowerCase(),
            senha_hash: hashSenha(dono.senha),
            agencia_id: novaAgencia.id,
            plano: 'pro',
            assinatura_data: new Date().toISOString()
          })
      }
    }

    return NextResponse.json({ mensagem: 'Agência criada com sucesso', agencia: novaAgencia })
  } catch (err: any) {
    return NextResponse.json({ mensagem: err.message }, { status: 500 })
  }
}
