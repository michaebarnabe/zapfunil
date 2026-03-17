import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { gerarUrlWhatsApp } from '@/lib/utils'

export const dynamic = 'force-dynamic'

/**
 * ROTA DE REDIRECIONAMENTO DINÂMICO
 * 
 * Quando alguém acessa zapfunil.com/seulink:
 * 1. Busca o link pelo slug no banco
 * 2. Registra o clique (data, hora, referrer, IP)
 * 3. Redireciona para WhatsApp com mensagem pré-preenchida
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params

  // Ignora slugs de sistema/Next.js
  const slugsReservados = ['favicon.ico', 'robots.txt', 'sitemap.xml', '_next', 'api', 'login', 'cadastro', 'dashboard']
  if (slugsReservados.some((r) => slug.startsWith(r))) {
    return NextResponse.next()
  }

  const supabase = createServerSupabaseClient()

  // Busca o link pelo slug
  const { data: link, error } = await supabase
    .from('links')
    .select('*')
    .eq('slug', slug.toLowerCase())
    .eq('ativo', true)
    .single()

  if (error || !link) {
    // Link não encontrado — redireciona para home com erro
    return NextResponse.redirect(new URL('/?link=nao-encontrado', request.url))
  }

  // Registra o clique assincronamente
  const realReferrer = request.headers.get('referer') || null
  const searchParams = request.nextUrl.searchParams
  const utmSource = searchParams.get('utm_source') || searchParams.get('src')
  
  // Define o referrer amigável para as estatísticas
  let referrer = realReferrer
  if (utmSource) {
    // Se for 'qr', a função identificarOrigem em lib/utils vai converter para 'QR Code'
    referrer = `internal:${utmSource.toLowerCase()}`
  }

  
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
             request.headers.get('x-real-ip') ||
             null
  const userAgent = request.headers.get('user-agent') || null

  // Fire-and-forget: registra clique sem bloquear o redirecionamento
  supabase
    .from('cliques')
    .insert({
      link_id: link.id,
      referrer,
      ip,
      user_agent: userAgent,
    })
    .then(({ error }) => {
      if (error) console.error('[SLUG] Erro ao registrar clique:', error)
    })

  // Gera URL do WhatsApp com mensagem pré-preenchida
  const whatsappUrl = gerarUrlWhatsApp(link.numero_whatsapp, link.mensagem)

  // Redireciona! (302 = temporário, bom para rastreamento)
  return NextResponse.redirect(whatsappUrl, { status: 302 })
}
