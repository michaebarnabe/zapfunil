import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { gerarUrlWhatsApp, identificarOrigem, enriquecerMensagemWhatsApp } from '@/lib/utils'
import { calcularScore, detectarDevice } from '@/lib/analytics/intention-score'

export const dynamic = 'force-dynamic'

/**
 * ROTA DE REDIRECIONAMENTO DINÂMICO
 *
 * Quando alguém acessa intellead.com.br/seulink:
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

  // ─── Analytics Geo-IP (Opcional) ──────────────────────────────────
  const buscarLocalizacao = async (userIp: string | null) => {
    try {
      if (!userIp || userIp === '::1' || userIp === '127.0.0.1' || userIp.startsWith('192.168.')) {
        return { cidade: 'Desenvolvimento', estado: 'Local' }
      }
      const res = await fetch(`http://ip-api.com/json/${userIp}?fields=status,city,regionName`)
      const data = await res.json()
      if (data.status === 'success') {
        return { cidade: data.city, estado: data.regionName }
      }
    } catch (e) {
      console.error('[GEOLOCALIZACAO] Erro:', e)
    }
    return { cidade: null, estado: null }
  }

  // Fire-and-forget: registra o clique e a localização
  (async () => {
    const loc = await buscarLocalizacao(ip)
    
    const { error: err } = await supabase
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
        utm_term,
        cidade: loc.cidade,
        estado: loc.estado
      })
    
    if (err) console.error('[SLUG] Erro ao registrar clique:', err)
  })()

  // ─── Redirect ─────────────────────────────────────────────────────
  // Se o link tem pixel configurado, passa pela página intersticial
  // que dispara os eventos de conversão antes de abrir o WhatsApp
  const linkAny = link as any
  const temPixel = linkAny.pixel_meta_id || linkAny.pixel_google_id
  if (temPixel) {
    const intersticialUrl = new URL(`/r/${slug}`, request.url)
    return NextResponse.redirect(intersticialUrl, { status: 302 })
  }

  // Sem pixel: redirecionamento direto para máxima velocidade
  let mensagemFinal = link.mensagem
  if ((link as any).mensagem_contexto) {
    // Para o redirect direto, tentamos pegar a localização de forma rápida ou apenas Score/Origem
    const loc = await buscarLocalizacao(ip)
    mensagemFinal = enriquecerMensagemWhatsApp(link.mensagem, {
      score: intention_score,
      origem: identificarOrigem(referrer),
      cidade: loc.cidade,
      estado: loc.estado
    })
  }

  const whatsappUrl = gerarUrlWhatsApp(link.numero_whatsapp, mensagemFinal)
  return NextResponse.redirect(whatsappUrl, { status: 302 })
}
