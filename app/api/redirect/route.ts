import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { gerarUrlWhatsApp } from '@/lib/utils'
import { calcularScore as calcularIntentionScore, detectarDevice } from '@/lib/analytics/intention-score'
import { getCurrentDateBRT } from '@/lib/auth'
import { getVisitorData, trackVisitorEvent, generateClickToken } from '@/lib/analytics/visitor'
import { calculateBehaviorScore } from '@/lib/analytics/behavior-score'

export const dynamic = 'force-dynamic'

/**
 * ROTA DE REDIRECIONAMENTO DE LINKS
 *
 * Chamada pelo middleware quando o usuário acessa um slug.
 * Busca o link pelo slug, verifica o plano e redireciona para WhatsApp.
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const slug = searchParams.get('slug') || ''
  const vId = searchParams.get('v_id')

  if (!slug) {
    return NextResponse.redirect(new URL('/?link=nao-encontrado', process.env.NEXT_PUBLIC_APP_URL || request.url))
  }

  const supabase = createServerSupabaseClient()

  // Busca o link pelo slug
  const { data: link } = await supabase
    .from('links')
    .select('*, usuarios(plano, trial_expires_at, pro_expires_at)')
    .eq('slug', slug.toLowerCase())
    .eq('ativo', true)
    .single() as any

  if (!link || !link.usuarios) {
    return NextResponse.redirect(new URL('/?link=nao-encontrado', process.env.NEXT_PUBLIC_APP_URL || request.url))
  }

  // Verifica acesso do dono do link
  const user = link.usuarios
  const isPro = user.plano === 'pro'
  const isTrialValido = user.trial_expires_at ? new Date(user.trial_expires_at) > getCurrentDateBRT() : false
  const temAcesso = isPro || isTrialValido

  if (!temAcesso) {
    console.warn(`[REDIRECT] Bloqueado: Plano expirado para o link ${slug}`)
    return NextResponse.redirect(new URL('/?link=nao-encontrado', process.env.NEXT_PUBLIC_APP_URL || request.url))
  }

  // Analytics
  const { ip, userAgent, fingerprint } = getVisitorData(request)
  const utmSource = searchParams.get('utm_source') || searchParams.get('src')
  const utmCampaign = searchParams.get('utm_campaign')
  
  const device_type = detectarDevice(userAgent)
  const { score: intention_score } = (calcularIntentionScore as any)({ deviceType: device_type, cliquesIpCount: 1 })

  // Fire-and-forget: Visitor Session + Click Tracking + Timeline + Behavior + Binding
  (async () => {
    // 1. Gerenciar Sessão do Visitante (Recorrência e Maturação)
    if (vId) {
      const { data: existing } = await supabase
        .from('visitor_sessions' as any)
        .select('*')
        .eq('id', vId)
        .single() as any

      if (existing) {
        const now = new Date().toISOString()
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
            device: device_type,
            source: utmSource || existing.source,
            whatsapp_opened: true,
            behavior_score: score,
            classification
          })
          .eq('id', vId)
      } else {
        const now = new Date().toISOString()
        const { score, classification } = calculateBehaviorScore({
          visits: 1,
          whatsapp_opened: true,
          first_seen_at: now,
          last_seen_at: now
        })

        await supabase
          .from('visitor_sessions' as any)
          .insert({
            id: vId,
            fingerprint,
            device: device_type,
            browser: userAgent?.substring(0, 200),
            source: utmSource,
            campaign: utmCampaign,
            visits: 1,
            whatsapp_opened: true,
            behavior_score: score,
            classification
          })
      }

      // 2. Preparar Binding (Click Token)
      const clickToken = generateClickToken()
      await supabase.from('click_sessions' as any).insert({
        visitor_id: vId,
        link_id: link.id,
        click_token: clickToken,
        status: 'opened'
      })

      // 3. Registrar Eventos na Timeline
      await trackVisitorEvent({
        sessionId: vId,
        event: 'redirect_start',
        slug,
        metadata: { utm_source: utmSource, utm_campaign: utmCampaign }
      })

      await trackVisitorEvent({
        sessionId: vId,
        event: 'whatsapp_open',
        slug,
        metadata: { 
          click_token: clickToken,
          behavior_score: calculateBehaviorScore({
            visits: existing ? existing.visits + 1 : 1,
            whatsapp_opened: true,
            first_seen_at: existing ? existing.first_seen_at : new Date().toISOString(),
            last_seen_at: new Date().toISOString()
        }).score }
      })
    }

    // 4. Gravar o clique original (Analytics Bruto)
    let referrer = request.headers.get('referer') || null
    if (utmSource) referrer = `internal:${utmSource.toLowerCase()}`

    const { error: err } = await supabase
      .from('cliques')
      .insert({ 
        link_id: link.id, 
        referrer, 
        ip, 
        user_agent: userAgent, 
        device_type, 
        intention_score 
      })
    
    if (err) console.error('[REDIRECT] Erro ao registrar clique:', err)
  })()

  // 5. Montar Mensagem (Com ou sem Contexto Inteligente)
  let mensagemFinal = link.mensagem || ''
  if (link.mensagem_contexto) {
    const ref = utmSource || 'Direto'
    const score = intention_score
    // Adiciona rodapé com metadados
    mensagemFinal += `\n\n[Ref: ${ref} | Score: ${score}]`
  }

  const whatsappUrl = gerarUrlWhatsApp(link.numero_whatsapp, mensagemFinal)
  return NextResponse.redirect(whatsappUrl, { status: 302 })
}
