import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { gerarUrlWhatsApp } from '@/lib/utils'
import { calcularScore, detectarDevice } from '@/lib/analytics/intention-score'

export const dynamic = 'force-dynamic'

/**
 * ROTA DE REDIRECIONAMENTO DINÂMICO
 *
 * Quando alguém acessa zapfunil.com/seulink:
 * 1. Busca o link pelo slug no banco
 * 2. Calcula intention_score e detecta device_type
 * 3. Registra o clique enriquecido (fire-and-forget)
 * 4. Redireciona para WhatsApp com mensagem pré-preenchida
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
    return NextResponse.redirect(new URL('/?link=nao-encontrado', request.url))
  }

  // ─── Dados do clique ─────────────────────────────────────────────
  const referrer = request.headers.get('referer') || null
  const searchParams = request.nextUrl.searchParams
  
  // Captura UTMs
  const utm_source   = searchParams.get('utm_source') || searchParams.get('src')
  const utm_medium   = searchParams.get('utm_medium')
  const utm_campaign = searchParams.get('utm_campaign')
  const utm_content  = searchParams.get('utm_content')
  const utm_term     = searchParams.get('utm_term')

  const ip        = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
                    request.headers.get('x-real-ip') ||
                    null
  const userAgent = request.headers.get('user-agent') || null

  // ─── Analytics Intelligence ──────────────────────────────────────
  const device_type     = detectarDevice(userAgent)
  const scoreResult     = calcularScore({ deviceType: device_type, cliquesIpCount: 1 })
  const intention_score = scoreResult.score

  // Fire-and-forget: não bloqueia o redirecionamento
  supabase
    .from('cliques')
    .insert({
      link_id: link.id,
      referrer,
      ip,
      user_agent: userAgent,
      device_type,
      intention_score,
      utm_source,
      utm_medium,
      utm_campaign,
      utm_content,
      utm_term
    })
    .then(({ error: err }) => {
      if (err) console.error('[SLUG] Erro ao registrar clique:', err)
    })

  // Gera URL do WhatsApp com mensagem pré-preenchida
  const whatsappUrl = gerarUrlWhatsApp(link.numero_whatsapp, link.mensagem)

  return NextResponse.redirect(whatsappUrl, { status: 302 })
}
