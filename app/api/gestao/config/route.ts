import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { obterSessao } from '@/lib/auth'
import { randomUUID } from 'crypto'
import { enviarEmailBoasVindasInfluencer } from '@/lib/notifications'

// GET: Lista whitelist
export async function GET() {
  try {
    const sessao = await obterSessao()
    if (!sessao || sessao.role !== 'admin') {
      return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 403 })
    }

    const supabase = createServerSupabaseClient()

    const { data: whitelist } = await (supabase
      .from('whitelist_pro' as any)
      .select('*')
      .order('data_criacao', { ascending: false }) as any)

    // Buscar informações de primeiro login na tabela usuarios para esses e-mails
    if (whitelist && whitelist.length > 0) {
      const emails = whitelist.map((w: any) => w.email.toLowerCase())
      const { data: usersInfo } = await supabase
        .from('usuarios')
        .select('email, primeiro_login')
        .in('email', emails)

      // Mapear a informação de login para a whitelist
      const whitelistComLogin = whitelist.map((w: any) => {
        const user = usersInfo?.find((u: any) => u.email.toLowerCase() === w.email.toLowerCase())
        return {
          ...w,
          primeiro_login: user?.primeiro_login || null
        }
      })

      return NextResponse.json({ whitelist: whitelistComLogin })
    }

    return NextResponse.json({ whitelist: [] })
  } catch (error) {
    console.error('[GET /api/gestao/config]', error)
    return NextResponse.json({ mensagem: 'Erro interno' }, { status: 500 })
  }
}

// POST: Adiciona whitelist ou registra influenciador
export async function POST(request: NextRequest) {
  try {
    const sessao = await obterSessao()
    if (!sessao || sessao.role !== 'admin') {
      return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 403 })
    }

    const body = await request.json()
    const { type, value, label, nome } = body

    const supabase = createServerSupabaseClient()

    if (type === 'whitelist') {
      const { error } = await (supabase
        .from('whitelist_pro' as any)
        .insert({ email: value, origem: label }) as any)
      
      if (error) throw error
    }

    if (type === 'register-influencer') {
      if (!value || !nome) {
        return NextResponse.json({ mensagem: 'E-mail e nome são obrigatórios' }, { status: 400 })
      }

      const token = randomUUID()
      const expiracao = new Date(Date.now() + 48 * 60 * 60 * 1000) // 48 horas para completar

      // 1. Criar usuário com role influencer e plano PRO por 1 ano
      const { error: userError } = await supabase
        .from('usuarios' as any)
        .insert({
          email: value.toLowerCase(),
          nome: nome,
          role: 'influencer',
          plano: 'pro',
          pro_expires_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
          reset_token: token,
          reset_token_expires_at: expiracao.toISOString(),
          senha_hash: 'INV_PENDING_' + randomUUID() // Hash temporário inválido
        }) as any

      if (userError) {
        if (userError.code === '23505') throw new Error('Usuário já cadastrado no sistema')
        throw userError
      }

      // 2. Adicionar na whitelist_pro também
      await (supabase
        .from('whitelist_pro' as any)
        .insert({ email: value, origem: label || 'Cadastro Direto' }) as any)

      // 3. Enviar e-mail de boas-vindas com link para completar cadastro
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
      const link = `${appUrl}/login/resetar?token=${token}`
      
      await enviarEmailBoasVindasInfluencer(value, nome, link)
    }

    return NextResponse.json({ mensagem: 'Operação realizada com sucesso' })
  } catch (error: any) {
    console.error('[POST /api/gestao/config]', error)
    return NextResponse.json({ 
      mensagem: error.message || 'Erro ao processar solicitação' 
    }, { status: 400 })
  }
}

// DELETE: Remove whitelist
export async function DELETE(request: NextRequest) {
  try {
    const sessao = await obterSessao()
    if (!sessao || sessao.role !== 'admin') {
      return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    const type = searchParams.get('type')

    if (!id || !type) return NextResponse.json({ mensagem: 'Parâmetros ausentes' }, { status: 400 })

    const supabase = createServerSupabaseClient()

    if (type === 'whitelist') {
      const { error } = await (supabase.from('whitelist_pro' as any).delete().eq('id', id) as any)
      if (error) throw error
    }

    return NextResponse.json({ mensagem: 'Removido com sucesso' })
  } catch (error) {
    console.error('[DELETE /api/gestao/config]', error)
    return NextResponse.json({ mensagem: 'Erro ao remover' }, { status: 500 })
  }
}
