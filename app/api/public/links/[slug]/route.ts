import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const resolvedParams = await params
    const slug = (resolvedParams.slug || '').toLowerCase()

    if (!slug) {
      return NextResponse.json({ error: 'Slug inválido' }, { status: 400 })
    }

    const supabase = createServerSupabaseClient()

    // Busca o link por slug globalmente
    const { data: link, error } = await supabase
      .from('links')
      .select('id, nome_link, slug, numero_whatsapp, mensagem, captura_leads, pixel_meta_id, pixel_google_id, mensagem_contexto, ativo, custom_logo_url, custom_title, custom_description, custom_button_text, custom_theme_color')
      .ilike('slug', slug)
      .eq('ativo', true)
      .single() as any

    if (error || !link) {
      return NextResponse.json({ error: 'Link não encontrado ou inativo' }, { status: 404 })
    }

    return NextResponse.json(link)
  } catch (error: any) {
    console.error('[PUBLIC LINK API] Erro:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}
