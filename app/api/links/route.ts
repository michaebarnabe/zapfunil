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

    const { nome_link, slug, numero_whatsapp, mensagem, categoria, pixel_meta_id, pixel_google_id, mensagem_contexto, captura_leads, custom_logo_url, custom_title, custom_description, custom_button_text, custom_theme_color, dominio_id } = resultado.data
    const supabase = createServerSupabaseClient()

    // Verifica slug único no escopo do domínio
    let slugQuery = supabase.from('links').select('id').eq('slug', slug.toLowerCase()) as any
    if (dominio_id) {
      // Mesmo slug não pode existir no mesmo domínio customizado
      slugQuery = slugQuery.eq('dominio_id', dominio_id)
    } else {
      // Para o domínio padrão, só bloqueia se já existir sem dominio_id
      slugQuery = slugQuery.is('dominio_id', null)
    }
    
    const { data: slugExistente } = await slugQuery.maybeSingle()

    if (slugExistente) {
      return NextResponse.json(
        { mensagem: 'Esse link já está em uso neste domínio. Escolha outro slug.' },
        { status: 409 }
      )
    }

    // No novo modelo Trial/PRO, quem tem acesso ao dashboard pode criar links ilimitados.
    // O bloqueio de acesso global é feito pelo middleware.

    // Cria link
    const { data: novoLink, error } = await supabase
      .from('links')
      .insert({
        usuario_id: sessao.userId,
        slug: slug.toLowerCase(),
        nome_link,
        numero_whatsapp: formatarNumeroWhatsApp(numero_whatsapp),
        mensagem,
        categoria,
        pixel_meta_id: pixel_meta_id || null,
        pixel_google_id: pixel_google_id || null,
        mensagem_contexto: mensagem_contexto || false,
        captura_leads: captura_leads || false,
        custom_logo_url: custom_logo_url || null,
        custom_title: custom_title || null,
        custom_description: custom_description || null,
        custom_button_text: custom_button_text || null,
        custom_theme_color: custom_theme_color || null,
        dominio_id: dominio_id || null,
        ativo: true,
      } as any)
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
