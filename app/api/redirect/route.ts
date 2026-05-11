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
  try {
    const searchParams = request.nextUrl.searchParams
    const slug = searchParams.get('slug') || ''
    const vId = searchParams.get('v_id')

    if (!slug) {
      return NextResponse.redirect(new URL('/?link=nao-encontrado', process.env.NEXT_PUBLIC_APP_URL || request.url))
    }

    const supabase = createServerSupabaseClient()

    // Busca o link pelo slug
    const { data: link, error: linkError } = await supabase
      .from('links')
      .select('*, usuarios(plano, trial_expires_at, pro_expires_at)')
      .eq('slug', slug.toLowerCase())
      .eq('ativo', true)
      .single() as any

    if (linkError || !link || !link.usuarios) {
      console.error('[REDIRECT] Erro ao buscar link:', linkError)
      return NextResponse.redirect(new URL('/?link=nao-encontrado', process.env.NEXT_PUBLIC_APP_URL || request.url))
    }

    // Verifica acesso do dono do link
    const user = link.usuarios
    const isPro = user.plano === 'pro'
    const isTrialValido = user.trial_expires_at ? new Date(user.trial_expires_at) > getCurrentDateBRT() : false
    const temAcesso = isPro || isTrialValido

    if (!temAcesso) {
      return NextResponse.redirect(new URL('/?link=bloqueado', process.env.NEXT_PUBLIC_APP_URL || request.url))
    }

    // Analytics
    const { ip, userAgent, fingerprint } = getVisitorData(request)
    const utmSource = searchParams.get('utm_source') || searchParams.get('src')
    const utmCampaign = searchParams.get('utm_campaign')
    
    const device_type = detectarDevice(userAgent)
    
    // Cálculo seguro de score
    let intention_score = 50
    try {
      const result = (calcularIntentionScore as any)({ deviceType: device_type, cliquesIpCount: 1 })
      intention_score = result?.score ?? 50
    } catch (e) {
      console.error('[REDIRECT] Erro ao calcular score:', e)
    }

    // Fire-and-forget: Visitor Session + Click Tracking + Timeline + Behavior + Binding
    (async () => {
      try {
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

          const clickToken = generateClickToken()
          await supabase.from('click_sessions' as any).insert({
            visitor_id: vId,
            link_id: link.id,
            click_token: clickToken,
            status: 'opened'
          })

          await trackVisitorEvent({
            sessionId: vId,
            event: 'redirect_start',
            slug,
            metadata: { utm_source: utmSource, utm_campaign: utmCampaign }
          })
        }

        const referrer = utmSource ? `internal:${utmSource.toLowerCase()}` : request.headers.get('referer')
        await supabase
          .from('cliques')
          .insert({ 
            link_id: link.id, 
            referrer, 
            ip, 
            user_agent: userAgent, 
            device_type, 
            intention_score 
          })
      } catch (trackErr) {
        console.error('[REDIRECT] Erro no tracking assíncrono:', trackErr)
      }
    })()

    // Montar Mensagem
    let mensagemFinal = link.mensagem || ''
    if (link.mensagem_contexto) {
      const ref = utmSource || 'Direto'
      mensagemFinal += `\n\n[Ref: ${ref} | Score: ${intention_score}]`
    }

    const whatsappUrl = gerarUrlWhatsApp(link.numero_whatsapp, mensagemFinal)
    return NextResponse.redirect(whatsappUrl, { status: 302 })
  } catch (error: any) {
    console.error('[REDIRECT] Erro Crítico:', error)
    return new NextResponse(JSON.stringify({ 
      erro: 'Erro interno no redirecionamento',
      detalhes: error.message 
    }), { status: 500, headers: { 'Content-Type': 'application/json' } })
  }
}
