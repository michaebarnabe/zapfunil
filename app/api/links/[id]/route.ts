import { NextRequest, NextResponse } from 'next/server'
import { obterSessao } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'
import { schemaCriarLinkObject } from '@/lib/validations'
import { formatarNumeroWhatsApp } from '@/lib/utils'

// GET /api/links/[id] — busca um link específico
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const sessao = await obterSessao()
    if (!sessao) return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 401 })

    const { id } = await params
    const supabase = createServerSupabaseClient()

    const { data: link, error } = await supabase
      .from('links')
      .select('*')
      .eq('id', id)
      .eq('usuario_id', sessao.userId)
      .single()

    if (error || !link) {
      return NextResponse.json({ mensagem: 'Link não encontrado' }, { status: 404 })
    }

    return NextResponse.json(link)
  } catch (error) {
    console.error('[GET /api/links/[id]]', error)
    return NextResponse.json({ mensagem: 'Erro interno' }, { status: 500 })
  }
}

// PATCH /api/links/[id] — atualiza um link
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const sessao = await obterSessao()
    if (!sessao) return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 401 })

    const { id } = await params
    const body = await request.json()

    // Validação
    const resultado = schemaCriarLinkObject.safeParse(body)
    if (!resultado.success) {
      return NextResponse.json(
        { mensagem: 'Dados inválidos', erros: resultado.error.errors },
        { status: 400 }
      )
    }

    const { nome_link, slug, numero_whatsapp, mensagem, categoria, pixel_meta_id, pixel_google_id, mensagem_contexto, captura_leads, custom_logo_url, custom_title, custom_description, custom_button_text, custom_theme_color, dominio_id } = resultado.data
    const supabase = createServerSupabaseClient()

    // Busca o link original para comparação de slug e domínio
    const { data: originalLink, error: fetchError } = await supabase
      .from('links')
      .select('slug, domain_id')
      .eq('id', id)
      .eq('usuario_id', sessao.userId)
      .single()

    if (fetchError || !originalLink) {
      return NextResponse.json({ mensagem: 'Link não encontrado' }, { status: 404 })
    }

    // Se o slug foi alterado ou o domínio mudou para o gratuito, valida a regra do sufixo
    if ((slug.toLowerCase() !== originalLink.slug || dominio_id !== originalLink.domain_id) && !dominio_id) {
      if (!/.+-[a-z0-9]{3}$/.test(slug)) {
        return NextResponse.json(
          {
            mensagem: 'Dados inválidos',
            erros: [
              {
                path: ['slug'],
                message: 'No domínio gratuito, o link deve terminar com um hífen e prefixo de 3 caracteres (ex: nome-abc)'
              }
            ]
          },
          { status: 400 }
        )
      }
    }

    // Verifica se slug novo já existe no mesmo domínio (e não é o dele mesmo)
    let query = supabase
      .from('links')
      .select('id')
      .eq('slug', slug.toLowerCase())
      .neq('id', id) as any
      
    if (dominio_id) {
      query = query.eq('domain_id', dominio_id)
    } else {
      query = query.is('domain_id', null)
    }

    const { data: existente } = await query

    if (existente && existente.length > 0) {
      return NextResponse.json(
        { mensagem: 'Este slug já está sendo usado por outro link neste domínio' },
        { status: 409 }
      )
    }

    // Atualiza
    const { data: atualizado, error } = await supabase
      .from('links')
      .update({
        nome_link,
        slug: slug.toLowerCase(),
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
        domain_id: dominio_id || null,
      } as any)
      .eq('id', id)
      .eq('usuario_id', sessao.userId)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json(atualizado)
  } catch (error) {
    console.error('[PATCH /api/links/[id]]', error)
    return NextResponse.json({ mensagem: 'Erro ao atualizar link' }, { status: 500 })
  }
}

// DELETE /api/links/[id] — exclui um link
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const sessao = await obterSessao()
    if (!sessao) return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 401 })

    const { id } = await params
    console.log('[API DELETE] Iniciando exclusão do link:', id, 'usuário:', sessao.userId)
    
    const supabase = createServerSupabaseClient()

    // O cascade no banco de dados cuidará de deletar os cliques relacionados
    const { data: deletados, error } = await supabase
      .from('links')
      .delete()
      .eq('id', id)
      .eq('usuario_id', sessao.userId)
      .select()

    if (error) {
      console.error('[API DELETE] Erro Supabase:', error)
      return NextResponse.json({ mensagem: `Erro no banco: ${error.message}` }, { status: 500 })
    }

    if (!deletados || deletados.length === 0) {
      return NextResponse.json({ 
        mensagem: 'Link não encontrado ou você não tem permissão para excluí-lo' 
      }, { status: 404 })
    }

    console.log('[API DELETE] Link excluído com sucesso:', id)
    return NextResponse.json({ 
      mensagem: 'Link excluído com sucesso', 
      deletado: deletados[0] 
    })
  } catch (err: any) {
    console.error('[API DELETE] Erro catastrófico:', err)
    return NextResponse.json({ mensagem: 'Erro interno ao processar a exclusão' }, { status: 500 })
  }
}

