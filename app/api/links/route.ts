import { NextRequest, NextResponse } from 'next/server'
import { obterSessao } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'
import { schemaCriarLink } from '@/lib/validations'
import { formatarNumeroWhatsApp } from '@/lib/utils'

// GET /api/links — lista links do usuário autenticado
export async function GET(request: NextRequest) {
  try {
    const sessao = await obterSessao()
    if (!sessao) {
      return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 401 })
    }

    const supabase = createServerSupabaseClient()
    const { data, error } = await supabase
      .from('links')
      .select('*, cliques(count)')
      .eq('usuario_id', sessao.userId)
      .order('data_criacao', { ascending: false })

    if (error) throw error

    return NextResponse.json({ links: data })
  } catch (error) {
    console.error('[GET /api/links]', error)
    return NextResponse.json({ mensagem: 'Erro interno' }, { status: 500 })
  }
}

// POST /api/links — cria novo link
export async function POST(request: NextRequest) {
  try {
    const sessao = await obterSessao()
    if (!sessao) {
      return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()

    // Valida
    const resultado = schemaCriarLink.safeParse(body)
    if (!resultado.success) {
      return NextResponse.json(
        { mensagem: 'Dados inválidos', erros: resultado.error.errors },
        { status: 400 }
      )
    }

    const { nome_link, slug, numero_whatsapp, mensagem } = resultado.data
    const supabase = createServerSupabaseClient()

    // Verifica slug único
    const { data: slugExistente } = await supabase
      .from('links')
      .select('id')
      .eq('slug', slug.toLowerCase())
      .single()

    if (slugExistente) {
      return NextResponse.json(
        { mensagem: 'Esse link já está em uso. Escolha outro.' },
        { status: 409 }
      )
    }

    // Verifica limite do plano grátis (3 links)
    if (sessao.plano !== 'pro') {
      const { count } = await supabase
        .from('links')
        .select('*', { count: 'exact', head: true })
        .eq('usuario_id', sessao.userId)

      if ((count || 0) >= 3) {
        return NextResponse.json(
          { mensagem: 'Você atingiu o limite de 3 links no plano gratuito. Faça upgrade para criar mais.' },
          { status: 403 }
        )
      }
    }

    // Cria link
    const { data: novoLink, error } = await supabase
      .from('links')
      .insert({
        usuario_id: sessao.userId,
        slug: slug.toLowerCase(),
        nome_link,
        numero_whatsapp: formatarNumeroWhatsApp(numero_whatsapp),
        mensagem,
        ativo: true,
      })
      .select()
      .single()

    if (error || !novoLink) {
      console.error('[POST /api/links] Erro:', error)
      return NextResponse.json({ mensagem: 'Erro ao criar link' }, { status: 500 })
    }

    return NextResponse.json(novoLink, { status: 201 })
  } catch (error) {
    console.error('[POST /api/links]', error)
    return NextResponse.json({ mensagem: 'Erro interno' }, { status: 500 })
  }
}
