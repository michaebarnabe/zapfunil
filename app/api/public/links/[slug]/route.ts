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

    // Host pode vir do header (quando chamado pelo servidor) ou do query param (quando chamado pelo browser do visitante)
    const host = request.headers.get('x-intellead-host') 
      || request.nextUrl.searchParams.get('host')
      || request.headers.get('host') 
      || ''
    
    // Resolve domínio
    let dominioId: string | null = null
    const isMainDomain = host.includes('localhost') || host.includes('intellead.com.br') || host.includes('vercel.app')
    
    if (!isMainDomain && host) {
      const { data: domainData } = await supabase
        .from('domains')
        .select('id')
        .eq('domain', host.toLowerCase())
        .single()
        
      if (domainData) {
        dominioId = domainData.id
      } else {
        return NextResponse.json({ error: 'Domínio não encontrado' }, { status: 404 })
      }
    }

    // Busca o link por slug e domínio
    let query = supabase
      .from('links')
      .select('id, nome_link, slug, numero_whatsapp, mensagem, captura_leads, pixel_meta_id, pixel_google_id, mensagem_contexto, ativo, custom_logo_url, custom_title, custom_description, custom_button_text, custom_theme_color')
      .ilike('slug', slug)
      .eq('ativo', true) as any
      
    if (dominioId) {
      query = query.eq('domain_id', dominioId)
    } else {
      query = query.is('domain_id', null)
    }

    const { data: link, error } = await query.single() as any

    if (error || !link) {
      return NextResponse.json({ error: 'Link não encontrado ou inativo' }, { status: 404 })
    }

    return NextResponse.json(link)
  } catch (error: any) {
    console.error('[PUBLIC LINK API] Erro:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}
