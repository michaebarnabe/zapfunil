import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { gerarUrlWhatsApp, identificarOrigem, enriquecerMensagemWhatsApp, validarUrlRedirecionamento } from '@/lib/utils'
import { calcularScore, detectarDevice } from '@/lib/analytics/intention-score'
import { calculateBehaviorScore } from '@/lib/analytics/behavior-score'
import { getVisitorData, trackVisitorEvent, generateClickToken, isBot } from '@/lib/analytics/visitor'
import { sendCAPIEvent } from '@/lib/analytics/capi'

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
  const slugsReservados = ['favicon.ico', 'robots.txt', 'sitemap.xml', '_next', 'api', 'login', 'cadastro', 'dashboard', 'llms.txt']
  if (slugsReservados.some((r) => slug.startsWith(r))) {
    return NextResponse.next()
  }

  const supabase = createServerSupabaseClient()

  // ─── Busca o link pelo slug ──────────────────────────────────────
  const { data: link, error } = await supabase
    .from('links')
    .select('*')
    .ilike('slug', slug)
    .eq('ativo', true)
    .single()

  if (error || !link) {
    const targetUrl = new URL('/?link=nao-encontrado', request.url)
    const safeUrl = new URL(validarUrlRedirecionamento(targetUrl.toString(), request.url), request.url)
    return NextResponse.redirect(safeUrl)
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
  // ─── Analytics Geo-IP (Opcional) ──────────────────────────────────
  const vercelCity = request.headers.get('x-vercel-ip-city')
  const vercelRegion = request.headers.get('x-vercel-ip-country-region')

  const buscarLocalizacao = async (userIp: string | null) => {
    try {
      if (vercelCity && vercelRegion) {
        return { cidade: decodeURIComponent(vercelCity), estado: vercelRegion }
      }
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

  const isUserAgentBot = isBot(userAgent)

  // Fire-and-forget: registra o clique e a localização (apenas se não for bot)
  if (!isUserAgentBot) {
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

    // --- Integração com o CRM Inteligente ---
    try {
      const { fingerprint } = getVisitorData(request)
      let targetSessionId = crypto.randomUUID()
      let existing: any = null

      const { data: fpData } = await supabase
        .from('visitor_sessions' as any)
        .select('*')
        .eq('fingerprint', fingerprint)
        .order('last_seen_at', { ascending: false })
        .limit(1) as any
      
      if (fpData && fpData.length > 0) {
        existing = fpData[0]
        targetSessionId = existing.id
      }

      const now = new Date().toISOString()

      if (existing) {
        const newVisits = (existing.visits || 0) + 1
        const { score, classification } = calculateBehaviorScore({
          visits: newVisits,
          whatsapp_opened: true,
          first_seen_at: existing.first_seen_at,
          last_seen_at: now
        })

        await supabase
          .from('visitor_sessions' as any)
          .update({
            last_seen_at: now,
            visits: newVisits,
            whatsapp_opened: true,
            behavior_score: score,
            classification,
            city: loc.cidade || existing.city,
            state: loc.estado || existing.state
          })
          .eq('id', targetSessionId)
      } else {
        const { score, classification } = calculateBehaviorScore({
          visits: 1,
          whatsapp_opened: true,
          first_seen_at: now,
          last_seen_at: now
        })

        await supabase
          .from('visitor_sessions' as any)
          .insert({
            id: targetSessionId,
            fingerprint,
            device: device_type,
            browser: userAgent?.substring(0, 200),
            source: utm_source,
            campaign: utm_campaign,
            visits: 1,
            whatsapp_opened: true,
            behavior_score: score,
            classification,
            city: loc.cidade,
            state: loc.estado
          })
      }

      await supabase.from('click_sessions' as any).insert({
        visitor_id: targetSessionId,
        link_id: link.id,
        click_token: generateClickToken(),
        status: 'opened'
      })

      await trackVisitorEvent({
        sessionId: targetSessionId,
        event: 'redirect_start',
        slug,
        metadata: { utm_source, utm_campaign }
      })

      // --- Disparo do Facebook CAPI (Server-Side) ---
      const linkAny = link as any
      if (linkAny.pixel_meta_id && linkAny.pixel_meta_token) {
        await sendCAPIEvent({
          pixelId: linkAny.pixel_meta_id,
          accessToken: linkAny.pixel_meta_token,
          eventName: 'Lead',
          eventSourceUrl: request.url,
          clientIp: ip || '0.0.0.0',
          clientUserAgent: userAgent || 'Unknown'
        })
      }
    } catch (e) {
      console.error('[SLUG] Erro no tracking CRM:', e)
    }
  })()
  }

  // ─── Redirect ─────────────────────────────────────────────────────
  // Se o link tem pixel configurado, passa pela página intersticial
  // que dispara os eventos de conversão antes de abrir o WhatsApp
  const linkAny = link as any
  const temPixel = linkAny.pixel_meta_id || linkAny.pixel_google_id
  if (temPixel && !isUserAgentBot) {
    const intersticialUrl = new URL(`/r/${slug}`, request.url)
    const safeIntersticialUrl = new URL(validarUrlRedirecionamento(intersticialUrl.toString(), request.url), request.url)
    return NextResponse.redirect(safeIntersticialUrl, { status: 302 })
  }

  // Sem pixel: redirecionamento direto para máxima velocidade
  let mensagemFinal = link.mensagem
  if ((link as any).mensagem_contexto) {
    // Para o redirect direto, tentamos pegar a localização de forma rápida ou apenas Score/Origem
    const loc = isUserAgentBot ? { cidade: null, estado: null } : await buscarLocalizacao(ip)
    mensagemFinal = enriquecerMensagemWhatsApp(link.mensagem, {
      score: intention_score,
      origem: identificarOrigem(referrer),
      cidade: loc.cidade,
      estado: loc.estado
    })
  }

  const whatsappUrl = gerarUrlWhatsApp(link.numero_whatsapp, mensagemFinal)
  const safeWhatsappUrl = new URL(validarUrlRedirecionamento(whatsappUrl, request.url), request.url)
  return NextResponse.redirect(safeWhatsappUrl, { status: 302 })
}
